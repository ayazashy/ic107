import { EssayQuestion, QuestionCategory } from '../../types/ic107';
import { CH1_QUESTIONS } from './ch1';
import { CH2_QUESTIONS } from './ch2';
import { CH3_QUESTIONS } from './ch3';
import { CH4_QUESTIONS } from './ch4';
import { CH5_QUESTIONS } from './ch5';

export const ALL_QUESTIONS: EssayQuestion[] = [
  ...CH1_QUESTIONS,
  ...CH2_QUESTIONS,
  ...CH3_QUESTIONS,
  ...CH4_QUESTIONS,
  ...CH5_QUESTIONS,
];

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

export function getQuestionsByChapter(chapterId: number): EssayQuestion[] {
  return ALL_QUESTIONS.filter((q) => q.chapterId === chapterId);
}

