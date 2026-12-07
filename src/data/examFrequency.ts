/* Auto-generated & verified from KSU IC 107 past exams (1436-1446) */

export type ExamSourceCode =
  | '1436'
  | '1436_1437'
  | 'taj_old'
  | 'taj_2020'
  | '1444_t2'
  | '1444_t3'
  | '1445_t1'
  | '1446_t1';

export type PriorityTier = 1 | 2 | 3 | 4;
export type ChapterPriorityLevel = 'critical' | 'high' | 'medium';

export interface ExamSourceMeta {
  code: ExamSourceCode;
  shortLabel: string;
  fullLabel: string;
  pages: number;
}

export interface PriorityTierMeta {
  tier: PriorityTier;
  title: string;
  shortLabel: string;
  ruleLabel: string;
  highlighterName: string;
  description: string;
}

export interface QuestionFrequencyInfo {
  questionId: string;
  chapterId: number;
  distinctExams: number;
  totalOccurrences: number;
  examCodes: ExamSourceCode[];
  priorityTier: PriorityTier;
  rank: number | null;
}

export interface ChapterPriorityStat {
  chapterId: number;
  totalQuestions: number;
  matchedQuestions: number;
  bankQuestionCount: number;
  rawBankCount: number;
  tier1Count: number;
  tier2Count: number;
  tier3Count: number;
  totalOccurrences: number;
  sharePercent: number;
  priorityLevel: ChapterPriorityLevel;
  priorityLabel: string;
  topFocusTopics: string[];
}

export interface ExamConceptHighlight {
  id: string;
  chapterId: number;
  questionId: string;
  label: string;
  priorityTier: 1 | 2 | 3;
  distinctExams: number;
  totalOccurrences: number;
  examCodes: ExamSourceCode[];
  patterns: string[];
}

export const PAST_EXAM_SOURCES: ExamSourceMeta[] = [
  {
    "code": "1436",
    "shortLabel": "نهائي ١٤٣٦",
    "fullLabel": "الاختبار النهائي الموحد ١٤٣٦هـ (٢٠١٥)",
    "pages": 5
  },
  {
    "code": "1436_1437",
    "shortLabel": "ف١ ١٤٣٦–٣٧",
    "fullLabel": "الاختبار النهائي — الفصل الأول ١٤٣٦–١٤٣٧هـ",
    "pages": 2
  },
  {
    "code": "taj_old",
    "shortLabel": "تجميعات ١٠٧",
    "fullLabel": "تجميعات سلم ١٠٧ الشاملة",
    "pages": 11
  },
  {
    "code": "taj_2020",
    "shortLabel": "تجميعات ٢٠٢٠",
    "fullLabel": "تجميعات سلم ١٠٧ لعام ٢٠٢٠م",
    "pages": 11
  },
  {
    "code": "1444_t2",
    "shortLabel": "ف٢ ١٤٤٤",
    "fullLabel": "الاختبار النهائي — الفصل الثاني ١٤٤٤هـ",
    "pages": 2
  },
  {
    "code": "1444_t3",
    "shortLabel": "ف٣ ١٤٤٤",
    "fullLabel": "الاختبار النهائي — الفصل الثالث ١٤٤٤هـ",
    "pages": 2
  },
  {
    "code": "1445_t1",
    "shortLabel": "ف١ ١٤٤٥",
    "fullLabel": "الاختبار النهائي — الفصل الأول ١٤٤٥هـ",
    "pages": 2
  },
  {
    "code": "1446_t1",
    "shortLabel": "ف١ ١٤٤٦",
    "fullLabel": "الاختبار النهائي المحلول — الفصل الأول ١٤٤٦هـ",
    "pages": 50
  }
];

export const EXAM_SOURCE_BY_CODE: Record<ExamSourceCode, ExamSourceMeta> = Object.fromEntries(
  PAST_EXAM_SOURCES.map((s) => [s.code, s])
) as Record<ExamSourceCode, ExamSourceMeta>;

export const PRIORITY_TIER_META: Record<PriorityTier, PriorityTierMeta> = {
  1: {
    tier: 1,
    title: 'أولوية قصوى — الأكثر تكراراً',
    shortLabel: 'أولوية قصوى',
    ruleLabel: 'مواضع متكررة بكثافة في الاختبارات',
    highlighterName: 'تظليل قرمزي وردي',
    description: 'أسئلة ومفاهيم أساسية ثابتة الحضور في الاختبارات وتشكّل قلب المقرر.',
  },
  2: {
    tier: 2,
    title: 'أولوية عالية — متكرر باستمرار',
    shortLabel: 'أولوية عالية',
    ruleLabel: 'مواضع متكررة في عدة اختبارات',
    highlighterName: 'تظليل كهرماني ذهبي',
    description: 'موضوعات وأدلة ونصوص يتكرر حضورها في الاختبارات الفصلية والنهائية.',
  },
  3: {
    tier: 3,
    title: 'أولوية متوسطة — ورد في الاختبارات',
    shortLabel: 'أولوية متوسطة',
    ruleLabel: 'مواضع سبق ورودها في الاختبارات',
    highlighterName: 'تظليل زمردي فيروزي',
    description: 'مفاهيم سبق طرحها في الاختبارات وتساعد في إغلاق الثغرات التمييزية.',
  },
  4: {
    tier: 4,
    title: 'داعم ومكمّل للمنهج',
    shortLabel: 'داعم للمنهج',
    ruleLabel: 'أسئلة تدريبية شاملة للكتاب',
    highlighterName: 'بدون تظليل اختباري',
    description: 'تفاصيل وشواهد مكملة لتغطية كامل فقرات الكتاب وترسيخ الفهم العام.',
  },
};

export const TOTAL_PAST_EXAM_OCCURRENCES = 446;
export const TOTAL_BANK_RAW_COUNT = 476;
export const TOTAL_BANK_UNIQUE_COUNT = 425;

export const CHAPTER_PRIORITY_STATS: ChapterPriorityStat[] = [
  {
    "chapterId": 1,
    "totalQuestions": 22,
    "matchedQuestions": 11,
    "bankQuestionCount": 39,
    "rawBankCount": 50,
    "tier1Count": 5,
    "tier2Count": 2,
    "tier3Count": 4,
    "totalOccurrences": 41,
    "sharePercent": 9.2,
    "priorityLevel": "critical",
    "priorityLabel": "أولوية قصوى",
    "topFocusTopics": [
      "اشرح الأهداف الأخلاقية للعبادات الإسلامية الكبرى الأربع",
      "عرّف الأخلاق في اللغة وفي الاصطلاح",
      "تؤكد السنة النبوية أن الأخلاق من لوازم الإيمان وثمراته وتؤثر في زيادته..."
    ]
  },
  {
    "chapterId": 2,
    "totalQuestions": 20,
    "matchedQuestions": 12,
    "bankQuestionCount": 30,
    "rawBankCount": 34,
    "tier1Count": 2,
    "tier2Count": 4,
    "tier3Count": 6,
    "totalOccurrences": 33,
    "sharePercent": 7.4,
    "priorityLevel": "high",
    "priorityLabel": "أولوية عالية",
    "topFocusTopics": [
      "اذكر الوسائل الست لعلاج مشكلة البطالة",
      "عرّف المهنة في اللغة وفي الاصطلاح،",
      "اذكر أدلة عمل الأنبياء بالصنائع والمهن"
    ]
  },
  {
    "chapterId": 3,
    "totalQuestions": 20,
    "matchedQuestions": 15,
    "bankQuestionCount": 44,
    "rawBankCount": 51,
    "tier1Count": 5,
    "tier2Count": 5,
    "tier3Count": 5,
    "totalOccurrences": 51,
    "sharePercent": 11.4,
    "priorityLevel": "critical",
    "priorityLabel": "أولوية قصوى",
    "topFocusTopics": [
      "ما العناصر الأربعة التي ينبغي أن يشتمل عليها عقد العمل في الإسلام",
      "عرّف عقد العمل في الفقه الإسلامي، وما حكم صياغة شروط العقد، وما الضابط...",
      "اشرح قاعدة «للوسائل حكم المقاصد» في ضوء الشرط الرابع من شروط المهنة"
    ]
  },
  {
    "chapterId": 4,
    "totalQuestions": 22,
    "matchedQuestions": 13,
    "bankQuestionCount": 36,
    "rawBankCount": 39,
    "tier1Count": 3,
    "tier2Count": 4,
    "tier3Count": 6,
    "totalOccurrences": 32,
    "sharePercent": 7.2,
    "priorityLevel": "high",
    "priorityLabel": "أولوية عالية",
    "topFocusTopics": [
      "أثبت أن الإخلاص يشمل العبادات والمعاملات والعادات جميعاً، مستشهداً...",
      "ما آثار الصدق على أداء العمل والعلاقة بين العاملين، وما جماع الصدق مع...",
      "عدّد أنواع الصدق الخمسة الواردة في الوحدة الرابعة"
    ]
  },
  {
    "chapterId": 5,
    "totalQuestions": 22,
    "matchedQuestions": 15,
    "bankQuestionCount": 36,
    "rawBankCount": 39,
    "tier1Count": 1,
    "tier2Count": 8,
    "tier3Count": 6,
    "totalOccurrences": 38,
    "sharePercent": 8.5,
    "priorityLevel": "high",
    "priorityLabel": "أولوية عالية",
    "topFocusTopics": [
      "كيف حرص كلٌّ من نظام الخدمة المدنية ونظام العمل على تأكيد خُلُق العفاف...",
      "ما حكم هدايا العمال والموظفين التي تُقدَّم تحت غطاء الهدية والإكرامية",
      "ما معنى أن العدل في الإسلام «عدل مطلق»"
    ]
  },
  {
    "chapterId": 6,
    "totalQuestions": 18,
    "matchedQuestions": 10,
    "bankQuestionCount": 25,
    "rawBankCount": 26,
    "tier1Count": 2,
    "tier2Count": 4,
    "tier3Count": 4,
    "totalOccurrences": 24,
    "sharePercent": 5.4,
    "priorityLevel": "high",
    "priorityLabel": "أولوية عالية",
    "topFocusTopics": [
      "عرّف المبادرة في اللغة وفي الاصطلاح،",
      "عدّد الفوائد الثلاث للتعاون في البيئة المهنية واشرح أثرها على الموظفين...",
      "عرّف خُلُق «حُسن التعامل» في الإسلام، وبيّن ضمان استمرارية الالتزام به..."
    ]
  },
  {
    "chapterId": 7,
    "totalQuestions": 18,
    "matchedQuestions": 9,
    "bankQuestionCount": 26,
    "rawBankCount": 28,
    "tier1Count": 2,
    "tier2Count": 3,
    "tier3Count": 4,
    "totalOccurrences": 28,
    "sharePercent": 6.3,
    "priorityLevel": "high",
    "priorityLabel": "أولوية عالية",
    "topFocusTopics": [
      "عدّد الأسباب الأربعة لضعف الإتقان",
      "عرّف الكفاءة لغةً واصطلاحاً، واذكر عناصرها الأساسية الثلاثة.",
      "ما العناصر الثلاثة التي طلبها نبي الله موسى عليه السلام في وزيره هارون..."
    ]
  },
  {
    "chapterId": 8,
    "totalQuestions": 16,
    "matchedQuestions": 9,
    "bankQuestionCount": 32,
    "rawBankCount": 34,
    "tier1Count": 2,
    "tier2Count": 6,
    "tier3Count": 1,
    "totalOccurrences": 34,
    "sharePercent": 7.6,
    "priorityLevel": "high",
    "priorityLabel": "أولوية عالية",
    "topFocusTopics": [
      "عرّف الرقابة في الإسلام، واذكر أخلاقياتها الأربع وأبرز الأجهزة القائمة...",
      "عدّد أخلاقيات التنظيم الإداري الخمس في الإسلام",
      "عرّف التنظيم الإداري وبيّن ضمانة نجاحه الرئيسة، وما المقصود بـ مع..."
    ]
  },
  {
    "chapterId": 9,
    "totalQuestions": 18,
    "matchedQuestions": 12,
    "bankQuestionCount": 37,
    "rawBankCount": 43,
    "tier1Count": 3,
    "tier2Count": 5,
    "tier3Count": 4,
    "totalOccurrences": 41,
    "sharePercent": 9.2,
    "priorityLevel": "critical",
    "priorityLabel": "أولوية قصوى",
    "topFocusTopics": [
      "عدّد الضوابط والضمانات الستة التي وضعها الشرع لصيانة المحتسب عن...",
      "اذكر مهمات الحِسْبَة في كلٍّ من الجانب الديني والجانب المدني",
      "اذكر ثلاثة من أبرز الكتب التراثية التي أُلِّفت خصيصاً في أخلاقيات..."
    ]
  },
  {
    "chapterId": 10,
    "totalQuestions": 18,
    "matchedQuestions": 6,
    "bankQuestionCount": 13,
    "rawBankCount": 13,
    "tier1Count": 0,
    "tier2Count": 1,
    "tier3Count": 5,
    "totalOccurrences": 9,
    "sharePercent": 2.0,
    "priorityLevel": "medium",
    "priorityLabel": "أولوية متوسطة",
    "topFocusTopics": [
      "عدّد ستاً من الجهات والمواثيق المهنية في المملكة العربية السعودية التي...",
      "ما الغاية العامة والوسائل الثلاث التي نصّت عليها المادة الثانية من...",
      "علّل سبب اختيار ميثاق أخلاقيات مهنة التعليم للدراسة في الوحدة العاشرة..."
    ]
  },
  {
    "chapterId": 11,
    "totalQuestions": 18,
    "matchedQuestions": 12,
    "bankQuestionCount": 36,
    "rawBankCount": 42,
    "tier1Count": 4,
    "tier2Count": 5,
    "tier3Count": 3,
    "totalOccurrences": 39,
    "sharePercent": 8.7,
    "priorityLevel": "critical",
    "priorityLabel": "أولوية قصوى",
    "topFocusTopics": [
      "عرّف مفهوم «ثقافة التنفيذ» عند الإداريين، واذكر أربعة من الثمار...",
      "وضّح دور كلٍّ من «تصحيح الفهم الديني والوطني للوظيفة» و«الوسائل...",
      "اشرح أثر كلٍّ من «عدم تطبيق العقوبات» و«تقديم الربح هدفاً رئيساً على..."
    ]
  },
  {
    "chapterId": 12,
    "totalQuestions": 20,
    "matchedQuestions": 17,
    "bankQuestionCount": 71,
    "rawBankCount": 77,
    "tier1Count": 6,
    "tier2Count": 10,
    "tier3Count": 1,
    "totalOccurrences": 76,
    "sharePercent": 17.0,
    "priorityLevel": "critical",
    "priorityLabel": "أولوية قصوى",
    "topFocusTopics": [
      "ينقسم الفساد الإداري إلى أربع مجموعات رئيسة",
      "عرّف الرشوة، واستدل على تحريمها من القرآن والسنة، واذكر دلالة موقف عبد...",
      "عرّف الفساد الإداري في الوظيفة، وبيّن علاقته بمستوى أخلاقيات المهنة..."
    ]
  }
];

