import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CHAPTERS } from '../data/chapters';
import {
  ALL_QUESTIONS,
  CATEGORY_LABELS,
  CATEGORY_SHORT_LABELS,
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
import { getCanonicalQuestionKey } from '../utils/questionEquivalence';
import { scrollToPageTop } from '../utils/scroll';
import { CustomSelect } from '../components/CustomSelect';
import {
  IconArrowLeft,
  IconArrowRight,
  IconBook,
  IconBookmark,
  IconBulb,
  IconCheck,
  IconClipboardCheck,
  IconClose,
  IconFilter,
  IconFlame,
  IconLink,
  IconPartial,
  IconRefresh,
  IconSort,
} from '../components/Icons';

export interface PracticeFilters {
  chapterId: number | 'all' | 'goal';
  category: QuestionCategory | 'all';
  status: 'all' | 'unanswered' | 'solved' | 'weak' | 'wrong_flagged' | 'bookmarked';
  priorityTier?: PriorityTier | 'all';
  sortByPriority?: boolean;
  focusQuestionId?: string;
  mode?: 'guided' | 'bank' | 'exam';
  bankSource?: string;
  examSource?: 'bank' | 'guided' | 'mixed' | 'wrong';
}

interface PracticeViewProps {
  filters: PracticeFilters;
  examGoalChapters: number[];
  examGoalTitle: string;
  onChangeFilters: (next: PracticeFilters) => void;
  onOpenStudy: (chapterId: number) => void;
  questionProgress: Record<string, QuestionProgress>;
  weakQuestionIds: string[];
  wrongFlaggedIds?: string[];
  onRecordAttempt: (
    questionId: string,
    chapterId: number,
    score: number,
    answer: string,
    mode: QuestionAnswerMode
  ) => void;
  onToggleBookmark: (questionId: string) => void;
  onMarkSelfVerified: (questionId: string) => void;
  onClearWrongFlag?: (questionId: string) => void;
  fastAnswerAutoNext?: boolean;
}

type PracticeMode = 'guided' | 'bank' | 'exam';
type ExamSourceOption = 'bank' | 'guided' | 'mixed' | 'wrong';
type ExamStage = 'setup' | 'running' | 'graded';

interface PreparedMcqItem {
  text: string;
  isCorrect: boolean;
}

interface BatchExamSession {
  stage: ExamStage;
  questions: CompleteQuestion[];
  optionsById: Record<string, PreparedMcqItem[]>;
  selections: Record<string, number>;
  reviewFilter: 'all' | 'wrong';
}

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

const BANK_IDS_BY_LINKED_ID: Record<string, string[]> = {};
for (const b of BANK_EXAM_QUESTIONS) {
  if (!b.linkedQuestionId) continue;
  (BANK_IDS_BY_LINKED_ID[b.linkedQuestionId] ??= []).push(b.id);
}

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

const ARABIC_LETTERS = ['أ', 'ب', 'ج'] as const;
const EXAM_PRESET_COUNTS = [10, 20, 30, 40, 50] as const;

function buildMcqOptions(question: CompleteQuestion, seed: number): PreparedMcqItem[] {
  const indexed = question.mcq.options.map((text, idx) => ({
    text,
    isCorrect: idx === question.mcq.correctIndex,
  }));
  // Keep original option order (أ، ب، ج) for past-exam bank questions
  if (question.mcq.bankSource) {
    return indexed;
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
  return out;
}

function getExamPool(
  source: ExamSourceOption,
  scope: number | 'all' | 'goal',
  goalChapters: number[],
  wrongPool: CompleteQuestion[] = []
): CompleteQuestion[] {
  const goalSet = new Set(goalChapters);
  const base =
    source === 'wrong'
      ? wrongPool
      : source === 'bank'
        ? BANK_ADAPTED_QUESTIONS
        : source === 'guided'
          ? ALL_QUESTIONS
          : [...BANK_ADAPTED_QUESTIONS, ...ALL_QUESTIONS];

  return base.filter((q) => {
    if (scope === 'all') return true;
    if (scope === 'goal') return goalSet.has(q.chapterId);
    return q.chapterId === scope;
  });
}

function sampleBatchExamQuestions(pool: CompleteQuestion[], requestedCount: number): CompleteQuestion[] {
  const targetCount = Math.max(1, Math.min(requestedCount, pool.length));
  const sorted = [...pool].sort((a, b) => {
    const fa = getEffectiveFrequency(a.id);
    const fb = getEffectiveFrequency(b.id);
    if (fa.priorityTier !== fb.priorityTier) return fa.priorityTier - fb.priorityTier;
    if (fb.distinctExams !== fa.distinctExams) return fb.distinctExams - fa.distinctExams;
    return 0;
  });

  const windowSize = Math.min(sorted.length, Math.max(targetCount * 2, Math.min(sorted.length, 30)));
  const candidates = [...sorted.slice(0, windowSize)];
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  return candidates.slice(0, targetCount);
}

function createBatchSession(questions: CompleteQuestion[]): BatchExamSession {
  const seedBase = Date.now() % 100000;
  const optionsById: Record<string, PreparedMcqItem[]> = {};
  questions.forEach((q, idx) => {
    optionsById[q.id] = buildMcqOptions(q, seedBase + idx);
  });
  return {
    stage: 'running',
    questions,
    optionsById,
    selections: {},
    reviewFilter: 'all',
  };
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  filters,
  examGoalChapters,
  examGoalTitle,
  onChangeFilters,
  onOpenStudy,
  questionProgress,
  weakQuestionIds,
  wrongFlaggedIds = [],
  onRecordAttempt,
  onToggleBookmark,
  onMarkSelfVerified,
  onClearWrongFlag,
  fastAnswerAutoNext = true,
}) => {
  const [mode, setMode] = useState<PracticeMode>(filters.mode ?? 'guided');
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
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [questionSeed, setQuestionSeed] = useState(0);
  const questionCardRef = useRef<HTMLElement | null>(null);
  const lastMcqTapRef = useRef<{ idx: number; at: number } | null>(null);
  const fastAdvanceTimerRef = useRef<number | null>(null);

  const clearFastAdvanceTimer = () => {
    if (fastAdvanceTimerRef.current !== null) {
      window.clearTimeout(fastAdvanceTimerRef.current);
      fastAdvanceTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearFastAdvanceTimer();
  }, []);

  // Batch exam configuration & active session state
  const [examSource, setExamSource] = useState<ExamSourceOption>(filters.examSource ?? 'bank');
  const [examScope, setExamScope] = useState<number | 'all' | 'goal'>('goal');
  const [examCount, setExamCount] = useState<number>(20);
  const [batchExam, setBatchExam] = useState<BatchExamSession | null>(null);

  useEffect(() => {
    if (filters.mode) {
      setMode(filters.mode);
      if (filters.mode !== 'exam') {
        setBatchExam(null);
      }
    }
    if (filters.bankSource) {
      setBankSourceFilter(filters.bankSource);
    }
    if (filters.examSource) {
      setExamSource(filters.examSource);
      setExamScope('all');
      setBatchExam(null);
    }
  }, [filters.mode, filters.bankSource, filters.examSource]);

  const statusBaseQuestions = useMemo(() => {
    const goalSet = new Set(examGoalChapters);
    const sourcePool = mode === 'bank' ? BANK_ADAPTED_QUESTIONS : ALL_QUESTIONS;
    return sourcePool.filter((q) => {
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
      return true;
    });
  }, [filters.chapterId, filters.category, filters.priorityTier, mode, bankSourceFilter, examGoalChapters]);

  const isQuestionSolved = (qId: string): boolean => {
    if ((questionProgress[qId]?.attempts ?? 0) > 0) return true;
    const linkedId = LINKED_ID_BY_BANK_ID[qId];
    if (linkedId && (questionProgress[linkedId]?.attempts ?? 0) > 0) return true;
    return false;
  };

  const unansweredCount = useMemo(
    () => statusBaseQuestions.filter((q) => !isQuestionSolved(q.id)).length,
    [statusBaseQuestions, questionProgress]
  );
  const solvedCount = statusBaseQuestions.length - unansweredCount;

  const wrongFlaggedTabCount = useMemo(
    () => statusBaseQuestions.filter((q) => Boolean(questionProgress[q.id]?.wrongFlagged)).length,
    [statusBaseQuestions, questionProgress]
  );

  const filteredQuestions = useMemo(() => {
    const weakSet = new Set(weakQuestionIds);
    const list = statusBaseQuestions.filter((q) => {
      const prog = questionProgress[q.id];
      const solved = isQuestionSolved(q.id);
      if (filters.status === 'unanswered' && solved) return false;
      if (filters.status === 'solved' && !solved) return false;
      if (filters.status === 'weak' && !weakSet.has(q.id)) return false;
      if (filters.status === 'wrong_flagged' && !prog?.wrongFlagged) return false;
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
  }, [statusBaseQuestions, filters.status, filters.sortByPriority, questionProgress, weakQuestionIds]);

  const listSignature = `${mode}|${bankSourceFilter}|${filters.chapterId}|${filters.category}|${filters.status}|${filters.priorityTier ?? 'all'}|${filters.sortByPriority ? '1' : '0'}`;

  useEffect(() => {
    if (mode === 'exam') return;
    clearFastAdvanceTimer();
    const ids = filteredQuestions.map((q) => q.id);
    setSessionQueue(ids);
    setRetryInjectedAt({});
    setRetryScheduledNotice(false);

    if (filters.focusQuestionId) {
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
    setQuestionSeed((s) => s + 1);
  }, [listSignature]);

  // Handle focusQuestionId jumps even when filter signature stays unchanged
  useEffect(() => {
    if (!filters.focusQuestionId || mode === 'exam') return;
    const idx = sessionQueue.indexOf(filters.focusQuestionId);
    if (idx >= 0) {
      setCurrentIdx(idx);
      setAnswerMode('mcq');
      setAnswerText('');
      setSelectedMcqIdx(null);
      setMcqSubmitted(false);
      setEvaluation(null);
      setShowHint(false);
      setQuestionSeed((s) => s + 1);
    }
  }, [filters.focusQuestionId]);

  const scrollQuestionCardIfClipped = () => {
    if (typeof window === 'undefined') return;
    window.requestAnimationFrame(() => {
      const el = questionCardRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      // Only adjust if card top scrolled out above sticky header; avoid jumping to top of page
      if (rect.top < 70 || rect.top > window.innerHeight * 0.72) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const handleSelectMode = (nextMode: PracticeMode) => {
    clearFastAdvanceTimer();
    setMode(nextMode);
    if (nextMode !== 'exam') {
      setBatchExam(null);
    }
    setCurrentIdx(0);
    setAnswerMode('mcq');
    setAnswerText('');
    setSelectedMcqIdx(null);
    setMcqSubmitted(false);
    setEvaluation(null);
    setShowHint(false);
    setRetryScheduledNotice(false);

    // Clear any stale focus lock and avoid empty retry state when switching tabs
    let nextStatus = filters.status;
    if (nextStatus === 'weak' && (nextMode === 'guided' || nextMode === 'bank')) {
      const hasWeakInTarget = weakQuestionIds.some((id) =>
        nextMode === 'bank' ? id.startsWith('bank-') : !id.startsWith('bank-')
      );
      if (!hasWeakInTarget) {
        nextStatus = 'all';
      }
    }

    onChangeFilters({
      ...filters,
      mode: nextMode,
      status: nextStatus,
      focusQuestionId: undefined,
    });
    if (typeof window !== 'undefined' && window.scrollY > 140) {
      scrollToPageTop('smooth');
    }
  };

  const activeQuestion: CompleteQuestion | undefined = useMemo(() => {
    const qId = sessionQueue[currentIdx];
    const pool = mode === 'bank' ? BANK_ADAPTED_QUESTIONS : ALL_QUESTIONS;
    return pool.find((q) => q.id === qId) ?? filteredQuestions[0];
  }, [mode, sessionQueue, currentIdx, filteredQuestions]);

  const activeProg = activeQuestion ? questionProgress[activeQuestion.id] : undefined;
  const isDynamicRetryTurn =
    (mode === 'guided' || mode === 'bank') &&
    Boolean(retryInjectedAt[currentIdx] || (activeProg?.needsRetry && filters.status === 'weak'));

  const activeMcqItems = useMemo(() => {
    if (!activeQuestion) return [];
    return buildMcqOptions(activeQuestion, questionSeed + currentIdx);
  }, [activeQuestion, questionSeed, currentIdx]);

  const wrongFlaggedPool = useMemo(() => {
    const flaggedSet = new Set(wrongFlaggedIds);
    const seenCanon = new Set<string>();
    const out: CompleteQuestion[] = [];
    for (const q of [...BANK_ADAPTED_QUESTIONS, ...ALL_QUESTIONS]) {
      const isFlagged = flaggedSet.has(q.id) || Boolean(questionProgress[q.id]?.wrongFlagged);
      if (!isFlagged) continue;
      const canon = getCanonicalQuestionKey(q.id);
      if (seenCanon.has(canon)) continue;
      seenCanon.add(canon);
      out.push(q);
    }
    return out;
  }, [wrongFlaggedIds, questionProgress]);

  const availableExamPool = useMemo(
    () => getExamPool(examSource, examScope, examGoalChapters, wrongFlaggedPool),
    [examSource, examScope, examGoalChapters, wrongFlaggedPool]
  );

  const clampedExamCount = useMemo(
    () => Math.max(1, Math.min(examCount, Math.max(1, availableExamPool.length))),
    [examCount, availableExamPool.length]
  );

  const scheduleDynamicRetry = (qId: string) => {
    if (mode !== 'guided' && mode !== 'bank') return;
    setRetryScheduledNotice(true);
    setSessionQueue((prev) => {
      const insertAt = Math.min(prev.length, currentIdx + 3);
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

    if (res.score < 75) {
      scheduleDynamicRetry(activeQuestion.id);
    } else {
      setRetryScheduledNotice(false);
    }
  };

  const handleSubmitMcq = (overrideIdx?: number, isDoubleClick = false) => {
    const targetIdx = overrideIdx ?? selectedMcqIdx;
    if (mcqSubmitted || !activeQuestion || activeMcqItems.length === 0 || targetIdx === null) return;
    if (overrideIdx !== undefined) {
      setSelectedMcqIdx(overrideIdx);
    }
    const chosen = activeMcqItems[targetIdx];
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

    if (!chosen.isCorrect) {
      scheduleDynamicRetry(activeQuestion.id);
    } else {
      setRetryScheduledNotice(false);
    }

    if (isDoubleClick && fastAnswerAutoNext && chosen.isCorrect && sessionQueue.length > 1) {
      clearFastAdvanceTimer();
      fastAdvanceTimerRef.current = window.setTimeout(() => {
        fastAdvanceTimerRef.current = null;
        handleGoQuestion(currentIdx + 1);
      }, 170);
    }
  };

  const handleMcqOptionClick = (idx: number) => {
    if (mcqSubmitted) return;
    const now = Date.now();
    const prev = lastMcqTapRef.current;
    if (prev && prev.idx === idx && now - prev.at <= 420) {
      lastMcqTapRef.current = null;
      handleSubmitMcq(idx, true);
      return;
    }
    lastMcqTapRef.current = { idx, at: now };
    setSelectedMcqIdx(idx);
  };

  const handleGoQuestion = (nextIdx: number) => {
    clearFastAdvanceTimer();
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
    setQuestionSeed((s) => s + 1);
    scrollQuestionCardIfClipped();
  };

  const handleStartBatchExam = (customPool?: CompleteQuestion[]) => {
    const picked = customPool ?? sampleBatchExamQuestions(availableExamPool, clampedExamCount);
    if (picked.length === 0) return;
    setMode('exam');
    setBatchExam(createBatchSession(picked));
    scrollToPageTop('smooth');
  };

  const handleSelectBatchOption = (questionId: string, optionIdx: number) => {
    setBatchExam((prev) => {
      if (!prev || prev.stage !== 'running') return prev;
      return {
        ...prev,
        selections: {
          ...prev.selections,
          [questionId]: optionIdx,
        },
      };
    });
  };

  const handleSubmitBatchExam = () => {
    if (!batchExam || batchExam.stage !== 'running') return;
    let totalScore = 0;

    for (const q of batchExam.questions) {
      const selIdx = batchExam.selections[q.id];
      const items = batchExam.optionsById[q.id] ?? [];
      if (selIdx !== undefined && items[selIdx]) {
        const chosen = items[selIdx];
        const sc = chosen.isCorrect ? 100 : 0;
        totalScore += sc;
        onRecordAttempt(q.id, q.chapterId, sc, chosen.text, 'mcq');
      } else {
        onRecordAttempt(q.id, q.chapterId, 0, '', 'mcq');
      }
    }

    const avg = Math.round(totalScore / Math.max(1, batchExam.questions.length));
    trackEvent('exam_completed', {
      count: batchExam.questions.length,
      averageScore: avg,
    });

    setBatchExam((prev) => (prev ? { ...prev, stage: 'graded', reviewFilter: 'all' } : prev));
    scrollToPageTop('smooth');
  };

  const liveWordCount = useMemo(() => {
    const trimmed = answerText.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [answerText]);

  const hasActivePracticeFilters =
    filters.chapterId !== 'goal' ||
    filters.category !== 'all' ||
    filters.status !== 'all' ||
    (filters.priorityTier ?? 'all') !== 'all' ||
    Boolean(filters.sortByPriority) ||
    bankSourceFilter !== 'all';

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

  // Top Header Subtitle
  const headerSubtitle = useMemo(() => {
    if (mode === 'exam') {
      if (!batchExam) return 'اختر مصدر الأسئلة وعددها ثم ابدأ الاختبار وصحّحه دفعة واحدة';
      if (batchExam.stage === 'running') {
        const answered = Object.keys(batchExam.selections).length;
        return `أجبت على ${answered} من ${batchExam.questions.length} سؤالاً`;
      }
      const correct = batchExam.questions.filter((q) => {
        const s = batchExam.selections[q.id];
        return s !== undefined && batchExam.optionsById[q.id]?.[s]?.isCorrect;
      }).length;
      const pct = Math.round((correct / Math.max(1, batchExam.questions.length)) * 100);
      return `نتيجة الاختبار: ${correct} من ${batchExam.questions.length} (${pct}%)`;
    }
    return `${filteredQuestions.length} سؤالاً مطابقاً للتصفية الحالية`;
  }, [mode, batchExam, filteredQuestions.length]);

  const chapterSelectOptions = useMemo(
    () => [
      { value: 'goal', label: `وحدات خطتي (${examGoalTitle})` },
      { value: 'all', label: 'جميع الوحدات (١ – ١٢)' },
      ...CHAPTERS.map((ch) => ({
        value: String(ch.id),
        label: `${ch.numberLabel}: ${ch.title}`,
      })),
    ],
    [examGoalTitle]
  );

  const categorySelectOptions = useMemo(
    () => [
      { value: 'all', label: 'جميع الأنواع' },
      ...(Object.keys(CATEGORY_LABELS) as QuestionCategory[]).map((cat) => ({
        value: cat,
        label: CATEGORY_LABELS[cat],
      })),
    ],
    []
  );

  const statusSelectOptions = useMemo(
    () => [
      { value: 'all', label: `كل الأسئلة (${statusBaseQuestions.length})` },
      { value: 'unanswered', label: `لم تُحل بعد (${unansweredCount})` },
      { value: 'solved', label: `تم حلها (${solvedCount})` },
      { value: 'wrong_flagged', label: `أخطائي المُعلّمة (${wrongFlaggedTabCount})` },
      { value: 'weak', label: `للإعادة التلقائية (${weakQuestionIds.length})` },
      { value: 'bookmarked', label: 'المحفوظة للمراجعة' },
    ],
    [statusBaseQuestions.length, unansweredCount, solvedCount, wrongFlaggedTabCount, weakQuestionIds.length]
  );

  const prioritySelectOptions = useMemo(
    () => [
      { value: 'all', label: 'جميع الأولويات' },
      { value: '1', label: 'أولوية قصوى' },
      { value: '2', label: 'أولوية عالية' },
      { value: '3', label: 'أولوية متوسطة' },
      { value: '4', label: 'داعم للمنهج' },
    ],
    []
  );

  const bankSourceSelectOptions = useMemo(
    () => [
      { value: 'all', label: `جميع الاختبارات (${BANK_EXAM_QUESTIONS.length})` },
      ...BANK_SOURCE_SUMMARY.map((src) => ({
        value: src.label,
        label: `${src.label} (${src.rawCount})`,
      })),
    ],
    []
  );

  return (
    <div>
      <div className="practice-toolbar">
        <div>
          <h1 className="page-title">التدريب والاختبار</h1>
          <p className="muted-text" style={{ margin: '4px 0 0' }}>
            {headerSubtitle}
          </p>
        </div>

        <div className="segmented-control" role="tablist" aria-label="وضع التدريب والاختبار">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'guided'}
            className={`seg-btn ${mode === 'guided' ? 'active' : ''}`}
            onClick={() => handleSelectMode('guided')}
          >
            أسئلة المنهج ({ALL_QUESTIONS.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'bank'}
            className={`seg-btn ${mode === 'bank' ? 'active' : ''}`}
            onClick={() => handleSelectMode('bank')}
          >
            الاختبارات السابقة ({BANK_EXAM_QUESTIONS.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'exam'}
            className={`seg-btn ${mode === 'exam' ? 'active' : ''}`}
            onClick={() => handleSelectMode('exam')}
          >
            محاكاة اختبار
          </button>
        </div>
      </div>

      {/* Mode: Batch Exam Simulation */}
      {mode === 'exam' && (
        <div key={batchExam ? batchExam.stage : 'setup'} className="mode-stage">
          {(!batchExam || batchExam.stage === 'setup') && (
            <section className="card exam-setup-card" aria-label="إعداد الاختبار التجريبي">
              <div>
                <h2 className="section-title">إعداد اختبار دفعة واحدة</h2>
                <p className="muted-text" style={{ margin: '4px 0 0' }}>
                  اختر عدد الأسئلة ونطاقها، وأجب عن جميع الأسئلة أولاً ثم اضغط على تصحيح الاختبار لمعرفة درجتك دفعة واحدة.
                </p>
              </div>

              <div className="exam-setup-group">
                <span className="exam-setup-label">مصدر الأسئلة</span>
                <div className="segmented-control" role="radiogroup" aria-label="مصدر أسئلة الاختبار">
                  <button
                    type="button"
                    className={`seg-btn ${examSource === 'bank' ? 'active' : ''}`}
                    onClick={() => setExamSource('bank')}
                  >
                    الاختبارات السابقة
                  </button>
                  <button
                    type="button"
                    className={`seg-btn ${examSource === 'guided' ? 'active' : ''}`}
                    onClick={() => setExamSource('guided')}
                  >
                    أسئلة المنهج
                  </button>
                  <button
                    type="button"
                    className={`seg-btn ${examSource === 'mixed' ? 'active' : ''}`}
                    onClick={() => setExamSource('mixed')}
                  >
                    شامل (المصدران)
                  </button>
                  <button
                    type="button"
                    className={`seg-btn ${examSource === 'wrong' ? 'active' : ''}`}
                    onClick={() => setExamSource('wrong')}
                  >
                    أخطائي ({wrongFlaggedPool.length})
                  </button>
                </div>
                {examSource === 'wrong' && wrongFlaggedPool.length === 0 && (
                  <p className="muted-text" style={{ margin: '4px 0 0', fontSize: '0.84rem' }}>
                    لا توجد أسئلة مُعلّمة بأخطاء حالياً؛ أي سؤال تخطئ فيه سيُضاف هنا تلقائياً حتى تزيل علامته يدوياً.
                  </p>
                )}
              </div>

              <div className="exam-setup-group" style={{ maxWidth: '380px' }}>
                <span className="exam-setup-label">نطاق الوحدات</span>
                <CustomSelect
                  fullWidth
                  ariaLabel="اختيار نطاق وحدات الاختبار"
                  value={examScope === 'goal' || examScope === 'all' ? examScope : String(examScope)}
                  onChange={(v) => setExamScope(v === 'goal' || v === 'all' ? v : Number(v))}
                  options={chapterSelectOptions}
                />
              </div>

              <div className="exam-setup-group">
                <span className="exam-setup-label">
                  عدد الأسئلة (المتاح: {availableExamPool.length} سؤالاً)
                </span>
                <div className="exam-count-row">
                  {EXAM_PRESET_COUNTS.map((cnt) => {
                    const disabled = cnt > availableExamPool.length;
                    return (
                      <button
                        key={cnt}
                        type="button"
                        disabled={disabled}
                        className={`tab-btn ${clampedExamCount === cnt ? 'active' : ''}`}
                        onClick={() => setExamCount(cnt)}
                      >
                        {cnt} سؤالاً
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    className={`tab-btn ${clampedExamCount === availableExamPool.length ? 'active' : ''}`}
                    onClick={() => setExamCount(availableExamPool.length)}
                  >
                    الكل ({availableExamPool.length})
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={Math.max(1, availableExamPool.length)}
                    value={clampedExamCount}
                    aria-label="تحديد عدد مخصص للأسئلة"
                    className="exam-custom-count"
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (!Number.isNaN(val)) {
                        setExamCount(Math.max(1, Math.min(availableExamPool.length || 1, val)));
                      }
                    }}
                  />
                </div>
              </div>

              <div className="composer-footer" style={{ paddingTop: '6px', borderTop: '1px solid var(--border)' }}>
                <span className="muted-text">
                  سيُعرض {clampedExamCount} سؤالاً متتالياً دون كشف الإجابات حتى تسليم الاختبار.
                </span>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={availableExamPool.length === 0}
                  onClick={() => handleStartBatchExam()}
                >
                  <IconClipboardCheck size={17} />
                  <span>ابدأ الاختبار ({clampedExamCount} سؤالاً)</span>
                </button>
              </div>
            </section>
          )}

          {batchExam && batchExam.stage === 'running' && (() => {
            const answeredCount = Object.keys(batchExam.selections).length;
            const remaining = batchExam.questions.length - answeredCount;
            return (
              <div>
                <div className="exam-sticky-bar">
                  <div className="exam-sticky-top">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <span className="badge badge-primary">
                        أجبت على {answeredCount} / {batchExam.questions.length}
                      </span>
                      {remaining > 0 ? (
                        <span className="muted-text" style={{ fontSize: '0.84rem' }}>
                          متبقّي {remaining}
                        </span>
                      ) : (
                        <span className="badge badge-matched">تمت الإجابة على كل الأسئلة</span>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => {
                          setBatchExam(null);
                          scrollToPageTop('smooth');
                        }}
                      >
                        تغيير الإعدادات
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={handleSubmitBatchExam}
                      >
                        <IconCheck size={15} />
                        <span>تسليم وتصحيح الاختبار</span>
                      </button>
                    </div>
                  </div>

                  <div className="exam-nav-strip" aria-label="الانتقال السريع بين أسئلة الاختبار">
                    {batchExam.questions.map((q, idx) => {
                      const answered = batchExam.selections[q.id] !== undefined;
                      return (
                        <button
                          key={q.id}
                          type="button"
                          className={`exam-nav-dot ${answered ? 'is-answered' : ''}`}
                          onClick={() =>
                            document
                              .getElementById(`exam-q-${q.id}`)
                              ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                          }
                          aria-label={`الانتقال إلى السؤال ${idx + 1}`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="exam-sheet-list">
                  {batchExam.questions.map((q, idx) => {
                    const items = batchExam.optionsById[q.id] ?? [];
                    const selectedIdx = batchExam.selections[q.id];
                    return (
                      <article key={q.id} id={`exam-q-${q.id}`} className="card question-card">
                        <div className="question-meta-row">
                          <div className="question-badges">
                            <span className="badge badge-primary">
                              سؤال {idx + 1} من {batchExam.questions.length}
                            </span>
                            <span className="badge">الوحدة {q.chapterId}</span>
                            {selectedIdx !== undefined && (
                              <span className="badge badge-matched">تم اختيار إجابة</span>
                            )}
                          </div>
                        </div>

                        <h3 className="question-prompt">
                          {q.mcq.stem || q.prompt}
                        </h3>

                        <div className="mcq-options" role="radiogroup" aria-label={`خيارات السؤال ${idx + 1}`}>
                          {items.map((opt, optIdx) => {
                            const isSelected = selectedIdx === optIdx;
                            return (
                              <button
                                key={optIdx}
                                type="button"
                                role="radio"
                                aria-checked={isSelected}
                                className={`mcq-option ${isSelected ? 'mcq-selected' : ''}`}
                                onClick={() => handleSelectBatchOption(q.id, optIdx)}
                              >
                                <span className="mcq-letter">{ARABIC_LETTERS[optIdx]}</span>
                                <span className="mcq-text">{opt.text}</span>
                              </button>
                            );
                          })}
                        </div>
                      </article>
                    );
                  })}
                </div>

                <div className="exam-sheet-submit-footer">
                  <span className="muted-text">
                    {remaining > 0
                      ? `متبقّي ${remaining} أسئلة دون إجابة؛ يمكنك إكمالها أو تسليم الاختبار الآن.`
                      : 'أتممت جميع الأسئلة — اضغط لتصحيح اختبارك بالكامل.'}
                  </span>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleSubmitBatchExam}
                  >
                    <IconCheck size={17} />
                    <span>تسليم وتصحيح الاختبار ({batchExam.questions.length} سؤالاً)</span>
                  </button>
                </div>
              </div>
            );
          })()}

          {batchExam && batchExam.stage === 'graded' && (() => {
            const gradedRows = batchExam.questions.map((q, idx) => {
              const items = batchExam.optionsById[q.id] ?? [];
              const selectedIdx = batchExam.selections[q.id];
              const isAnswered = selectedIdx !== undefined;
              const isCorrect = Boolean(isAnswered && items[selectedIdx]?.isCorrect);
              return { q, idx, items, selectedIdx, isAnswered, isCorrect };
            });

            const correctCount = gradedRows.filter((r) => r.isCorrect).length;
            const wrongQuestions = gradedRows.filter((r) => !r.isCorrect).map((r) => r.q);
            const scorePct = Math.round((correctCount / Math.max(1, gradedRows.length)) * 100);
            const weakChapters = Array.from(
              new Set(wrongQuestions.map((q) => q.chapterId))
            ).sort((a, b) => a - b);

            const displayedRows =
              batchExam.reviewFilter === 'wrong'
                ? gradedRows.filter((r) => !r.isCorrect)
                : gradedRows;

            return (
              <div>
                <section className="card exam-results-banner" aria-label="نتيجة الاختبار المصحح">
                  <div className="section-header" style={{ marginBottom: 0 }}>
                    <div>
                      <h2 className="section-title">نتيجة الاختبار المصحّح</h2>
                      <p className="muted-text" style={{ margin: '4px 0 0' }}>
                        أجبت إجابة صحيحة عن {correctCount} من أصل {gradedRows.length} سؤالاً.
                      </p>
                    </div>
                    <div className="score-pill">
                      <span className="score-number">{scorePct}%</span>
                      <span
                        className={`badge ${
                          scorePct >= 85
                            ? 'badge-matched'
                            : scorePct >= 65
                              ? 'badge-partial'
                              : 'badge-missing'
                        }`}
                      >
                        {scorePct >= 85 ? 'ممتاز' : scorePct >= 65 ? 'جيد' : 'يحتاج مراجعة'}
                      </span>
                    </div>
                  </div>

                  {weakChapters.length > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span className="muted-text" style={{ fontSize: '0.86rem' }}>
                        وحدات للمراجعة من أخطائك:
                      </span>
                      {weakChapters.map((chId) => (
                        <button
                          key={chId}
                          type="button"
                          className="btn btn-sm"
                          onClick={() => onOpenStudy(chId)}
                        >
                          <IconBook size={13} />
                          <span>الوحدة {chId}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
                    <div className="segmented-control">
                      <button
                        type="button"
                        className={`seg-btn ${batchExam.reviewFilter === 'all' ? 'active' : ''}`}
                        onClick={() =>
                          setBatchExam((prev) => (prev ? { ...prev, reviewFilter: 'all' } : prev))
                        }
                      >
                        كل الأسئلة ({gradedRows.length})
                      </button>
                      <button
                        type="button"
                        className={`seg-btn ${batchExam.reviewFilter === 'wrong' ? 'active' : ''}`}
                        onClick={() =>
                          setBatchExam((prev) => (prev ? { ...prev, reviewFilter: 'wrong' } : prev))
                        }
                      >
                        الأخطاء فقط ({wrongQuestions.length})
                      </button>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {wrongQuestions.length > 0 && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => handleStartBatchExam(wrongQuestions)}
                        >
                          <IconRefresh size={14} />
                          <span>إعادة اختبار الأخطاء ({wrongQuestions.length})</span>
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          setBatchExam(null);
                          scrollToPageTop('smooth');
                        }}
                      >
                        <span>اختبار جديد</span>
                      </button>
                    </div>
                  </div>
                </section>

                {displayedRows.length === 0 ? (
                  <div className="card">
                    <p className="muted-text" style={{ margin: 0 }}>
                      لا توجد أخطاء في هذا الاختبار — أداء رائع!
                    </p>
                  </div>
                ) : (
                  <div className="exam-sheet-list">
                    {displayedRows.map(({ q, idx, items, selectedIdx, isAnswered, isCorrect }) => (
                      <article key={q.id} className="card question-card">
                        <div className="question-meta-row">
                          <div className="question-badges">
                            <span className="badge badge-primary">سؤال {idx + 1}</span>
                            <span className="badge">الوحدة {q.chapterId}</span>
                            <span className={`badge ${isCorrect ? 'badge-matched' : 'badge-missing'}`}>
                              {isCorrect ? 'إجابة صحيحة' : isAnswered ? 'إجابة غير دقيقة' : 'لم يُجب عنه'}
                            </span>
                            {questionProgress[q.id]?.wrongFlagged && (
                              <span className="badge badge-missing">مُعلّم (خطأ)</span>
                            )}
                          </div>
                          <button
                            type="button"
                            className="icon-btn"
                            onClick={() => onToggleBookmark(q.id)}
                            aria-label="حفظ السؤال للمراجعة"
                            style={{
                              color: questionProgress[q.id]?.bookmarked ? 'var(--primary)' : undefined,
                            }}
                          >
                            <IconBookmark size={17} filled={Boolean(questionProgress[q.id]?.bookmarked)} />
                          </button>
                        </div>

                        <h3 className="question-prompt">{q.mcq.stem || q.prompt}</h3>

                        <div className="mcq-options">
                          {items.map((opt, optIdx) => {
                            const isSelected = selectedIdx === optIdx;
                            const cls = opt.isCorrect
                              ? 'mcq-correct'
                              : isSelected
                                ? 'mcq-wrong'
                                : '';
                            return (
                              <div key={optIdx} className={`mcq-option ${cls}`}>
                                <span className="mcq-letter">{ARABIC_LETTERS[optIdx]}</span>
                                <span className="mcq-text">{opt.text}</span>
                              </div>
                            );
                          })}
                        </div>

                        <div className="question-ref-bar">
                          <span style={{ lineHeight: 1.6 }}>{q.mcq.explanation}</span>
                          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            {questionProgress[q.id]?.wrongFlagged && onClearWrongFlag && (
                              <button
                                type="button"
                                className="btn btn-sm"
                                onClick={() => onClearWrongFlag(q.id)}
                              >
                                <IconCheck size={14} />
                                <span>إزالة علامة الخطأ</span>
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn btn-sm"
                              onClick={() => onOpenStudy(q.chapterId)}
                            >
                              <IconBook size={14} />
                              <span>فتح الوحدة</span>
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* Mode: Practice (Curriculum or Past Exams) */}
      {(mode === 'guided' || mode === 'bank') && (
        <div key={mode} className="mode-stage">
          <div className="filters-wrapper">
            <div className="mobile-filter-toggle">
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setShowMobileFilters((p) => !p)}
                aria-expanded={showMobileFilters}
              >
                <IconFilter size={15} />
                <span>{showMobileFilters ? 'إخفاء التصفية' : 'تصفية الأسئلة'}</span>
              </button>
              <span className="muted-text" style={{ fontSize: '0.84rem' }}>
                {filters.chapterId === 'goal'
                  ? examGoalTitle
                  : filters.chapterId === 'all'
                    ? 'كل الوحدات'
                    : `الوحدة ${filters.chapterId}`}
                {weakQuestionIds.length > 0 ? ` · للإعادة (${weakQuestionIds.length})` : ''}
              </span>
            </div>

            <div className={`practice-filters-grid ${showMobileFilters ? 'open' : ''}`}>
              <CustomSelect
                fullWidth
                labelPrefix="الوحدة"
                ariaLabel="تصفية حسب الوحدة"
                value={
                  filters.chapterId === 'all' || filters.chapterId === 'goal'
                    ? filters.chapterId
                    : String(filters.chapterId)
                }
                onChange={(val) =>
                  onChangeFilters({
                    ...filters,
                    focusQuestionId: undefined,
                    chapterId: val === 'all' || val === 'goal' ? val : Number(val),
                  })
                }
                options={chapterSelectOptions}
              />

              <CustomSelect
                fullWidth
                labelPrefix="النوع"
                ariaLabel="تصفية حسب نوع السؤال"
                value={filters.category}
                onChange={(val) =>
                  onChangeFilters({
                    ...filters,
                    focusQuestionId: undefined,
                    category: val as QuestionCategory | 'all',
                  })
                }
                options={categorySelectOptions}
              />

              <CustomSelect
                fullWidth
                labelPrefix="الحالة"
                ariaLabel="تصفية حسب الحالة"
                value={filters.status}
                onChange={(val) =>
                  onChangeFilters({
                    ...filters,
                    focusQuestionId: undefined,
                    status: val as PracticeFilters['status'],
                  })
                }
                options={statusSelectOptions}
              />

              <CustomSelect
                fullWidth
                labelPrefix="الأولوية"
                ariaLabel="تصفية حسب الأولوية في الاختبارات"
                value={
                  filters.priorityTier === undefined || filters.priorityTier === 'all'
                    ? 'all'
                    : String(filters.priorityTier)
                }
                onChange={(v) =>
                  onChangeFilters({
                    ...filters,
                    focusQuestionId: undefined,
                    priorityTier: v === 'all' ? 'all' : (Number(v) as PriorityTier),
                  })
                }
                options={prioritySelectOptions}
              />

              {mode === 'bank' && (
                <CustomSelect
                  fullWidth
                  labelPrefix="المصدر"
                  ariaLabel="تصفية حسب الاختبار السابق"
                  value={bankSourceFilter}
                  onChange={(val) => {
                    setBankSourceFilter(val);
                    onChangeFilters({
                      ...filters,
                      bankSource: val,
                      focusQuestionId: undefined,
                    });
                  }}
                  options={bankSourceSelectOptions}
                />
              )}

              <div className="practice-filter-switches">
                <button
                  type="button"
                  className={`btn btn-sm ${filters.status === 'unanswered' ? 'btn-primary' : ''}`}
                  onClick={() =>
                    onChangeFilters({
                      ...filters,
                      focusQuestionId: undefined,
                      status: filters.status === 'unanswered' ? 'all' : 'unanswered',
                    })
                  }
                >
                  <span>غير المحلولة ({unansweredCount})</span>
                </button>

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
                >
                  <IconSort size={14} />
                  <span>{filters.sortByPriority ? 'مرتّب بالأولوية' : 'ترتيب بالأولوية'}</span>
                </button>

                {hasActivePracticeFilters && (
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => {
                      setBankSourceFilter('all');
                      onChangeFilters({
                        chapterId: 'goal',
                        category: 'all',
                        status: 'all',
                        priorityTier: 'all',
                        sortByPriority: false,
                        mode,
                        bankSource: 'all',
                      });
                    }}
                  >
                    <span>إعادة ضبط</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {!activeQuestion ? (
            <div className="card">
              <p className="muted-text" style={{ margin: '0 0 12px' }}>
                لا توجد أسئلة مطابقة لمعايير التصفية الحالية.
              </p>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setBankSourceFilter('all');
                  onChangeFilters({
                    chapterId: 'all',
                    category: 'all',
                    status: 'all',
                    priorityTier: 'all',
                    mode,
                    bankSource: 'all',
                    focusQuestionId: undefined,
                  });
                }}
              >
                عرض جميع الأسئلة (١ – ١٢)
              </button>
            </div>
          ) : (
            <article
              ref={questionCardRef}
              key={activeQuestion.id}
              className="card question-card question-card-enter"
            >
              {(() => {
                const qFreq = getEffectiveFrequency(activeQuestion.id);
                const tierMeta = PRIORITY_TIER_META[qFreq.priorityTier];
                const sourcesBadgeText =
                  activeQuestion.mcq.bankSources && activeQuestion.mcq.bankSources.length > 1
                    ? activeQuestion.mcq.bankSources.join(' · ')
                    : activeQuestion.mcq.bankSource;
                const linkedCurrId = LINKED_ID_BY_BANK_ID[activeQuestion.id];
                const linkedBankIds = BANK_IDS_BY_LINKED_ID[activeQuestion.id] ?? [];
                const linkedCurrProg = linkedCurrId ? questionProgress[linkedCurrId] : undefined;

                return (
                  <>
                    <div className="question-meta-row">
                      <div className="question-badges">
                        <span className="badge badge-primary">
                          الوحدة {activeQuestion.chapterId}
                        </span>
                        <span className={`badge tier-badge-t${qFreq.priorityTier}`}>
                          {qFreq.priorityTier === 1 && <IconFlame size={12} />}
                          <span>
                            {tierMeta.shortLabel}
                            {qFreq.distinctExams > 0 ? ` · تكرر ${qFreq.distinctExams}×` : ''}
                          </span>
                        </span>
                        <span className="badge">
                          {CATEGORY_SHORT_LABELS[activeQuestion.category]}
                        </span>
                        {activeProg && activeProg.attempts > 0 ? (
                          <span className="badge badge-matched">
                            حُلّ مسبقاً ({activeProg.bestScore}%)
                          </span>
                        ) : linkedCurrProg && linkedCurrProg.attempts > 0 ? (
                          <span className="badge badge-accent">
                            حُلّ في المنهج ({linkedCurrProg.bestScore}%)
                          </span>
                        ) : null}
                        {isDynamicRetryTurn && (
                          <span className="badge badge-partial">إعادة للمراجعة</span>
                        )}
                        {activeProg?.wrongFlagged && (
                          <span className="badge badge-missing">مُعلّم (خطأ سابق)</span>
                        )}
                        <span className="muted-text" style={{ fontSize: '0.84rem' }}>
                          ({currentIdx + 1} من {sessionQueue.length || filteredQuestions.length})
                        </span>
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
                            اكتب إجابتك المقالية بصياغتك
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
                            {sessionQueue.length > 1 && (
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

                            {sessionQueue.length > 1 && (
                              <button
                                type="button"
                                className="btn"
                                onClick={() => handleGoQuestion(currentIdx + 1)}
                              >
                                <span>التالي</span>
                                <IconArrowLeft size={16} />
                              </button>
                            )}
                          </div>
                        </div>

                        {evaluation && renderEssayEvaluation(activeQuestion, evaluation)}
                      </>
                    ) : (
                      <>
                        <div className="mcq-options" role="radiogroup" aria-label="خيارات الإجابة">
                          {activeMcqItems.map((opt, idx) => {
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
                                onClick={() => handleMcqOptionClick(idx)}
                                onDoubleClick={() => handleSubmitMcq(idx, true)}
                              >
                                <span className="mcq-letter">{ARABIC_LETTERS[idx]}</span>
                                <span className="mcq-text">{opt.text}</span>
                              </button>
                            );
                          })}
                        </div>

                        <div className="composer-footer">
                          <span className="muted-text">
                            {fastAnswerAutoNext
                              ? 'انقر مرتين على الخيار لتأكيده والانتقال تلقائياً عند الصواب'
                              : 'اختر الإجابة (أو انقر مرتين للتأكيد مباشرة)'}
                          </span>
                          <div className="action-btn-group">
                            {sessionQueue.length > 1 && (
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
                                onClick={() => handleSubmitMcq()}
                                disabled={selectedMcqIdx === null}
                              >
                                <span>تحقق من الإجابة</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="btn btn-primary"
                                onClick={() => handleGoQuestion(currentIdx + 1)}
                              >
                                <span>السؤال التالي</span>
                                <IconArrowLeft size={16} />
                              </button>
                            )}
                          </div>
                        </div>

                        {mcqSubmitted && selectedMcqIdx !== null && activeMcqItems[selectedMcqIdx] && (
                          <div className="eval-panel" aria-live="polite">
                            <div className="eval-score-header">
                              <div>
                                <div className="score-pill">
                                  <span className="score-number">
                                    {activeMcqItems[selectedMcqIdx].isCorrect ? '100%' : '0%'}
                                  </span>
                                  <span
                                    className={`badge ${
                                      activeMcqItems[selectedMcqIdx].isCorrect
                                        ? 'badge-matched'
                                        : 'badge-missing'
                                    }`}
                                  >
                                    {activeMcqItems[selectedMcqIdx].isCorrect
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

                    {/* Subtle Source & Cross-Link Reference Bar */}
                    <div className="question-ref-bar">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span className="muted-text">{activeQuestion.pageRef}</span>
                        {sourcesBadgeText && (
                          <span className="exam-mini-chip">{sourcesBadgeText}</span>
                        )}
                        {qFreq.examCodes.slice(0, 4).map((code) => (
                          <span key={code} className="exam-mini-chip">
                            {EXAM_SOURCE_BY_CODE[code].shortLabel}
                          </span>
                        ))}
                        {qFreq.examCodes.length > 4 && (
                          <span className="exam-mini-chip">+{qFreq.examCodes.length - 4}</span>
                        )}
                      </div>

                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        {activeProg?.wrongFlagged && onClearWrongFlag && (
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => onClearWrongFlag(activeQuestion.id)}
                            title="إزالة علامة الخطأ يدوياً بعد إتقان السؤال"
                          >
                            <IconCheck size={14} />
                            <span>إزالة علامة الخطأ</span>
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => onOpenStudy(activeQuestion.chapterId)}
                        >
                          <IconBook size={14} />
                          <span>تحقق في المادة العلمية</span>
                        </button>

                        {linkedCurrId && (
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => {
                              onChangeFilters({
                                ...filters,
                                chapterId: activeQuestion.chapterId,
                                status: 'all',
                                priorityTier: 'all',
                                mode: 'guided',
                                focusQuestionId: linkedCurrId,
                              });
                              scrollQuestionCardIfClipped();
                            }}
                          >
                            <IconLink size={14} />
                            <span>سؤال المنهج المرتبط</span>
                          </button>
                        )}

                        {mode === 'guided' && linkedBankIds.length > 0 && (
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => {
                              onChangeFilters({
                                ...filters,
                                chapterId: 'all',
                                status: 'all',
                                priorityTier: 'all',
                                mode: 'bank',
                                bankSource: 'all',
                                focusQuestionId: linkedBankIds[0],
                              });
                              scrollQuestionCardIfClipped();
                            }}
                          >
                            <IconLink size={14} />
                            <span>أسئلة الاختبارات المرتبطة ({linkedBankIds.length})</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </>
                );
              })()}
            </article>
          )}
        </div>
      )}
    </div>
  );
};
