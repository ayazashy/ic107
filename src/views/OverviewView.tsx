import React, { useMemo, useState } from 'react';
import { CHAPTERS } from '../data/chapters';
import { ALL_QUESTIONS } from '../data/questions';
import {
  PriorityTier,
  getChapterPriorityStat,
  getQuestionFrequency,
} from '../data/examFrequency';
import { NextGuidance, QuestionProgress } from '../store/profileStore';
import { PriorityDashboardSection } from '../components/PriorityDashboardSection';
import {
  IconArrowLeft,
  IconBook,
  IconCheck,
  IconFlame,
  IconPen,
  IconRefresh,
  IconSort,
} from '../components/Icons';

interface ChapterStat {
  chapterId: number;
  totalQuestions: number;
  answered: number;
  mastered: number;
  retryCount: number;
  masteryPercent: number;
  readSections: number;
  totalSections: number;
}

interface OverviewViewProps {
  studentName: string;
  examGoalTitle: string;
  examGoalChapters: number[];
  examReadinessPercent: number;
  goalMasteredQuestions: number;
  goalTotalQuestions: number;
  bankTotalQuestions: number;
  bankAnsweredCount: number;
  bankMasteredQuestions: number;
  bankMasteryPercent: number;
  goalBankTotal: number;
  goalBankMastered: number;
  dailyGoal: number;
  todayCount: number;
  streakDays: number;
  retryCount: number;
  wrongFlaggedCount: number;
  retryPreferBank?: boolean;
  questionProgress: Record<string, QuestionProgress>;
  chapterStats: ChapterStat[];
  nextGuidance: NextGuidance;
  onExecuteGuidance: (guidance: NextGuidance) => void;
  onOpenStudy: (chapterId: number) => void;
  onOpenPractice: (options?: {
    chapterId?: number | 'goal' | 'all';
    status?: 'all' | 'weak' | 'wrong_flagged' | 'unanswered' | 'solved';
    priorityTier?: PriorityTier | 'all';
    focusQuestionId?: string;
    sortByPriority?: boolean;
    mode?: 'guided' | 'bank' | 'exam';
    bankSource?: string;
    examSource?: 'bank' | 'guided' | 'mixed' | 'wrong';
  }) => void;
  onOpenGoalSettings: () => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  studentName,
  examGoalTitle,
  examGoalChapters,
  examReadinessPercent,
  goalMasteredQuestions,
  goalTotalQuestions,
  bankTotalQuestions,
  bankMasteredQuestions,
  goalBankTotal,
  goalBankMastered,
  dailyGoal,
  todayCount,
  streakDays,
  retryCount,
  wrongFlaggedCount,
  retryPreferBank = false,
  questionProgress,
  chapterStats,
  nextGuidance,
  onExecuteGuidance,
  onOpenStudy,
  onOpenPractice,
  onOpenGoalSettings,
}) => {
  const [showAllChapters, setShowAllChapters] = useState(false);
  const [sortChaptersByPriority, setSortChaptersByPriority] = useState(false);
  const combinedTotal = goalTotalQuestions + goalBankTotal;
  const combinedMastered = goalMasteredQuestions + goalBankMastered;
  const combinedPercent =
    combinedTotal > 0 ? Math.round((combinedMastered / combinedTotal) * 100) : examReadinessPercent;
  const goalSet = new Set(examGoalChapters);

  const visibleChapters = useMemo(() => {
    const base = showAllChapters
      ? [...CHAPTERS]
      : CHAPTERS.filter((ch) => goalSet.has(ch.id));
    if (sortChaptersByPriority) {
      base.sort((a, b) => {
        const sa = getChapterPriorityStat(a.id);
        const sb = getChapterPriorityStat(b.id);
        if (sb.totalOccurrences !== sa.totalOccurrences) {
          return sb.totalOccurrences - sa.totalOccurrences;
        }
        return sb.tier1Count - sa.tier1Count;
      });
    }
    return base;
  }, [showAllChapters, sortChaptersByPriority, examGoalChapters]);

  const tier1Mastery = useMemo(() => {
    const t1 = ALL_QUESTIONS.filter((q) => getQuestionFrequency(q.id).priorityTier === 1);
    const done = t1.filter((q) => questionProgress[q.id]?.mastered).length;
    return { total: t1.length, done };
  }, [questionProgress]);

  const getChapterStatus = (stat?: ChapterStat): { label: string; cls: string } => {
    if (!stat) return { label: 'لم يبدأ', cls: 'badge' };
    if (stat.masteryPercent >= 85 && stat.readSections === stat.totalSections) {
      return { label: 'جاهز', cls: 'badge badge-matched' };
    }
    if (stat.retryCount > 0) {
      return { label: `إعادة (${stat.retryCount})`, cls: 'badge badge-partial' };
    }
    if (stat.answered > 0) {
      return { label: 'قيد التدريب', cls: 'badge badge-primary' };
    }
    if (stat.readSections > 0) {
      return { label: 'قيد القراءة', cls: 'badge badge-accent' };
    }
    return { label: 'لم يبدأ', cls: 'badge' };
  };

  return (
    <div>
      <section className="card guidance-hero" aria-label="لوحة التوجيه الذكي">
        <div className="guidance-top">
          <div>
            <div className="guidance-eyebrow">
              {studentName ? `أهلاً ${studentName}` : 'مقرر سلم ١٠٧'} · هدفك الحالي: {examGoalTitle}
            </div>
            <h1 className="page-title" style={{ marginTop: '6px' }}>
              {nextGuidance.title}
            </h1>
            <p className="muted-text" style={{ margin: '6px 0 0' }}>
              {nextGuidance.description}
            </p>
          </div>

          <button
            type="button"
            className="btn btn-sm"
            onClick={onOpenGoalSettings}
          >
            تعديل وحدات الاختبار
          </button>
        </div>

        <div className="guidance-readiness">
          <div className="stat-row-top">
            <span>
              جاهزية خطتك — <strong>{examGoalTitle}</strong> ({examGoalChapters.length} وحدات)
            </span>
            <span className="muted-text">
              {combinedMastered} / {combinedTotal} سؤالاً متقناً ({combinedPercent}%)
            </span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${combinedPercent}%` }} />
          </div>
          <div className="muted-text" style={{ fontSize: '0.82rem' }}>
            الاختبارات السابقة: {goalBankMastered}/{goalBankTotal} · أسئلة المنهج: {goalMasteredQuestions}/{goalTotalQuestions}
          </div>
        </div>

        <div className="guidance-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onExecuteGuidance(nextGuidance)}
          >
            <span>{nextGuidance.ctaLabel}</span>
            <IconArrowLeft size={17} />
          </button>

          <button
            type="button"
            className="btn"
            onClick={() => onOpenPractice({ chapterId: 'all', mode: 'bank' })}
          >
            <IconFlame size={16} />
            <span>الاختبارات السابقة ({bankTotalQuestions})</span>
          </button>

          {nextGuidance.type !== 'retry' && retryCount > 0 && (
            <button
              type="button"
              className="btn"
              onClick={() =>
                onOpenPractice({
                  chapterId: 'all',
                  status: 'weak',
                  mode: retryPreferBank ? 'bank' : 'guided',
                })
              }
            >
              <IconRefresh size={16} />
              <span>أسئلة للإعادة ({retryCount})</span>
            </button>
          )}

          {wrongFlaggedCount > 0 && (
            <button
              type="button"
              className="btn"
              onClick={() =>
                onOpenPractice({
                  chapterId: 'all',
                  mode: 'exam',
                  examSource: 'wrong',
                })
              }
            >
              <IconPen size={16} />
              <span>اختبار أخطائي ({wrongFlaggedCount})</span>
            </button>
          )}
        </div>
      </section>

      <div className="metrics-grid">
        <button
          type="button"
          className="metric-card metric-card-btn"
          onClick={() => onOpenPractice({ chapterId: 'all', mode: 'bank' })}
        >
          <div className="metric-label">الاختبارات السابقة</div>
          <div className="metric-value" style={{ color: 'var(--primary)' }}>
            {bankMasteredQuestions} / {bankTotalQuestions}
          </div>
        </button>
        <div className="metric-card">
          <div className="metric-label">نسبة الجاهزية</div>
          <div className="metric-value">{combinedPercent}%</div>
        </div>
        <button
          type="button"
          className="metric-card metric-card-btn"
          onClick={() =>
            retryCount > 0
              ? onOpenPractice({
                  chapterId: 'all',
                  status: 'weak',
                  mode: retryPreferBank ? 'bank' : 'guided',
                })
              : onOpenPractice({ chapterId: 'goal', status: 'unanswered' })
          }
        >
          <div className="metric-label">أسئلة للإعادة</div>
          <div className="metric-value" style={{ color: retryCount > 0 ? 'var(--partial)' : undefined }}>
            {retryCount}
          </div>
        </button>
        <div className="metric-card">
          <div className="metric-label">هدف اليوم</div>
          <div className="metric-value">
            {todayCount} / {dailyGoal}
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-label">أيام الالتزام</div>
          <div className="metric-value">{streakDays}</div>
        </div>
        <button
          type="button"
          className="metric-card metric-card-btn"
          onClick={() =>
            onOpenPractice({ chapterId: 'all', priorityTier: 1, sortByPriority: true })
          }
        >
          <div className="metric-label">الأشد تكراراً</div>
          <div className="metric-value" style={{ color: 'var(--tier1)' }}>
            {tier1Mastery.done} / {tier1Mastery.total}
          </div>
        </button>
      </div>

      <div className="section-header" style={{ marginTop: '8px' }}>
        <div>
          <h2 className="section-title">
            {showAllChapters ? 'جميع وحدات المقرر (١ – ١٢)' : `مسار وحدات ${examGoalTitle}`}
          </h2>
          <p className="muted-text" style={{ margin: '2px 0 0' }}>
            {showAllChapters
              ? 'الوحدات الاثنتا عشرة كاملة مع أولوية الاختبارات وحالة القراءة والتدريب.'
              : 'الوحدات المحددة لاختبارك القادم مع مؤشر الأولوية والتكرار في الاختبارات السابقة.'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn btn-sm ${sortChaptersByPriority ? 'btn-primary' : ''}`}
            onClick={() => setSortChaptersByPriority((prev) => !prev)}
          >
            <IconSort size={14} />
            <span>{sortChaptersByPriority ? 'مرتّبة بالأولوية' : 'ترتيب بالأولوية'}</span>
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setShowAllChapters((prev) => !prev)}
          >
            {showAllChapters ? `عرض وحدات اختباري (${examGoalChapters.length})` : 'عرض جميع الوحدات (١٢)'}
          </button>
        </div>
      </div>

      <div className="chapters-grid">
        {visibleChapters.map((ch) => {
          const stat = chapterStats.find((s) => s.chapterId === ch.id);
          const prio = getChapterPriorityStat(ch.id);
          const pct = stat?.masteryPercent ?? 0;
          const status = getChapterStatus(stat);
          const isInGoal = goalSet.has(ch.id);
          const prioBadgeCls =
            prio.priorityLevel === 'critical'
              ? 'badge tier-badge-t1'
              : prio.priorityLevel === 'high'
                ? 'badge tier-badge-t2'
                : 'badge tier-badge-t3';

          return (
            <article key={ch.id} className="card chapter-card">
              <div>
                <div className="chapter-card-top">
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <span className="badge badge-primary">{ch.numberLabel}</span>
                    <span className={prioBadgeCls} title={`وزن الاختبارات السابقة: ${prio.sharePercent}%`}>
                      {prio.priorityLevel === 'critical' && <IconFlame size={12} />}
                      <span>{prio.priorityLabel} · {prio.totalOccurrences}×</span>
                    </span>
                    {isInGoal && showAllChapters && (
                      <span className="badge badge-accent">ضمن الاختبار</span>
                    )}
                    <span className={status.cls}>{status.label}</span>
                  </div>
                  <span className="muted-text">{ch.pageRange}</span>
                </div>

                <h3 className="chapter-title">{ch.title}</h3>
                <div className="chapter-meta">
                  <span>{prio.bankQuestionCount} سؤال اختبار · {stat?.totalQuestions ?? 0} سؤال منهج</span>
                  <span>
                    الإتقان: {pct}%
                  </span>
                  <span>
                    القراءة: {stat?.readSections ?? 0}/{stat?.totalSections ?? ch.sections.length}
                  </span>
                </div>
              </div>

              <div>
                <div className="progress-track" style={{ marginBottom: '14px' }}>
                  <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>
                <div className="chapter-actions">
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => onOpenStudy(ch.id)}
                  >
                    <IconBook size={15} />
                    <span>قراءة</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onOpenPractice({ chapterId: ch.id, status: 'all' })}
                  >
                    {stat && stat.masteryPercent >= 85 ? (
                      <IconCheck size={15} />
                    ) : (
                      <IconPen size={15} />
                    )}
                    <span>تدريب</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <PriorityDashboardSection
        questionProgress={questionProgress}
        chapterStats={chapterStats}
        onOpenStudy={onOpenStudy}
        onOpenPractice={(opts) => onOpenPractice(opts)}
      />
    </div>
  );
};
