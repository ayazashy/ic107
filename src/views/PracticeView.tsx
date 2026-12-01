import React, { useEffect, useMemo, useState } from 'react';
import { CHAPTERS } from '../data/chapters';
import {
  ALL_QUESTIONS,
  CATEGORY_LABELS,
  CATEGORY_SHORT_LABELS,
  IMPORTANCE_LABELS,
} from '../data/questions';
import { evaluateAnswer } from '../engine/grader';
import { QuestionProgress } from '../store/profileStore';
import { EssayQuestion, EvaluationResult, QuestionCategory } from '../types/ic107';
import {
  IconArrowLeft,
  IconArrowRight,
  IconBookmark,
  IconBulb,
  IconCheck,
  IconClose,
  IconPartial,
  IconRefresh,
} from '../components/Icons';

export interface PracticeFilters {
  chapterId: number | 'all';
  category: QuestionCategory | 'all';
  status: 'all' | 'unanswered' | 'weak' | 'bookmarked';
  focusQuestionId?: string;
}

interface PracticeViewProps {
  filters: PracticeFilters;
  onChangeFilters: (next: PracticeFilters) => void;
  questionProgress: Record<string, QuestionProgress>;
  weakQuestionIds: string[];
  onRecordAttempt: (questionId: string, chapterId: number, score: number, answer: string) => void;
  onToggleBookmark: (questionId: string) => void;
  onMarkSelfVerified: (questionId: string) => void;
}

type PracticeMode = 'guided' | 'exam';

interface ExamSessionState {
  questions: EssayQuestion[];
  currentIndex: number;
  answers: Record<string, string>;
  results: Record<string, EvaluationResult>;
  finished: boolean;
}

