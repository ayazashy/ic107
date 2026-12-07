import React, { useEffect, useMemo, useState } from 'react';
import { CHAPTERS } from '../data/chapters';
import {
  ALL_QUESTIONS,
  CATEGORY_LABELS,
  CATEGORY_SHORT_LABELS,
  IMPORTANCE_LABELS,
} from '../data/questions';
import { BANK_EXAM_QUESTIONS, BANK_SOURCE_SUMMARY } from '../data/questions/bankQuestions';
import {
  EXAM_SOURCE_BY_CODE,
  ExamSourceCode,
  PRIORITY_TIER_META,
  PriorityTier,
  QuestionFrequencyInfo,
  getQuestionFrequency,
} from '../data/examFrequency';
import { evaluateAnswer } from '../engine/grader';
import { QuestionAnswerMode, QuestionProgress } from '../store/profileStore';
import { CompleteQuestion, EvaluationResult, QuestionCategory } from '../types/ic107';
import { trackEvent } from '../utils/analytics';
import {
  IconArrowLeft,
  IconArrowRight,
  IconBookmark,
  IconBulb,
  IconCheck,
  IconClose,
  IconFlame,
  IconPartial,
  IconRefresh,
  IconSort,
} from '../components/Icons';

export interface PracticeFilters {
  chapterId: number | 'all' | 'goal';
  category: QuestionCategory | 'all';
  status: 'all' | 'unanswered' | 'weak' | 'bookmarked';
  priorityTier?: PriorityTier | 'all';
  sortByPriority?: boolean;
  focusQuestionId?: string;
  mode?: 'guided' | 'bank';
  bankSource?: string;
}

interface PracticeViewProps {
  filters: PracticeFilters;
  examGoalChapters: number[];
  examGoalTitle: string;
  onChangeFilters: (next: PracticeFilters) => void;
  questionProgress: Record<string, QuestionProgress>;
  weakQuestionIds: string[];
  onRecordAttempt: (
    questionId: string,
    chapterId: number,
    score: number,
    answer: string,
    mode: QuestionAnswerMode
  ) => void;
  onToggleBookmark: (questionId: string) => void;
  onMarkSelfVerified: (questionId: string) => void;
}

type PracticeMode = 'guided' | 'bank' | 'exam';

const BANK_ADAPTED_QUESTIONS: CompleteQuestion[] = BANK_EXAM_QUESTIONS.map((b) => {
  const linked = b.linkedQuestionId
    ? ALL_QUESTIONS.find((q) => q.id === b.linkedQuestionId)
    : undefined;
  return {
    id: b.id,
    chapterId: b.chapterId,
    sectionTitle: b.bankSource,
    pageRef: linked?.pageRef ?? `الوحدة ${b.chapterId}`,
    category: linked?.category ?? 'definition',
    importance: linked?.importance ?? 'high',
    prompt: b.stem,
    hint: linked?.hint ?? b.explanation,
    modelAnswer: linked?.modelAnswer ?? b.options[b.correctIndex],
    sourceExcerpt: `${b.bankSource}${linked?.sourceExcerpt ? ` — ${linked.sourceExcerpt}` : ''}`,
    rubric: linked?.rubric ?? {
      points: [
        {
          id: 'p1',
          label: b.options[b.correctIndex],
          weight: 100,
          concepts: [{ terms: [b.options[b.correctIndex]] }],
        },
      ],
    },
    mcq: {
      stem: b.stem,
      options: b.options,
      correctIndex: b.correctIndex,
      explanation: b.explanation,
      bankSource: b.bankSource,
      bankSources: b.bankSources,
    },
  };
});

const LINKED_ID_BY_BANK_ID: Record<string, string> = Object.fromEntries(
  BANK_EXAM_QUESTIONS.filter((b) => b.linkedQuestionId).map((b) => [b.id, b.linkedQuestionId!])
);

const BANK_META_BY_ID = Object.fromEntries(BANK_EXAM_QUESTIONS.map((b) => [b.id, b]));

