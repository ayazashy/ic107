import React, { useRef, useState } from 'react';
import { CHAPTERS } from '../data/chapters';
import { ALL_QUESTIONS, CATEGORY_LABELS } from '../data/questions';
import { BANK_EXAM_QUESTIONS } from '../data/questions/bankQuestions';
import { RecentAttempt, StudentInfo } from '../store/profileStore';
import { QuestionCategory } from '../types/ic107';
import { getCanonicalQuestionKey } from '../utils/questionEquivalence';
import {
  IconArrowLeft,
  IconCheck,
  IconClipboardCheck,
  IconDownload,
  IconTrash,
  IconUpload,
} from '../components/Icons';

interface ProfileViewProps {
  student: StudentInfo;
  onUpdateStudent: (patch: Partial<StudentInfo>) => void;
  chapterStats: {
    chapterId: number;
    totalQuestions: number;
    answered: number;
    mastered: number;
    masteryPercent: number;
  }[];
  categoryStats: {
    category: QuestionCategory;
    total: number;
    attempted: number;
    avgScore: number | null;
  }[];
  weakQuestionIds: string[];
  wrongFlaggedIds: string[];
  recentAttempts: RecentAttempt[];
  fullProfileJson: string;
  onImportJson: (text: string) => { ok: boolean; error?: string };
  onResetProfile: () => void;
  onReviewQuestion: (questionId: string) => void;
  onClearWrongFlag: (questionId: string) => void;
  onStartWrongExam: () => void;
}

const GOAL_PRESETS: { label: string; title: string; chapters: number[] }[] = [
  { label: 'الوحدات ١ – ٥', title: 'الاختبار الفصلي الأول', chapters: [1, 2, 3, 4, 5] },
  { label: 'الوحدات ٦ – ١٢', title: 'الاختبار الفصلي الثاني', chapters: [6, 7, 8, 9, 10, 11, 12] },
  {
    label: 'جميع الوحدات (١ – ١٢)',
    title: 'شامل المقرر (١ – ١٢)',
    chapters: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  },
];