function pickExamQuestions(chapterId: number | 'all', count = 10): EssayQuestion[] {
  const pool =
    chapterId === 'all' ? [...ALL_QUESTIONS] : ALL_QUESTIONS.filter((q) => q.chapterId === chapterId);
  const coreFirst = pool.sort((a, b) => {
    if (a.importance === 'core' && b.importance !== 'core') return -1;
    if (b.importance === 'core' && a.importance !== 'core') return 1;
    return 0;
  });
  // Deterministic stratified shuffle using current timestamp seed
  const shuffled = [...coreFirst];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  filters,
  onChangeFilters,
  questionProgress,
  weakQuestionIds,
  onRecordAttempt,
  onToggleBookmark,
  onMarkSelfVerified,
}) => {
  const [mode, setMode] = useState<PracticeMode>('guided');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answerText, setAnswerText] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [examSession, setExamSession] = useState<ExamSessionState | null>(null);

  const filteredQuestions = useMemo(() => {
    const weakSet = new Set(weakQuestionIds);
    return ALL_QUESTIONS.filter((q) => {
      if (filters.chapterId !== 'all' && q.chapterId !== filters.chapterId) return false;
      if (filters.category !== 'all' && q.category !== filters.category) return false;
      const prog = questionProgress[q.id];
      if (filters.status === 'unanswered' && (prog?.attempts ?? 0) > 0) return false;
      if (filters.status === 'weak' && !weakSet.has(q.id)) return false;
      if (filters.status === 'bookmarked' && !prog?.bookmarked) return false;
      return true;
    });
  }, [filters, questionProgress, weakQuestionIds]);

  useEffect(() => {
    if (filters.focusQuestionId) {
      const idx = filteredQuestions.findIndex((q) => q.id === filters.focusQuestionId);
      if (idx >= 0) {
        setCurrentIdx(idx);
        setEvaluation(null);
        setAnswerText('');
        setShowHint(false);
        return;
      }
    }
    setCurrentIdx(0);
    setEvaluation(null);
    setAnswerText('');
    setShowHint(false);
  }, [filters.chapterId, filters.category, filters.status, filters.focusQuestionId, filteredQuestions.length]);

  const activeQuestion =
    mode === 'exam' && examSession
      ? examSession.questions[examSession.currentIndex]
      : filteredQuestions[currentIdx];

  const handleStartExam = () => {
    const qs = pickExamQuestions(filters.chapterId, 10);
    setMode('exam');
    setExamSession({
      questions: qs,
      currentIndex: 0,
      answers: {},
      results: {},
      finished: false,
    });
    setAnswerText('');
    setEvaluation(null);
    setShowHint(false);
  };

  const handleEvaluate = () => {
    if (!activeQuestion) return;
    const res = evaluateAnswer(activeQuestion, answerText);
    setEvaluation(res);
    onRecordAttempt(activeQuestion.id, activeQuestion.chapterId, res.score, answerText);

    if (mode === 'exam' && examSession) {
      setExamSession({
        ...examSession,
        answers: { ...examSession.answers, [activeQuestion.id]: answerText },
        results: { ...examSession.results, [activeQuestion.id]: res },
      });
    }
  };

  const handleGoQuestion = (nextIdx: number) => {
    if (mode === 'exam' && examSession) {
      if (nextIdx >= examSession.questions.length) {
        setExamSession({ ...examSession, finished: true });
        return;
      }
      const nextQ = examSession.questions[nextIdx];
      setExamSession({ ...examSession, currentIndex: nextIdx });
      setAnswerText(examSession.answers[nextQ.id] ?? '');
      setEvaluation(examSession.results[nextQ.id] ?? null);
      setShowHint(false);
      return;
    }

    if (filteredQuestions.length === 0) return;
    const bounded = (nextIdx + filteredQuestions.length) % filteredQuestions.length;
    setCurrentIdx(bounded);
    setAnswerText('');
    setEvaluation(null);
    setShowHint(false);
  };

  const liveWordCount = useMemo(() => {
    const trimmed = answerText.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [answerText]);

  const renderEvaluationPanel = (question: EssayQuestion, res: EvaluationResult) => {
    const prog = questionProgress[question.id];
    const badgeClass =
      res.score >= 75 ? 'badge-matched' : res.score >= 50 ? 'badge-partial' : 'badge-missing';

    return (
      <div className="eval-panel" aria-live="polite">
        <div className="eval-score-header">
          <div>
            <div className="score-pill">
              <span className="score-number">{res.score}%</span>
              <span className={`badge ${badgeClass}`}>{res.bandLabel}</span>
            </div>
            <p className="muted-text" style={{ margin: '6px 0 0' }}>
              {res.feedbackSummary}
            </p>
          </div>
          {question.rubric.minRequiredPoints && (
            <span className="badge badge-primary">
              المطلوب استيفاء {question.rubric.minRequiredPoints} نقاط
            </span>
          )}
        </div>

        <div>
          <h3 className="block-title" style={{ marginBottom: '10px' }}>
            تحليل عناصر الإجابة
          </h3>
          <div className="rubric-list">
            {res.pointResults.map((pt) => (
              <div key={pt.pointId} className="rubric-item">
                <div className="rubric-item-main">
                  {pt.status === 'matched' && (
                    <span className="rubric-icon-matched">
                      <IconCheck size={17} />
                    </span>
                  )}
                  {pt.status === 'partial' && (
                    <span className="rubric-icon-partial">
                      <IconPartial size={17} />
                    </span>
                  )}
                  {pt.status === 'missing' && (
                    <span className="rubric-icon-missing">
                      <IconClose size={17} />
                    </span>
                  )}
                  <div>
                    <div>{pt.label}</div>
                    {pt.polarityIssue && (
                      <div style={{ fontSize: '0.82rem', color: 'var(--missing)' }}>
                        تنبيه: انتبه لصياغة النفي أو الإثبات في هذا العنصر.
                      </div>
                    )}
                  </div>
                </div>
                <span className="badge">
                  {pt.status === 'matched'
                    ? 'مستوفى'
                    : pt.status === 'partial'
                    ? 'جزئي'
                    : 'ناقص'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="model-answer-box">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
            <strong>الإجابة النموذجية المعتمدة</strong>
            {question.sourceExcerpt && <span className="muted-text">{question.sourceExcerpt}</span>}
          </div>
          <p className="model-answer-text">{question.modelAnswer}</p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              setEvaluation(null);
            }}
          >
            <IconRefresh size={15} />
            <span>إعادة المحاولة</span>
          </button>

          {res.score < 85 && !prog?.selfVerified && (
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onMarkSelfVerified(question.id)}
            >
              <IconCheck size={15} />
              <span>اعتماد إجابتي بالمعنى</span>
            </button>
          )}
          {prog?.selfVerified && (
            <span className="badge badge-matched">تم الاعتماد الذاتي</span>
          )}
        </div>
      </div>
    );
  };

  if (mode === 'exam' && examSession?.finished) {
    const scores = examSession.questions.map((q) => examSession.results[q.id]?.score ?? 0);
    const avg = scores.length
      ? Math.round(scores.reduce((acc, s) => acc + s, 0) / scores.length)
      : 0;

    return (
      <div className="card">
        <div className="section-header">
          <div>
            <h1 className="page-title">نتيجة الاختبار المقالي</h1>
            <p className="muted-text" style={{ margin: '4px 0 0' }}>
              أجبت على {Object.keys(examSession.results).length} من {examSession.questions.length} أسئلة.
            </p>
          </div>
          <div className="score-pill">
            <span className="score-number">{avg}%</span>
            <span className={`badge ${avg >= 75 ? 'badge-matched' : 'badge-partial'}`}>
              متوسط الدرجة
            </span>
          </div>
        </div>

        <div className="weak-list" style={{ marginBottom: '20px' }}>
          {examSession.questions.map((q, idx) => {
            const sc = examSession.results[q.id]?.score ?? 0;
            return (
              <div key={q.id} className="weak-item">
                <div>
                  <span className="muted-text" style={{ marginLeft: '8px' }}>
                    س{idx + 1}:
                  </span>
                  <span>{q.prompt}</span>
                </div>
                <span className={`badge ${sc >= 75 ? 'badge-matched' : sc >= 50 ? 'badge-partial' : 'badge-missing'}`}>
                  {sc}%
                </span>
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary" onClick={handleStartExam}>
            <span>اختبار مقالي جديد</span>
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setMode('guided');
              setExamSession(null);
            }}
          >
            <span>العودة للتدريب الموجّه</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="page-title">التدريب المقالي</h1>
          <p className="muted-text" style={{ margin: '4px 0 0' }}>
            {mode === 'exam' && examSession
              ? `اختبار مقالي — السؤال ${examSession.currentIndex + 1} من ${examSession.questions.length}`
              : `${filteredQuestions.length} سؤالاً مطابقاً للتصفية الحالية`}
          </p>
        </div>

        <div className="tabs-row" style={{ marginBottom: 0 }}>
          <button
            type="button"
            className={`tab-btn ${mode === 'guided' ? 'active' : ''}`}
            onClick={() => {
              setMode('guided');
              setExamSession(null);
              setEvaluation(null);
            }}
          >
            تدريب موجّه
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === 'exam' ? 'active' : ''}`}
            onClick={handleStartExam}
          >
            اختبار مقالي (١٠ أسئلة)
          </button>
        </div>
      </div>

      {mode === 'guided' && (
        <div className="filters-bar">
          <select
            className="select-input"
            aria-label="تصفية حسب الوحدة"
            value={filters.chapterId}
            onChange={(e) => {
              const val = e.target.value;
              onChangeFilters({
                ...filters,
                focusQuestionId: undefined,
                chapterId: val === 'all' ? 'all' : Number(val),
              });
            }}
          >
            <option value="all">جميع الوحدات (١ – ٥)</option>
            {CHAPTERS.map((ch) => (
              <option key={ch.id} value={ch.id}>
                {ch.numberLabel}: {ch.title}
              </option>
            ))}
          </select>

          <select
            className="select-input"
            aria-label="تصفية حسب نوع السؤال"
            value={filters.category}
            onChange={(e) =>
              onChangeFilters({
                ...filters,
                focusQuestionId: undefined,
                category: e.target.value as QuestionCategory | 'all',
              })
            }
          >
            <option value="all">جميع الأنواع</option>
            {(Object.keys(CATEGORY_LABELS) as QuestionCategory[]).map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>

          <select
            className="select-input"
            aria-label="تصفية حسب الحالة"
            value={filters.status}
            onChange={(e) =>
              onChangeFilters({
                ...filters,
                focusQuestionId: undefined,
                status: e.target.value as PracticeFilters['status'],
              })
            }
          >
            <option value="all">كل الأسئلة</option>
            <option value="unanswered">لم يُجب عنها</option>
            <option value="weak">نقاط الضعف ({weakQuestionIds.length})</option>
            <option value="bookmarked">المحفوظة للمراجعة</option>
          </select>
        </div>
      )}

      {!activeQuestion ? (
        <div className="card">
          <p className="muted-text" style={{ margin: '0 0 12px' }}>
            لا توجد أسئلة مطابقة لمعايير التصفية الحالية.
          </p>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() =>
              onChangeFilters({
                chapterId: 'all',
                category: 'all',
                status: 'all',
              })
            }
          >
            عرض جميع الأسئلة
          </button>
        </div>
      ) : (
        <article className="card question-card">
          <div className="question-meta-row">
            <div className="question-badges">
              <span className="badge badge-primary">
                الوحدة {activeQuestion.chapterId}
              </span>
              <span className="badge">{CATEGORY_SHORT_LABELS[activeQuestion.category]}</span>
              <span className="badge badge-accent">
                {IMPORTANCE_LABELS[activeQuestion.importance]}
              </span>
              <span className="badge">{activeQuestion.pageRef}</span>
              {mode === 'guided' && (
                <span className="muted-text">
                  ({currentIdx + 1} / {filteredQuestions.length})
                </span>
              )}
            </div>

            <button
              type="button"
              className="icon-btn"
              onClick={() => onToggleBookmark(activeQuestion.id)}
              aria-label="حفظ السؤال للمراجعة"
              title="حفظ السؤال"
              style={{
                color: questionProgress[activeQuestion.id]?.bookmarked
                  ? 'var(--primary)'
                  : undefined,
              }}
            >
              <IconBookmark
                size={17}
                filled={Boolean(questionProgress[activeQuestion.id]?.bookmarked)}
              />
            </button>
          </div>

          <h2 className="question-prompt">{activeQuestion.prompt}</h2>

          <div>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setShowHint((prev) => !prev)}
            >
              <IconBulb size={15} />
              <span>{showHint ? 'إخفاء التلميح' : 'عرض تلميح'}</span>
            </button>
            {showHint && (
              <div className="hint-box" style={{ marginTop: '10px' }}>
                {activeQuestion.hint}
              </div>
            )}
          </div>

          <div>
            <label htmlFor="essay-input" className="muted-text" style={{ display: 'block', marginBottom: '6px' }}>
              اكتب إجابتك المقالية بصياغتك (يدعم المرادفات وتجاوز الأخطاء الإملائية اليسيرة)
            </label>
            <textarea
              id="essay-input"
              className="essay-textarea"
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                  e.preventDefault();
                  handleEvaluate();
                }
              }}
              placeholder="اكتب إجابتك هنا..."
            />
          </div>

          <div className="composer-footer">
            <span className="muted-text">عدد الكلمات: {liveWordCount}</span>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {mode === 'guided' && filteredQuestions.length > 1 && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => handleGoQuestion(currentIdx - 1)}
                >
                  <IconArrowRight size={16} />
                  <span>السابق</span>
                </button>
              )}

              <button
                type="button"
                className="btn btn-primary"
                onClick={handleEvaluate}
                disabled={!answerText.trim()}
              >
                <span>تقييم الإجابة</span>
              </button>

              <button
                type="button"
                className="btn"
                onClick={() =>
                  handleGoQuestion(
                    mode === 'exam' && examSession ? examSession.currentIndex + 1 : currentIdx + 1
                  )
                }
              >
                <span>
                  {mode === 'exam' &&
                  examSession &&
                  examSession.currentIndex + 1 >= examSession.questions.length
                    ? 'إنهاء الاختبار'
                    : 'السؤال التالي'}
                </span>
                <IconArrowLeft size={16} />
              </button>
            </div>
          </div>

          {evaluation && renderEvaluationPanel(activeQuestion, evaluation)}
        </article>
      )}
    </div>
  );
};

