#!/usr/bin/env python3
"""High-accuracy Arabic OCR extractor for IC107 (سلم 107) Chapters 1-11 using Apple Vision."""

import argparse
import json
import os
import re
import subprocess
import tempfile
import pymupdf

SOURCE_DIR = "/Users/ya/Library/CloudStorage/OneDrive-KingSaudUniversity/academic/448/سلم107"
OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "extracted")

CHAPTER_SPECS = [
    {
        "id": 1,
        "match": "الوحدة الاولى",
        "title": "الوحدة الأولى: مفهوم الأخلاق، ومكانتها",
    },
    {
        "id": 2,
        "match": "2-13-23.pdf",
        "title": "الوحدة الثانية: مفهوم المهنة، وأهميتها",
    },
    {
        "id": 3,
        "match": "2-24-35.pdf",
        "title": "الوحدة الثالثة: شروط المهنة",
    },
    {
        "id": 4,
        "match": "2-36-48.pdf",
        "title": "الوحدة الرابعة: خلق الإخلاص، والصدق",
    },
    {
        "id": 5,
        "match": "2-49-61.pdf",
        "title": "الوحدة الخامسة: خلق الأمانة، والعفاف، والعدل",
    },
    {
        "id": 6,
        "match": "2-62-73.pdf",
        "title": "الوحدة السادسة: خلق: حسن التعامل، والتعاون، والمبادرة",
    },
    {
        "id": 7,
        "match": "2-74-84.pdf",
        "title": "الوحدة السابعة: الكفاءة، والإتقان",
    },
    {
        "id": 8,
        "match": "2-85-92.pdf",
        "title": "الوحدة الثامنة: أخلاقيات الإدارة",
    },
    {
        "id": 9,
        "match": "2-93-106.pdf",
        "title": "الوحدة التاسعة: أخلاقيات المهنة في الحضارة الإسلامية",
    },
    {
        "id": 10,
        "match": "2-107-116.pdf",
        "title": "الوحدة العاشرة: دراسة لميثاق المهنة في بعض التخصصات",
    },
    {
        "id": 11,
        "match": "2-117-125.pdf",
        "title": "الوحدة الحادية عشرة: وسائل ترسيخ أخلاقيات المهنة",
    },
]

OBJC_OCR_SOURCE = r"""
#import <Foundation/Foundation.h>
#import <Vision/Vision.h>

int main(int argc, const char * argv[]) {
    @autoreleasepool {
        NSMutableArray *pages = [NSMutableArray array];
        for (int i = 1; i < argc; i++) {
            NSString *path = [NSString stringWithUTF8String:argv[i]];
            NSURL *url = [NSURL fileURLWithPath:path];
            VNImageRequestHandler *handler = [[VNImageRequestHandler alloc] initWithURL:url options:@{}];
            VNRecognizeTextRequest *req = [[VNRecognizeTextRequest alloc] init];
            req.recognitionLevel = VNRequestTextRecognitionLevelAccurate;
            req.usesLanguageCorrection = YES;
            req.recognitionLanguages = @[@"ar-SA", @"ar", @"en-US"];
            NSError *err = nil;
            [handler performRequests:@[req] error:&err];
            NSMutableArray *obsList = [NSMutableArray array];
            if (!err) {
                for (VNRecognizedTextObservation *obs in req.results) {
                    VNRecognizedText *top = [[obs topCandidates:1] firstObject];
                    if (top) {
                        CGRect b = obs.boundingBox;
                        [obsList addObject:@{
                            @"text": top.string,
                            @"x": @(b.origin.x),
                            @"y": @(b.origin.y),
                            @"w": @(b.size.width),
                            @"h": @(b.size.height),
                            @"conf": @(top.confidence)
                        }];
                    }
                }
            }
            [pages addObject:@{
                @"path": path,
                @"error": err ? [err localizedDescription] : [NSNull null],
                @"observations": obsList
            }];
        }
        NSData *json = [NSJSONSerialization dataWithJSONObject:pages options:0 error:nil];
        NSString *outStr = [[NSString alloc] initWithData:json encoding:NSUTF8StringEncoding];
        printf("%s\n", [outStr UTF8String]);
    }
    return 0;
}
"""


def find_pdf(substring: str) -> str:
    for fname in sorted(os.listdir(SOURCE_DIR)):
        if fname.endswith(".pdf") and "@ksupdf" not in fname and substring in fname:
            return os.path.join(SOURCE_DIR, fname)
    raise FileNotFoundError(f"Could not find local PDF matching {substring!r} in {SOURCE_DIR}")


