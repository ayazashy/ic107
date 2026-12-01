import React, { useRef, useState } from 'react';
import { CHAPTERS } from '../data/chapters';
import { ALL_QUESTIONS, CATEGORY_LABELS } from '../data/questions';
import { RecentAttempt, StudentInfo } from '../store/profileStore';
import { QuestionCategory } from '../types/ic107';
import {
  IconArrowLeft,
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
  recentAttempts: RecentAttempt[];
  fullProfileJson: string;
  onImportJson: (text: string) => { ok: boolean; error?: string };
  onResetProfile: () => void;
  onReviewQuestion: (questionId: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  student,
  onUpdateStudent,
  chapterStats,
  categoryStats,
  weakQuestionIds,
  recentAttempts,
  fullProfileJson,
  onImportJson,
  onResetProfile,
  onReviewQuestion,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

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
          <h1 className="page-title">ملف الطالب والتقدم الدراسي</h1>
          <p className="muted-text" style={{ margin: '4px 0 0' }}>
            تحفظ جميع البيانات محلياً على جهازك ويمكنك تصديرها أو استيرادها في أي وقت.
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
      </section>

      <div className="profile-grid">
        <section className="card">
          <h2 className="section-title" style={{ marginBottom: '12px' }}>
            الإتقان حسب الوحدات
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
            الأداء حسب نوع السؤال المقالي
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
        <h2 className="section-title" style={{ marginBottom: '12px' }}>
          الأسئلة المحتاجة للمراجعة ({weakQuestionIds.length})
        </h2>
        {weakQuestionIds.length === 0 ? (
          <p className="muted-text" style={{ margin: 0 }}>
            لا توجد نقاط ضعف مسجلة حالياً؛ ستظهر هنا الأسئلة التي تقل نتيجتها عن ٧٥٪ لإعادة التدريب.
          </p>
        ) : (
          <div className="weak-list">
            {weakQuestionIds.slice(0, 12).map((qId) => {
              const q = ALL_QUESTIONS.find((item) => item.id === qId);
              if (!q) return null;
              return (
                <div key={qId} className="weak-item">
                  <div>
                    <div className="muted-text" style={{ fontSize: '0.82rem' }}>
                      الوحدة {q.chapterId} · {q.pageRef}
                    </div>
                    <div>{q.prompt}</div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => onReviewQuestion(q.id)}
                  >
                    <span>مراجعة الآن</span>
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
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>السؤال</th>
                  <th>الوحدة</th>
                  <th>الدرجة</th>
                  <th>التاريخ</th>
                </tr>
              </thead>
              <tbody>
                {recentAttempts.slice(0, 15).map((att, idx) => {
                  const q = ALL_QUESTIONS.find((item) => item.id === att.questionId);
                  return (
                    <tr key={`${att.questionId}-${idx}`}>
                      <td>{q ? q.prompt.slice(0, 68) + (q.prompt.length > 68 ? '...' : '') : att.questionId}</td>
                      <td>الوحدة {att.chapterId}</td>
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
            <div style={{ display: 'inline-flex', gap: '8px', alignItems: 'center' }}>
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

