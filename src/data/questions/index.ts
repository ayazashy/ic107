import { CompleteQuestion, EssayQuestion, QuestionCategory } from '../../types/ic107';
import { CH1_QUESTIONS } from './ch1';
import { CH2_QUESTIONS } from './ch2';
import { CH3_QUESTIONS } from './ch3';
import { CH4_QUESTIONS } from './ch4';
import { CH5_QUESTIONS } from './ch5';
import { CH6_QUESTIONS } from './ch6';
import { CH7_QUESTIONS } from './ch7';
import { CH8_QUESTIONS } from './ch8';
import { CH9_QUESTIONS } from './ch9';
import { CH10_QUESTIONS } from './ch10';
import { CH11_QUESTIONS } from './ch11';
import { CH12_QUESTIONS } from './ch12';
import { MCQ_1_3 } from './mcq1_3';
import { MCQ_4_5 } from './mcq4_5';
import { VERBATIM_BANK_MCQ_MAP } from './bankQuestions';

const MCQ_1_5_MAP = { ...MCQ_1_3, ...MCQ_4_5 };

function attachMcq(q: EssayQuestion): CompleteQuestion {
  const bankMcq = VERBATIM_BANK_MCQ_MAP[q.id];
  const baseMcq = q.mcq ?? MCQ_1_5_MAP[q.id];
  const mcq = bankMcq ?? baseMcq;
  if (!mcq) {
    throw new Error(`Missing challenging MCQ data for question ${q.id}`);
  }
  return { ...q, mcq };
}

export const ALL_QUESTIONS: CompleteQuestion[] = [
  ...CH1_QUESTIONS,
  ...CH2_QUESTIONS,
  ...CH3_QUESTIONS,
  ...CH4_QUESTIONS,
  ...CH5_QUESTIONS,
  ...CH6_QUESTIONS,
  ...CH7_QUESTIONS,
  ...CH8_QUESTIONS,
  ...CH9_QUESTIONS,
  ...CH10_QUESTIONS,
  ...CH11_QUESTIONS,
  ...CH12_QUESTIONS,
].map(attachMcq);

export const CATEGORY_LABELS: Record<QuestionCategory, string> = {
  definition: 'التعاريف والمصطلحات',
  evidence: 'الاستدلالات الشرعية',
  enumeration: 'الشروط والمظاهر والتعدادات',
  explanation: 'التعليل والمكانة والعلاقات',
  comparison: 'المقارنات والتطبيقات النظامية',
};

export const CATEGORY_SHORT_LABELS: Record<QuestionCategory, string> = {
  definition: 'تعريف',
  evidence: 'استدلال',
  enumeration: 'تعداد',
  explanation: 'تعليل',
  comparison: 'مقارنة ونظام',
};

export const IMPORTANCE_LABELS = {
  core: 'أساسي',
  high: 'مهم',
  supporting: 'تكميلي',
} as const;

export function getQuestionsByChapter(chapterId: number): CompleteQuestion[] {
  return ALL_QUESTIONS.filter((q) => q.chapterId === chapterId);
}
