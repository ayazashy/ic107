import { ALL_QUESTIONS } from '../data/questions';
import { BANK_EXAM_QUESTIONS } from '../data/questions/bankQuestions';
import { normalizeArabic } from '../engine/arabicNormalize';

const EQUIVALENT_GROUPS_BY_ID: Record<string, string[]> = {};
const CANONICAL_KEY_BY_ID: Record<string, string> = {};

function buildEquivalenceIndex(): void {
  const bySignature = new Map<string, string[]>();

  for (const q of ALL_QUESTIONS) {
    const stemNorm = normalizeArabic(q.mcq.stem || q.prompt);
    const ansNorm = normalizeArabic(q.mcq.options[q.mcq.correctIndex] ?? '');
    if (!stemNorm || !ansNorm) continue;
    const sig = `${stemNorm}::${ansNorm}`;
    const list = bySignature.get(sig) ?? [];
    list.push(q.id);
    bySignature.set(sig, list);
  }

  for (const bq of BANK_EXAM_QUESTIONS) {
    const stemNorm = normalizeArabic(bq.stem);
    const ansNorm = normalizeArabic(bq.options[bq.correctIndex] ?? '');
    if (!stemNorm || !ansNorm) continue;
    const sig = `${stemNorm}::${ansNorm}`;
    const list = bySignature.get(sig) ?? [];
    list.push(bq.id);
    bySignature.set(sig, list);
  }

  for (const [, ids] of bySignature) {
    const canonical = ids[0];
    for (const id of ids) {
      CANONICAL_KEY_BY_ID[id] = canonical;
      if (ids.length > 1) {
        EQUIVALENT_GROUPS_BY_ID[id] = ids.filter((other) => other !== id);
      }
    }
  }
}

buildEquivalenceIndex();

/**
 * Returns all other question IDs (across curriculum & past-exam banks) that share
 * the exact same normalized MCQ stem and correct answer.
 */
export function getEquivalentQuestionIds(questionId: string): string[] {
  return EQUIVALENT_GROUPS_BY_ID[questionId] ?? [];
}

/**
 * Returns a stable canonical key for an equivalence group so analytics and retry
 * queues can avoid double-counting identical repeated questions.
 */
export function getCanonicalQuestionKey(questionId: string): string {
  return CANONICAL_KEY_BY_ID[questionId] ?? questionId;
}
