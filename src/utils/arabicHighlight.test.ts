import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../data/chapters';
import { ALL_QUESTIONS } from '../data/questions';
import {
  BANK_EXAM_QUESTIONS,
  BANK_SOURCE_SUMMARY,
  TOTAL_BANK_DEDUP_QUESTIONS,
  TOTAL_BANK_RAW_QUESTIONS,
  VERBATIM_BANK_MCQ_MAP,
} from '../data/questions/bankQuestions';
import {
  CHAPTER_PRIORITY_STATS,
  EXAM_CONCEPT_HIGHLIGHTS,
  QUESTION_FREQUENCY_MAP,
  getChapterConcepts,
  getQuestionFrequency,
} from '../data/examFrequency';
import { buildHighlightedSpans } from './arabicHighlight';

describe('Exam Concept Highlighter & Priority Data', () => {
  it('preserves full Arabic diacritics inside matched highlight spans', () => {
    const sampleText =
      'الخُلُق عبارة عن هيئة في النفس راسخة، عنها تَصدُر الأفعال بسهولة ويُسرٍ من غير حاجة إلى فِكْر ورويّة.';
    const ch1Concepts = getChapterConcepts(1);
    const spans = buildHighlightedSpans(sampleText, ch1Concepts, new Set([1, 2, 3]));
    const highlighted = spans.filter((s) => Boolean(s.concept));
    expect(highlighted.length).toBeGreaterThanOrEqual(2);
    expect(spans.map((s) => s.text).join('')).toBe(sampleText);
    expect(highlighted.some((s) => s.concept?.priorityTier === 1)).toBe(true);
  });

  it('respects tier filtering toggles cleanly', () => {
    const sampleText = 'تُعدّ قاعدة الوسائل لها حكم المقاصد وبيع السلاح لمن يحارب المسلمين من أبرز القواعد.';
    const ch3Concepts = getChapterConcepts(3);
    const activeAll = buildHighlightedSpans(sampleText, ch3Concepts, new Set([1, 2, 3]));
    const activeNone = buildHighlightedSpans(sampleText, ch3Concepts, new Set());
    expect(activeAll.some((s) => s.concept?.priorityTier === 1)).toBe(true);
    expect(activeNone.every((s) => !s.concept)).toBe(true);
    expect(activeNone.map((s) => s.text).join('')).toBe(sampleText);
  });

  it('covers all 232 questions and all 12 chapters with valid concept links', () => {
    const qIds = new Set(ALL_QUESTIONS.map((q) => q.id));
    expect(Object.keys(QUESTION_FREQUENCY_MAP).length).toBe(ALL_QUESTIONS.length);
    for (const q of ALL_QUESTIONS) {
      const freq = getQuestionFrequency(q.id);
      expect(freq.chapterId).toBe(q.chapterId);
      expect([1, 2, 3, 4]).toContain(freq.priorityTier);
    }

    expect(CHAPTER_PRIORITY_STATS.length).toBe(CHAPTERS.length);
    for (const ch of CHAPTERS) {
      const chConcepts = getChapterConcepts(ch.id);
      expect(chConcepts.length).toBeGreaterThanOrEqual(1);
      let chHighlightCount = 0;
      for (const sec of ch.sections) {
        for (const blk of sec.blocks) {
          const texts = [blk.body, ...(blk.items ?? [])].filter(
            (x): x is string => Boolean(x)
          );
          for (const t of texts) {
            const spans = buildHighlightedSpans(t, chConcepts, new Set([1, 2, 3]));
            expect(spans.map((s) => s.text).join('')).toBe(t);
            chHighlightCount += spans.filter((s) => Boolean(s.concept)).length;
          }
        }
      }
      expect(chHighlightCount).toBeGreaterThanOrEqual(5);
    }

    for (const concept of EXAM_CONCEPT_HIGHLIGHTS) {
      expect(qIds.has(concept.questionId)).toBe(true);
      expect(concept.patterns.length).toBeGreaterThanOrEqual(1);
    }

    expect(BANK_EXAM_QUESTIONS.length).toBe(425);
    expect(TOTAL_BANK_DEDUP_QUESTIONS).toBe(425);
    expect(TOTAL_BANK_RAW_QUESTIONS).toBe(476);
    expect(BANK_SOURCE_SUMMARY.length).toBe(8);
    expect(
      BANK_SOURCE_SUMMARY.reduce((acc, s) => acc + s.rawCount, 0)
    ).toBe(476);
    expect(
      BANK_EXAM_QUESTIONS.reduce((acc, b) => acc + b.rawOccurrences, 0)
    ).toBe(476);

    const bankIds = new Set<string>();
    for (const b of BANK_EXAM_QUESTIONS) {
      expect(bankIds.has(b.id)).toBe(false);
      bankIds.add(b.id);
      expect(b.options.length).toBe(3);
      expect(new Set(b.options.map((o) => o.trim())).size).toBe(3);
      expect(b.correctIndex).toBeGreaterThanOrEqual(0);
      expect(b.correctIndex).toBeLessThanOrEqual(2);
      expect(b.chapterId).toBeGreaterThanOrEqual(1);
      expect(b.chapterId).toBeLessThanOrEqual(12);
      expect(b.explanation.trim().length).toBeGreaterThan(5);
      expect(b.bankSources.length).toBeGreaterThanOrEqual(1);
      if (b.linkedQuestionId) {
        expect(qIds.has(b.linkedQuestionId)).toBe(true);
      }
    }

    for (const [linkedId, mcq] of Object.entries(VERBATIM_BANK_MCQ_MAP)) {
      expect(qIds.has(linkedId)).toBe(true);
      expect(mcq.options.length).toBe(3);
      expect(new Set(mcq.options.map((o) => o.trim())).size).toBe(3);
      expect(mcq.correctIndex).toBeGreaterThanOrEqual(0);
      expect(mcq.correctIndex).toBeLessThanOrEqual(2);
      expect(Boolean(mcq.bankSource)).toBe(true);
    }
  });
});