function getEffectiveFrequency(questionId: string): QuestionFrequencyInfo {
  const bankMeta = BANK_META_BY_ID[questionId];
  const base = getQuestionFrequency(LINKED_ID_BY_BANK_ID[questionId] ?? questionId);
  if (!bankMeta) return base;

  const mergedCodes = Array.from(
    new Set<ExamSourceCode>([
      ...base.examCodes,
      ...(bankMeta.examCodes as ExamSourceCode[]),
    ])
  );
  const distinctExams = Math.max(base.distinctExams, mergedCodes.length);
  const totalOccurrences = Math.max(base.totalOccurrences, bankMeta.rawOccurrences);
  const priorityTier: PriorityTier =
    distinctExams >= 4 ? 1 : distinctExams >= 2 ? 2 : 3;

  return {
    questionId,
    chapterId: bankMeta.chapterId,
    distinctExams,
    totalOccurrences,
    examCodes: mergedCodes,
    priorityTier,
    rank: base.rank,
  };
}

interface ExamSessionState {
  questions: CompleteQuestion[];
  currentIndex: number;
  answers: Record<string, string>;
  results: Record<string, { score: number; mode: QuestionAnswerMode; evalRes?: EvaluationResult; selectedMcq?: number }>;
  finished: boolean;
}

const ARABIC_LETTERS = ['أ', 'ب', 'ج'] as const;

function shuffleMcqOptions(question: CompleteQuestion, seed: number): {
  items: { text: string; isCorrect: boolean }[];
} {
  const indexed = question.mcq.options.map((text, idx) => ({
    text,
    isCorrect: idx === question.mcq.correctIndex,
  }));
  // Preserve exact bank order (أ، ب، ج) for verbatim past-exam bank questions
  if (question.mcq.bankSource) {
    return { items: indexed };
  }
  let h = seed;
  for (let i = 0; i < question.id.length; i++) {
    h = (h * 31 + question.id.charCodeAt(i)) % 100000;
  }
  const out = [...indexed];
  for (let i = out.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) & 0x7fffffff;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return { items: out };
}

