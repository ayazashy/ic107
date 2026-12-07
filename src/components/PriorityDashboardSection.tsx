import React, { useMemo, useState } from 'react';
import { CHAPTERS } from '../data/chapters';
import { ALL_QUESTIONS } from '../data/questions';
import {
  CHAPTER_PRIORITY_STATS,
  EXAM_SOURCE_BY_CODE,
  PAST_EXAM_SOURCES,
  PRIORITY_TIER_META,
  PriorityTier,
  QUESTION_FREQUENCY_MAP,
  TOTAL_BANK_RAW_COUNT,
  TOTAL_BANK_UNIQUE_COUNT,
  TOTAL_PAST_EXAM_OCCURRENCES,
  getQuestionFrequency,
} from '../data/examFrequency';
import { QuestionProgress } from '../store/profileStore';
import { normalizeArabic } from '../engine/arabicNormalize';
import {
  IconAward,
  IconBook,
  IconCheck,
  IconFlame,
  IconHighlighter,
  IconPen,
  IconSearch,
} from './Icons';

interface PriorityDashboardSectionProps {
  questionProgress: Record<string, QuestionProgress>;
  chapterStats: {
    chapterId: number;
    mastered: number;
    totalQuestions: number;
    masteryPercent: number;
  }[];
  onOpenStudy: (chapterId: number) => void;
  onOpenPractice: (opts?: {
    chapterId?: number | 'all' | 'goal';
    priorityTier?: PriorityTier | 'all';
    focusQuestionId?: string;
    sortByPriority?: boolean;
  }) => void;
}

type TableTierFilter = 'all_exams' | 1 | 2 | 3 | 4;

