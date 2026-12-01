import React from 'react';
import { CHAPTERS } from '../data/chapters';
import { IconArrowLeft, IconBook, IconPen } from '../components/Icons';

interface ChapterStat {
  chapterId: number;
  totalQuestions: number;
  answered: number;
  mastered: number;
  masteryPercent: number;
  readSections: number;
  totalSections: number;
}

interface OverviewViewProps {
  studentName: string;
  dailyGoal: number;
  masteryPercent: number;
  answeredCount: number;
  totalQuestions: number;
  todayCount: number;
  streakDays: number;
  weakCount: number;
  chapterStats: ChapterStat[];
  onOpenStudy: (chapterId: number) => void;
  onOpenPractice: (options?: { chapterId?: number; status?: 'all' | 'weak' | 'unanswered' }) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  studentName,
  dailyGoal,
  masteryPercent,
  answeredCount,
  totalQuestions,
  todayCount,
  streakDays,
  weakCount,
  chapterStats,
  onOpenStudy,
  onOpenPractice,
}) => {
  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="page-title">
            {studentName ? `مرحباً، ${studentName}` : 'مقرر أخلاقيات المهنة (سلم ١٠٧)'}
          </h1>
          <p className="muted-text" style={{ margin: '4px 0 0' }}>
            دراسة وتدريب مقالي شامل للوحدات الخمس الأولى من المقرر المعتمد.
          </p>
        </div>
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-label">نسبة الإتقان</div>
          <div className="metric-value">{masteryPercent}%</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">الأسئلة المُجاب عنها</div>
          <div className="metric-value">
            {answeredCount} / {totalQuestions}
          </div>
        </div>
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

      <div className="action-bar">
        <span className="muted-text">
          {weakCount > 0
            ? `لديك ${weakCount} أسئلة مقالية تحتاج إلى مراجعة وتعزيز.`
            : 'ابدأ التدريب المقالي أو راجع المادة العلمية للوحدات.'}
        </span>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {weakCount > 0 && (
            <button
              type="button"
              className="btn"
              onClick={() => onOpenPractice({ status: 'weak' })}
            >
              <span>مراجعة نقاط الضعف ({weakCount})</span>
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onOpenPractice({ status: 'unanswered' })}
          >
            <IconPen size={16} />
            <span>متابعة التدريب المقالي</span>
            <IconArrowLeft size={16} />
          </button>
        </div>
      </div>

      <div className="chapters-grid">
        {CHAPTERS.map((ch) => {
          const stat = chapterStats.find((s) => s.chapterId === ch.id);
          const pct = stat?.masteryPercent ?? 0;
          return (
            <article key={ch.id} className="card chapter-card">
              <div>
                <div className="chapter-card-top">
                  <span className="badge badge-primary">{ch.numberLabel}</span>
                  <span className="muted-text">{ch.pageRange}</span>
                </div>
                <h2 className="chapter-title">{ch.title}</h2>
                <div className="chapter-meta">
                  <span>{stat?.totalQuestions ?? 0} سؤالاً مقالياً</span>
                  <span>
                    المُتقن: {stat?.mastered ?? 0} ({pct}%)
                  </span>
                  <span>
                    المقروء: {stat?.readSections ?? 0}/{stat?.totalSections ?? ch.sections.length} أقسام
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
                    <span>قراءة الوحدة</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onOpenPractice({ chapterId: ch.id, status: 'all' })}
                  >
                    <IconPen size={15} />
                    <span>تدريب مقالي</span>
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

