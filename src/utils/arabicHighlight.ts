import { ExamConceptHighlight } from '../data/examFrequency';

export interface HighlightSpan {
  start: number;
  end: number;
  text: string;
  concept?: ExamConceptHighlight;
}

const DIACRITIC_OR_TATWEEL = /[\u064B-\u065F\u0670\u0640]/;
const WORD_CHAR = /[\u0600-\u06FFa-zA-Z0-9_]/;

function normalizeChar(ch: string): string {
  if (ch === 'أ' || ch === 'إ' || ch === 'آ') return 'ا';
  if (ch === 'ى') return 'ي';
  if (ch === 'ة') return 'ه';
  if (ch === 'ؤ') return 'و';
  if (ch === 'ئ') return 'ي';
  return ch;
}

function buildNormalizedIndex(text: string): {
  norm: string;
  normToOrigStart: number[];
  normToOrigEnd: number[];
} {
  let norm = '';
  const normToOrigStart: number[] = [];
  const normToOrigEnd: number[] = [];

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (DIACRITIC_OR_TATWEEL.test(ch)) {
      if (normToOrigEnd.length > 0) {
        normToOrigEnd[normToOrigEnd.length - 1] = i + 1;
      }
      continue;
    }
    norm += normalizeChar(ch);
    normToOrigStart.push(i);
    normToOrigEnd.push(i + 1);
  }

  return { norm, normToOrigStart, normToOrigEnd };
}

function normalizePattern(pat: string): string {
  let out = '';
  for (let i = 0; i < pat.length; i++) {
    const ch = pat[i];
    if (DIACRITIC_OR_TATWEEL.test(ch)) continue;
    out += normalizeChar(ch);
  }
  return out.trim();
}

/**
 * Splits `text` into plain and exam-highlighted spans matching `concepts` whose
 * priorityTier is in `activeTiers`, preserving all original Arabic diacritics.
 */
export function buildHighlightedSpans(
  text: string,
  concepts: ExamConceptHighlight[],
  activeTiers: Set<1 | 2 | 3>
): HighlightSpan[] {
  if (!text || concepts.length === 0 || activeTiers.size === 0) {
    return [{ start: 0, end: text.length, text }];
  }

  const { norm, normToOrigStart, normToOrigEnd } = buildNormalizedIndex(text);
  if (!norm) {
    return [{ start: 0, end: text.length, text }];
  }

  interface Candidate {
    start: number;
    end: number;
    concept: ExamConceptHighlight;
    length: number;
  }

  const candidates: Candidate[] = [];

  for (const concept of concepts) {
    if (!activeTiers.has(concept.priorityTier)) continue;
    for (const rawPat of concept.patterns) {
      const pat = normalizePattern(rawPat);
      if (pat.length < 4) continue;

      let searchFrom = 0;
      while (searchFrom < norm.length) {
        const idx = norm.indexOf(pat, searchFrom);
        if (idx === -1) break;

        const endIdx = idx + pat.length;
        const prevCh = idx > 0 ? norm[idx - 1] : '';
        const nextCh = endIdx < norm.length ? norm[endIdx] : '';

        const leftBoundary = !prevCh || !WORD_CHAR.test(prevCh);
        const rightBoundary = !nextCh || !WORD_CHAR.test(nextCh);

        if (leftBoundary && rightBoundary) {
          const origStart = normToOrigStart[idx];
          const origEnd = normToOrigEnd[endIdx - 1];
          candidates.push({
            start: origStart,
            end: origEnd,
            concept,
            length: origEnd - origStart,
          });
        }
        searchFrom = idx + Math.max(1, pat.length);
      }
    }
  }

  if (candidates.length === 0) {
    return [{ start: 0, end: text.length, text }];
  }

  // Prefer higher priority tier first, then longer phrase, then earlier appearance
  candidates.sort((a, b) => {
    if (a.concept.priorityTier !== b.concept.priorityTier) {
      return a.concept.priorityTier - b.concept.priorityTier;
    }
    if (b.length !== a.length) return b.length - a.length;
    return a.start - b.start;
  });

  const accepted: Candidate[] = [];
  for (const cand of candidates) {
    const overlaps = accepted.some(
      (acc) => cand.start < acc.end && cand.end > acc.start
    );
    if (!overlaps) {
      accepted.push(cand);
    }
  }

  accepted.sort((a, b) => a.start - b.start);

  const spans: HighlightSpan[] = [];
  let cursor = 0;
  for (const item of accepted) {
    if (item.start > cursor) {
      spans.push({
        start: cursor,
        end: item.start,
        text: text.slice(cursor, item.start),
      });
    }
    spans.push({
      start: item.start,
      end: item.end,
      text: text.slice(item.start, item.end),
      concept: item.concept,
    });
    cursor = item.end;
  }

  if (cursor < text.length) {
    spans.push({
      start: cursor,
      end: text.length,
      text: text.slice(cursor),
    });
  }

  return spans;
}
