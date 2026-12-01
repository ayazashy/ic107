import React, { useState } from 'react';
import { CHAPTERS } from '../data/chapters';
import { NextGuidance } from '../store/profileStore';
import { IconArrowLeft, IconBook, IconCheck, IconPen, IconRefresh } from '../components/Icons';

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
  dailyGoal: number;
  todayCount: number;
  streakDays: number;
  retryCount: number;
  chapterStats: ChapterStat[];
  nextGuidance: NextGuidance;
  onExecuteGuidance: (guidance: NextGuidance) => void;
  onOpenStudy: (chapterId: number) => void;
  onOpenPractice: (options?: { chapterId?: number | 'goal' | 'all'; status?: 'all' | 'weak' | 'unanswered' }) => void;
  onOpenGoalSettings: () => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  studentName,
  examGoalTitle,
  examGoalChapters,
  examReadinessPercent,
  goalMasteredQuestions,
  goalTotalQuestions,
  dailyGoal,
  todayCount,
  streakDays,
  retryCount,
  chapterStats,
  nextGuidance,
  onExecuteGuidance,
  onOpenStudy,
  onOpenPractice,
  onOpenGoalSettings,
}) => {
  const [showAllChapters, setShowAllChapters] = useState(false);
  const goalSet = new Set(examGoalChapters);

  const visibleChapters = showAllChapters
    ? CHAPTERS
    : CHAPTERS.filter((ch) => goalSet.has(ch.id));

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
              جاهزية <strong>{examGoalTitle}</strong> ({examGoalChapters.length} وحدات)
            </span>
            <span className="muted-text">
              {goalMasteredQuestions} / {goalTotalQuestions} سؤال مُتقن ({examReadinessPercent}%)
            </span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${examReadinessPercent}%` }} />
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

          {nextGuidance.type !== 'retry' && retryCount > 0 && (
            <button
              type="button"
              className="btn"
              onClick={() => onOpenPractice({ chapterId: 'all', status: 'weak' })}
            >
              <IconRefresh size={16} />
              <span>أسئلة للإعادة ({retryCount})</span>
            </button>
          )}
        </div>
      </section>

      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-label">جاهزية الاختبار</div>
          <div className="metric-value">{examReadinessPercent}%</div>
        </div>
        <button
          type="button"
          className="metric-card metric-card-btn"
          onClick={() =>
            retryCount > 0
              ? onOpenPractice({ chapterId: 'all', status: 'weak' })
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
      </div>

      <div className="section-header" style={{ marginTop: '8px' }}>
        <div>
          <h2 className="section-title">
            {showAllChapters ? 'جميع وحدات المقرر (١ – ١١)' : `مسار وحدات ${examGoalTitle}`}
          </h2>
          <p className="muted-text" style={{ margin: '2px 0 0' }}>
            {showAllChapters
              ? 'الوحدات الإحدى عشرة كاملة مع حالة القراءة والتدريب.'
              : 'الوحدات المحددة لاختبارك القادم مرتبةً لسهولة المتابعة.'}
          </p>
        </div>

        <button
          type="button"
          className="btn btn-sm"
          onClick={() => setShowAllChapters((prev) => !prev)}
        >
          {showAllChapters ? `عرض وحدات اختباري (${examGoalChapters.length})` : 'عرض جميع الوحدات (١١)'}
        </button>
      </div>

      <div className="chapters-grid">
        {visibleChapters.map((ch) => {
          const stat = chapterStats.find((s) => s.chapterId === ch.id);
          const pct = stat?.masteryPercent ?? 0;
          const status = getChapterStatus(stat);
          const isInGoal = goalSet.has(ch.id);

          return (
            <article key={ch.id} className="card chapter-card">
              <div>
                <div className="chapter-card-top">
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <span className="badge badge-primary">{ch.numberLabel}</span>
                    {isInGoal && showAllChapters && (
                      <span className="badge badge-accent">ضمن الاختبار</span>
                    )}
                    <span className={status.cls}>{status.label}</span>
                  </div>
                  <span className="muted-text">{ch.pageRange}</span>
                </div>

                <h3 className="chapter-title">{ch.title}</h3>
                <div className="chapter-meta">
                  <span>{stat?.totalQuestions ?? 0} سؤالاً</span>
                  <span>
                    المُتقن: {stat?.mastered ?? 0} ({pct}%)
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
    </div>
  );
};