function pickExamQuestions(
  scope: number | 'all' | 'goal',
  goalChapters: number[],
  sourceMode: 'guided' | 'bank' = 'guided',
  count = 10
): CompleteQuestion[] {
  const goalSet = new Set(goalChapters);
  const basePool = sourceMode === 'bank' ? BANK_ADAPTED_QUESTIONS : ALL_QUESTIONS;
  const pool = basePool.filter((q) => {
    if (scope === 'all') return true;
    if (scope === 'goal') return goalSet.has(q.chapterId);
    return q.chapterId === scope;
  });
  const sorted = [...pool].sort((a, b) => {
    const fa = getEffectiveFrequency(a.id);
    const fb = getEffectiveFrequency(b.id);
    if (fa.priorityTier !== fb.priorityTier) return fa.priorityTier - fb.priorityTier;
    if (fb.distinctExams !== fa.distinctExams) return fb.distinctExams - fa.distinctExams;
    if (a.importance === 'core' && b.importance !== 'core') return -1;
    if (b.importance === 'core' && a.importance !== 'core') return 1;
    return 0;
  });
  // Take weighted top slice so high-repeat questions lead mock exams cleanly
  const highYieldPool = sorted.slice(0, Math.min(sorted.length, Math.max(count * 2, 24)));
  const shuffled = [...highYieldPool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  filters,
  examGoalChapters,
  examGoalTitle,
  onChangeFilters,
  questionProgress,
  weakQuestionIds,
  onRecordAttempt,
  onToggleBookmark,
  onMarkSelfVerified,
}) => {
  const [mode, setMode] = useState<PracticeMode>(filters.mode ?? 'guided');
  const [lastExamSourceMode, setLastExamSourceMode] = useState<'guided' | 'bank'>(
    filters.mode ?? 'guided'
  );
  const [bankSourceFilter, setBankSourceFilter] = useState<string>(filters.bankSource ?? 'all');
  const [answerMode, setAnswerMode] = useState<QuestionAnswerMode>('mcq');
  const [sessionQueue, setSessionQueue] = useState<string[]>([]);
  const [retryInjectedAt, setRetryInjectedAt] = useState<Record<number, boolean>>({});
  const [retryScheduledNotice, setRetryScheduledNotice] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answerText, setAnswerText] = useState('');
  const [selectedMcqIdx, setSelectedMcqIdx] = useState<number | null>(null);
  const [mcqSubmitted, setMcqSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [examSession, setExamSession] = useState<ExamSessionState | null>(null);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  useEffect(() => {
    if (filters.mode) {
      setMode(filters.mode);
      setExamSession(null);
    }
    if (filters.bankSource) {
      setBankSourceFilter(filters.bankSource);
    }
  }, [filters.mode, filters.bankSource]);

  const filteredQuestions = useMemo(() => {
    const weakSet = new Set(weakQuestionIds);
    const goalSet = new Set(examGoalChapters);
    const sourcePool = mode === 'bank' ? BANK_ADAPTED_QUESTIONS : ALL_QUESTIONS;
    const list = sourcePool.filter((q) => {
      if (mode === 'bank' && bankSourceFilter !== 'all') {
        const meta = BANK_META_BY_ID[q.id];
        const matchesSource =
          meta?.bankSources.includes(bankSourceFilter) || q.mcq.bankSource === bankSourceFilter;
        if (!matchesSource) return false;
      }
      if (filters.chapterId === 'goal' && !goalSet.has(q.chapterId)) return false;
      if (typeof filters.chapterId === 'number' && q.chapterId !== filters.chapterId) return false;
      if (filters.category !== 'all' && q.category !== filters.category) return false;
      const tierFilter = filters.priorityTier ?? 'all';
      if (tierFilter !== 'all' && getEffectiveFrequency(q.id).priorityTier !== tierFilter) {
        return false;
      }
      const prog = questionProgress[q.id];
      if (filters.status === 'unanswered' && (prog?.attempts ?? 0) > 0) return false;
      if (filters.status === 'weak' && !weakSet.has(q.id)) return false;
      if (filters.status === 'bookmarked' && !prog?.bookmarked) return false;
      return true;
    });
    if (filters.sortByPriority) {
      return [...list].sort((a, b) => {
        const fa = getEffectiveFrequency(a.id);
        const fb = getEffectiveFrequency(b.id);
        if (fa.priorityTier !== fb.priorityTier) return fa.priorityTier - fb.priorityTier;
        if (fb.distinctExams !== fa.distinctExams) return fb.distinctExams - fa.distinctExams;
        if (fb.totalOccurrences !== fa.totalOccurrences) return fb.totalOccurrences - fa.totalOccurrences;
        return a.chapterId - b.chapterId;
      });
    }
    return list;
  }, [filters, mode, bankSourceFilter, examGoalChapters, questionProgress, weakQuestionIds]);

  const filterSignature = `${mode}|${bankSourceFilter}|${filters.chapterId}|${filters.category}|${filters.status}|${filters.priorityTier ?? 'all'}|${filters.sortByPriority ? '1' : '0'}|${filters.focusQuestionId ?? ''}`;

  // Rebuild guided/bank session queue when filters change
  useEffect(() => {
    const ids = filteredQuestions.map((q) => q.id);
    setSessionQueue(ids);
    setRetryInjectedAt({});
    setRetryScheduledNotice(false);

    if (filters.focusQuestionId) {
      const targetIsBank = filters.focusQuestionId.startsWith('bank-');
      if (targetIsBank && mode !== 'bank') {
        setMode('bank');
      } else if (!targetIsBank && mode === 'bank') {
        setMode('guided');
      }
      const idx = ids.indexOf(filters.focusQuestionId);
      setCurrentIdx(idx >= 0 ? idx : 0);
    } else {
      setCurrentIdx(0);
    }
    setAnswerMode('mcq');
    setAnswerText('');
    setSelectedMcqIdx(null);
    setMcqSubmitted(false);
    setEvaluation(null);
    setShowHint(false);
  }, [filterSignature]);

  const activeQuestion: CompleteQuestion | undefined = useMemo(() => {
    if (mode === 'exam' && examSession) {
      return examSession.questions[examSession.currentIndex];
    }
    const qId = sessionQueue[currentIdx];
    const pool = mode === 'bank' ? BANK_ADAPTED_QUESTIONS : ALL_QUESTIONS;
    return pool.find((q) => q.id === qId) ?? filteredQuestions[0];
  }, [mode, examSession, sessionQueue, currentIdx, filteredQuestions]);

  const activeProg = activeQuestion ? questionProgress[activeQuestion.id] : undefined;
  const isDynamicRetryTurn =
    (mode === 'guided' || mode === 'bank') &&
    Boolean(retryInjectedAt[currentIdx] || (activeProg?.needsRetry && filters.status === 'weak'));

  const shuffledMcq = useMemo(() => {
    if (!activeQuestion) return null;
    const seed = (activeProg?.attempts ?? 0) + currentIdx;
    return shuffleMcqOptions(activeQuestion, seed);
  }, [activeQuestion, activeProg?.attempts, currentIdx]);

  const scheduleDynamicRetry = (qId: string) => {
    if (mode !== 'guided' && mode !== 'bank') return;
    setRetryScheduledNotice(true);
    setSessionQueue((prev) => {
      const insertAt = Math.min(prev.length, currentIdx + 3);
      // Avoid duplicate retry within the next 3 positions
      const upcoming = prev.slice(currentIdx + 1, insertAt + 1);
      if (upcoming.includes(qId)) return prev;
      const next = [...prev];
      next.splice(insertAt, 0, qId);
      setRetryInjectedAt((flags) => {
        const updated: Record<number, boolean> = {};
        for (const [k, v] of Object.entries(flags)) {
          const idxNum = Number(k);
          updated[idxNum >= insertAt ? idxNum + 1 : idxNum] = v;
        }
        updated[insertAt] = true;
        return updated;
      });
      return next;
    });
  };

  const handleSwitchAnswerMode = (nextMode: QuestionAnswerMode) => {
    if (nextMode === answerMode) return;
    setAnswerMode(nextMode);
    setEvaluation(null);
    setSelectedMcqIdx(null);
    setMcqSubmitted(false);
    setRetryScheduledNotice(false);
    if (activeQuestion) {
      trackEvent('question_mode_switched', {
        questionId: activeQuestion.id,
        chapterId: activeQuestion.chapterId,
        toMode: nextMode,
      });
    }
  };

  const handleStartExam = (overrideSource?: 'guided' | 'bank') => {
    const chosenSource =
      overrideSource ?? (mode === 'exam' ? lastExamSourceMode : mode === 'bank' ? 'bank' : 'guided');
    setLastExamSourceMode(chosenSource);
    const qs = pickExamQuestions(filters.chapterId, examGoalChapters, chosenSource, 10);
    setMode('exam');
    setAnswerMode('mcq');
    setExamSession({
      questions: qs,
      currentIndex: 0,
      answers: {},
      results: {},
      finished: false,
    });
    setAnswerText('');
    setSelectedMcqIdx(null);
    setMcqSubmitted(false);
    setEvaluation(null);
    setShowHint(false);
    setRetryScheduledNotice(false);
  };

  const handleEvaluateEssay = () => {
    if (!activeQuestion) return;
    const res = evaluateAnswer(activeQuestion, answerText);
    setEvaluation(res);
    const wasRetry = Boolean(activeProg?.needsRetry || retryInjectedAt[currentIdx]);
    onRecordAttempt(activeQuestion.id, activeQuestion.chapterId, res.score, answerText, 'essay');

    trackEvent('question_answered', {
      questionId: activeQuestion.id,
      chapterId: activeQuestion.chapterId,
      mode: 'essay',
      score: res.score,
    });
    if (wasRetry && res.score >= 75) {
      trackEvent('dynamic_retry_passed', {
        questionId: activeQuestion.id,
        chapterId: activeQuestion.chapterId,
        mode: 'essay',
        score: res.score,
      });
    }

    if (res.score < 75 && (mode === 'guided' || mode === 'bank')) {
      scheduleDynamicRetry(activeQuestion.id);
    } else {
      setRetryScheduledNotice(false);
    }

    if (mode === 'exam' && examSession) {
      setExamSession({
        ...examSession,
        answers: { ...examSession.answers, [activeQuestion.id]: answerText },
        results: {
          ...examSession.results,
          [activeQuestion.id]: { score: res.score, mode: 'essay', evalRes: res },
        },
      });
    }
  };

  const handleSubmitMcq = () => {
    if (!activeQuestion || !shuffledMcq || selectedMcqIdx === null) return;
    const chosen = shuffledMcq.items[selectedMcqIdx];
    const score = chosen.isCorrect ? 100 : 0;
    setMcqSubmitted(true);
    const wasRetry = Boolean(activeProg?.needsRetry || retryInjectedAt[currentIdx]);

    onRecordAttempt(activeQuestion.id, activeQuestion.chapterId, score, chosen.text, 'mcq');

    trackEvent('question_answered', {
      questionId: activeQuestion.id,
      chapterId: activeQuestion.chapterId,
      mode: 'mcq',
      score,
    });
    if (wasRetry && score === 100) {
      trackEvent('dynamic_retry_passed', {
        questionId: activeQuestion.id,
        chapterId: activeQuestion.chapterId,
        mode: 'mcq',
        score,
      });
    }

    if (!chosen.isCorrect && (mode === 'guided' || mode === 'bank')) {
      scheduleDynamicRetry(activeQuestion.id);
    } else {
      setRetryScheduledNotice(false);
    }

    if (mode === 'exam' && examSession) {
      setExamSession({
        ...examSession,
        answers: { ...examSession.answers, [activeQuestion.id]: chosen.text },
        results: {
          ...examSession.results,
          [activeQuestion.id]: { score, mode: 'mcq', selectedMcq: selectedMcqIdx },
        },
      });
    }
  };

  const handleGoQuestion = (nextIdx: number) => {
    if (mode === 'exam' && examSession) {
      if (nextIdx >= examSession.questions.length) {
        const scores = examSession.questions.map((q) => examSession.results[q.id]?.score ?? 0);
        const avg = scores.length
          ? Math.round(scores.reduce((acc, s) => acc + s, 0) / scores.length)
          : 0;
        trackEvent('exam_completed', {
          count: examSession.questions.length,
          averageScore: avg,
        });
        setExamSession({ ...examSession, finished: true });
        return;
      }
      const nextQ = examSession.questions[nextIdx];
      const prevRes = examSession.results[nextQ.id];
      setExamSession({ ...examSession, currentIndex: nextIdx });
      setAnswerMode(prevRes?.mode ?? 'mcq');
      setAnswerText(examSession.answers[nextQ.id] ?? '');
      setEvaluation(prevRes?.evalRes ?? null);
      setSelectedMcqIdx(prevRes?.selectedMcq ?? null);
      setMcqSubmitted(Boolean(prevRes && prevRes.mode === 'mcq'));
      setShowHint(false);
      setRetryScheduledNotice(false);
      return;
    }

    if (sessionQueue.length === 0) return;
    const bounded = (nextIdx + sessionQueue.length) % sessionQueue.length;
    setCurrentIdx(bounded);
    setAnswerMode('mcq');
    setAnswerText('');
    setSelectedMcqIdx(null);
    setMcqSubmitted(false);
    setEvaluation(null);
    setShowHint(false);
    setRetryScheduledNotice(false);
  };

  const liveWordCount = useMemo(() => {
    const trimmed = answerText.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [answerText]);

  const renderEssayEvaluation = (question: CompleteQuestion, res: EvaluationResult) => {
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

        {retryScheduledNotice && (
          <div className="retry-notice">
            <IconRefresh size={16} />
            <span>سيُعاد طرح هذا السؤال تلقائياً بعد سؤالين لتثبيت إجابتك.</span>
          </div>
        )}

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
              setRetryScheduledNotice(false);
            }}
          >
            <IconRefresh size={15} />
            <span>إعادة المحاولة</span>
          </button>

          {res.score < 85 && !prog?.selfVerified && (
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                onMarkSelfVerified(question.id);
                setRetryScheduledNotice(false);
              }}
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
            <h1 className="page-title">نتيجة الاختبار الشامل</h1>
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
            const r = examSession.results[q.id];
            const sc = r?.score ?? 0;
            return (
              <div key={q.id} className="weak-item">
                <div>
                  <span className="muted-text" style={{ marginLeft: '8px' }}>
                    س{idx + 1} ({r?.mode === 'mcq' ? 'اختيار من متعدد' : 'مقالي'}):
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
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => handleStartExam(lastExamSourceMode)}
          >
            <span>اختبار جديد</span>
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setMode(lastExamSourceMode);
              setExamSession(null);
            }}
          >
            <span>
              {lastExamSourceMode === 'bank'
                ? 'العودة لبنوك الاختبارات'
                : 'العودة لأسئلة المنهج'}
            </span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="page-title">التدريب والاختبار</h1>
          <p className="muted-text" style={{ margin: '4px 0 0' }}>
            {mode === 'exam' && examSession
              ? `اختبار — السؤال ${examSession.currentIndex + 1} من ${examSession.questions.length}`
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
              setMcqSubmitted(false);
            }}
          >
            أسئلة المنهج ({ALL_QUESTIONS.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === 'bank' ? 'active' : ''}`}
            onClick={() => {
              setMode('bank');
              setExamSession(null);
              setEvaluation(null);
              setMcqSubmitted(false);
            }}
          >
            بنوك الاختبارات ({BANK_EXAM_QUESTIONS.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === 'exam' ? 'active' : ''}`}
            onClick={() => handleStartExam()}
          >
            اختبار (١٠ أسئلة)
          </button>
        </div>
      </div>

      {(mode === 'guided' || mode === 'bank') && (
        <div className="filters-wrapper">
          <div className="mobile-filter-toggle">
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setShowMobileFilters((p) => !p)}
              aria-expanded={showMobileFilters}
            >
              <span>{showMobileFilters ? 'إخفاء التصفية' : 'تصفية الأسئلة'}</span>
            </button>
            <span className="muted-text">
              {filters.chapterId === 'goal'
                ? examGoalTitle
                : filters.chapterId === 'all'
                ? 'كل الوحدات'
                : `الوحدة ${filters.chapterId}`}
              {weakQuestionIds.length > 0 ? ` · للإعادة (${weakQuestionIds.length})` : ''}
            </span>
          </div>

          <div className={`filters-bar ${showMobileFilters ? 'open' : ''}`}>
            <select
              className="select-input"
              aria-label="تصفية حسب الوحدة"
              value={filters.chapterId}
              onChange={(e) => {
                const val = e.target.value;
                onChangeFilters({
                  ...filters,
                  focusQuestionId: undefined,
                  chapterId: val === 'all' || val === 'goal' ? val : Number(val),
                });
              }}
            >
              <option value="goal">وحدات اختباري ({examGoalTitle})</option>
              <option value="all">جميع الوحدات (١ – ١٢)</option>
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
              <option value="weak">للإعادة التلقائية ({weakQuestionIds.length})</option>
              <option value="bookmarked">المحفوظة للمراجعة</option>
            </select>

            <select
              className="select-input"
              aria-label="تصفية حسب الأولوية في الاختبارات"
              value={filters.priorityTier ?? 'all'}
              onChange={(e) => {
                const v = e.target.value;
                onChangeFilters({
                  ...filters,
                  focusQuestionId: undefined,
                  priorityTier: v === 'all' ? 'all' : (Number(v) as PriorityTier),
                });
              }}
            >
              <option value="all">جميع الأولويات</option>
              <option value={1}>أولوية قصوى (Tier 1)</option>
              <option value={2}>أولوية عالية (Tier 2)</option>
              <option value={3}>أولوية متوسطة (Tier 3)</option>
              <option value={4}>تكميلي للمنهج (Tier 4)</option>
            </select>

            {mode === 'bank' && (
              <select
                className="select-input"
                aria-label="تصفية حسب نموذج الاختبار"
                value={bankSourceFilter}
                onChange={(e) => setBankSourceFilter(e.target.value)}
              >
                <option value="all">جميع النماذج الثمانية ({BANK_EXAM_QUESTIONS.length})</option>
                {BANK_SOURCE_SUMMARY.map((src) => (
                  <option key={src.code} value={src.label}>
                    {src.label} ({src.rawCount})
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              className={`btn btn-sm ${filters.sortByPriority ? 'btn-primary' : ''}`}
              onClick={() =>
                onChangeFilters({
                  ...filters,
                  focusQuestionId: undefined,
                  sortByPriority: !filters.sortByPriority,
                })
              }
              title="ترتيب الأسئلة من الأعلى تكراراً في الاختبارات السابقة"
            >
              <IconSort size={14} />
              <span>{filters.sortByPriority ? 'مرتّب بالأولوية' : 'ترتيب بالأولوية'}</span>
            </button>
          </div>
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
                priorityTier: 'all',
              })
            }
          >
            عرض جميع الأسئلة (١ – ١٢)
          </button>
        </div>
      ) : (
        <article className="card question-card">
          {(() => {
            const qFreq = getEffectiveFrequency(activeQuestion.id);
            const tierMeta = PRIORITY_TIER_META[qFreq.priorityTier];
            const sourcesBadgeText =
              activeQuestion.mcq.bankSources && activeQuestion.mcq.bankSources.length > 1
                ? activeQuestion.mcq.bankSources.join(' · ')
                : activeQuestion.mcq.bankSource;
            return (
              <>
                <div className="question-meta-row">
                  <div className="question-badges">
                    <span className="badge badge-primary">الوحدة {activeQuestion.chapterId}</span>
                    <span className={`badge tier-badge-t${qFreq.priorityTier}`}>
                      {qFreq.priorityTier === 1 && <IconFlame size={12} />}
                      <span>
                        {tierMeta.shortLabel}
                        {qFreq.distinctExams > 0
                          ? ` · ${qFreq.distinctExams}/٨ نماذج (${qFreq.totalOccurrences}×)`
                          : ''}
                      </span>
                    </span>
                    <span className="badge">{CATEGORY_SHORT_LABELS[activeQuestion.category]}</span>
                    {sourcesBadgeText && (
                      <span className="badge badge-matched">
                        نص البنك الحرفي · {sourcesBadgeText}
                      </span>
                    )}
                    <span className="badge badge-accent">
                      {IMPORTANCE_LABELS[activeQuestion.importance]}
                    </span>
                    <span className="badge">{activeQuestion.pageRef}</span>
                    {isDynamicRetryTurn && (
                      <span className="badge badge-partial">
                        إعادة تلقائية — لم يُتقن في المحاولة الأولى
                      </span>
                    )}
                    {mode === 'guided' || mode === 'bank' ? (
                      <span className="muted-text">
                        ({currentIdx + 1} / {sessionQueue.length || filteredQuestions.length})
                      </span>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => onToggleBookmark(activeQuestion.id)}
                    aria-label="حفظ السؤال للمراجعة"
                    title="حفظ السؤال"
                    style={{
                      color: activeProg?.bookmarked ? 'var(--primary)' : undefined,
                    }}
                  >
                    <IconBookmark size={17} filled={Boolean(activeProg?.bookmarked)} />
                  </button>
                </div>

                {qFreq.examCodes.length > 0 && (
                  <div className="question-exam-sources">
                    <span className="muted-text" style={{ fontSize: '0.79rem' }}>
                      ورد في:
                    </span>
                    {qFreq.examCodes.map((code) => (
                      <span key={code} className="exam-mini-chip">
                        {EXAM_SOURCE_BY_CODE[code].shortLabel}
                      </span>
                    ))}
                  </div>
                )}
              </>
            );
          })()}

          <div className="mode-switch-row">
            <span className="muted-text" style={{ fontSize: '0.86rem' }}>
              نمط الإجابة:
            </span>
            <div className="segmented-control" role="group" aria-label="تبديل نمط السؤال">
              <button
                type="button"
                className={`seg-btn ${answerMode === 'mcq' ? 'active' : ''}`}
                onClick={() => handleSwitchAnswerMode('mcq')}
                aria-pressed={answerMode === 'mcq'}
              >
                اختيار من متعدد
              </button>
              <button
                type="button"
                className={`seg-btn ${answerMode === 'essay' ? 'active' : ''}`}
                onClick={() => handleSwitchAnswerMode('essay')}
                aria-pressed={answerMode === 'essay'}
              >
                مقالي (اختياري)
              </button>
            </div>
          </div>

          <h2 className="question-prompt">
            {answerMode === 'mcq' && activeQuestion.mcq.stem
              ? activeQuestion.mcq.stem
              : activeQuestion.prompt}
          </h2>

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

          {answerMode === 'essay' ? (
            <>
              <div>
                <label
                  htmlFor="essay-input"
                  className="muted-text"
                  style={{ display: 'block', marginBottom: '6px' }}
                >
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
                      handleEvaluateEssay();
                    }
                  }}
                  placeholder="اكتب إجابتك هنا..."
                />
              </div>

              <div className="composer-footer">
                <span className="muted-text">عدد الكلمات: {liveWordCount}</span>

                <div className="action-btn-group">
                  {(mode === 'guided' || mode === 'bank') && sessionQueue.length > 1 && (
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
                    onClick={handleEvaluateEssay}
                    disabled={!answerText.trim()}
                  >
                    <span>تقييم الإجابة</span>
                  </button>

                  <button
                    type="button"
                    className="btn"
                    onClick={() =>
                      handleGoQuestion(
                        mode === 'exam' && examSession
                          ? examSession.currentIndex + 1
                          : currentIdx + 1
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

              {evaluation && renderEssayEvaluation(activeQuestion, evaluation)}
            </>
          ) : (
            <>
              <div className="mcq-options" role="radiogroup" aria-label="خيارات الإجابة">
                {shuffledMcq?.items.map((opt, idx) => {
                  const isSelected = selectedMcqIdx === idx;
                  let stateClass = '';
                  if (mcqSubmitted) {
                    if (opt.isCorrect) stateClass = 'mcq-correct';
                    else if (isSelected) stateClass = 'mcq-wrong';
                  } else if (isSelected) {
                    stateClass = 'mcq-selected';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      disabled={mcqSubmitted}
                      className={`mcq-option ${stateClass}`}
                      onClick={() => setSelectedMcqIdx(idx)}
                    >
                      <span className="mcq-letter">{ARABIC_LETTERS[idx]}</span>
                      <span className="mcq-text">{opt.text}</span>
                    </button>
                  );
                })}
              </div>

              <div className="composer-footer">
                <span className="muted-text">اختر الإجابة الصحيحة من بين الخيارات الثلاث</span>
                <div className="action-btn-group">
                  {(mode === 'guided' || mode === 'bank') && sessionQueue.length > 1 && (
                    <button
                      type="button"
                      className="btn"
                      onClick={() => handleGoQuestion(currentIdx - 1)}
                    >
                      <IconArrowRight size={16} />
                      <span>السابق</span>
                    </button>
                  )}

                  {!mcqSubmitted ? (
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={handleSubmitMcq}
                      disabled={selectedMcqIdx === null}
                    >
                      <span>تحقق من الإجابة</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() =>
                        handleGoQuestion(
                          mode === 'exam' && examSession
                            ? examSession.currentIndex + 1
                            : currentIdx + 1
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
                  )}
                </div>
              </div>

              {mcqSubmitted && shuffledMcq && selectedMcqIdx !== null && (
                <div className="eval-panel" aria-live="polite">
                  <div className="eval-score-header">
                    <div>
                      <div className="score-pill">
                        <span className="score-number">
                          {shuffledMcq.items[selectedMcqIdx].isCorrect ? '100%' : '0%'}
                        </span>
                        <span
                          className={`badge ${
                            shuffledMcq.items[selectedMcqIdx].isCorrect
                              ? 'badge-matched'
                              : 'badge-missing'
                          }`}
                        >
                          {shuffledMcq.items[selectedMcqIdx].isCorrect
                            ? 'إجابة صحيحة'
                            : 'إجابة غير دقيقة'}
                        </span>
                      </div>
                      <p className="muted-text" style={{ margin: '6px 0 0' }}>
                        {activeQuestion.mcq.explanation}
                      </p>
                    </div>
                  </div>

                  {retryScheduledNotice && (
                    <div className="retry-notice">
                      <IconRefresh size={16} />
                      <span>سيُعاد طرح هذا السؤال تلقائياً بعد سؤالين لتثبيت إجابتك.</span>
                    </div>
                  )}

                  <div className="model-answer-box">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '8px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <strong>النص المعتمد من المقرر</strong>
                      {activeQuestion.sourceExcerpt && (
                        <span className="muted-text">{activeQuestion.sourceExcerpt}</span>
                      )}
                    </div>
                    <p className="model-answer-text">{activeQuestion.modelAnswer}</p>
                  </div>
                </div>
              )}
            </>
          )}
        </article>
      )}
    </div>
  );
};