export const QUESTION_FREQUENCY_MAP: Record<string, QuestionFrequencyInfo> = {
  "ch12-q02": {
    "questionId": "ch12-q02",
    "chapterId": 12,
    "distinctExams": 7,
    "totalOccurrences": 15,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old",
      "taj_2020",
      "1444_t2",
      "1444_t3",
      "1446_t1"
    ],
    "priorityTier": 1,
    "rank": 1
  },
  "ch12-q06": {
    "questionId": "ch12-q06",
    "chapterId": 12,
    "distinctExams": 7,
    "totalOccurrences": 8,
    "examCodes": [
      "1436",
      "taj_old",
      "taj_2020",
      "1444_t2",
      "1444_t3",
      "1445_t1",
      "1446_t1"
    ],
    "priorityTier": 1,
    "rank": 2
  },
  "ch1-q13": {
    "questionId": "ch1-q13",
    "chapterId": 1,
    "distinctExams": 6,
    "totalOccurrences": 9,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old",
      "taj_2020",
      "1445_t1",
      "1446_t1"
    ],
    "priorityTier": 1,
    "rank": 3
  },
  "ch7-q09": {
    "questionId": "ch7-q09",
    "chapterId": 7,
    "distinctExams": 6,
    "totalOccurrences": 8,
    "examCodes": [
      "1436",
      "taj_old",
      "taj_2020",
      "1444_t2",
      "1444_t3",
      "1446_t1"
    ],
    "priorityTier": 1,
    "rank": 4
  },
  "ch9-q10": {
    "questionId": "ch9-q10",
    "chapterId": 9,
    "distinctExams": 6,
    "totalOccurrences": 8,
    "examCodes": [
      "1436",
      "taj_old",
      "taj_2020",
      "1444_t3",
      "1445_t1",
      "1446_t1"
    ],
    "priorityTier": 1,
    "rank": 5
  },
  "ch2-q12": {
    "questionId": "ch2-q12",
    "chapterId": 2,
    "distinctExams": 6,
    "totalOccurrences": 7,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old",
      "1444_t2",
      "1444_t3",
      "1446_t1"
    ],
    "priorityTier": 1,
    "rank": 6
  },
  "ch12-q01": {
    "questionId": "ch12-q01",
    "chapterId": 12,
    "distinctExams": 6,
    "totalOccurrences": 7,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old",
      "taj_2020",
      "1444_t2",
      "1446_t1"
    ],
    "priorityTier": 1,
    "rank": 7
  },
  "ch1-q01": {
    "questionId": "ch1-q01",
    "chapterId": 1,
    "distinctExams": 6,
    "totalOccurrences": 6,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old",
      "taj_2020",
      "1444_t3",
      "1446_t1"
    ],
    "priorityTier": 1,
    "rank": 8
  },
  "ch2-q01": {
    "questionId": "ch2-q01",
    "chapterId": 2,
    "distinctExams": 5,
    "totalOccurrences": 10,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old",
      "taj_2020",
      "1446_t1"
    ],
    "priorityTier": 1,
    "rank": 9
  },
  "ch3-q09": {
    "questionId": "ch3-q09",
    "chapterId": 3,
    "distinctExams": 5,
    "totalOccurrences": 7,
    "examCodes": [
      "1436",
      "taj_old",
      "taj_2020",
      "1444_t3",
      "1446_t1"
    ],
    "priorityTier": 1,
    "rank": 10
  },
  "ch7-q01": {
    "questionId": "ch7-q01",
    "chapterId": 7,
    "distinctExams": 5,
    "totalOccurrences": 7,
    "examCodes": [
      "1436",
      "taj_old",
      "taj_2020",
      "1445_t1",
      "1446_t1"
    ],
    "priorityTier": 1,
    "rank": 11
  },
  "ch1-q11": {
    "questionId": "ch1-q11",
    "chapterId": 1,
    "distinctExams": 5,
    "totalOccurrences": 6,
    "examCodes": [
      "1436_1437",
      "taj_old",
      "taj_2020",
      "1444_t2",
      "1445_t1"
    ],
    "priorityTier": 1,
    "rank": 12
  },
  "ch3-q07": {
    "questionId": "ch3-q07",
    "chapterId": 3,
    "distinctExams": 5,
    "totalOccurrences": 6,
    "examCodes": [
      "1436_1437",
      "taj_2020",
      "1444_t2",
      "1445_t1",
      "1446_t1"
    ],
    "priorityTier": 1,
    "rank": 13
  },
  "ch3-q12": {
    "questionId": "ch3-q12",
    "chapterId": 3,
    "distinctExams": 5,
    "totalOccurrences": 6,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old",
      "taj_2020",
      "1446_t1"
    ],
    "priorityTier": 1,
    "rank": 14
  },
  "ch9-q12": {
    "questionId": "ch9-q12",
    "chapterId": 9,
    "distinctExams": 5,
    "totalOccurrences": 6,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old",
      "taj_2020",
      "1444_t3"
    ],
    "priorityTier": 1,
    "rank": 16
  },
  "ch11-q01": {
    "questionId": "ch11-q01",
    "chapterId": 11,
    "distinctExams": 5,
    "totalOccurrences": 6,
    "examCodes": [
      "1436",
      "taj_old",
      "taj_2020",
      "1445_t1",
      "1446_t1"
    ],
    "priorityTier": 1,
    "rank": 15
  },
  "ch11-q10": {
    "questionId": "ch11-q10",
    "chapterId": 11,
    "distinctExams": 5,
    "totalOccurrences": 6,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old",
      "taj_2020",
      "1444_t3"
    ],
    "priorityTier": 1,
    "rank": 17
  },
  "ch1-q08": {
    "questionId": "ch1-q08",
    "chapterId": 1,
    "distinctExams": 5,
    "totalOccurrences": 5,
    "examCodes": [
      "1436_1437",
      "taj_2020",
      "1444_t2",
      "1444_t3",
      "1446_t1"
    ],
    "priorityTier": 1,
    "rank": 18
  },
  "ch4-q09": {
    "questionId": "ch4-q09",
    "chapterId": 4,
    "distinctExams": 5,
    "totalOccurrences": 5,
    "examCodes": [
      "1436",
      "taj_old",
      "taj_2020",
      "1444_t3",
      "1446_t1"
    ],
    "priorityTier": 1,
    "rank": 19
  },
  "ch4-q17": {
    "questionId": "ch4-q17",
    "chapterId": 4,
    "distinctExams": 5,
    "totalOccurrences": 5,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old",
      "taj_2020",
      "1444_t3"
    ],
    "priorityTier": 1,
    "rank": 22
  },
  "ch6-q10": {
    "questionId": "ch6-q10",
    "chapterId": 6,
    "distinctExams": 5,
    "totalOccurrences": 5,
    "examCodes": [
      "1436",
      "taj_old",
      "taj_2020",
      "1444_t3",
      "1446_t1"
    ],
    "priorityTier": 1,
    "rank": 20
  },
  "ch12-q08": {
    "questionId": "ch12-q08",
    "chapterId": 12,
    "distinctExams": 5,
    "totalOccurrences": 5,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old",
      "taj_2020",
      "1444_t3"
    ],
    "priorityTier": 1,
    "rank": 21
  },
  "ch12-q15": {
    "questionId": "ch12-q15",
    "chapterId": 12,
    "distinctExams": 5,
    "totalOccurrences": 5,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old",
      "taj_2020",
      "1444_t3"
    ],
    "priorityTier": 1,
    "rank": 23
  },
  "ch3-q05": {
    "questionId": "ch3-q05",
    "chapterId": 3,
    "distinctExams": 4,
    "totalOccurrences": 7,
    "examCodes": [
      "taj_2020",
      "1444_t3",
      "1445_t1",
      "1446_t1"
    ],
    "priorityTier": 1,
    "rank": 24
  },
  "ch11-q16": {
    "questionId": "ch11-q16",
    "chapterId": 11,
    "distinctExams": 4,
    "totalOccurrences": 6,
    "examCodes": [
      "1436",
      "taj_old",
      "1445_t1",
      "1446_t1"
    ],
    "priorityTier": 1,
    "rank": 25
  },
  "ch4-q14": {
    "questionId": "ch4-q14",
    "chapterId": 4,
    "distinctExams": 4,
    "totalOccurrences": 5,
    "examCodes": [
      "taj_2020",
      "1444_t2",
      "1445_t1",
      "1446_t1"
    ],
    "priorityTier": 1,
    "rank": 26
  },
  "ch5-q13": {
    "questionId": "ch5-q13",
    "chapterId": 5,
    "distinctExams": 4,
    "totalOccurrences": 5,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old",
      "taj_2020"
    ],
    "priorityTier": 1,
    "rank": 28
  },
  "ch8-q07": {
    "questionId": "ch8-q07",
    "chapterId": 8,
    "distinctExams": 4,
    "totalOccurrences": 5,
    "examCodes": [
      "taj_2020",
      "1444_t2",
      "1444_t3",
      "1446_t1"
    ],
    "priorityTier": 1,
    "rank": 27
  },
  "ch9-q02": {
    "questionId": "ch9-q02",
    "chapterId": 9,
    "distinctExams": 4,
    "totalOccurrences": 5,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old",
      "1444_t2"
    ],
    "priorityTier": 1,
    "rank": 29
  },
  "ch1-q05": {
    "questionId": "ch1-q05",
    "chapterId": 1,
    "distinctExams": 4,
    "totalOccurrences": 4,
    "examCodes": [
      "1436",
      "taj_old",
      "taj_2020",
      "1446_t1"
    ],
    "priorityTier": 1,
    "rank": 30
  },
  "ch3-q15": {
    "questionId": "ch3-q15",
    "chapterId": 3,
    "distinctExams": 4,
    "totalOccurrences": 4,
    "examCodes": [
      "1436",
      "taj_old",
      "taj_2020",
      "1444_t2"
    ],
    "priorityTier": 1,
    "rank": 31
  },
  "ch6-q09": {
    "questionId": "ch6-q09",
    "chapterId": 6,
    "distinctExams": 4,
    "totalOccurrences": 4,
    "examCodes": [
      "taj_2020",
      "1444_t2",
      "1444_t3",
      "1446_t1"
    ],
    "priorityTier": 1,
    "rank": 32
  },
  "ch8-q05": {
    "questionId": "ch8-q05",
    "chapterId": 8,
    "distinctExams": 4,
    "totalOccurrences": 4,
    "examCodes": [
      "taj_2020",
      "1444_t2",
      "1445_t1",
      "1446_t1"
    ],
    "priorityTier": 1,
    "rank": 33
  },
  "ch11-q02": {
    "questionId": "ch11-q02",
    "chapterId": 11,
    "distinctExams": 4,
    "totalOccurrences": 4,
    "examCodes": [
      "1436_1437",
      "taj_2020",
      "1444_t2",
      "1446_t1"
    ],
    "priorityTier": 1,
    "rank": 34
  },
  "ch12-q04": {
    "questionId": "ch12-q04",
    "chapterId": 12,
    "distinctExams": 4,
    "totalOccurrences": 4,
    "examCodes": [
      "1436_1437",
      "taj_old",
      "taj_2020",
      "1444_t2"
    ],
    "priorityTier": 1,
    "rank": 35
  },
  "ch8-q04": {
    "questionId": "ch8-q04",
    "chapterId": 8,
    "distinctExams": 3,
    "totalOccurrences": 8,
    "examCodes": [
      "taj_2020",
      "1445_t1",
      "1446_t1"
    ],
    "priorityTier": 2,
    "rank": 36
  },
  "ch12-q13": {
    "questionId": "ch12-q13",
    "chapterId": 12,
    "distinctExams": 3,
    "totalOccurrences": 7,
    "examCodes": [
      "1436_1437",
      "taj_2020",
      "1445_t1"
    ],
    "priorityTier": 2,
    "rank": 37
  },
  "ch9-q05": {
    "questionId": "ch9-q05",
    "chapterId": 9,
    "distinctExams": 3,
    "totalOccurrences": 6,
    "examCodes": [
      "taj_2020",
      "1445_t1",
      "1446_t1"
    ],
    "priorityTier": 2,
    "rank": 38
  },
  "ch3-q03": {
    "questionId": "ch3-q03",
    "chapterId": 3,
    "distinctExams": 3,
    "totalOccurrences": 5,
    "examCodes": [
      "1436_1437",
      "taj_2020",
      "1444_t3"
    ],
    "priorityTier": 2,
    "rank": 39
  },
  "ch1-q14": {
    "questionId": "ch1-q14",
    "chapterId": 1,
    "distinctExams": 3,
    "totalOccurrences": 4,
    "examCodes": [
      "taj_2020",
      "1444_t2",
      "1444_t3"
    ],
    "priorityTier": 2,
    "rank": 47
  },
  "ch5-q11": {
    "questionId": "ch5-q11",
    "chapterId": 5,
    "distinctExams": 3,
    "totalOccurrences": 4,
    "examCodes": [
      "taj_2020",
      "1445_t1",
      "1446_t1"
    ],
    "priorityTier": 2,
    "rank": 40
  },
  "ch5-q15": {
    "questionId": "ch5-q15",
    "chapterId": 5,
    "distinctExams": 3,
    "totalOccurrences": 4,
    "examCodes": [
      "taj_2020",
      "1444_t3",
      "1445_t1"
    ],
    "priorityTier": 2,
    "rank": 41
  },
  "ch6-q01": {
    "questionId": "ch6-q01",
    "chapterId": 6,
    "distinctExams": 3,
    "totalOccurrences": 4,
    "examCodes": [
      "taj_2020",
      "1444_t3",
      "1446_t1"
    ],
    "priorityTier": 2,
    "rank": 42
  },
  "ch7-q02": {
    "questionId": "ch7-q02",
    "chapterId": 7,
    "distinctExams": 3,
    "totalOccurrences": 4,
    "examCodes": [
      "taj_old",
      "1445_t1",
      "1446_t1"
    ],
    "priorityTier": 2,
    "rank": 43
  },
  "ch8-q02": {
    "questionId": "ch8-q02",
    "chapterId": 8,
    "distinctExams": 3,
    "totalOccurrences": 4,
    "examCodes": [
      "taj_2020",
      "1445_t1",
      "1446_t1"
    ],
    "priorityTier": 2,
    "rank": 44
  },
  "ch11-q05": {
    "questionId": "ch11-q05",
    "chapterId": 11,
    "distinctExams": 3,
    "totalOccurrences": 4,
    "examCodes": [
      "1436_1437",
      "1444_t2",
      "1446_t1"
    ],
    "priorityTier": 2,
    "rank": 45
  },
  "ch12-q18": {
    "questionId": "ch12-q18",
    "chapterId": 12,
    "distinctExams": 3,
    "totalOccurrences": 4,
    "examCodes": [
      "taj_2020",
      "1444_t3",
      "1445_t1"
    ],
    "priorityTier": 2,
    "rank": 46
  },
  "ch1-q15": {
    "questionId": "ch1-q15",
    "chapterId": 1,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "taj_old",
      "1444_t3",
      "1445_t1"
    ],
    "priorityTier": 2,
    "rank": 48
  },
  "ch2-q07": {
    "questionId": "ch2-q07",
    "chapterId": 2,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "1436",
      "taj_old",
      "1446_t1"
    ],
    "priorityTier": 2,
    "rank": 49
  },
  "ch2-q09": {
    "questionId": "ch2-q09",
    "chapterId": 2,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "taj_old",
      "taj_2020",
      "1445_t1"
    ],
    "priorityTier": 2,
    "rank": 50
  },
  "ch3-q16": {
    "questionId": "ch3-q16",
    "chapterId": 3,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "1436_1437",
      "taj_2020",
      "1444_t2"
    ],
    "priorityTier": 2,
    "rank": 62
  },
  "ch4-q05": {
    "questionId": "ch4-q05",
    "chapterId": 4,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "taj_2020",
      "1445_t1",
      "1446_t1"
    ],
    "priorityTier": 2,
    "rank": 51
  },
  "ch4-q12": {
    "questionId": "ch4-q12",
    "chapterId": 4,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "1436_1437",
      "1444_t3",
      "1446_t1"
    ],
    "priorityTier": 2,
    "rank": 52
  },
  "ch5-q12": {
    "questionId": "ch5-q12",
    "chapterId": 5,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "1436",
      "taj_2020",
      "1444_t2"
    ],
    "priorityTier": 2,
    "rank": 53
  },
  "ch6-q14": {
    "questionId": "ch6-q14",
    "chapterId": 6,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "taj_2020",
      "1444_t2",
      "1444_t3"
    ],
    "priorityTier": 2,
    "rank": 54
  },
  "ch7-q06": {
    "questionId": "ch7-q06",
    "chapterId": 7,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "1444_t3",
      "1445_t1",
      "1446_t1"
    ],
    "priorityTier": 2,
    "rank": 55
  },
  "ch8-q03": {
    "questionId": "ch8-q03",
    "chapterId": 8,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "taj_2020",
      "1444_t2",
      "1446_t1"
    ],
    "priorityTier": 2,
    "rank": 56
  },
  "ch9-q04": {
    "questionId": "ch9-q04",
    "chapterId": 9,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "1436",
      "taj_old",
      "1444_t2"
    ],
    "priorityTier": 2,
    "rank": 63
  },
  "ch9-q06": {
    "questionId": "ch9-q06",
    "chapterId": 9,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "1436",
      "taj_old",
      "1446_t1"
    ],
    "priorityTier": 2,
    "rank": 57
  },
  "ch11-q03": {
    "questionId": "ch11-q03",
    "chapterId": 11,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old"
    ],
    "priorityTier": 2,
    "rank": 58
  },
  "ch11-q09": {
    "questionId": "ch11-q09",
    "chapterId": 11,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "1436",
      "taj_old",
      "1444_t3"
    ],
    "priorityTier": 2,
    "rank": 59
  },
  "ch12-q12": {
    "questionId": "ch12-q12",
    "chapterId": 12,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "1436",
      "taj_2020",
      "1445_t1"
    ],
    "priorityTier": 2,
    "rank": 60
  },
  "ch12-q16": {
    "questionId": "ch12-q16",
    "chapterId": 12,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "1436",
      "taj_2020",
      "1446_t1"
    ],
    "priorityTier": 2,
    "rank": 61
  },
  "ch5-q09": {
    "questionId": "ch5-q09",
    "chapterId": 5,
    "distinctExams": 2,
    "totalOccurrences": 4,
    "examCodes": [
      "taj_old",
      "taj_2020"
    ],
    "priorityTier": 2,
    "rank": 64
  },
  "ch8-q06": {
    "questionId": "ch8-q06",
    "chapterId": 8,
    "distinctExams": 2,
    "totalOccurrences": 4,
    "examCodes": [
      "taj_2020",
      "1444_t2"
    ],
    "priorityTier": 2,
    "rank": 65
  },
  "ch3-q01": {
    "questionId": "ch3-q01",
    "chapterId": 3,
    "distinctExams": 2,
    "totalOccurrences": 3,
    "examCodes": [
      "taj_2020",
      "1445_t1"
    ],
    "priorityTier": 2,
    "rank": 66
  },
  "ch3-q11": {
    "questionId": "ch3-q11",
    "chapterId": 3,
    "distinctExams": 2,
    "totalOccurrences": 3,
    "examCodes": [
      "1436_1437",
      "1444_t3"
    ],
    "priorityTier": 2,
    "rank": 72
  },
  "ch4-q06": {
    "questionId": "ch4-q06",
    "chapterId": 4,
    "distinctExams": 2,
    "totalOccurrences": 3,
    "examCodes": [
      "taj_2020",
      "1444_t3"
    ],
    "priorityTier": 2,
    "rank": 67
  },
  "ch5-q02": {
    "questionId": "ch5-q02",
    "chapterId": 5,
    "distinctExams": 2,
    "totalOccurrences": 3,
    "examCodes": [
      "taj_2020",
      "1445_t1"
    ],
    "priorityTier": 2,
    "rank": 68
  },
  "ch5-q05": {
    "questionId": "ch5-q05",
    "chapterId": 5,
    "distinctExams": 2,
    "totalOccurrences": 3,
    "examCodes": [
      "taj_2020",
      "1444_t3"
    ],
    "priorityTier": 2,
    "rank": 69
  },
  "ch8-q01": {
    "questionId": "ch8-q01",
    "chapterId": 8,
    "distinctExams": 2,
    "totalOccurrences": 3,
    "examCodes": [
      "taj_2020",
      "1444_t2"
    ],
    "priorityTier": 2,
    "rank": 70
  },
  "ch9-q01": {
    "questionId": "ch9-q01",
    "chapterId": 9,
    "distinctExams": 2,
    "totalOccurrences": 3,
    "examCodes": [
      "taj_2020",
      "1446_t1"
    ],
    "priorityTier": 2,
    "rank": 73
  },
  "ch10-q10": {
    "questionId": "ch10-q10",
    "chapterId": 10,
    "distinctExams": 2,
    "totalOccurrences": 3,
    "examCodes": [
      "taj_old",
      "taj_2020"
    ],
    "priorityTier": 2,
    "rank": 71
  },
  "ch12-q03": {
    "questionId": "ch12-q03",
    "chapterId": 12,
    "distinctExams": 2,
    "totalOccurrences": 3,
    "examCodes": [
      "taj_2020",
      "1444_t2"
    ],
    "priorityTier": 2,
    "rank": 74
  },
  "ch12-q09": {
    "questionId": "ch12-q09",
    "chapterId": 12,
    "distinctExams": 2,
    "totalOccurrences": 3,
    "examCodes": [
      "taj_2020",
      "1444_t2"
    ],
    "priorityTier": 2,
    "rank": 75
  },
  "ch2-q14": {
    "questionId": "ch2-q14",
    "chapterId": 2,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "taj_2020",
      "1444_t2"
    ],
    "priorityTier": 2,
    "rank": 85
  },
  "ch2-q17": {
    "questionId": "ch2-q17",
    "chapterId": 2,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "taj_2020",
      "1445_t1"
    ],
    "priorityTier": 2,
    "rank": 86
  },
  "ch3-q06": {
    "questionId": "ch3-q06",
    "chapterId": 3,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "1436_1437",
      "taj_2020"
    ],
    "priorityTier": 2,
    "rank": 87
  },
  "ch4-q01": {
    "questionId": "ch4-q01",
    "chapterId": 4,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "taj_2020",
      "1446_t1"
    ],
    "priorityTier": 2,
    "rank": 76
  },
  "ch5-q03": {
    "questionId": "ch5-q03",
    "chapterId": 5,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "taj_2020",
      "1444_t2"
    ],
    "priorityTier": 2,
    "rank": 77
  },
  "ch5-q06": {
    "questionId": "ch5-q06",
    "chapterId": 5,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "1436",
      "taj_old"
    ],
    "priorityTier": 2,
    "rank": 78
  },
  "ch6-q03": {
    "questionId": "ch6-q03",
    "chapterId": 6,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "taj_2020",
      "1444_t3"
    ],
    "priorityTier": 2,
    "rank": 88
  },
  "ch6-q05": {
    "questionId": "ch6-q05",
    "chapterId": 6,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "1436_1437",
      "1444_t2"
    ],
    "priorityTier": 2,
    "rank": 89
  },
  "ch7-q07": {
    "questionId": "ch7-q07",
    "chapterId": 7,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "taj_2020",
      "1446_t1"
    ],
    "priorityTier": 2,
    "rank": 79
  },
  "ch8-q08": {
    "questionId": "ch8-q08",
    "chapterId": 8,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "taj_2020",
      "1446_t1"
    ],
    "priorityTier": 2,
    "rank": 80
  },
  "ch9-q08": {
    "questionId": "ch9-q08",
    "chapterId": 9,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "1436_1437",
      "taj_2020"
    ],
    "priorityTier": 2,
    "rank": 81
  },
  "ch11-q04": {
    "questionId": "ch11-q04",
    "chapterId": 11,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "taj_old",
      "taj_2020"
    ],
    "priorityTier": 2,
    "rank": 82
  },
  "ch11-q07": {
    "questionId": "ch11-q07",
    "chapterId": 11,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "1436_1437",
      "taj_2020"
    ],
    "priorityTier": 2,
    "rank": 83
  },
  "ch12-q07": {
    "questionId": "ch12-q07",
    "chapterId": 12,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "taj_2020",
      "1444_t2"
    ],
    "priorityTier": 2,
    "rank": 90
  },
  "ch12-q10": {
    "questionId": "ch12-q10",
    "chapterId": 12,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "taj_2020",
      "1446_t1"
    ],
    "priorityTier": 2,
    "rank": 84
  },
  "ch12-q14": {
    "questionId": "ch12-q14",
    "chapterId": 12,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "1444_t2",
      "1445_t1"
    ],
    "priorityTier": 2,
    "rank": 91
  },
  "ch12-q20": {
    "questionId": "ch12-q20",
    "chapterId": 12,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "taj_2020",
      "1445_t1"
    ],
    "priorityTier": 2,
    "rank": 92
  },
  "ch5-q10": {
    "questionId": "ch5-q10",
    "chapterId": 5,
    "distinctExams": 1,
    "totalOccurrences": 2,
    "examCodes": [
      "taj_2020"
    ],
    "priorityTier": 3,
    "rank": 96
  },
  "ch5-q17": {
    "questionId": "ch5-q17",
    "chapterId": 5,
    "distinctExams": 1,
    "totalOccurrences": 2,
    "examCodes": [
      "1446_t1"
    ],
    "priorityTier": 3,
    "rank": 93
  },
  "ch9-q13": {
    "questionId": "ch9-q13",
    "chapterId": 9,
    "distinctExams": 1,
    "totalOccurrences": 2,
    "examCodes": [
      "taj_2020"
    ],
    "priorityTier": 3,
    "rank": 94
  },
  "ch10-q04": {
    "questionId": "ch10-q04",
    "chapterId": 10,
    "distinctExams": 1,
    "totalOccurrences": 2,
    "examCodes": [
      "taj_2020"
    ],
    "priorityTier": 3,
    "rank": 95
  },
  "ch1-q04": {
    "questionId": "ch1-q04",
    "chapterId": 1,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "priorityTier": 3,
    "rank": 97
  },
  "ch1-q07": {
    "questionId": "ch1-q07",
    "chapterId": 1,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1444_t2"
    ],
    "priorityTier": 3,
    "rank": 113
  },
  "ch1-q12": {
    "questionId": "ch1-q12",
    "chapterId": 1,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1444_t3"
    ],
    "priorityTier": 3,
    "rank": 114
  },
  "ch1-q20": {
    "questionId": "ch1-q20",
    "chapterId": 1,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1446_t1"
    ],
    "priorityTier": 3,
    "rank": 115
  },
  "ch2-q04": {
    "questionId": "ch2-q04",
    "chapterId": 2,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "priorityTier": 3,
    "rank": 116
  },
  "ch2-q06": {
    "questionId": "ch2-q06",
    "chapterId": 2,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_old"
    ],
    "priorityTier": 3,
    "rank": 117
  },
  "ch2-q08": {
    "questionId": "ch2-q08",
    "chapterId": 2,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1444_t2"
    ],
    "priorityTier": 3,
    "rank": 98
  },
  "ch2-q10": {
    "questionId": "ch2-q10",
    "chapterId": 2,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "priorityTier": 3,
    "rank": 118
  },
  "ch2-q16": {
    "questionId": "ch2-q16",
    "chapterId": 2,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1444_t2"
    ],
    "priorityTier": 3,
    "rank": 119
  },
  "ch2-q18": {
    "questionId": "ch2-q18",
    "chapterId": 2,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1436_1437"
    ],
    "priorityTier": 3,
    "rank": 120
  },
  "ch3-q02": {
    "questionId": "ch3-q02",
    "chapterId": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1444_t3"
    ],
    "priorityTier": 3,
    "rank": 99
  },
  "ch3-q04": {
    "questionId": "ch3-q04",
    "chapterId": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1444_t2"
    ],
    "priorityTier": 3,
    "rank": 121
  },
  "ch3-q13": {
    "questionId": "ch3-q13",
    "chapterId": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "priorityTier": 3,
    "rank": 100
  },
  "ch3-q17": {
    "questionId": "ch3-q17",
    "chapterId": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "priorityTier": 3,
    "rank": 122
  },
  "ch3-q18": {
    "questionId": "ch3-q18",
    "chapterId": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "priorityTier": 3,
    "rank": 123
  },
  "ch4-q02": {
    "questionId": "ch4-q02",
    "chapterId": 4,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "priorityTier": 3,
    "rank": 101
  },
  "ch4-q07": {
    "questionId": "ch4-q07",
    "chapterId": 4,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "priorityTier": 3,
    "rank": 124
  },
  "ch4-q08": {
    "questionId": "ch4-q08",
    "chapterId": 4,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1444_t2"
    ],
    "priorityTier": 3,
    "rank": 125
  },
  "ch4-q13": {
    "questionId": "ch4-q13",
    "chapterId": 4,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "priorityTier": 3,
    "rank": 102
  },
  "ch4-q15": {
    "questionId": "ch4-q15",
    "chapterId": 4,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "priorityTier": 3,
    "rank": 126
  },
  "ch4-q19": {
    "questionId": "ch4-q19",
    "chapterId": 4,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "priorityTier": 3,
    "rank": 127
  },
  "ch5-q07": {
    "questionId": "ch5-q07",
    "chapterId": 5,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1445_t1"
    ],
    "priorityTier": 3,
    "rank": 103
  },
  "ch5-q14": {
    "questionId": "ch5-q14",
    "chapterId": 5,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "priorityTier": 3,
    "rank": 104
  },
  "ch5-q18": {
    "questionId": "ch5-q18",
    "chapterId": 5,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "priorityTier": 3,
    "rank": 128
  },
  "ch5-q20": {
    "questionId": "ch5-q20",
    "chapterId": 5,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1444_t3"
    ],
    "priorityTier": 3,
    "rank": 129
  },
  "ch6-q06": {
    "questionId": "ch6-q06",
    "chapterId": 6,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "priorityTier": 3,
    "rank": 105
  },
  "ch6-q07": {
    "questionId": "ch6-q07",
    "chapterId": 6,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "priorityTier": 3,
    "rank": 130
  },
  "ch6-q12": {
    "questionId": "ch6-q12",
    "chapterId": 6,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "priorityTier": 3,
    "rank": 106
  },
  "ch6-q17": {
    "questionId": "ch6-q17",
    "chapterId": 6,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "priorityTier": 3,
    "rank": 131
  },
  "ch7-q03": {
    "questionId": "ch7-q03",
    "chapterId": 7,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1445_t1"
    ],
    "priorityTier": 3,
    "rank": 107
  },
  "ch7-q04": {
    "questionId": "ch7-q04",
    "chapterId": 7,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1444_t3"
    ],
    "priorityTier": 3,
    "rank": 132
  },
  "ch7-q11": {
    "questionId": "ch7-q11",
    "chapterId": 7,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1444_t2"
    ],
    "priorityTier": 3,
    "rank": 133
  },
  "ch7-q18": {
    "questionId": "ch7-q18",
    "chapterId": 7,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1445_t1"
    ],
    "priorityTier": 3,
    "rank": 134
  },
  "ch8-q13": {
    "questionId": "ch8-q13",
    "chapterId": 8,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "priorityTier": 3,
    "rank": 135
  },
  "ch9-q03": {
    "questionId": "ch9-q03",
    "chapterId": 9,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1444_t3"
    ],
    "priorityTier": 3,
    "rank": 108
  },
  "ch9-q07": {
    "questionId": "ch9-q07",
    "chapterId": 9,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1445_t1"
    ],
    "priorityTier": 3,
    "rank": 136
  },
  "ch9-q09": {
    "questionId": "ch9-q09",
    "chapterId": 9,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1444_t2"
    ],
    "priorityTier": 3,
    "rank": 109
  },
  "ch10-q01": {
    "questionId": "ch10-q01",
    "chapterId": 10,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "priorityTier": 3,
    "rank": 110
  },
  "ch10-q09": {
    "questionId": "ch10-q09",
    "chapterId": 10,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "priorityTier": 3,
    "rank": 137
  },
  "ch10-q11": {
    "questionId": "ch10-q11",
    "chapterId": 10,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "priorityTier": 3,
    "rank": 138
  },
  "ch10-q16": {
    "questionId": "ch10-q16",
    "chapterId": 10,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "priorityTier": 3,
    "rank": 139
  },
  "ch11-q06": {
    "questionId": "ch11-q06",
    "chapterId": 11,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1444_t3"
    ],
    "priorityTier": 3,
    "rank": 111
  },
  "ch11-q08": {
    "questionId": "ch11-q08",
    "chapterId": 11,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1436_1437"
    ],
    "priorityTier": 3,
    "rank": 112
  },
  "ch11-q14": {
    "questionId": "ch11-q14",
    "chapterId": 11,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "priorityTier": 3,
    "rank": 140
  },
  "ch12-q17": {
    "questionId": "ch12-q17",
    "chapterId": 12,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1445_t1"
    ],
    "priorityTier": 3,
    "rank": 141
  },
  "ch1-q02": {
    "questionId": "ch1-q02",
    "chapterId": 1,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch1-q03": {
    "questionId": "ch1-q03",
    "chapterId": 1,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch1-q06": {
    "questionId": "ch1-q06",
    "chapterId": 1,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch1-q09": {
    "questionId": "ch1-q09",
    "chapterId": 1,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch1-q10": {
    "questionId": "ch1-q10",
    "chapterId": 1,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch1-q16": {
    "questionId": "ch1-q16",
    "chapterId": 1,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch1-q17": {
    "questionId": "ch1-q17",
    "chapterId": 1,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch1-q18": {
    "questionId": "ch1-q18",
    "chapterId": 1,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch1-q19": {
    "questionId": "ch1-q19",
    "chapterId": 1,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch1-q21": {
    "questionId": "ch1-q21",
    "chapterId": 1,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch1-q22": {
    "questionId": "ch1-q22",
    "chapterId": 1,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch2-q02": {
    "questionId": "ch2-q02",
    "chapterId": 2,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch2-q03": {
    "questionId": "ch2-q03",
    "chapterId": 2,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch2-q05": {
    "questionId": "ch2-q05",
    "chapterId": 2,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch2-q11": {
    "questionId": "ch2-q11",
    "chapterId": 2,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch2-q13": {
    "questionId": "ch2-q13",
    "chapterId": 2,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch2-q15": {
    "questionId": "ch2-q15",
    "chapterId": 2,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch2-q19": {
    "questionId": "ch2-q19",
    "chapterId": 2,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch2-q20": {
    "questionId": "ch2-q20",
    "chapterId": 2,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch3-q08": {
    "questionId": "ch3-q08",
    "chapterId": 3,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch3-q10": {
    "questionId": "ch3-q10",
    "chapterId": 3,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch3-q14": {
    "questionId": "ch3-q14",
    "chapterId": 3,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch3-q19": {
    "questionId": "ch3-q19",
    "chapterId": 3,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch3-q20": {
    "questionId": "ch3-q20",
    "chapterId": 3,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch4-q03": {
    "questionId": "ch4-q03",
    "chapterId": 4,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch4-q04": {
    "questionId": "ch4-q04",
    "chapterId": 4,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch4-q10": {
    "questionId": "ch4-q10",
    "chapterId": 4,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch4-q11": {
    "questionId": "ch4-q11",
    "chapterId": 4,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch4-q16": {
    "questionId": "ch4-q16",
    "chapterId": 4,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch4-q18": {
    "questionId": "ch4-q18",
    "chapterId": 4,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch4-q20": {
    "questionId": "ch4-q20",
    "chapterId": 4,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch4-q21": {
    "questionId": "ch4-q21",
    "chapterId": 4,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch4-q22": {
    "questionId": "ch4-q22",
    "chapterId": 4,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch5-q01": {
    "questionId": "ch5-q01",
    "chapterId": 5,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch5-q04": {
    "questionId": "ch5-q04",
    "chapterId": 5,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch5-q08": {
    "questionId": "ch5-q08",
    "chapterId": 5,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch5-q16": {
    "questionId": "ch5-q16",
    "chapterId": 5,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch5-q19": {
    "questionId": "ch5-q19",
    "chapterId": 5,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch5-q21": {
    "questionId": "ch5-q21",
    "chapterId": 5,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch5-q22": {
    "questionId": "ch5-q22",
    "chapterId": 5,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch6-q02": {
    "questionId": "ch6-q02",
    "chapterId": 6,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch6-q04": {
    "questionId": "ch6-q04",
    "chapterId": 6,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch6-q08": {
    "questionId": "ch6-q08",
    "chapterId": 6,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch6-q11": {
    "questionId": "ch6-q11",
    "chapterId": 6,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch6-q13": {
    "questionId": "ch6-q13",
    "chapterId": 6,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch6-q15": {
    "questionId": "ch6-q15",
    "chapterId": 6,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch6-q16": {
    "questionId": "ch6-q16",
    "chapterId": 6,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch6-q18": {
    "questionId": "ch6-q18",
    "chapterId": 6,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch7-q05": {
    "questionId": "ch7-q05",
    "chapterId": 7,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch7-q08": {
    "questionId": "ch7-q08",
    "chapterId": 7,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch7-q10": {
    "questionId": "ch7-q10",
    "chapterId": 7,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch7-q12": {
    "questionId": "ch7-q12",
    "chapterId": 7,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch7-q13": {
    "questionId": "ch7-q13",
    "chapterId": 7,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch7-q14": {
    "questionId": "ch7-q14",
    "chapterId": 7,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch7-q15": {
    "questionId": "ch7-q15",
    "chapterId": 7,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch7-q16": {
    "questionId": "ch7-q16",
    "chapterId": 7,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch7-q17": {
    "questionId": "ch7-q17",
    "chapterId": 7,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch8-q09": {
    "questionId": "ch8-q09",
    "chapterId": 8,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch8-q10": {
    "questionId": "ch8-q10",
    "chapterId": 8,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch8-q11": {
    "questionId": "ch8-q11",
    "chapterId": 8,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch8-q12": {
    "questionId": "ch8-q12",
    "chapterId": 8,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch8-q14": {
    "questionId": "ch8-q14",
    "chapterId": 8,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch8-q15": {
    "questionId": "ch8-q15",
    "chapterId": 8,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch8-q16": {
    "questionId": "ch8-q16",
    "chapterId": 8,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch9-q11": {
    "questionId": "ch9-q11",
    "chapterId": 9,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch9-q14": {
    "questionId": "ch9-q14",
    "chapterId": 9,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch9-q15": {
    "questionId": "ch9-q15",
    "chapterId": 9,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch9-q16": {
    "questionId": "ch9-q16",
    "chapterId": 9,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch9-q17": {
    "questionId": "ch9-q17",
    "chapterId": 9,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch9-q18": {
    "questionId": "ch9-q18",
    "chapterId": 9,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch10-q02": {
    "questionId": "ch10-q02",
    "chapterId": 10,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch10-q03": {
    "questionId": "ch10-q03",
    "chapterId": 10,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch10-q05": {
    "questionId": "ch10-q05",
    "chapterId": 10,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch10-q06": {
    "questionId": "ch10-q06",
    "chapterId": 10,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch10-q07": {
    "questionId": "ch10-q07",
    "chapterId": 10,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch10-q08": {
    "questionId": "ch10-q08",
    "chapterId": 10,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch10-q12": {
    "questionId": "ch10-q12",
    "chapterId": 10,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch10-q13": {
    "questionId": "ch10-q13",
    "chapterId": 10,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch10-q14": {
    "questionId": "ch10-q14",
    "chapterId": 10,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch10-q15": {
    "questionId": "ch10-q15",
    "chapterId": 10,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch10-q17": {
    "questionId": "ch10-q17",
    "chapterId": 10,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch10-q18": {
    "questionId": "ch10-q18",
    "chapterId": 10,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch11-q11": {
    "questionId": "ch11-q11",
    "chapterId": 11,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch11-q12": {
    "questionId": "ch11-q12",
    "chapterId": 11,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch11-q13": {
    "questionId": "ch11-q13",
    "chapterId": 11,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch11-q15": {
    "questionId": "ch11-q15",
    "chapterId": 11,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch11-q17": {
    "questionId": "ch11-q17",
    "chapterId": 11,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch11-q18": {
    "questionId": "ch11-q18",
    "chapterId": 11,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch12-q05": {
    "questionId": "ch12-q05",
    "chapterId": 12,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch12-q11": {
    "questionId": "ch12-q11",
    "chapterId": 12,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  },
  "ch12-q19": {
    "questionId": "ch12-q19",
    "chapterId": 12,
    "distinctExams": 0,
    "totalOccurrences": 0,
    "examCodes": [],
    "priorityTier": 4,
    "rank": null
  }
};