def group_observations_to_lines(observations: list[dict]) -> tuple[list[str], list[str], str]:
    """Sort Vision bounding boxes into RTL Arabic reading order and separate headers/footnotes/page number."""
    if not observations:
        return [], [], ""

    # Sort top-to-bottom (y descending in Vision normalized coordinates)
    sorted_obs = sorted(observations, key=lambda o: -o["y"])
    visual_rows: list[list[dict]] = []
    for obs in sorted_obs:
        if not visual_rows:
            visual_rows.append([obs])
            continue
        ref_y = visual_rows[-1][0]["y"]
        if abs(obs["y"] - ref_y) < 0.014:
            visual_rows[-1].append(obs)
        else:
            visual_rows.append([obs])

    body_lines: list[str] = []
    footnotes: list[str] = []
    book_page_num = ""

    for row in visual_rows:
        # Arabic RTL: sort chunks right-to-left (x descending)
        row.sort(key=lambda o: -(o["x"] + o["w"]))
        text = " ".join(o["text"].strip() for o in row if o["text"].strip()).strip()
        if not text:
            continue
        avg_y = sum(o["y"] for o in row) / len(row)

        # Running header at top of page
        if avg_y > 0.895 and ("أخلاقيات المهنة" in text or len(text) <= 22):
            continue

        # Book page number at bottom center
        if avg_y < 0.09:
            cleaned = re.sub(r"[-—\s]+", "", text)
            if re.fullmatch(r"[٠-٩0-9]+", cleaned):
                book_page_num = cleaned
                continue

        # Footnote region at bottom (often smaller font starting with (١) or separator line)
        if avg_y < 0.24 and re.match(r"^[(\[]?[٠-٩0-9]+[)\]]", text):
            footnotes.append(text)
            continue

        body_lines.append(text)

    return body_lines, footnotes, book_page_num


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--from", dest="start_ch", type=int, default=1)
    args = parser.parse_args()

    os.makedirs(OUT_DIR, exist_ok=True)
    existing_json_path = os.path.join(OUT_DIR, "chapters_1_5.json")
    all_chapters_by_id: dict[int, dict] = {}
    if os.path.exists(existing_json_path):
        with open(existing_json_path, "r", encoding="utf-8") as fp:
            for item in json.load(fp):
                all_chapters_by_id[item["id"]] = item

    with tempfile.TemporaryDirectory(prefix="ic107_ocr_") as tmpdir:
        src_path = os.path.join(tmpdir, "ocr.m")
        bin_path = os.path.join(tmpdir, "ocr")
        with open(src_path, "w", encoding="utf-8") as fp:
            fp.write(OBJC_OCR_SOURCE)
        subprocess.check_call(
            ["clang", "-fobjc-arc", "-framework", "Foundation", "-framework", "Vision", src_path, "-o", bin_path]
        )

        for spec in CHAPTER_SPECS:
            if spec["id"] < args.start_ch:
                continue
            pdf_path = find_pdf(spec["match"])
            doc = pymupdf.open(pdf_path)
            print(f"Processing Chapter {spec['id']}: {os.path.basename(pdf_path)} ({len(doc)} pages)...")

            img_paths = []
            for pno in range(len(doc)):
                pix = doc[pno].get_pixmap(dpi=300)
                img_path = os.path.join(tmpdir, f"ch{spec['id']:02d}_p{pno+1:02d}.png")
                pix.save(img_path)
                img_paths.append(img_path)

            raw_json = subprocess.check_output([bin_path] + img_paths, text=True)
            ocr_pages = json.loads(raw_json)

            chapter_pages = []
            txt_parts = [f"=== {spec['title']} ===", f"المصدر: {os.path.basename(pdf_path)}", ""]
            for idx, page_res in enumerate(ocr_pages):
                if page_res["error"]:
                    raise RuntimeError(f"OCR error on ch{spec['id']} page {idx+1}: {page_res['error']}")
                body_lines, footnotes, book_page = group_observations_to_lines(page_res["observations"])
                header = f"--- صفحة PDF {idx+1}/{len(doc)}" + (f" (رقم الصفحة في الكتاب: {book_page})" if book_page else "") + " ---"
                txt_parts.append(header)
                txt_parts.extend(body_lines)
                if footnotes:
                    txt_parts.append("[هوامش الصفحة]")
                    txt_parts.extend(footnotes)
                txt_parts.append("")

                chapter_pages.append({
                    "pdfPage": idx + 1,
                    "bookPage": book_page,
                    "body": "\n".join(body_lines),
                    "footnotes": footnotes,
                })

            txt_file = os.path.join(OUT_DIR, f"ch{spec['id']:02d}.txt")
            with open(txt_file, "w", encoding="utf-8") as fp:
                fp.write("\n".join(txt_parts))
            print(f"  -> Saved {txt_file} ({len(chapter_pages)} pages)")

            all_chapters_by_id[spec["id"]] = {
                "id": spec["id"],
                "title": spec["title"],
                "sourceFile": os.path.basename(pdf_path),
                "pageCount": len(doc),
                "pages": chapter_pages,
            }

        all_chapters = [all_chapters_by_id[k] for k in sorted(all_chapters_by_id.keys())]
        json_file = os.path.join(OUT_DIR, "chapters_1_11.json")
        with open(json_file, "w", encoding="utf-8") as fp:
            json.dump(all_chapters, fp, ensure_ascii=False, indent=2)
        print(f"Done. Total chapters in JSON: {len(all_chapters)}, pages: {sum(c['pageCount'] for c in all_chapters)}")


if __name__ == "__main__":
    main()

