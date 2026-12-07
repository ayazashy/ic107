import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const TARGET_DIRS = [path.join(ROOT, 'src'), path.join(ROOT, 'index.html')];

// Unicode emoji & pictograph ranges
const EMOJI_REGEX =
  /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F1E6}-\u{1F1FF}]/gu;

const KNOWN_OCR_ARTIFACTS = [
  'استفجرت',
  'تؤذوا الأمانات',
  'الصرّاء',
  'الملبكة',
  'وعيّك',
  'النبي به',
  'ابن مسعود له',
  'تغلبوا الطاغوت',
  'واجتلبوا الطاغوت',
  'ليتلوكم',
  'لكسوب',
  'على منايرة',
  'لِلمَلاةِ',
  'للملاة',
  'نِكَرِ',
  'وَابْتَعُوا',
  'وَالْكُرُوا',
  'نذب',
  'بالنقوى',
  'أخرج حق',
  'اصعبية',
  'بعبير',
  'بالخاينة',
  'انفضوا من مولك',
];

const ARABIC_CHAR_REGEX = /[\u0600-\u06FF]/;
const CURLY_ARABIC_REGEX = /\{[^}\n]*[\u0600-\u06FF][^}\n]*\}/;

const LAZY_MCQ_PATTERNS = [
  'جميع ما سبق',
  'كل ما سبق',
  'لا شيء مما سبق',
  'أ وب معاً',
  'أ و ب معاً',
];

function walkFiles(entry) {
  const stat = fs.statSync(entry);
  if (stat.isFile()) return [entry];
  const files = [];
  for (const name of fs.readdirSync(entry)) {
    files.push(...walkFiles(path.join(entry, name)));
  }
  return files;
}

const files = TARGET_DIRS.flatMap(walkFiles).filter((f) =>
  /\.(ts|tsx|css|html)$/.test(f)
);

let hasErrors = false;

// Check GTM tag in index.html
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
if (!indexHtml.includes('GTM-MJSQSJ38')) {
  console.error('Missing GTM-MJSQSJ38 in index.html');
  hasErrors = true;
}

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  const emojiMatches = content.match(EMOJI_REGEX);
  if (emojiMatches) {
    console.error(`EMOJI FOUND in ${path.relative(ROOT, file)}: ${emojiMatches.join(' ')}`);
    hasErrors = true;
  }
  if (file.includes(`${path.sep}data${path.sep}`)) {
    for (const bad of KNOWN_OCR_ARTIFACTS) {
      if (content.includes(bad)) {
        console.error(`OCR ARTIFACT "${bad}" in ${path.relative(ROOT, file)}`);
        hasErrors = true;
      }
    }
    if (!file.endsWith('bankQuestions.ts')) {
      for (const lazy of LAZY_MCQ_PATTERNS) {
        if (content.includes(lazy)) {
          console.error(`LAZY MCQ OPTION "${lazy}" in ${path.relative(ROOT, file)}`);
          hasErrors = true;
        }
      }
    }
    const contentLines = content.split(/\r?\n/);
    contentLines.forEach((line, idx) => {
      if (file.endsWith('bankQuestions.ts') && CURLY_ARABIC_REGEX.test(line)) {
        console.error(`RAW CURLY BRACES AROUND ARABIC at ${path.relative(ROOT, file)}:${idx + 1}`);
        hasErrors = true;
      }
      const openCount = (line.match(/﴿/g) ?? []).length;
      const closeCount = (line.match(/﴾/g) ?? []).length;
      if (openCount !== closeCount && ARABIC_CHAR_REGEX.test(line)) {
        console.error(`UNBALANCED QURAN PARENS at ${path.relative(ROOT, file)}:${idx + 1}`);
        hasErrors = true;
      }
    });
  }
}

let totalQuestions = 0;
for (let ch = 1; ch <= 12; ch++) {
  const qFile = path.join(ROOT, 'src', 'data', 'questions', `ch${ch}.ts`);
  const text = fs.readFileSync(qFile, 'utf8');
  const ids = text.match(/id:\s*['"]ch\d+-q\d+['"]/g) ?? [];
  totalQuestions += ids.length;
  console.log(`Chapter ${ch}: ${ids.length} questions`);
  const minExpected = ch === 8 ? 16 : 18;
  if (ids.length < minExpected) {
    console.error(`Chapter ${ch} has fewer than ${minExpected} questions (${ids.length})`);
    hasErrors = true;
  }
}

console.log(`Total questions across Chapters 1-12: ${totalQuestions}`);
if (totalQuestions < 228) {
  console.error(`Total questions (${totalQuestions}) < 228`);
  hasErrors = true;
}

const bankFileText = fs.readFileSync(
  path.join(ROOT, 'src', 'data', 'questions', 'bankQuestions.ts'),
  'utf8'
);
const bankIds = bankFileText.match(/"id":\s*"bank-[^"]+"/g) ?? [];
console.log(`Total deduplicated bank questions across 8 PDFs: ${bankIds.length}`);
if (bankIds.length !== 425) {
  console.error(`Expected 425 deduplicated bank questions, got ${bankIds.length}`);
  hasErrors = true;
}

if (hasErrors) {
  process.exit(1);
}
console.log('Audit passed: GTM tag present, 0 emojis, 0 OCR artifacts, 0 lazy MCQs, all 12 chapters complete.');