export const EXAM_CONCEPT_HIGHLIGHTS: ExamConceptHighlight[] = [
  {
    "id": "hl-ch12-q02",
    "chapterId": 12,
    "questionId": "ch12-q02",
    "label": "ينقسم الفساد الإداري إلى أربع مجموعات رئيسة",
    "priorityTier": 1,
    "distinctExams": 7,
    "totalOccurrences": 15,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old",
      "taj_2020",
      "1444_t2",
      "1444_t3",
      "1446_t1"
    ],
    "patterns": [
      "الانحرافات التنظيمية",
      "الانحرافات السلوكية",
      "الانحرافات الجنائية"
    ]
  },
  {
    "id": "hl-ch12-q06",
    "chapterId": 12,
    "questionId": "ch12-q06",
    "label": "عرّف الرشوة، واستدل على تحريمها من القرآن والسنة، واذكر دلالة موقف عبد...",
    "priorityTier": 1,
    "distinctExams": 7,
    "totalOccurrences": 8,
    "examCodes": [
      "1436",
      "taj_old",
      "taj_2020",
      "1444_t2",
      "1444_t3",
      "1445_t1",
      "1446_t1"
    ],
    "patterns": [
      "تأكلوا أموالكم بينكم بالباطل",
      "ما يعطى للموظف المختص",
      "عبد الله بن رواحة"
    ]
  },
  {
    "id": "hl-ch1-q13",
    "chapterId": 1,
    "questionId": "ch1-q13",
    "label": "اشرح الأهداف الأخلاقية للعبادات الإسلامية الكبرى الأربع",
    "priorityTier": 1,
    "distinctExams": 6,
    "totalOccurrences": 9,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old",
      "taj_2020",
      "1445_t1",
      "1446_t1"
    ],
    "patterns": [
      "فلا رفث ولا فسوق ولا جدال في الحج",
      "خذ من أموالهم صدقة تطهرهم وتزكيهم بها",
      "إن الصلاة تنهى عن الفحشاء والمنكر"
    ]
  },
  {
    "id": "hl-ch7-q09",
    "chapterId": 7,
    "questionId": "ch7-q09",
    "label": "عدّد الأسباب الأربعة لضعف الإتقان",
    "priorityTier": 1,
    "distinctExams": 6,
    "totalOccurrences": 8,
    "examCodes": [
      "1436",
      "taj_old",
      "taj_2020",
      "1444_t2",
      "1444_t3",
      "1446_t1"
    ],
    "patterns": [
      "فهم أصول العمل ومهارات المهنة",
      "عدم النظر إلى قيمة العمل",
      "الرجوع إلى المشرف المباشر"
    ]
  },
  {
    "id": "hl-ch9-q10",
    "chapterId": 9,
    "questionId": "ch9-q10",
    "label": "عدّد الضوابط والضمانات الستة التي وضعها الشرع لصيانة المحتسب عن...",
    "priorityTier": 1,
    "distinctExams": 6,
    "totalOccurrences": 8,
    "examCodes": [
      "1436",
      "taj_old",
      "taj_2020",
      "1444_t3",
      "1445_t1",
      "1446_t1"
    ],
    "patterns": [
      "ألا يؤدي إنكار المنكر إلى منكر أشد",
      "تقديم الأهم على المهم",
      "اتباع الوسائل المشروعة"
    ]
  },
  {
    "id": "hl-ch2-q12",
    "chapterId": 2,
    "questionId": "ch2-q12",
    "label": "اذكر الوسائل الست لعلاج مشكلة البطالة",
    "priorityTier": 1,
    "distinctExams": 6,
    "totalOccurrences": 7,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old",
      "1444_t2",
      "1444_t3",
      "1446_t1"
    ],
    "patterns": [
      "نشر المفهوم الشرعي الصحيح",
      "لا يحتكر إلا خاطئ",
      "الطاقات البشرية والموارد"
    ]
  },
  {
    "id": "hl-ch12-q01",
    "chapterId": 12,
    "questionId": "ch12-q01",
    "label": "عرّف الفساد الإداري في الوظيفة، وبيّن علاقته بمستوى أخلاقيات المهنة...",
    "priorityTier": 1,
    "distinctExams": 6,
    "totalOccurrences": 7,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old",
      "taj_2020",
      "1444_t2",
      "1446_t1"
    ],
    "patterns": [
      "هبوط عن مستوى أخلاقيات المهنة",
      "متاجرة الموظف بالوظيفة",
      "لغير الأهداف النظامية"
    ]
  },
  {
    "id": "hl-ch1-q01",
    "chapterId": 1,
    "questionId": "ch1-q01",
    "label": "عرّف الأخلاق في اللغة وفي الاصطلاح",
    "priorityTier": 1,
    "distinctExams": 6,
    "totalOccurrences": 6,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old",
      "taj_2020",
      "1444_t3",
      "1446_t1"
    ],
    "patterns": [
      "من غير حاجة إلى فكر وروية",
      "تصدر الأفعال بسهولة ويسر",
      "هيئة في النفس راسخة"
    ]
  },
  {
    "id": "hl-ch2-q01",
    "chapterId": 2,
    "questionId": "ch2-q01",
    "label": "عرّف المهنة في اللغة وفي الاصطلاح،",
    "priorityTier": 1,
    "distinctExams": 5,
    "totalOccurrences": 10,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old",
      "taj_2020",
      "1446_t1"
    ],
    "patterns": [
      "نشاط يتخذه الشخص وسيلة للاكتساب",
      "الحذق بالخدمة والعمل",
      "ممارسات تدريبية"
    ]
  },
  {
    "id": "hl-ch3-q09",
    "chapterId": 3,
    "questionId": "ch3-q09",
    "label": "ما العناصر الأربعة التي ينبغي أن يشتمل عليها عقد العمل في الإسلام",
    "priorityTier": 1,
    "distinctExams": 5,
    "totalOccurrences": 7,
    "examCodes": [
      "1436",
      "taj_old",
      "taj_2020",
      "1444_t3",
      "1446_t1"
    ],
    "patterns": [
      "خطرا على حياة العامل",
      "لا ضرر ولا ضرار",
      "تحديد أجرة العمل"
    ]
  },
  {
    "id": "hl-ch7-q01",
    "chapterId": 7,
    "questionId": "ch7-q01",
    "label": "عرّف الكفاءة لغةً واصطلاحاً، واذكر عناصرها الأساسية الثلاثة.",
    "priorityTier": 1,
    "distinctExams": 5,
    "totalOccurrences": 7,
    "examCodes": [
      "1436",
      "taj_old",
      "taj_2020",
      "1445_t1",
      "1446_t1"
    ],
    "patterns": [
      "ولم يكن له كفوا أحد",
      "المعارف والمهارات والخبرة والسلوكيات",
      "المهارات والمعارف والخبرات"
    ]
  },
  {
    "id": "hl-ch1-q11",
    "chapterId": 1,
    "questionId": "ch1-q11",
    "label": "تؤكد السنة النبوية أن الأخلاق من لوازم الإيمان وثمراته وتؤثر في زيادته...",
    "priorityTier": 1,
    "distinctExams": 5,
    "totalOccurrences": 6,
    "examCodes": [
      "1436_1437",
      "taj_old",
      "taj_2020",
      "1444_t2",
      "1445_t1"
    ],
    "patterns": [
      "من كان يؤمن بالله واليوم الآخر فليقل خيرا أو ليصمت",
      "لا يزني الزاني حين يزني وهو مؤمن",
      "لا إيمان لمن لا أمانة له"
    ]
  },
  {
    "id": "hl-ch3-q07",
    "chapterId": 3,
    "questionId": "ch3-q07",
    "label": "عرّف عقد العمل في الفقه الإسلامي، وما حكم صياغة شروط العقد، وما الضابط...",
    "priorityTier": 1,
    "distinctExams": 5,
    "totalOccurrences": 6,
    "examCodes": [
      "1436_1437",
      "taj_2020",
      "1444_t2",
      "1445_t1",
      "1446_t1"
    ],
    "patterns": [
      "من اشترط شرطا ليس في كتاب الله فهو باطل وإن كان مائة شرط",
      "اتفاق بين طرفين",
      "عقود الإجارة"
    ]
  },
  {
    "id": "hl-ch3-q12",
    "chapterId": 3,
    "questionId": "ch3-q12",
    "label": "اشرح قاعدة «للوسائل حكم المقاصد» في ضوء الشرط الرابع من شروط المهنة",
    "priorityTier": 1,
    "distinctExams": 5,
    "totalOccurrences": 6,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old",
      "taj_2020",
      "1446_t1"
    ],
    "patterns": [
      "بيع السلاح لمن يحارب المسلمين",
      "الوسائل لها حكم المقاصد",
      "الضروريات الخمس"
    ]
  },
  {
    "id": "hl-ch9-q12",
    "chapterId": 9,
    "questionId": "ch9-q12",
    "label": "اذكر مهمات الحِسْبَة في كلٍّ من الجانب الديني والجانب المدني",
    "priorityTier": 1,
    "distinctExams": 5,
    "totalOccurrences": 6,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old",
      "taj_2020",
      "1444_t3"
    ],
    "patterns": [
      "النظافة والمظاهر العامة",
      "الأبنية والطرقات",
      "الجمعة والجماعة"
    ]
  },
  {
    "id": "hl-ch11-q01",
    "chapterId": 11,
    "questionId": "ch11-q01",
    "label": "عرّف مفهوم «ثقافة التنفيذ» عند الإداريين، واذكر أربعة من الثمار...",
    "priorityTier": 1,
    "distinctExams": 5,
    "totalOccurrences": 6,
    "examCodes": [
      "1436",
      "taj_old",
      "taj_2020",
      "1445_t1",
      "1446_t1"
    ],
    "patterns": [
      "تحويل المفاهيم والمبادئ والأخلاقيات",
      "إلى نتائج وإنجازات"
    ]
  },
  {
    "id": "hl-ch11-q10",
    "chapterId": 11,
    "questionId": "ch11-q10",
    "label": "وضّح دور كلٍّ من «تصحيح الفهم الديني والوطني للوظيفة» و«الوسائل...",
    "priorityTier": 1,
    "distinctExams": 5,
    "totalOccurrences": 6,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old",
      "taj_2020",
      "1444_t3"
    ],
    "patterns": [
      "الوسائل التثقيفية والإعلامية",
      "إنما الأعمال بالنيات",
      "كتب الإحسان"
    ]
  },
  {
    "id": "hl-ch1-q08",
    "chapterId": 1,
    "questionId": "ch1-q08",
    "label": "عدّد آثار الأخلاق الحسنة على الفرد والمجتمع",
    "priorityTier": 1,
    "distinctExams": 5,
    "totalOccurrences": 5,
    "examCodes": [
      "1436_1437",
      "taj_2020",
      "1444_t2",
      "1444_t3",
      "1446_t1"
    ],
    "patterns": [
      "إنجاز الأعمال وزيادة الإنتاج",
      "كسب المرء رضا الله",
      "مكافحة الجرائم والانحرافات"
    ]
  },
  {
    "id": "hl-ch4-q09",
    "chapterId": 4,
    "questionId": "ch4-q09",
    "label": "أثبت أن الإخلاص يشمل العبادات والمعاملات والعادات جميعاً، مستشهداً...",
    "priorityTier": 1,
    "distinctExams": 5,
    "totalOccurrences": 5,
    "examCodes": [
      "1436",
      "taj_old",
      "taj_2020",
      "1444_t3",
      "1446_t1"
    ],
    "patterns": [
      "قل إن صلاتي ونسكي ومحياي ومماتي لله رب العالمين",
      "تحول العادات والأعمال إلى عبادات",
      "المباحات في صالح أعماله"
    ]
  },
  {
    "id": "hl-ch4-q17",
    "chapterId": 4,
    "questionId": "ch4-q17",
    "label": "ما آثار الصدق على أداء العمل والعلاقة بين العاملين، وما جماع الصدق مع...",
    "priorityTier": 1,
    "distinctExams": 5,
    "totalOccurrences": 5,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old",
      "taj_2020",
      "1444_t3"
    ],
    "patterns": [
      "فلو صدقوا الله لكان خيرا لهم",
      "صدق العزيمة"
    ]
  },
  {
    "id": "hl-ch6-q10",
    "chapterId": 6,
    "questionId": "ch6-q10",
    "label": "عرّف المبادرة في اللغة وفي الاصطلاح،",
    "priorityTier": 1,
    "distinctExams": 5,
    "totalOccurrences": 5,
    "examCodes": [
      "1436",
      "taj_old",
      "taj_2020",
      "1444_t3",
      "1446_t1"
    ],
    "patterns": [
      "اقتراح الأفكار المقبولة والمبادرة بعملها قبل الآخرين",
      "اتخاذ القرار المناسب في الوقت المناسب",
      "كمال الشيء وامتلاؤه"
    ]
  },
  {
    "id": "hl-ch12-q08",
    "chapterId": 12,
    "questionId": "ch12-q08",
    "label": "عرّف الغش في اللغة/الاصطلاح، وبيّن حكمه الشرعي ومفاسده المتعدية...",
    "priorityTier": 1,
    "distinctExams": 5,
    "totalOccurrences": 5,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old",
      "taj_2020",
      "1444_t3"
    ],
    "patterns": [
      "إظهار الشيء على غير حقيقته",
      "من غشنا فليس منا",
      "لا ضرر ولا ضرار"
    ]
  },
  {
    "id": "hl-ch12-q15",
    "chapterId": 12,
    "questionId": "ch12-q15",
    "label": "عرّف «السر» لغةً/اصطلاحاً كما ورد في الوحدة الثانية عشرة، واستدل من...",
    "priorityTier": 1,
    "distinctExams": 5,
    "totalOccurrences": 5,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old",
      "taj_2020",
      "1444_t3"
    ],
    "patterns": [
      "قرائن دالة على طلب الكتمان",
      "العرف يقضي بكتمانه",
      "التفت فهي أمانة"
    ]
  },
  {
    "id": "hl-ch3-q05",
    "chapterId": 3,
    "questionId": "ch3-q05",
    "label": "اذكر أبواب النفع في الوظيفة، ثم وضّح أقسام الضرر الثلاثة التي تحرّم...",
    "priorityTier": 1,
    "distinctExams": 4,
    "totalOccurrences": 7,
    "examCodes": [
      "taj_2020",
      "1444_t3",
      "1445_t1",
      "1446_t1"
    ],
    "patterns": [
      "الإضرار بالجسد والصحة",
      "إفساد أخلاق المجتمع",
      "تشكك في العقيدة"
    ]
  },
  {
    "id": "hl-ch11-q16",
    "chapterId": 11,
    "questionId": "ch11-q16",
    "label": "اشرح أثر كلٍّ من «عدم تطبيق العقوبات» و«تقديم الربح هدفاً رئيساً على...",
    "priorityTier": 1,
    "distinctExams": 4,
    "totalOccurrences": 6,
    "examCodes": [
      "1436",
      "taj_old",
      "1445_t1",
      "1446_t1"
    ],
    "patterns": [
      "عدم تطبيق العقوبات",
      "التركيز على الربح"
    ]
  },
  {
    "id": "hl-ch4-q14",
    "chapterId": 4,
    "questionId": "ch4-q14",
    "label": "عدّد أنواع الصدق الخمسة الواردة في الوحدة الرابعة",
    "priorityTier": 1,
    "distinctExams": 4,
    "totalOccurrences": 5,
    "examCodes": [
      "taj_2020",
      "1444_t2",
      "1445_t1",
      "1446_t1"
    ],
    "patterns": [
      "فاجتنبوا الرجس من الأوثان واجتنبوا قول الزور",
      "نقل الأفكار والآراء العلمية",
      "بورك لهما في بيعهما"
    ]
  },
  {
    "id": "hl-ch5-q13",
    "chapterId": 5,
    "questionId": "ch5-q13",
    "label": "كيف حرص كلٌّ من نظام الخدمة المدنية ونظام العمل على تأكيد خُلُق العفاف...",
    "priorityTier": 1,
    "distinctExams": 4,
    "totalOccurrences": 5,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old",
      "taj_2020"
    ],
    "patterns": [
      "عملا مخلا بالشرف أو الأمانة",
      "فسخ العقد بدون مكافأة",
      "سلوكا سيئا"
    ]
  },
  {
    "id": "hl-ch8-q07",
    "chapterId": 8,
    "questionId": "ch8-q07",
    "label": "عرّف الرقابة في الإسلام، واذكر أخلاقياتها الأربع وأبرز الأجهزة القائمة...",
    "priorityTier": 1,
    "distinctExams": 4,
    "totalOccurrences": 5,
    "examCodes": [
      "taj_2020",
      "1444_t2",
      "1444_t3",
      "1446_t1"
    ],
    "patterns": [
      "بهدف التقويم أو التغيير",
      "استشعار المراقبة الربانية",
      "ديوان المراقبة العامة"
    ]
  },
  {
    "id": "hl-ch9-q02",
    "chapterId": 9,
    "questionId": "ch9-q02",
    "label": "اذكر ثلاثة من أبرز الكتب التراثية التي أُلِّفت خصيصاً في أخلاقيات...",
    "priorityTier": 1,
    "distinctExams": 4,
    "totalOccurrences": 5,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old",
      "1444_t2"
    ],
    "patterns": [
      "الجامع لأخلاق الراوي وآداب السامع",
      "جامع بيان العلم وفضله",
      "تذكرة السامع والمتكلم"
    ]
  },
  {
    "id": "hl-ch1-q05",
    "chapterId": 1,
    "questionId": "ch1-q05",
    "label": "اذكر خمساً من الدلالات التي تدل على أهمية الخُلُق الحسن ومكانته في...",
    "priorityTier": 1,
    "distinctExams": 4,
    "totalOccurrences": 4,
    "examCodes": [
      "1436",
      "taj_old",
      "taj_2020",
      "1446_t1"
    ],
    "patterns": [
      "فلا عليك ما فاتك من الدنيا",
      "أكمل المؤمنين إيمانا أحسنهم خلقا",
      "من خياركم أحسنكم أخلاقا"
    ]
  },
  {
    "id": "hl-ch3-q15",
    "chapterId": 3,
    "questionId": "ch3-q15",
    "label": "عدد أربعة من الضمانات التي نصّ عليها نظام العمل السعودي لاحترام العامل...",
    "priorityTier": 1,
    "distinctExams": 4,
    "totalOccurrences": 4,
    "examCodes": [
      "1436",
      "taj_old",
      "taj_2020",
      "1444_t2"
    ],
    "patterns": [
      "إجازة بأجر كامل في الأعياد",
      "فترة للصلاة والطعام والراحة",
      "ترك العمل دون إشعار"
    ]
  },
  {
    "id": "hl-ch6-q09",
    "chapterId": 6,
    "questionId": "ch6-q09",
    "label": "عدّد الفوائد الثلاث للتعاون في البيئة المهنية واشرح أثرها على الموظفين...",
    "priorityTier": 1,
    "distinctExams": 4,
    "totalOccurrences": 4,
    "examCodes": [
      "taj_2020",
      "1444_t2",
      "1444_t3",
      "1446_t1"
    ],
    "patterns": [
      "خفض المنافسة والصراع غير المنتج",
      "تبادل المعلومات",
      "تحقيق السعادة"
    ]
  },
  {
    "id": "hl-ch8-q05",
    "chapterId": 8,
    "questionId": "ch8-q05",
    "label": "عدّد أخلاقيات التنظيم الإداري الخمس في الإسلام",
    "priorityTier": 1,
    "distinctExams": 4,
    "totalOccurrences": 4,
    "examCodes": [
      "taj_2020",
      "1444_t2",
      "1445_t1",
      "1446_t1"
    ],
    "patterns": [
      "أخذ أيسرهما ما لم يكن إثما",
      "الإصلاح بين المتخاصمين",
      "التعاون والتناصح"
    ]
  },
  {
    "id": "hl-ch11-q02",
    "chapterId": 11,
    "questionId": "ch11-q02",
    "label": "عدّد العقبات الخمس التي تواجه الموظف أو المسؤول في الالتزام بأخلاقيات...",
    "priorityTier": 1,
    "distinctExams": 4,
    "totalOccurrences": 4,
    "examCodes": [
      "1436_1437",
      "taj_2020",
      "1444_t2",
      "1446_t1"
    ],
    "patterns": [
      "فقدان روح التعاون والتفاهم",
      "ضعف الحس الديني والوطني",
      "غياب القدوة الحسنة"
    ]
  },
  {
    "id": "hl-ch12-q04",
    "chapterId": 12,
    "questionId": "ch12-q04",
    "label": "اذكر الوسائل الأربع لعلاج الفساد الإداري مع الاستدلال على ترسيخ القوة...",
    "priorityTier": 1,
    "distinctExams": 4,
    "totalOccurrences": 4,
    "examCodes": [
      "1436_1437",
      "taj_old",
      "taj_2020",
      "1444_t2"
    ],
    "patterns": [
      "أد الأمانة إلى من ائتمنك",
      "الهيئة الوطنية لمكافحة الفساد",
      "الشفافية والنزاهة"
    ]
  },
  {
    "id": "hl-ch8-q04",
    "chapterId": 8,
    "questionId": "ch8-q04",
    "label": "عرّف التنظيم الإداري وبيّن ضمانة نجاحه الرئيسة، وما المقصود بـ مع...",
    "priorityTier": 2,
    "distinctExams": 3,
    "totalOccurrences": 8,
    "examCodes": [
      "taj_2020",
      "1445_t1",
      "1446_t1"
    ],
    "patterns": [
      "العمود الفقري لنجاح الإدارة",
      "ترتيب جهود بشرية جماعية",
      "كتاب الوحي"
    ]
  },
  {
    "id": "hl-ch12-q13",
    "chapterId": 12,
    "questionId": "ch12-q13",
    "label": "ما حكم الشفاعة في الحدود، وما تفصيل فتوى اللجنة الدائمة للبحوث العلمية...",
    "priorityTier": 2,
    "distinctExams": 3,
    "totalOccurrences": 7,
    "examCodes": [
      "1436_1437",
      "taj_2020",
      "1445_t1"
    ],
    "patterns": [
      "لم يترتب عليها ضياع حق",
      "حرمان من هو أولى وأحق",
      "الشفاعة في الحدود"
    ]
  },
  {
    "id": "hl-ch9-q05",
    "chapterId": 9,
    "questionId": "ch9-q05",
    "label": "اذكر أربعة من الكتب التراثية التي عنيت بأخلاقيات مهنة الطب وآداب الطبيب...",
    "priorityTier": 2,
    "distinctExams": 3,
    "totalOccurrences": 6,
    "examCodes": [
      "taj_2020",
      "1445_t1",
      "1446_t1"
    ],
    "patterns": [
      "آداب الأطباء",
      "عيون الأنباء",
      "أدب الطبيب"
    ]
  },
  {
    "id": "hl-ch3-q03",
    "chapterId": 3,
    "questionId": "ch3-q03",
    "label": "اذكر قاعدة شيخ الإسلام ابن تيمية في الفرق بين العبادات والعادات، وبيّن...",
    "priorityTier": 2,
    "distinctExams": 3,
    "totalOccurrences": 5,
    "examCodes": [
      "1436_1437",
      "taj_2020",
      "1444_t3"
    ],
    "patterns": [
      "الأصل في العبادات التوقيف"
    ]
  },
  {
    "id": "hl-ch1-q14",
    "chapterId": 1,
    "questionId": "ch1-q14",
    "label": "وضح ارتباط الأخلاق بمجال السياسة والحكم في الإسلام",
    "priorityTier": 2,
    "distinctExams": 3,
    "totalOccurrences": 4,
    "examCodes": [
      "taj_2020",
      "1444_t2",
      "1444_t3"
    ],
    "patterns": [
      "إن الله يأمركم أن تؤدوا الأمانات",
      "المرأة المخزومية",
      "تحكموا بالعدل"
    ]
  },
  {
    "id": "hl-ch5-q11",
    "chapterId": 5,
    "questionId": "ch5-q11",
    "label": "ما حكم هدايا العمال والموظفين التي تُقدَّم تحت غطاء الهدية والإكرامية",
    "priorityTier": 2,
    "distinctExams": 3,
    "totalOccurrences": 4,
    "examCodes": [
      "taj_2020",
      "1445_t1",
      "1446_t1"
    ],
    "patterns": [
      "فهلا جلس في بيت أبيه أو بيت أمه",
      "هدايا العمال غلول",
      "ابن اللتبية"
    ]
  },
  {
    "id": "hl-ch5-q15",
    "chapterId": 5,
    "questionId": "ch5-q15",
    "label": "ما معنى أن العدل في الإسلام «عدل مطلق»",
    "priorityTier": 2,
    "distinctExams": 3,
    "totalOccurrences": 4,
    "examCodes": [
      "taj_2020",
      "1444_t3",
      "1445_t1"
    ],
    "patterns": [
      "إن المقسطين عند الله على منابر من نور",
      "يعدلون في حكمهم وأهليهم وما ولوا",
      "كونوا قوامين بالقسط شهداء لله"
    ]
  },
  {
    "id": "hl-ch6-q01",
    "chapterId": 6,
    "questionId": "ch6-q01",
    "label": "عرّف خُلُق «حُسن التعامل» في الإسلام، وبيّن ضمان استمرارية الالتزام به...",
    "priorityTier": 2,
    "distinctExams": 3,
    "totalOccurrences": 4,
    "examCodes": [
      "taj_2020",
      "1444_t3",
      "1446_t1"
    ],
    "patterns": [
      "الموقف الحسن الثابت الصادق",
      "يكفل الرفق بالمتعاملين",
      "في سائر المعاملات"
    ]
  },
  {
    "id": "hl-ch7-q02",
    "chapterId": 7,
    "questionId": "ch7-q02",
    "label": "ما العناصر الثلاثة التي طلبها نبي الله موسى عليه السلام في وزيره هارون...",
    "priorityTier": 2,
    "distinctExams": 3,
    "totalOccurrences": 4,
    "examCodes": [
      "taj_old",
      "1445_t1",
      "1446_t1"
    ],
    "patterns": [
      "الفصاحة"
    ]
  },
  {
    "id": "hl-ch8-q02",
    "chapterId": 8,
    "questionId": "ch8-q02",
    "label": "ما الوظائف الأساسية الأربع للإدارة في الإسلام",
    "priorityTier": 2,
    "distinctExams": 3,
    "totalOccurrences": 4,
    "examCodes": [
      "taj_2020",
      "1445_t1",
      "1446_t1"
    ],
    "patterns": [
      "وأعدوا لهم ما استطعتم من قوة",
      "سعد بن أبي وقاص",
      "توكلا على الله"
    ]
  },
  {
    "id": "hl-ch11-q05",
    "chapterId": 11,
    "questionId": "ch11-q05",
    "label": "كيف تترسخ «الرقابة الذاتية» في نفس الموظف، وما الأدلة الشرعية وقصة...",
    "priorityTier": 2,
    "distinctExams": 3,
    "totalOccurrences": 4,
    "examCodes": [
      "1436_1437",
      "1444_t2",
      "1446_t1"
    ],
    "patterns": [
      "أن تعبد الله كأنك تراه",
      "درجة الإحسان",
      "ابن عمر"
    ]
  },
  {
    "id": "hl-ch12-q18",
    "chapterId": 12,
    "questionId": "ch12-q18",
    "label": "وضّح موقف الأنظمة السعودية من إفشاء أسرار العمل وفق المادة خدمة مدنية...",
    "priorityTier": 2,
    "distinctExams": 3,
    "totalOccurrences": 4,
    "examCodes": [
      "taj_2020",
      "1444_t3",
      "1445_t1"
    ],
    "patterns": [
      "أفشى الأسرار الصناعية أو التجارية",
      "الأسرار الفنية والتجارية والصناعية",
      "ولو بعد تركه الخدمة"
    ]
  },
  {
    "id": "hl-ch1-q15",
    "chapterId": 1,
    "questionId": "ch1-q15",
    "label": "بيّن الدعائم الأخلاقية للنشاط الاقتصادي في الإسلام في مجالي و مع الأدلة.",
    "priorityTier": 2,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "taj_old",
      "1444_t3",
      "1445_t1"
    ],
    "patterns": [
      "لا يحتكر إلا خاطئ",
      "الإسراف والتبذير"
    ]
  },
  {
    "id": "hl-ch2-q07",
    "chapterId": 2,
    "questionId": "ch2-q07",
    "label": "اذكر أدلة عمل الأنبياء بالصنائع والمهن",
    "priorityTier": 2,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "1436",
      "taj_old",
      "1446_t1"
    ],
    "patterns": [
      "ما بعث الله نبيا إلا رعى الغنم",
      "أصل في اتخاذ الصنائع والأسباب",
      "وعلمناه صنعة لبوس لكم"
    ]
  },
  {
    "id": "hl-ch2-q09",
    "chapterId": 2,
    "questionId": "ch2-q09",
    "label": "عدد أربعة من مظاهر ترغيب النبي ﷺ في العمل وتكريمه لأصحاب المهن ونهيه عن...",
    "priorityTier": 2,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "taj_old",
      "taj_2020",
      "1445_t1"
    ],
    "patterns": [
      "ما أكل أحد طعاما قط خيرا من أن يأكل من عمل يده",
      "من أعمر أرضا ليست لأحد فهو أحق",
      "خير له من أن يسأل أحدا"
    ]
  },
  {
    "id": "hl-ch3-q16",
    "chapterId": 3,
    "questionId": "ch3-q16",
    "label": "ما العلاقة بين عقد العمل في الفقه الإسلامي وأحكام الغرر والتراضي",
    "priorityTier": 2,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "1436_1437",
      "taj_2020",
      "1444_t2"
    ],
    "patterns": [
      "التراضي"
    ]
  },
  {
    "id": "hl-ch4-q05",
    "chapterId": 4,
    "questionId": "ch4-q05",
    "label": "عرّف الإخلاص لغةً واصطلاحاً.",
    "priorityTier": 2,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "taj_2020",
      "1445_t1",
      "1446_t1"
    ],
    "patterns": [
      "إفراد الله سبحانه بالقصد في الطاعة"
    ]
  },
  {
    "id": "hl-ch4-q12",
    "chapterId": 4,
    "questionId": "ch4-q12",
    "label": "عرّف الصدق في اللغة وفي الاصطلاح،",
    "priorityTier": 2,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "1436_1437",
      "1444_t3",
      "1446_t1"
    ],
    "patterns": [
      "من غير زيادة ولا نقصان",
      "قوة الشيء قولا وغيره",
      "بالفعل أو بالإشارة"
    ]
  },
  {
    "id": "hl-ch5-q12",
    "chapterId": 5,
    "questionId": "ch5-q12",
    "label": "عدّد الوسائل الأربع لإلزام الموظفين بالتعفف",
    "priorityTier": 2,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "1436",
      "taj_2020",
      "1444_t2"
    ],
    "patterns": [
      "لأسيرن في الرعية حولا",
      "سن الأنظمة واللوائح",
      "بث التوعية الشرعية"
    ]
  },
  {
    "id": "hl-ch6-q14",
    "chapterId": 6,
    "questionId": "ch6-q14",
    "label": "عدّد الصور الثلاث للمبادرة عند الموظف",
    "priorityTier": 2,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "taj_2020",
      "1444_t2",
      "1444_t3"
    ],
    "patterns": [
      "المشاركة في صنع القرار",
      "الحلول المبتكرة",
      "الذكاء العاطفي"
    ]
  },
  {
    "id": "hl-ch7-q06",
    "chapterId": 7,
    "questionId": "ch7-q06",
    "label": "ما الأساس الذي نصّت عليه المادة الأولى من نظام الخدمة المدنية لشغل...",
    "priorityTier": 2,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "1444_t3",
      "1445_t1",
      "1446_t1"
    ],
    "patterns": [
      "تقارير دورية عن كل موظف",
      "الكفاءة الفنية والإدارية",
      "الفصل لأسباب تأديبية"
    ]
  },
  {
    "id": "hl-ch8-q03",
    "chapterId": 8,
    "questionId": "ch8-q03",
    "label": "عدّد أخلاقيات التخطيط الإداري الأربع في الإسلام مع الدليل القرآني على...",
    "priorityTier": 2,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "taj_2020",
      "1444_t2",
      "1446_t1"
    ],
    "patterns": [
      "لا يكلف الله نفسا إلا وسعها",
      "الالتزام والوفاء بالوعد",
      "الحكمة ومراعاة الطاقات"
    ]
  },
  {
    "id": "hl-ch9-q04",
    "chapterId": 9,
    "questionId": "ch9-q04",
    "label": "اذكر خمسة من آداب العالم في درسه كما نصّ عليها ابن جماعة في كتابه.",
    "priorityTier": 2,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "1436",
      "taj_old",
      "1444_t2"
    ],
    "patterns": [
      "الغلط تحت اللغط",
      "ملازمة الإنصاف",
      "اعتدال الصوت"
    ]
  },
  {
    "id": "hl-ch9-q06",
    "chapterId": 9,
    "questionId": "ch9-q06",
    "label": "ذكر الطبيب المسلم علي بن رضوان سبع خصال ينبغي أن تجتمع في الطبيب",
    "priorityTier": 2,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "1436",
      "taj_old",
      "1446_t1"
    ],
    "patterns": [
      "علاج الفقراء أكثر من الأغنياء",
      "إبراء المرضى أكثر من الأجرة",
      "لا يبوح بشيء من أمراضهم"
    ]
  },
  {
    "id": "hl-ch11-q03",
    "chapterId": 11,
    "questionId": "ch11-q03",
    "label": "وضّح الفارق الجوهري بين منهج الإسلام وبين النظرية الغربية في تقويم...",
    "priorityTier": 2,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "1436",
      "1436_1437",
      "taj_old"
    ],
    "patterns": [
      "أمور باطنة في القلب وأمور ظاهرة",
      "تغفل الجانب المخبوء",
      "النظرية الغربية"
    ]
  },
  {
    "id": "hl-ch11-q09",
    "chapterId": 11,
    "questionId": "ch11-q09",
    "label": "عرّف «الرضا الوظيفي» واذكر عوامله الرئيسة، ثم بيّن أثر «تطوير مهارات...",
    "priorityTier": 2,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "1436",
      "taj_old",
      "1444_t3"
    ],
    "patterns": [
      "تقبل الفرد لعمله",
      "فيما يتقنه"
    ]
  },
  {
    "id": "hl-ch12-q12",
    "chapterId": 12,
    "questionId": "ch12-q12",
    "label": "عرّف الوساطة السيئة، واذكر الضابط الفاصل بين الشفاعة الحسنة والشفاعة...",
    "priorityTier": 2,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "1436",
      "taj_2020",
      "1445_t1"
    ],
    "patterns": [
      "مساعدة شخص آخر في الحصول على حق ليس مستحقا له",
      "إعفاؤه من حق يجب القيام به",
      "دون ما لم يأذن فيه"
    ]
  },
  {
    "id": "hl-ch12-q16",
    "chapterId": 12,
    "questionId": "ch12-q16",
    "label": "قارن بين معيارَي تمييز الأسرار الرسمية في العمل.",
    "priorityTier": 2,
    "distinctExams": 3,
    "totalOccurrences": 3,
    "examCodes": [
      "1436",
      "taj_2020",
      "1446_t1"
    ],
    "patterns": [
      "السياسية أو الاقتصادية أو العسكرية",
      "المعيار الموضوعي",
      "استفادة الأعداء"
    ]
  },
  {
    "id": "hl-ch5-q09",
    "chapterId": 5,
    "questionId": "ch5-q09",
    "label": "عرّف العفاف لغةً واصطلاحاً، ثم اذكر تقسيم الماوردي لأنواع العفة...",
    "priorityTier": 2,
    "distinctExams": 2,
    "totalOccurrences": 4,
    "examCodes": [
      "taj_old",
      "taj_2020"
    ],
    "patterns": [
      "الكف عن الحرام والسؤال من الناس",
      "العفة عن المحارم",
      "العفة عن المآثم"
    ]
  },
  {
    "id": "hl-ch8-q06",
    "chapterId": 8,
    "questionId": "ch8-q06",
    "label": "عرّف التوجيه الإداري، وعدّد أخلاقياته الخمس في الإدارة الإسلامية مع...",
    "priorityTier": 2,
    "distinctExams": 2,
    "totalOccurrences": 4,
    "examCodes": [
      "taj_2020",
      "1444_t2"
    ],
    "patterns": [
      "إرشاد الموظف إلى أفضل السبل لأداء عمله وتنفيذ القرارات",
      "التثبت والتحقق",
      "اسمعوا وأطيعوا"
    ]
  },
  {
    "id": "hl-ch3-q01",
    "chapterId": 3,
    "questionId": "ch3-q01",
    "label": "عدّد الشروط الخمسة لممارسة المهنة والعمل في الإسلام كما وردت في الوحدة...",
    "priorityTier": 2,
    "distinctExams": 2,
    "totalOccurrences": 3,
    "examCodes": [
      "taj_2020",
      "1445_t1"
    ],
    "patterns": [
      "احترام العامل ومعاملته معاملة لائقة",
      "إبرام العقد والوفاء به",
      "كون العمل مشروعا"
    ]
  },
  {
    "id": "hl-ch3-q11",
    "chapterId": 3,
    "questionId": "ch3-q11",
    "label": "كيف راعى نظام العمل السعودي الوفاء بعقد العمل وسلامة العامل في المواد و...",
    "priorityTier": 2,
    "distinctExams": 2,
    "totalOccurrences": 3,
    "examCodes": [
      "1436_1437",
      "1444_t3"
    ],
    "patterns": [
      "ترك العمل دون سبق إعلان",
      "فسخ العقد دون مكافأة",
      "ثلاثين يوما في السنة"
    ]
  },
  {
    "id": "hl-ch4-q06",
    "chapterId": 4,
    "questionId": "ch4-q06",
    "label": "اذكر شرطَي قبول العمل اللذين بيّنهما الفُضيل بن عياض في تفسير قوله...",
    "priorityTier": 2,
    "distinctExams": 2,
    "totalOccurrences": 3,
    "examCodes": [
      "taj_2020",
      "1444_t3"
    ],
    "patterns": [
      "أخلصه وأصوبه",
      "على السنة"
    ]
  },
  {
    "id": "hl-ch5-q02",
    "chapterId": 5,
    "questionId": "ch5-q02",
    "label": "ذكر ابن الجوزي أن الأمانة في القرآن تأتي على ثلاثة أوجه",
    "priorityTier": 2,
    "distinctExams": 2,
    "totalOccurrences": 3,
    "examCodes": [
      "taj_2020",
      "1445_t1"
    ],
    "patterns": [
      "لا تخونوا الله والرسول وتخونوا أماناتكم",
      "إن خير من استأجرت القوي الأمين",
      "أن تؤدوا الأمانات إلى أهلها"
    ]
  },
  {
    "id": "hl-ch5-q05",
    "chapterId": 5,
    "questionId": "ch5-q05",
    "label": "تتضمن الأمانة في أداء المهنة ثلاثة أمور رئيسة",
    "priorityTier": 2,
    "distinctExams": 2,
    "totalOccurrences": 3,
    "examCodes": [
      "taj_2020",
      "1444_t3"
    ],
    "patterns": [
      "الغاية لا تبرر الوسيلة",
      "نقض العهد وإفشاء السر",
      "التصرف في المهنة"
    ]
  },
  {
    "id": "hl-ch8-q01",
    "chapterId": 8,
    "questionId": "ch8-q01",
    "label": "عرّف الإدارة في الإسلام، وبيّن لماذا تُعدُّ الأخلاق الإدارية أوسع من...",
    "priorityTier": 2,
    "distinctExams": 2,
    "totalOccurrences": 3,
    "examCodes": [
      "taj_2020",
      "1444_t2"
    ],
    "patterns": [
      "بيئة العمل التي يقوم أفرادها بتنفيذ",
      "تغطي مهنا عديدة وأنشطة مختلفة",
      "الكفاءة والعدل والإتقان"
    ]
  },
  {
    "id": "hl-ch9-q01",
    "chapterId": 9,
    "questionId": "ch9-q01",
    "label": "علامَ يدل سبق المسلمين في تدوين أخلاقيات المهن والوظائف منذ عصور...",
    "priorityTier": 2,
    "distinctExams": 2,
    "totalOccurrences": 3,
    "examCodes": [
      "taj_2020",
      "1446_t1"
    ],
    "patterns": [
      "المؤلفات التراثية"
    ]
  },
  {
    "id": "hl-ch10-q10",
    "chapterId": 10,
    "questionId": "ch10-q10",
    "label": "عدّد ستاً من الجهات والمواثيق المهنية في المملكة العربية السعودية التي...",
    "priorityTier": 2,
    "distinctExams": 2,
    "totalOccurrences": 3,
    "examCodes": [
      "taj_old",
      "taj_2020"
    ],
    "patterns": [
      "الهيئة السعودية للمهندسين",
      "أخلاقيات مهنة الطب",
      "السلوك السياحي"
    ]
  },
  {
    "id": "hl-ch12-q03",
    "chapterId": 12,
    "questionId": "ch12-q03",
    "label": "فرّق بين الانحرافات التنظيمية والانحرافات المالية من حيث المفهوم وأهم...",
    "priorityTier": 2,
    "distinctExams": 2,
    "totalOccurrences": 3,
    "examCodes": [
      "taj_2020",
      "1444_t2"
    ],
    "patterns": [
      "تتعلق بمهمات الوظيفة",
      "إفشاء أسرار العمل",
      "استغلال المنصب"
    ]
  },
  {
    "id": "hl-ch12-q09",
    "chapterId": 12,
    "questionId": "ch12-q09",
    "label": "عدّد المظاهر الأربعة للغش في أداء الوظيفة كما وردت في الوحدة الثانية...",
    "priorityTier": 2,
    "distinctExams": 2,
    "totalOccurrences": 3,
    "examCodes": [
      "taj_2020",
      "1444_t2"
    ],
    "patterns": [
      "غير متفق مع الواقع",
      "منصبا ليس أهلا له",
      "الغش في الاختبارات"
    ]
  },
  {
    "id": "hl-ch2-q14",
    "chapterId": 2,
    "questionId": "ch2-q14",
    "label": "ما الشاهد النبوي الذي استند إليه المنهج في مشروعية القروض الحسنة وإعانة...",
    "priorityTier": 2,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "taj_2020",
      "1444_t2"
    ],
    "patterns": [
      "ومن يسر على معسر يسر الله عليه في الدنيا والآخرة",
      "من نفس عن مؤمن كربة",
      "كرب يوم القيامة"
    ]
  },
  {
    "id": "hl-ch2-q17",
    "chapterId": 2,
    "questionId": "ch2-q17",
    "label": "وضّح كيف تجلّى احترام النبي ﷺ لأصحاب المهن وتكريمه لهم في قصتَي المرأة...",
    "priorityTier": 2,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "taj_2020",
      "1445_t1"
    ],
    "patterns": [
      "دعوة الخياط"
    ]
  },
  {
    "id": "hl-ch3-q06",
    "chapterId": 3,
    "questionId": "ch3-q06",
    "label": "استدل بحديثين نبويين على وجوب أن يكون العمل نافعاً وخالياً من إلحاق...",
    "priorityTier": 2,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "1436_1437",
      "taj_2020"
    ],
    "patterns": [
      "يعمل بيده فينفع نفسه ويتصدق",
      "على كل مسلم صدقة"
    ]
  },
  {
    "id": "hl-ch4-q01",
    "chapterId": 4,
    "questionId": "ch4-q01",
    "label": "عرّف أخلاقيات المهنة، واذكر نوعَي العلاقة التي تشملها هذه الأخلاقيات مع...",
    "priorityTier": 2,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "taj_2020",
      "1446_t1"
    ],
    "patterns": [
      "السجايا الحميدة والسلوكيات الفاضلة",
      "عند أدائهم واجبهم الوظيفي",
      "زملائه ورؤسائه والمراجعين"
    ]
  },
  {
    "id": "hl-ch5-q03",
    "chapterId": 5,
    "questionId": "ch5-q03",
    "label": "استدل من القرآن الكريم ومن السنة النبوية بثلاثة أدلة على مكانة الأمانة...",
    "priorityTier": 2,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "taj_2020",
      "1444_t2"
    ],
    "patterns": [
      "أد الأمانة إلى من ائتمنك ولا تخن من خانك",
      "لا إيمان لمن لا أمانة له",
      "والذين هم لأماناتهم وعهدهم راعون"
    ]
  },
  {
    "id": "hl-ch5-q06",
    "chapterId": 5,
    "questionId": "ch5-q06",
    "label": "عدّد المظاهر الأربعة للالتزام بالأمانة في المهنة كما وردت في الوحدة...",
    "priorityTier": 2,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "1436",
      "taj_old"
    ],
    "patterns": [
      "التقيد بتعليمات صاحب العمل",
      "عدم إفشاء الأسرار المهنية"
    ]
  },
  {
    "id": "hl-ch6-q03",
    "chapterId": 6,
    "questionId": "ch6-q03",
    "label": "اذكر صور حُسن المعاملة المذكورة في الوحدة السادسة",
    "priorityTier": 2,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "taj_2020",
      "1444_t3"
    ],
    "patterns": [
      "وليأت إلى الناس الذي يحب أن يؤتى إليه",
      "وقولوا للناس حسنا"
    ]
  },
  {
    "id": "hl-ch6-q05",
    "chapterId": 6,
    "questionId": "ch6-q05",
    "label": "ما الواجبان اللذان نصت عليهما المادة الحادية عشرة من نظام الخدمة...",
    "priorityTier": 2,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "1436_1437",
      "1444_t2"
    ],
    "patterns": [
      "ينفذ الأوامر الصادرة إليه بدقة وأمانة",
      "مع الجمهور ورؤسائه وزملائه ومرؤوسيه",
      "في حدود النظم والتعليمات"
    ]
  },
  {
    "id": "hl-ch7-q07",
    "chapterId": 7,
    "questionId": "ch7-q07",
    "label": "عرّف الإتقان لغةً واصطلاحاً، وعلّل لماذا لا يكفي مجرد أداء العمل ما لم...",
    "priorityTier": 2,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "taj_2020",
      "1446_t1"
    ],
    "patterns": [
      "الأداء المتكامل من إنسان محترف",
      "الإحكام"
    ]
  },
  {
    "id": "hl-ch8-q08",
    "chapterId": 8,
    "questionId": "ch8-q08",
    "label": "ما الركنان الأساسيان اللذان ترتكز عليهما أخلاق الإدارة الإسلامية",
    "priorityTier": 2,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "taj_2020",
      "1446_t1"
    ],
    "patterns": [
      "إنا لا نولي أمرنا هذا من طلبه",
      "أصلح من يقدر عليه",
      "القوة والأمانة"
    ]
  },
  {
    "id": "hl-ch9-q08",
    "chapterId": 9,
    "questionId": "ch9-q08",
    "label": "عرّف الحِسْبَة لغةً واصطلاحاً، واذكر دليلين قرآنيين على أهميتها واثنين...",
    "priorityTier": 2,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "1436_1437",
      "taj_2020"
    ],
    "patterns": [
      "مباشرة الأمر بالمعروف إذا ظهر تركه",
      "الشيرازي",
      "الاحتساب"
    ]
  },
  {
    "id": "hl-ch11-q04",
    "chapterId": 11,
    "questionId": "ch11-q04",
    "label": "عدّد الوسائل الثماني لترسيخ أخلاقيات المهنة كما وردت في الوحدة الحادية...",
    "priorityTier": 2,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "taj_old",
      "taj_2020"
    ],
    "patterns": [
      "التقييم المستمر والمحاسبة العادلة",
      "تصحيح الفهم الديني والوطني",
      "تنمية الرقابة الذاتية"
    ]
  },
  {
    "id": "hl-ch11-q07",
    "chapterId": 11,
    "questionId": "ch11-q07",
    "label": "ما الضوابط الستة التي ينبغي مراعاتها عند صياغة اللوائح الأخلاقية...",
    "priorityTier": 2,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "1436_1437",
      "taj_2020"
    ],
    "patterns": [
      "اختصار التعليمات",
      "عبارات قصيرة",
      "أصول الإسلام"
    ]
  },
  {
    "id": "hl-ch12-q07",
    "chapterId": 12,
    "questionId": "ch12-q07",
    "label": "كيف عالجت الشريعة الإسلامية جريمتَي السرقة والرشوة وقائياً وعقوبياً",
    "priorityTier": 2,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "taj_2020",
      "1444_t2"
    ],
    "patterns": [
      "الراشي والمرتشي والوسيط",
      "تأمين حاجات المحتاجين",
      "الزكاة والصدقات"
    ]
  },
  {
    "id": "hl-ch12-q10",
    "chapterId": 12,
    "questionId": "ch12-q10",
    "label": "اذكر الوسائل الأربع لمعالجة مشكلة الغش",
    "priorityTier": 2,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "taj_2020",
      "1446_t1"
    ],
    "patterns": [
      "ليس على سيرتنا ومذهبنا",
      "الإنكار علانية",
      "معايير وضوابط"
    ]
  },
  {
    "id": "hl-ch12-q14",
    "chapterId": 12,
    "questionId": "ch12-q14",
    "label": "ما الوسائل الثلاث التي عالج بها الإسلام مشكلة الواسطة السيئة",
    "priorityTier": 2,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "1444_t2",
      "1445_t1"
    ],
    "patterns": [
      "حالت شفاعته دون حد",
      "الأمور في نصابها",
      "العدل والأمانة"
    ]
  },
  {
    "id": "hl-ch12-q20",
    "chapterId": 12,
    "questionId": "ch12-q20",
    "label": "قارن بين نطاق حفظ سر الوظيفة في نظام الخدمة المدنية ونطاق التزام الموظف...",
    "priorityTier": 2,
    "distinctExams": 2,
    "totalOccurrences": 2,
    "examCodes": [
      "taj_2020",
      "1445_t1"
    ],
    "patterns": [
      "الانحرافات المالية",
      "الأموال العامة",
      "الخدمة المدنية"
    ]
  },
  {
    "id": "hl-ch5-q10",
    "chapterId": 5,
    "questionId": "ch5-q10",
    "label": "استدل من السنة النبوية ومن القرآن الكريم على فضيلة العفاف والتحذير من...",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 2,
    "examCodes": [
      "taj_2020"
    ],
    "patterns": [
      "أسألك الهدى والتقى والعفاف والغنى",
      "لا تأكلوا أموالكم بينكم بالباطل",
      "البطر والإسراف"
    ]
  },
  {
    "id": "hl-ch5-q17",
    "chapterId": 5,
    "questionId": "ch5-q17",
    "label": "للعدل في أداء الوظيفة أربعة جوانب",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 2,
    "examCodes": [
      "1446_t1"
    ],
    "patterns": [
      "بين الموظفين بعضهم مع بعض",
      "عدل الموظف مع المستفيدين",
      "تعامل الموظفين مع رئيسهم"
    ]
  },
  {
    "id": "hl-ch9-q13",
    "chapterId": 9,
    "questionId": "ch9-q13",
    "label": "عدّد مهمات الحِسْبَة الخمس في الجانب الاقتصادي",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 2,
    "examCodes": [
      "taj_2020"
    ],
    "patterns": [
      "النظام الأساسي للحكم",
      "المكاييل والموازين",
      "المعاملات المحرمة"
    ]
  },
  {
    "id": "hl-ch10-q04",
    "chapterId": 10,
    "questionId": "ch10-q04",
    "label": "ما الغاية العامة والوسائل الثلاث التي نصّت عليها المادة الثانية من...",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 2,
    "examCodes": [
      "taj_2020"
    ],
    "patterns": [
      "تعزيز انتماء المعلم",
      "مكانة المعلم",
      "حفز المعلم"
    ]
  },
  {
    "id": "hl-ch1-q04",
    "chapterId": 1,
    "questionId": "ch1-q04",
    "label": "استدل من السنة النبوية ومن كلام ابن القيم على أن الأخلاق روح الإسلام...",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "patterns": [
      "فمن زاد عليك في الخلق فقد زاد عليك في الدين",
      "إنما بعثت لأتمم صالح الأخلاق",
      "الدين كله هو الخلق"
    ]
  },
  {
    "id": "hl-ch1-q07",
    "chapterId": 1,
    "questionId": "ch1-q07",
    "label": "اذكر الحديث الدال على ثقل الخلق الحسن في الميزان يوم القيامة، وما يبغضه...",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1444_t2"
    ],
    "patterns": [
      "ما شيء أثقل في ميزان المؤمن يوم القيامة من خلق حسن",
      "الفاحش البذيء"
    ]
  },
  {
    "id": "hl-ch1-q12",
    "chapterId": 1,
    "questionId": "ch1-q12",
    "label": "ما صلة الأخلاق بدعوة النبي ﷺ، وما الدليل القرآني على أثر الرفق واللين...",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1444_t3"
    ],
    "patterns": [
      "فظا غليظ القلب لانفضوا من حولك",
      "فبما رحمة من الله لنت لهم"
    ]
  },
  {
    "id": "hl-ch1-q20",
    "chapterId": 1,
    "questionId": "ch1-q20",
    "label": "قارن بين أثر كلٍّ من الصيام والحج في تهذيب الأخلاق وبناء الشخصية المسلمة",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1446_t1"
    ],
    "patterns": [
      "الترفع عن زخارف الحياة",
      "يدع طعامه وشرابه",
      "الكف عن الشهوات"
    ]
  },
  {
    "id": "hl-ch2-q04",
    "chapterId": 2,
    "questionId": "ch2-q04",
    "label": "ما معنى أن تكون الأمة المسلمة «خير أمة» عند ابن كثير، وما علاقة ذلك...",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "patterns": [
      "القوة الاقتصادية العاشرة",
      "اليابان"
    ]
  },
  {
    "id": "hl-ch2-q06",
    "chapterId": 2,
    "questionId": "ch2-q06",
    "label": "استدل بثلاث آيات قرآنية تحث على العمل والسعي لطلب الرزق من غير سورة...",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_old"
    ],
    "patterns": [
      "فإذا قضيت الصلاة فانتشروا في الأرض وابتغوا من فضل الله",
      "وجعلنا لكم فيها معايش",
      "جعل لكم الأرض ذلولا"
    ]
  },
  {
    "id": "hl-ch2-q08",
    "chapterId": 2,
    "questionId": "ch2-q08",
    "label": "كيف قَرَن القرآن الكريم العملَ بالجهاد في سبيل الله",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1444_t2"
    ],
    "patterns": [
      "وآخرون يضربون في الأرض يبتغون من فضل الله",
      "يقاتلون في سبيل الله"
    ]
  },
  {
    "id": "hl-ch2-q10",
    "chapterId": 2,
    "questionId": "ch2-q10",
    "label": "ما الحكمة التي ذكرها ابن حجر في تخصيص نبي الله داود عليه السلام بالذكر...",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "patterns": [
      "ابتغى الأكل من طريق الأفضل",
      "خليفة في الأرض",
      "من الحاجة"
    ]
  },
  {
    "id": "hl-ch2-q16",
    "chapterId": 2,
    "questionId": "ch2-q16",
    "label": "اذكر أربعاً من المهن والحرف التي عمل بها الأنبياء عليهم السلام كما وردت...",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1444_t2"
    ],
    "patterns": [
      "على قراريط"
    ]
  },
  {
    "id": "hl-ch2-q18",
    "chapterId": 2,
    "questionId": "ch2-q18",
    "label": "قارن بين دلالة حديث «لأن يحتطب أحدكم حزمة على ظهره...» وحديث «إن قامت...",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1436_1437"
    ],
    "patterns": [
      "الحث على الزراعة"
    ]
  },
  {
    "id": "hl-ch3-q02",
    "chapterId": 3,
    "questionId": "ch3-q02",
    "label": "ما المقصود بشرط «كون العمل مشروعاً»",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1444_t3"
    ],
    "patterns": [
      "العمل بذاته والهدف منه",
      "آكل الربا وموكله",
      "ويل للمطففين"
    ]
  },
  {
    "id": "hl-ch3-q04",
    "chapterId": 3,
    "questionId": "ch3-q04",
    "label": "كيف أكدت المادة الثالثة والستون من نظام العمل السعودي شرط مشروعية العمل",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1444_t2"
    ],
    "patterns": [
      "منع دخول أي مادة محرمة شرعا",
      "العقوبات المقررة في النظام",
      "أماكن العمل"
    ]
  },
  {
    "id": "hl-ch3-q13",
    "chapterId": 3,
    "questionId": "ch3-q13",
    "label": "ما ضوابط عمل المرأة المسلمة في الإسلام",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "patterns": [
      "لا يخلون رجل بامرأة إلا مع ذي محرم",
      "يدنين عليهن من جلابيبهن",
      "الخلوة غير الشرعية"
    ]
  },
  {
    "id": "hl-ch3-q18",
    "chapterId": 3,
    "questionId": "ch3-q18",
    "label": "بمَ تضمن المادة من نظام العمل السعودي حماية العامل من تعسف صاحب العمل",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "patterns": [
      "سلوك مخل بالآداب"
    ]
  },
  {
    "id": "hl-ch4-q02",
    "chapterId": 4,
    "questionId": "ch4-q02",
    "label": "تجلّت الحاجة لدراسة أخلاقيات المهنة بعناصرها الأربعة",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "patterns": [
      "التعاون والعلم وحسن السمعة",
      "الرحمة والإحسان والرعاية",
      "الإتقان والنصح واللياقة"
    ]
  },
  {
    "id": "hl-ch4-q07",
    "chapterId": 4,
    "questionId": "ch4-q07",
    "label": "استدل من القرآن والسنة على عظم منزلة الإخلاص وأنه سبب النجاة ودخول...",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "patterns": [
      "لا إله إلا الله خالصا من قلبه",
      "أسعد الناس بشفاعتي يوم القيامة",
      "أمر ألا تعبدوا إلا إياه"
    ]
  },
  {
    "id": "hl-ch4-q08",
    "chapterId": 4,
    "questionId": "ch4-q08",
    "label": "لخّص ما قرّره الإمامان ابن القيم والمناوي في أهمية النية وأثر الإخلاص...",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1444_t2"
    ],
    "patterns": [
      "يصح بصحتها ويفسد بفسادها",
      "الظاهر عنوان الباطن",
      "روح العمل وقائده"
    ]
  },
  {
    "id": "hl-ch4-q13",
    "chapterId": 4,
    "questionId": "ch4-q13",
    "label": "اذكر أدلة منزلة الصدق من القرآن والسنة، وما قرره الراغب الأصفهاني في...",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "patterns": [
      "عليكم بالصدق فإن الصدق يهدي إلى البر",
      "هذا يوم ينفع الصادقين صدقهم",
      "والذي جاء بالصدق وصدق به"
    ]
  },
  {
    "id": "hl-ch4-q15",
    "chapterId": 4,
    "questionId": "ch4-q15",
    "label": "هل خُلُق الصدق قابل للاكتساب والتنمية",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "patterns": [
      "يكتب عند الله صديقا",
      "قابل للاكتساب والتنمية",
      "ويتحرى الصدق"
    ]
  },
  {
    "id": "hl-ch4-q19",
    "chapterId": 4,
    "questionId": "ch4-q19",
    "label": "اذكر الحديث النبوي الوارد في الصدق في المعاملة والبيع والشراء، وبيّن...",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "patterns": [
      "كتما وكذبا محقت بركة بيعهما",
      "صدقا وبينا بورك لهما",
      "البيعان بالخيار"
    ]
  },
  {
    "id": "hl-ch5-q07",
    "chapterId": 5,
    "questionId": "ch5-q07",
    "label": "بيّن ما أكده نظام الخدمة المدنية في المادتين و، وما نص عليه نظام العمل...",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1445_t1"
    ],
    "patterns": [
      "يخصص وقت العمل لأداء واجبات وظيفته",
      "إساءة استعمال السلطة الوظيفية",
      "يعيد المواد غير المستهلكة"
    ]
  },
  {
    "id": "hl-ch5-q14",
    "chapterId": 5,
    "questionId": "ch5-q14",
    "label": "عرّف العدل في اللغة وفي الاصطلاح.",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "patterns": [
      "وضع كل شيء في موضعه اللائق به",
      "من غير زيادة ولا نقصان",
      "سويت بينهما"
    ]
  },
  {
    "id": "hl-ch5-q18",
    "chapterId": 5,
    "questionId": "ch5-q18",
    "label": "ما المجالات الخمسة لعدل الرئيس مع مرؤوسيه، وما الآثار النفسية للعدل...",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "patterns": [
      "التقويم"
    ]
  },
  {
    "id": "hl-ch6-q06",
    "chapterId": 6,
    "questionId": "ch6-q06",
    "label": "عرّف التعاون في اللغة وفي الاصطلاح،",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "patterns": [
      "الإتيان بكل خصلة من خصال الخير",
      "كثير المعونة للناس",
      "العون هو الظهير"
    ]
  },
  {
    "id": "hl-ch6-q07",
    "chapterId": 6,
    "questionId": "ch6-q07",
    "label": "لماذا قرن الله التعاون بالتقوى في قوله: ﴿وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ﴾؟",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "patterns": [
      "في التقوى رضا الله وفي البر رضا الناس"
    ]
  },
  {
    "id": "hl-ch6-q12",
    "chapterId": 6,
    "questionId": "ch6-q12",
    "label": "اشرح مناسبة حديث: «من سنَّ في الإسلام سنةً حسنة فله أجرها وأجر من عمل...",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "patterns": [
      "من سن في الإسلام سنة حسنة فله أجرها وأجر من عمل بها بعده",
      "كل سلامى من الناس عليه صدقة"
    ]
  },
  {
    "id": "hl-ch6-q17",
    "chapterId": 6,
    "questionId": "ch6-q17",
    "label": "بمَ عبّر الإسلام عن رفضه للنزعة الفردية والأثرة والأنانية في التعامل...",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "patterns": [
      "المؤمن للمؤمن كالبنيان يشد بعضه بعضا",
      "يد الله مع الجماعة"
    ]
  },
  {
    "id": "hl-ch7-q03",
    "chapterId": 7,
    "questionId": "ch7-q03",
    "label": "لماذا لم يولِّ النبي ﷺ أبا ذر الغفاري الإمارة رغم شهادته له بأنه أصدق...",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1445_t1"
    ],
    "patterns": [
      "لا تأمرن على اثنين",
      "إني أراك ضعيفا"
    ]
  },
  {
    "id": "hl-ch7-q04",
    "chapterId": 7,
    "questionId": "ch7-q04",
    "label": "نقل المنهج عن الإمام الذهبي قائمةً في كفاءات الأمة المتخصصة",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1444_t3"
    ],
    "patterns": [
      "خالد بن الوليد",
      "أبي بن كعب"
    ]
  },
  {
    "id": "hl-ch7-q18",
    "chapterId": 7,
    "questionId": "ch7-q18",
    "label": "كيف نعالج كلاً من «عدم النظر إلى قيمة العمل» و«الجهل بمتطلبات العمل...",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1445_t1"
    ],
    "patterns": [
      "السبب الرئيس بعد توفيق الله في الإنتاج والنجاح",
      "تعظيم قيمة العمل",
      "تنمية القدرات"
    ]
  },
  {
    "id": "hl-ch9-q03",
    "chapterId": 9,
    "questionId": "ch9-q03",
    "label": "عدّد الآداب الخمسة التي ذكرها الإمام ابن جماعة ليتحلى بها المعلم في...",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1444_t3"
    ],
    "patterns": [
      "التحلي بمكارم الأخلاق",
      "عاملا بعلمه",
      "صيانة العلم"
    ]
  },
  {
    "id": "hl-ch9-q07",
    "chapterId": 9,
    "questionId": "ch9-q07",
    "label": "ما الوصية البليغة التي وجّهها يعقوب بن إسحاق الكندي إلى الأطباء في...",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1445_t1"
    ],
    "patterns": [
      "فليس عن الأنفس عوض",
      "سبب تلفه وموته"
    ]
  },
  {
    "id": "hl-ch9-q09",
    "chapterId": 9,
    "questionId": "ch9-q09",
    "label": "ما الآداب الثلاثة التي تلزم المحتسب عند أداء مهمته",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1444_t2"
    ],
    "patterns": [
      "العفة عن أموال الناس",
      "التأني والصبر",
      "الهدايا"
    ]
  },
  {
    "id": "hl-ch10-q01",
    "chapterId": 10,
    "questionId": "ch10-q01",
    "label": "علّل سبب اختيار ميثاق أخلاقيات مهنة التعليم للدراسة في الوحدة العاشرة...",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "patterns": [
      "أوسع مجالات التوظيف",
      "مقدمة وثمان مواد",
      "وظيفة التدريب"
    ]
  },
  {
    "id": "hl-ch10-q09",
    "chapterId": 10,
    "questionId": "ch10-q09",
    "label": "وضّح التزامات المعلم تجاه في المادة السابعة، وتجاه في المادة الثامنة من...",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "patterns": [
      "شريك الوالدين في التربية والتنشئة"
    ]
  },
  {
    "id": "hl-ch10-q11",
    "chapterId": 10,
    "questionId": "ch10-q11",
    "label": "ما موقف ميثاق أخلاقيات مهنة التعليم من استخدام «العقاب البدني والنفسي»...",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "patterns": [
      "العقاب البدني والنفسي"
    ]
  },
  {
    "id": "hl-ch10-q16",
    "chapterId": 10,
    "questionId": "ch10-q16",
    "label": "عدّد ستاً من السمات التسع الرئيسة في تكوين شخصية المعلم كما ذُكرت في...",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "patterns": [
      "الوسطية والقدوة",
      "سمات الشخصية"
    ]
  },
  {
    "id": "hl-ch11-q08",
    "chapterId": 11,
    "questionId": "ch11-q08",
    "label": "ما معايير التقييم المستمر للموظف، وما فائدته",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1436_1437"
    ],
    "patterns": [
      "قياس الالتزام الأخلاقي"
    ]
  },
  {
    "id": "hl-ch11-q14",
    "chapterId": 11,
    "questionId": "ch11-q14",
    "label": "كيف توازن الإدارة في التقييم المستمر بين معاملة الموظف المقصّر ومعاملة...",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "taj_2020"
    ],
    "patterns": [
      "لتدارك الأخطاء وكشف الإبداع"
    ]
  },
  {
    "id": "hl-ch12-q17",
    "chapterId": 12,
    "questionId": "ch12-q17",
    "label": "ما دلالة قول الإمام الماوردي: «والعفة عن الأموال أيسر من العفة عن إذاعة...",
    "priorityTier": 3,
    "distinctExams": 1,
    "totalOccurrences": 1,
    "examCodes": [
      "1445_t1"
    ],
    "patterns": [
      "يشح باليسير من ماله",
      "عظم الضرر"
    ]
  }
];

export function getQuestionFrequency(questionId: string): QuestionFrequencyInfo {
  return (
    QUESTION_FREQUENCY_MAP[questionId] ?? {
      questionId,
      chapterId: 1,
      distinctExams: 0,
      totalOccurrences: 0,
      examCodes: [],
      priorityTier: 4,
      rank: null,
    }
  );
}

export function getChapterPriorityStat(chapterId: number): ChapterPriorityStat {
  return (
    CHAPTER_PRIORITY_STATS.find((c) => c.chapterId === chapterId) ?? CHAPTER_PRIORITY_STATS[0]
  );
}

export function getChapterConcepts(chapterId: number): ExamConceptHighlight[] {
  return EXAM_CONCEPT_HIGHLIGHTS.filter((c) => c.chapterId === chapterId);
}