export const ProfileView: React.FC<ProfileViewProps> = ({
  student,
  onUpdateStudent,
  chapterStats,
  categoryStats,
  weakQuestionIds,
  wrongFlaggedIds,
  recentAttempts,
  fullProfileJson,
  onImportJson,
  onResetProfile,
  onReviewQuestion,
  onClearWrongFlag,
  onStartWrongExam,
}) => {
  const uniqueWrongIds = React.useMemo(() => {
    const sorted = [...wrongFlaggedIds].sort((a, b) => {
      const aBank = a.startsWith('bank-') ? 0 : 1;
      const bBank = b.startsWith('bank-') ? 0 : 1;
      return aBank - bBank;
    });
    const seen = new Set<string>();
    return sorted.filter((id) => {
      const k = getCanonicalQuestionKey(id);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }, [wrongFlaggedIds]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const toggleGoalChapter = (chId: number) => {
    const exists = student.examGoalChapters.includes(chId);
    if (exists && student.examGoalChapters.length === 1) return;
    const next = exists
      ? student.examGoalChapters.filter((id) => id !== chId)
      : [...student.examGoalChapters, chId].sort((a, b) => a - b);
    onUpdateStudent({ examGoalChapters: next });
  };

  const handleExport = () => {
    const blob = new Blob([fullProfileJson], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ic107-profile-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage('تم تصدير ملف بيانات الطالب بنجاح.');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = onImportJson(text);
    setStatusMessage(res.ok ? 'تم استيراد بيانات الطالب بنجاح.' : res.error ?? 'فشل الاستيراد.');
    e.target.value = '';
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="page-title">ملف الطالب والإعدادات</h1>
          <p className="muted-text" style={{ margin: '4px 0 0' }}>
            تحفظ جميع البيانات محلياً على جهازك ويمكنك تعديل هدف الاختبار القادم في أي وقت.
          </p>
        </div>
      </div>

      <section className="card" style={{ marginBottom: '20px' }}>
        <h2 className="section-title" style={{ marginBottom: '14px' }}>
          البيانات الأساسية
        </h2>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="student-name">اسم الطالب</label>
            <input
              id="student-name"
              type="text"
              className="text-input"
              value={student.name}
              onChange={(e) => onUpdateStudent({ name: e.target.value })}
              placeholder="الاسم الثلاثي"
            />
          </div>
          <div className="form-field">
            <label htmlFor="student-id">الرقم الجامعي / الشعبة</label>
            <input
              id="student-id"
              type="text"
              className="text-input"
              value={student.academicId}
              onChange={(e) => onUpdateStudent({ academicId: e.target.value })}
              placeholder="مثال: 446000000"
            />
          </div>
          <div className="form-field">
            <label htmlFor="daily-goal">الهدف اليومي (عدد الأسئلة)</label>
            <input
              id="daily-goal"
              type="number"
              min={1}
              max={50}
              className="text-input"
              value={student.dailyGoal}
              onChange={(e) =>
                onUpdateStudent({ dailyGoal: Math.max(1, Math.min(50, Number(e.target.value) || 5)) })
              }
            />
          </div>
        </div>

        <div style={{ marginTop: '14px', paddingTop: '14px', borderTop: '1px solid var(--border)' }}>
          <button
            type="button"
            className={`check-chip ${student.fastAnswerAutoNext ? 'checked' : ''}`}
            style={{ width: '100%' }}
            onClick={() =>
              onUpdateStudent({ fastAnswerAutoNext: !student.fastAnswerAutoNext })
            }
            aria-pressed={student.fastAnswerAutoNext}
          >
            <span className="check-box">
              {student.fastAnswerAutoNext && <IconCheck size={14} />}
            </span>
            <span className="check-label">
              <strong>التقدّم السريع عند النقر المزدوج:</strong> عند النقر مرتين على الإجابة الصحيحة، ينتقل مباشرةً للسؤال التالي (وعند الخطأ يظهر التصحيح والشرح كالمعتاد).
            </span>
          </button>
        </div>
      </section>

      <section id="goal-settings" className="card" style={{ marginBottom: '20px' }}>
        <div className="section-header" style={{ marginBottom: '12px' }}>
          <div>
            <h2 className="section-title">إعدادات هدف الاختبار القادم</h2>
            <p className="muted-text" style={{ margin: '4px 0 0' }}>
              حدّد الوحدات المشمولة في اختبارك لتظهر في لوحة التوجيه ومسار المراجعة.
            </p>
          </div>
        </div>

        <div className="form-field" style={{ marginBottom: '12px', maxWidth: '420px' }}>
          <label htmlFor="exam-goal-title">مسمى الاختبار القادم</label>
          <input
            id="exam-goal-title"
            type="text"
            className="text-input"
            value={student.examGoalTitle}
            onChange={(e) => onUpdateStudent({ examGoalTitle: e.target.value })}
            placeholder="الاختبار الفصلي الأول"
          />
        </div>

        <div className="preset-row" style={{ marginBottom: '12px' }}>
          {GOAL_PRESETS.map((p) => {
            const isSelected =
              p.chapters.length === student.examGoalChapters.length &&
              p.chapters.every((c, idx) => student.examGoalChapters[idx] === c);
            return (
              <button
                key={p.label}
                type="button"
                className={`tab-btn ${isSelected ? 'active' : ''}`}
                onClick={() =>
                  onUpdateStudent({
                    examGoalTitle: p.title,
                    examGoalChapters: p.chapters,
                  })
                }
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <div className="chapter-checklist">
          {CHAPTERS.map((ch) => {
            const checked = student.examGoalChapters.includes(ch.id);
            return (
              <button
                key={ch.id}
                type="button"
                className={`check-chip ${checked ? 'checked' : ''}`}
                onClick={() => toggleGoalChapter(ch.id)}
                aria-pressed={checked}
              >
                <span className="check-box">{checked && <IconCheck size={14} />}</span>
                <span className="check-label">
                  <strong>{ch.numberLabel}:</strong> {ch.title}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="profile-grid">
        <section className="card">
          <h2 className="section-title" style={{ marginBottom: '12px' }}>
            الإتقان حسب الوحدات (١ – ١٢)
          </h2>
          {CHAPTERS.map((ch) => {
            const st = chapterStats.find((s) => s.chapterId === ch.id);
            const pct = st?.masteryPercent ?? 0;
            return (
              <div key={ch.id} className="stat-row">
                <div className="stat-row-top">
                  <span>
                    {ch.numberLabel}: {ch.title}
                  </span>
                  <span className="muted-text">
                    {st?.mastered ?? 0}/{st?.totalQuestions ?? 0} ({pct}%)
                  </span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </section>

        <section className="card">
          <h2 className="section-title" style={{ marginBottom: '12px' }}>
            الأداء حسب نوع السؤال
          </h2>
          {categoryStats.map((cs) => (
            <div key={cs.category} className="stat-row">
              <div className="stat-row-top">
                <span>{CATEGORY_LABELS[cs.category]}</span>
                <span className="muted-text">
                  {cs.avgScore !== null
                    ? `المتوسط ${cs.avgScore}% (${cs.attempted}/${cs.total})`
                    : `لم يُختبر (0/${cs.total})`}
                </span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${cs.avgScore ?? 0}%` }} />
              </div>
            </div>
          ))}
        </section>
      </div>

      <section className="card" style={{ marginBottom: '20px' }}>
        <div className="section-header" style={{ marginBottom: '12px' }}>
          <div>
            <h2 className="section-title">
              الأسئلة المُعلّمة كأخطاء ({uniqueWrongIds.length})
            </h2>
            <p className="muted-text" style={{ margin: '4px 0 0', fontSize: '0.86rem' }}>
              يبقى كل سؤال تخطئ فيه مُعلّماً هنا حتى تزيل علامته يدوياً بعد إتقانه.
            </p>
          </div>
          {uniqueWrongIds.length > 0 && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={onStartWrongExam}
            >
              <IconClipboardCheck size={15} />
              <span>بدء اختبار أخطائي ({uniqueWrongIds.length})</span>
            </button>
          )}
        </div>
        {uniqueWrongIds.length === 0 ? (
          <p className="muted-text" style={{ margin: 0 }}>
            لا توجد أسئلة مُعلّمة بأخطاء حالياً.
          </p>
        ) : (
          <div className="weak-list">
            {uniqueWrongIds.slice(0, 20).map((qId) => {
              const q = ALL_QUESTIONS.find((item) => item.id === qId);
              const bq = !q ? BANK_EXAM_QUESTIONS.find((item) => item.id === qId) : undefined;
              if (!q && !bq) return null;
              const chId = q?.chapterId ?? bq!.chapterId;
              const sub = q ? q.pageRef : bq!.bankSource;
              const text = q ? q.mcq.stem || q.prompt : bq!.stem;
              return (
                <div key={qId} className="weak-item">
                  <div>
                    <div className="muted-text" style={{ fontSize: '0.82rem' }}>
                      الوحدة {chId} · {sub}
                    </div>
                    <div>{text}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', flexShrink: 0 }}>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => onClearWrongFlag(qId)}
                      title="إزالة علامة الخطأ يدوياً"
                    >
                      <IconCheck size={14} />
                      <span>إزالة العلامة</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={() => onReviewQuestion(qId)}
                    >
                      <span>أعد الحل</span>
                      <IconArrowLeft size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="card" style={{ marginBottom: '20px' }}>
        <h2 className="section-title" style={{ marginBottom: '12px' }}>
          الأسئلة المجدولة للإعادة التلقائية ({weakQuestionIds.length})
        </h2>
        {weakQuestionIds.length === 0 ? (
          <p className="muted-text" style={{ margin: 0 }}>
            لا توجد أسئلة مؤجلة للإعادة حالياً؛ ستظهر هنا أي أسئلة تقل درجتها عن ٧٥٪ حتى يتم إتقانها.
          </p>
        ) : (
          <div className="weak-list">
            {weakQuestionIds.slice(0, 15).map((qId) => {
              const q = ALL_QUESTIONS.find((item) => item.id === qId);
              const bq = !q ? BANK_EXAM_QUESTIONS.find((item) => item.id === qId) : undefined;
              if (!q && !bq) return null;
              const chId = q?.chapterId ?? bq!.chapterId;
              const sub = q ? q.pageRef : bq!.bankSource;
              const text = q ? q.prompt : bq!.stem;
              return (
                <div key={qId} className="weak-item">
                  <div>
                    <div className="muted-text" style={{ fontSize: '0.82rem' }}>
                      الوحدة {chId} · {sub}
                    </div>
                    <div>{text}</div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => onReviewQuestion(qId)}
                  >
                    <span>أعد الحل الآن</span>
                    <IconArrowLeft size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="card" style={{ marginBottom: '20px' }}>
        <h2 className="section-title" style={{ marginBottom: '12px' }}>
          سجل المحاولات الأخيرة
        </h2>
        {recentAttempts.length === 0 ? (
          <p className="muted-text" style={{ margin: 0 }}>
            لم تُسجل محاولات تقييم بعد.
          </p>
        ) : (
          <>
            <div className="table-wrap desktop-only">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>السؤال</th>
                    <th>الوحدة</th>
                    <th>النمط</th>
                    <th>الدرجة</th>
                    <th>التاريخ</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAttempts.slice(0, 15).map((att, idx) => {
                    const q = ALL_QUESTIONS.find((item) => item.id === att.questionId);
                    const bq = !q
                      ? BANK_EXAM_QUESTIONS.find((item) => item.id === att.questionId)
                      : undefined;
                    const label = q?.prompt ?? bq?.stem;
                    return (
                      <tr key={`${att.questionId}-${idx}`}>
                        <td>
                          {label
                            ? label.slice(0, 62) + (label.length > 62 ? '...' : '')
                            : att.questionId}
                        </td>
                        <td>الوحدة {att.chapterId}</td>
                        <td>{att.mode === 'mcq' ? 'اختيار من متعدد' : 'مقالي'}</td>
                        <td>
                          <span
                            className={`badge ${
                              att.score >= 75
                                ? 'badge-matched'
                                : att.score >= 50
                                ? 'badge-partial'
                                : 'badge-missing'
                            }`}
                          >
                            {att.score}%
                          </span>
                        </td>
                        <td className="muted-text">
                          {new Date(att.timestamp).toLocaleDateString('ar-SA')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mobile-attempt-cards">
              {recentAttempts.slice(0, 12).map((att, idx) => {
                const q = ALL_QUESTIONS.find((item) => item.id === att.questionId);
                const bq = !q
                  ? BANK_EXAM_QUESTIONS.find((item) => item.id === att.questionId)
                  : undefined;
                const label = q?.prompt ?? bq?.stem;
                return (
                  <div key={`${att.questionId}-m-${idx}`} className="attempt-mobile-card">
                    <div style={{ fontWeight: 600, fontSize: '0.94rem' }}>
                      {label
                        ? label.slice(0, 80) + (label.length > 80 ? '...' : '')
                        : att.questionId}
                    </div>
                    <div className="attempt-mobile-meta">
                      <span>الوحدة {att.chapterId}</span>
                      <span>{att.mode === 'mcq' ? 'اختيار من متعدد' : 'مقالي'}</span>
                      <span
                        className={`badge ${
                          att.score >= 75
                            ? 'badge-matched'
                            : att.score >= 50
                            ? 'badge-partial'
                            : 'badge-missing'
                        }`}
                      >
                        {att.score}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>

      <section className="card">
        <h2 className="section-title" style={{ marginBottom: '12px' }}>
          إدارة البيانات المحلية
        </h2>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button type="button" className="btn btn-sm" onClick={handleExport}>
            <IconDownload size={15} />
            <span>تصدير البيانات (JSON)</span>
          </button>

          <button
            type="button"
            className="btn btn-sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <IconUpload size={15} />
            <span>استيراد البيانات</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            style={{ display: 'none' }}
            onChange={handleImportFile}
          />

          {!confirmReset ? (
            <button
              type="button"
              className="btn btn-sm btn-danger"
              onClick={() => setConfirmReset(true)}
            >
              <IconTrash size={15} />
              <span>مسح السجل</span>
            </button>
          ) : (
            <div style={{ display: 'inline-flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <span className="muted-text">تأكيد مسح جميع البيانات؟</span>
              <button
                type="button"
                className="btn btn-sm btn-danger"
                onClick={() => {
                  onResetProfile();
                  setConfirmReset(false);
                  setStatusMessage('تمت إعادة تعيين ملف الطالب.');
                }}
              >
                نعم، امسح السجل
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setConfirmReset(false)}
              >
                إلغاء
              </button>
            </div>
          )}
        </div>
        {statusMessage && (
          <p className="muted-text" style={{ margin: '10px 0 0' }}>
            {statusMessage}
          </p>
        )}
      </section>
    </div>
  );
};