export const PriorityDashboardSection: React.FC<PriorityDashboardSectionProps> = ({
  questionProgress,
  chapterStats,
  onOpenStudy,
  onOpenPractice,
}) => {
  const [tierFilter, setTierFilter] = useState<TableTierFilter>('all_exams');
  const [chapterFilter, setChapterFilter] = useState<number | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'questions' | 'chapters'>('questions');

  // Summarize priority tier counts & cumulative past-exam share
  const tierSummary = useMemo(() => {
    const counts: Record<PriorityTier, { qs: number; occ: number }> = {
      1: { qs: 0, occ: 0 },
      2: { qs: 0, occ: 0 },
      3: { qs: 0, occ: 0 },
      4: { qs: 0, occ: 0 },
    };
    for (const q of ALL_QUESTIONS) {
      const freq = getQuestionFrequency(q.id);
      counts[freq.priorityTier].qs++;
      counts[freq.priorityTier].occ += freq.totalOccurrences;
    }

    let cumulative = 0;
    return ([1, 2, 3, 4] as PriorityTier[]).map((tier) => {
      cumulative += counts[tier].occ;
      const meta = PRIORITY_TIER_META[tier];
      return {
        ...meta,
        questionCount: counts[tier].qs,
        occurrences: counts[tier].occ,
        sharePct:
          TOTAL_PAST_EXAM_OCCURRENCES > 0
            ? Math.round((counts[tier].occ / TOTAL_PAST_EXAM_OCCURRENCES) * 1000) / 10
            : 0,
        cumPct:
          TOTAL_PAST_EXAM_OCCURRENCES > 0 && tier <= 3
            ? Math.round((cumulative / TOTAL_PAST_EXAM_OCCURRENCES) * 1000) / 10
            : tier === 4
              ? 100
              : 0,
      };
    });
  }, []);

  const rankedQuestions = useMemo(() => {
    const qNorm = normalizeArabic(searchQuery);
    const rows = ALL_QUESTIONS.map((q) => ({
      question: q,
      freq: getQuestionFrequency(q.id),
      mastered: Boolean(questionProgress[q.id]?.mastered),
    })).filter(({ question, freq }) => {
      if (tierFilter === 'all_exams' && freq.distinctExams === 0) return false;
      if (typeof tierFilter === 'number' && freq.priorityTier !== tierFilter) return false;
      if (chapterFilter !== 'all' && question.chapterId !== chapterFilter) return false;
      if (qNorm) {
        const hay = normalizeArabic(
          `${question.prompt} ${question.sectionTitle} ${question.modelAnswer}`
        );
        return hay.includes(qNorm);
      }
      return true;
    });

    rows.sort((a, b) => {
      if (b.freq.distinctExams !== a.freq.distinctExams) {
        return b.freq.distinctExams - a.freq.distinctExams;
      }
      if (b.freq.totalOccurrences !== a.freq.totalOccurrences) {
        return b.freq.totalOccurrences - a.freq.totalOccurrences;
      }
      if (a.question.chapterId !== b.question.chapterId) {
        return a.question.chapterId - b.question.chapterId;
      }
      return a.question.id.localeCompare(b.question.id);
    });

    return rows;
  }, [tierFilter, chapterFilter, searchQuery, questionProgress]);

  const rankedChapters = useMemo(() => {
    return [...CHAPTER_PRIORITY_STATS].sort((a, b) => {
      if (b.totalOccurrences !== a.totalOccurrences) {
        return b.totalOccurrences - a.totalOccurrences;
      }
      return b.tier1Count - a.tier1Count;
    });
  }, []);

  const totalExamMatched = Object.values(QUESTION_FREQUENCY_MAP).filter(
    (r) => r.distinctExams > 0
  ).length;

  return (
    <section
      className="card priority-hub"
      aria-label="تحليل تكرار أسئلة الاختبارات السابقة ودليل التظليل"
    >
      <div className="priority-hub-head">
        <div>
          <div className="priority-eyebrow">
            <IconAward size={15} />
            <span>
              مرجع الاختبارات السابقة ({PAST_EXAM_SOURCES.length} نماذج وتجميعات ·{' '}
              {TOTAL_BANK_RAW_COUNT} سؤالاً خاماً / {TOTAL_BANK_UNIQUE_COUNT} بعد دمج المكرر الحرفي)
            </span>
          </div>
          <h2 className="section-title" style={{ marginTop: '6px' }}>
            دليل الأولويات وألوان التظليل في المنصة
          </h2>
          <p className="muted-text" style={{ margin: '4px 0 0' }}>
            حُلِّلت جميع أسئلة{' '}
            <strong>{PAST_EXAM_SOURCES.map((s) => s.shortLabel).join(' · ')}</strong> ({TOTAL_BANK_RAW_COUNT}{' '}
            سؤالاً خاماً ← {TOTAL_BANK_UNIQUE_COUNT} سؤال بنك موثق ومرتبط بموضوعات المنهج الـ {ALL_QUESTIONS.length}) لترتيب
            الأسئلة والوحدات حسب التكرار الفعلي، مع ربط المصطلحات والمفاهيم داخل{' '}
            <strong>المادة العلمية</strong> بألوان تظليل مطابقة لأولويتها في الاختبار.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() =>
            onOpenPractice({ chapterId: 'all', priorityTier: 1, sortByPriority: true })
          }
        >
          <IconFlame size={15} />
          <span>تدرّب على الأشد تكراراً (Tier 1)</span>
        </button>
      </div>

      {/* Color-coded Highlighter & Priority Legend Grid */}
      <div className="priority-legend-grid">
        {tierSummary.map((row) => (
          <div
            key={row.tier}
            className={`priority-legend-card tier-card-t${row.tier}`}
          >
            <div className="priority-legend-top">
              <span className={`badge tier-badge-t${row.tier}`}>
                {row.tier <= 3 && <IconHighlighter size={13} />}
                <span>Tier {row.tier} · {row.shortLabel}</span>
              </span>
              <span className="priority-q-count">{row.questionCount} سؤالاً</span>
            </div>

            <div className="priority-hl-demo">
              <span className="muted-text" style={{ fontSize: '0.82rem' }}>
                لون التظليل في الشرح:
              </span>{' '}
              {row.tier <= 3 ? (
                <span className={`exam-hl-sample exam-hl-t${row.tier}`}>
                  <mark className="exam-hl-mark">{row.highlighterName}</mark>
                </span>
              ) : (
                <span className="muted-text" style={{ fontSize: '0.83rem' }}>
                  نص عادي (داعم للمنهج)
                </span>
              )}
            </div>

            <div className="priority-legend-rule">{row.ruleLabel}</div>
            <p className="priority-legend-desc">{row.description}</p>

            <div className="priority-legend-foot">
              <span className="muted-text" style={{ fontSize: '0.8rem' }}>
                {row.tier <= 3
                  ? `التغطية الاختبارية: ${row.sharePct}% (تراكمي ${row.cumPct}%)`
                  : 'يُكمّل بقية جزئيات الكتاب'}
              </span>
              <button
                type="button"
                className="priority-link-btn"
                onClick={() =>
                  onOpenPractice({
                    chapterId: 'all',
                    priorityTier: row.tier,
                    sortByPriority: true,
                  })
                }
              >
                <span>تدرّب الآن</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Mode Switcher: Questions Frequency Matrix vs Chapter Priority Ranking */}
      <div className="priority-tabs-bar">
        <div className="segmented-control" role="tablist" aria-label="عرض مصفوفة الأولوية">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'questions'}
            className={`seg-btn ${activeTab === 'questions' ? 'active' : ''}`}
            onClick={() => setActiveTab('questions')}
          >
            الأسئلة والمفاهيم المتكررة ({totalExamMatched})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'chapters'}
            className={`seg-btn ${activeTab === 'chapters' ? 'active' : ''}`}
            onClick={() => setActiveTab('chapters')}
          >
            ترتيب أولوية الوحدات (١ – ١٢)
          </button>
        </div>

        <span className="muted-text" style={{ fontSize: '0.84rem' }}>
          الضغط على أي مصطلح مظلّل في المادة العلمية ينقلك مباشرةً إلى سؤاله.
        </span>
      </div>

      {activeTab === 'questions' ? (
        <div className="priority-matrix-panel">
          <div className="priority-filters-row">
            <div className="priority-pills">
              {(
                [
                  ['all_exams', `كل أسئلة الاختبارات (${totalExamMatched})`],
                  [1, `قصوى Tier 1 (${tierSummary[0].questionCount})`],
                  [2, `عالية Tier 2 (${tierSummary[1].questionCount})`],
                  [3, `متوسطة Tier 3 (${tierSummary[2].questionCount})`],
                  [4, `تكميلي (${tierSummary[3].questionCount})`],
                ] as const
              ).map(([val, lbl]) => (
                <button
                  key={String(val)}
                  type="button"
                  className={`tab-btn ${tierFilter === val ? 'active' : ''}`}
                  onClick={() => setTierFilter(val)}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <div className="priority-filter-controls">
              <select
                className="select-input"
                aria-label="تصفية جدول الأولويات حسب الوحدة"
                value={chapterFilter}
                onChange={(e) =>
                  setChapterFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
                }
              >
                <option value="all">كل الوحدات (١ – ١٢)</option>
                {CHAPTERS.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.numberLabel}: {ch.title}
                  </option>
                ))}
              </select>

              <div className="search-box" style={{ minWidth: '210px' }}>
                <span className="search-icon">
                  <IconSearch size={15} />
                </span>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث بسؤال أو مفهوم..."
                  aria-label="بحث في جدول أولوية الأسئلة"
                />
              </div>
            </div>
          </div>

          <div className="priority-table-wrap">
            <table className="priority-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>الأولوية</th>
                  <th>السؤال والمفهوم</th>
                  <th>الوحدة</th>
                  <th>التكرار</th>
                  <th>النماذج</th>
                  <th>الحالة</th>
                  <th>إجراء</th>
                </tr>
              </thead>
              <tbody>
                {rankedQuestions.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', padding: '24px' }}>
                      لا توجد نتائج مطابقة للتصفية الحالية.
                    </td>
                  </tr>
                ) : (
                  rankedQuestions.slice(0, 60).map(({ question, freq, mastered }) => {
                    const ch = CHAPTERS.find((c) => c.id === question.chapterId);
                    const meta = PRIORITY_TIER_META[freq.priorityTier];
                    return (
                      <tr key={question.id}>
                        <td className="mono-cell">{freq.rank ?? '—'}</td>
                        <td>
                          <span className={`badge tier-badge-t${freq.priorityTier}`}>
                            {meta.shortLabel}
                          </span>
                        </td>
                        <td className="question-prompt-cell">
                          <div className="priority-q-title">{question.prompt}</div>
                          <div className="muted-text" style={{ fontSize: '0.78rem' }}>
                            {question.sectionTitle} · {question.pageRef}
                          </div>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <span className="badge badge-primary">{ch?.numberLabel}</span>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          {freq.distinctExams > 0 ? (
                            <span className="freq-pill">
                              <strong>{freq.distinctExams}</strong>/٨ ({freq.totalOccurrences}×)
                            </span>
                          ) : (
                            <span className="muted-text">—</span>
                          )}
                        </td>
                        <td>
                          <div className="exam-chips-cell">
                            {freq.examCodes.slice(0, 4).map((code) => (
                              <span key={code} className="exam-mini-chip">
                                {EXAM_SOURCE_BY_CODE[code].shortLabel}
                              </span>
                            ))}
                            {freq.examCodes.length > 4 && (
                              <span className="exam-mini-chip">+{freq.examCodes.length - 4}</span>
                            )}
                          </div>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          {mastered ? (
                            <span className="badge badge-matched">
                              <IconCheck size={13} />
                              <span>متقن</span>
                            </span>
                          ) : (
                            <span className="muted-text" style={{ fontSize: '0.8rem' }}>
                              قيد المراجعة
                            </span>
                          )}
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() =>
                                onOpenPractice({
                                  chapterId: question.chapterId,
                                  priorityTier: 'all',
                                  focusQuestionId: question.id,
                                })
                              }
                            >
                              <IconPen size={13} />
                              <span>تدرّب</span>
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm"
                              onClick={() => onOpenStudy(question.chapterId)}
                              title="فتح شرح الوحدة في المادة العلمية"
                            >
                              <IconBook size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {rankedQuestions.length > 60 && (
            <div className="muted-text" style={{ fontSize: '0.82rem', marginTop: '8px' }}>
              يُعرض أعلى ٦٠ سؤالاً حسب التكرار من أصل {rankedQuestions.length}؛ استخدم التصفية أو
              البحث أعلاه للوصول لأي سؤال محدد.
            </div>
          )}
        </div>
      ) : (
        <div className="priority-table-wrap">
          <table className="priority-table">
            <thead>
              <tr>
                <th>الترتيب</th>
                <th>الأولوية</th>
                <th>الوحدة</th>
                <th>أهم الموضوعات المتكررة</th>
                <th>أسئلة البنوك / المنهج</th>
                <th>إجمالي التكرارات</th>
                <th>الوزن</th>
                <th>إتقانك</th>
                <th>إجراء</th>
              </tr>
            </thead>
            <tbody>
              {rankedChapters.map((st, idx) => {
                const ch = CHAPTERS.find((c) => c.id === st.chapterId)!;
                const progress = chapterStats.find((cs) => cs.chapterId === st.chapterId);
                const chTierClass =
                  st.priorityLevel === 'critical'
                    ? 'tier-badge-t1'
                    : st.priorityLevel === 'high'
                      ? 'tier-badge-t2'
                      : 'tier-badge-t3';
                return (
                  <tr key={st.chapterId}>
                    <td className="mono-cell">{idx + 1}</td>
                    <td>
                      <span className={`badge ${chTierClass}`}>{st.priorityLabel}</span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 700 }}>{ch.numberLabel}</div>
                      <div className="muted-text" style={{ fontSize: '0.8rem' }}>
                        {ch.title}
                      </div>
                    </td>
                    <td className="question-prompt-cell">
                      <div style={{ fontSize: '0.83rem', lineHeight: 1.55 }}>
                        {st.topFocusTopics.join(' · ')}
                      </div>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <div>
                        <strong>{st.bankQuestionCount}</strong> بنك ({st.rawBankCount} خام)
                      </div>
                      <span className="muted-text" style={{ fontSize: '0.76rem', display: 'block' }}>
                        {st.matchedQuestions}/{st.totalQuestions} منهج · {st.tier1Count} قصوى
                      </span>
                    </td>
                    <td style={{ whiteSpace: 'nowrap', fontWeight: 700 }}>
                      {st.totalOccurrences}×
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{st.sharePercent}%</td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {progress ? `${progress.mastered}/${progress.totalQuestions} (${progress.masteryPercent}%)` : '0%'}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => onOpenStudy(ch.id)}
                        >
                          <IconBook size={13} />
                          <span>قراءة</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            onOpenPractice({ chapterId: ch.id, sortByPriority: true })
                          }
                        >
                          <IconPen size={13} />
                          <span>تدريب</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
