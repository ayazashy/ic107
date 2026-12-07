export type QuestionCategory =
  | 'definition'
  | 'evidence'
  | 'enumeration'
  | 'explanation'
  | 'comparison';

export type ImportanceLevel = 'core' | 'high' | 'supporting';

export interface ConceptGroup {
  /** Canonical term and accepted Arabic synonyms/paraphrases */
  terms: string[];
  /** Require negation cue nearby (e.g. 'من غير حاجة إلى فكر وروية') */
  requireNegation?: boolean;
  /** Must NOT be negated (e.g. 'بسهولة ويسر') */
  forbidNegation?: boolean;
}

export interface RubricPoint {
  id: string;
  /** Clear Arabic description of what this criterion checks */
  label: string;
  weight: number;
  /** Concept groups checked within this point */
  concepts: ConceptGroup[];
  /** Optional specific evidence strings (Quranic verse / Hadith) for sequence alignment */
  evidenceTexts?: string[];
}

export interface QuestionRubric {
  points: RubricPoint[];
  /** For "اذكر ثلاثة من..." questions: count only the top N matched points toward 100% */
  minRequiredPoints?: number;
}

export interface McqData {
  /** Optional tailored stem when MCQ phrasing sharpens the challenge */
  stem?: string;
  options: [string, string, string];
  correctIndex: 0 | 1 | 2;
  explanation: string;
  /** Exact past-exam bank source label when stem & 3 options are verbatim from banks */
  bankSource?: string;
  /** All exam sources where this verbatim bank card appeared */
  bankSources?: string[];
}

export interface BankExamQuestion {
  id: string;
  chapterId: number;
  linkedQuestionId?: string;
  bankSource: string;
  bankSources: string[];
  examCodes: string[];
  rawOccurrences: number;
  stem: string;
  options: [string, string, string];
  correctIndex: 0 | 1 | 2;
  explanation: string;
}

export interface EssayQuestion {
  id: string;
  chapterId: number;
  sectionTitle: string;
  pageRef: string;
  category: QuestionCategory;
  importance: ImportanceLevel;
  prompt: string;
  hint: string;
  modelAnswer: string;
  sourceExcerpt?: string;
  rubric: QuestionRubric;
  mcq?: McqData;
}

export type CompleteQuestion = EssayQuestion & { mcq: McqData };

export interface StudyBlock {
  type: 'definition' | 'evidence' | 'points' | 'law' | 'note';
  title: string;
  body?: string;
  items?: string[];
  citation?: string;
}

export interface StudySection {
  id: string;
  title: string;
  pageRef: string;
  blocks: StudyBlock[];
}

export interface ChapterData {
  id: number;
  numberLabel: string;
  title: string;
  objectives: string[];
  pageRange: string;
  sections: StudySection[];
}

export type EvaluationBand =
  | 'excellent'
  | 'very_good'
  | 'good'
  | 'needs_work'
  | 'review';

export interface RubricPointResult {
  pointId: string;
  label: string;
  weight: number;
  score: number; // 0..1
  status: 'matched' | 'partial' | 'missing';
  matchedTerms: string[];
  polarityIssue: boolean;
}

export interface EvaluationResult {
  score: number; // 0..100
  band: EvaluationBand;
  bandLabel: string;
  pointResults: RubricPointResult[];
  feedbackSummary: string;
  wordCount: number;
}
