import { useCallback, useEffect, useMemo, useState } from 'react';
import { CHAPTERS } from '../data/chapters';
import { ALL_QUESTIONS } from '../data/questions';
import { BANK_EXAM_QUESTIONS } from '../data/questions/bankQuestions';
import { QuestionCategory } from '../types/ic107';
import { getCanonicalQuestionKey, getEquivalentQuestionIds } from '../utils/questionEquivalence';

const STORAGE_KEY = 'ic107_student_profile_v1';

export type QuestionAnswerMode = 'essay' | 'mcq';

export interface StudentInfo {
  name: string;
  academicId: string;
  dailyGoal: number;
  theme: 'light' | 'dark';
  onboardingCompleted: boolean;
  examGoalTitle: string;
  examGoalChapters: number[];
  fastAnswerAutoNext: boolean;
}

export interface QuestionProgress {
  bestScore: number;
  lastScore: number;
  attempts: number;
  lastAnswer: string;
  lastAttemptAt: string;
  mastered: boolean;
  bookmarked: boolean;
  selfVerified: boolean;
  nextReviewAt: string;
  failedFirstAttempt: boolean;
  needsRetry: boolean;
  retryCount: number;
  wrongFlagged: boolean;
  lastMode: QuestionAnswerMode;
}

export interface RecentAttempt {
  questionId: string;
  chapterId: number;
  score: number;
  mode: QuestionAnswerMode;
  timestamp: string;
}

export interface StudentProfileState {
  version: 1;
  student: StudentInfo;
  questionProgress: Record<string, QuestionProgress>;
  readSections: Record<string, boolean>;
  activityByDate: Record<string, number>;
  recentAttempts: RecentAttempt[];
}

export interface NextGuidance {
  type: 'retry' | 'study' | 'practice' | 'exam';
  title: string;
  description: string;
  ctaLabel: string;
  targetChapterId?: number;
  targetQuestionId?: string;
}

function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDaysKey(days: number): string {
  const dt = new Date();
  dt.setDate(dt.getDate() + days);
  return getLocalDateKey(dt);
}

function normalizeExamChapters(chapters: unknown): number[] {
  if (!Array.isArray(chapters)) return [1, 2, 3, 4, 5];
  const valid = Array.from(
    new Set(
      chapters
        .map((n) => Number(n))
        .filter((n) => Number.isInteger(n) && n >= 1 && n <= 12)
    )
  ).sort((a, b) => a - b);
  return valid.length > 0 ? valid : [1, 2, 3, 4, 5];
}

export function createDefaultProfile(): StudentProfileState {
  return {
    version: 1,
    student: {
      name: '',
      academicId: '',
      dailyGoal: 5,
      theme: 'light',
      onboardingCompleted: false,
      examGoalTitle: 'الاختبار الفصلي الأول',
      examGoalChapters: [1, 2, 3, 4, 5],
      fastAnswerAutoNext: true,
    },
    questionProgress: {},
    readSections: {},
    activityByDate: {},
    recentAttempts: [],
  };
}

function isValidProfile(raw: unknown): raw is StudentProfileState {
  if (!raw || typeof raw !== 'object') return false;
  const obj = raw as Record<string, unknown>;
  if (obj.version !== 1) return false;
  if (!obj.student || typeof obj.student !== 'object') return false;
  if (!obj.questionProgress || typeof obj.questionProgress !== 'object') return false;
  if (!obj.readSections || typeof obj.readSections !== 'object') return false;
  if (!obj.activityByDate || typeof obj.activityByDate !== 'object') return false;
  if (!Array.isArray(obj.recentAttempts)) return false;
  return true;
}

function loadProfile(): StudentProfileState {
  const defaults = createDefaultProfile();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed: unknown = JSON.parse(raw);
    if (!isValidProfile(parsed)) return defaults;

    // Safely migrate older saved profiles
    const rawStudent = parsed.student as unknown as Record<string, unknown>;
    const migratedStudent: StudentInfo = {
      ...defaults.student,
      ...parsed.student,
      onboardingCompleted:
        typeof rawStudent.onboardingCompleted === 'boolean'
          ? rawStudent.onboardingCompleted
          : Boolean(parsed.student.name?.trim()),
      examGoalTitle:
        typeof rawStudent.examGoalTitle === 'string' && rawStudent.examGoalTitle.trim()
          ? rawStudent.examGoalTitle
          : defaults.student.examGoalTitle,
      examGoalChapters: normalizeExamChapters(rawStudent.examGoalChapters),
      fastAnswerAutoNext:
        typeof rawStudent.fastAnswerAutoNext === 'boolean'
          ? rawStudent.fastAnswerAutoNext
          : true,
    };

    const migratedProgress: Record<string, QuestionProgress> = {};
    for (const [qId, prog] of Object.entries(parsed.questionProgress)) {
      if (!prog || typeof prog !== 'object') continue;
      const p = prog as Partial<QuestionProgress>;
      const bestScore = typeof p.bestScore === 'number' ? p.bestScore : 0;
      const attempts = typeof p.attempts === 'number' ? p.attempts : 0;
      const selfVerified = Boolean(p.selfVerified);
      const mastered = Boolean(p.mastered) || bestScore >= 85 || selfVerified;
      const lastScore = typeof p.lastScore === 'number' ? p.lastScore : bestScore;
      const needsRetry =
        typeof p.needsRetry === 'boolean'
          ? p.needsRetry
          : attempts > 0 && !mastered && bestScore < 75;
      const wrongFlagged =
        typeof p.wrongFlagged === 'boolean'
          ? p.wrongFlagged
          : Boolean(needsRetry || (attempts > 0 && lastScore < 75));
      migratedProgress[qId] = {
        bestScore,
        lastScore,
        attempts,
        lastAnswer: typeof p.lastAnswer === 'string' ? p.lastAnswer : '',
        lastAttemptAt: typeof p.lastAttemptAt === 'string' ? p.lastAttemptAt : '',
        mastered,
        bookmarked: Boolean(p.bookmarked),
        selfVerified,
        nextReviewAt: typeof p.nextReviewAt === 'string' ? p.nextReviewAt : getLocalDateKey(),
        failedFirstAttempt:
          typeof p.failedFirstAttempt === 'boolean' ? p.failedFirstAttempt : attempts > 0 && bestScore < 75,
        needsRetry,
        retryCount: typeof p.retryCount === 'number' ? p.retryCount : 0,
        wrongFlagged,
        lastMode: p.lastMode === 'essay' ? 'essay' : 'mcq',
      };
    }

    // Retroactively sync identical repeated questions across curriculum and past-exam banks
    for (const [qId, prog] of Object.entries({ ...migratedProgress })) {
      if (prog.attempts === 0 && !prog.wrongFlagged) continue;
      for (const twinId of getEquivalentQuestionIds(qId)) {
        const curTwin = migratedProgress[twinId];
        if (
          !curTwin ||
          curTwin.attempts === 0 ||
          prog.bestScore > curTwin.bestScore ||
          (prog.wrongFlagged && !curTwin.wrongFlagged)
        ) {
          const bestScore = curTwin ? Math.max(curTwin.bestScore, prog.bestScore) : prog.bestScore;
          const selfVerified = Boolean(curTwin?.selfVerified || prog.selfVerified);
          const mastered = bestScore >= 85 || selfVerified;
          migratedProgress[twinId] = {
            bestScore,
            lastScore: curTwin && curTwin.attempts > 0 ? curTwin.lastScore : prog.lastScore,
            attempts: Math.max(curTwin?.attempts ?? 0, 1),
            lastAnswer: curTwin?.lastAnswer || prog.lastAnswer,
            lastAttemptAt: curTwin?.lastAttemptAt || prog.lastAttemptAt,
            mastered,
            bookmarked: Boolean(curTwin?.bookmarked),
            selfVerified,
            nextReviewAt: curTwin?.nextReviewAt || prog.nextReviewAt,
            failedFirstAttempt: curTwin ? curTwin.failedFirstAttempt : prog.failedFirstAttempt,
            needsRetry: mastered ? false : Boolean(curTwin ? curTwin.needsRetry : prog.needsRetry),
            retryCount: curTwin?.retryCount ?? 0,
            wrongFlagged: Boolean(curTwin?.wrongFlagged || prog.wrongFlagged),
            lastMode: curTwin?.lastMode ?? prog.lastMode,
          };
        }
      }
    }

    const migratedAttempts: RecentAttempt[] = parsed.recentAttempts.map((att) => ({
      questionId: att.questionId,
      chapterId: att.chapterId,
      score: att.score,
      mode: att.mode === 'essay' ? 'essay' : 'mcq',
      timestamp: att.timestamp,
    }));

    return {
      version: 1,
      student: migratedStudent,
      questionProgress: migratedProgress,
      readSections: parsed.readSections,
      activityByDate: parsed.activityByDate,
      recentAttempts: migratedAttempts,
    };
  } catch {
    return defaults;
  }
}

export function computeStreak(activityByDate: Record<string, number>): number {
  let streak = 0;
  const cursor = new Date();
  const todayKey = getLocalDateKey(cursor);
  if ((activityByDate[todayKey] ?? 0) === 0) {
    cursor.setDate(cursor.getDate() - 1);
  }
  for (let i = 0; i < 365; i++) {
    const key = getLocalDateKey(cursor);
    if ((activityByDate[key] ?? 0) > 0) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function useStudentProfile() {
  const [profile, setProfile] = useState<StudentProfileState>(() => loadProfile());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [profile]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', profile.student.theme);
  }, [profile.student.theme]);

  const recordAttempt = useCallback(
    (
      questionId: string,
      chapterId: number,
      score: number,
      answer: string,
      mode: QuestionAnswerMode = 'mcq'
    ) => {
      const now = new Date().toISOString();
      const todayKey = getLocalDateKey();
      const reviewDelay = score >= 85 ? 7 : score >= 75 ? 3 : 0;
      const nextReviewAt = addDaysKey(reviewDelay);

      setProfile((prev) => {
        const existing = prev.questionProgress[questionId];
        const prevAttempts = existing?.attempts ?? 0;
        const bestScore = existing ? Math.max(existing.bestScore, score) : score;
        const selfVerified = existing?.selfVerified ?? false;
        const mastered = bestScore >= 85 || selfVerified;
        const failedFirstAttempt =
          prevAttempts === 0 ? score < 75 : Boolean(existing?.failedFirstAttempt);
        const needsRetry = score < 75 && !selfVerified;
        const retryCount =
          existing?.needsRetry ? (existing.retryCount ?? 0) + 1 : existing?.retryCount ?? 0;
        const wrongFlagged = score < 75 ? true : Boolean(existing?.wrongFlagged);

        const updatedProgress: QuestionProgress = {
          bestScore,
          lastScore: score,
          attempts: prevAttempts + 1,
          lastAnswer: answer,
          lastAttemptAt: now,
          mastered,
          bookmarked: existing?.bookmarked ?? false,
          selfVerified,
          nextReviewAt,
          failedFirstAttempt,
          needsRetry,
          retryCount,
          wrongFlagged,
          lastMode: mode,
        };

        const nextQuestionProgress: Record<string, QuestionProgress> = {
          ...prev.questionProgress,
          [questionId]: updatedProgress,
        };

        // Sync identical repeated questions across curriculum and past-exam banks
        for (const twinId of getEquivalentQuestionIds(questionId)) {
          const twinExisting = prev.questionProgress[twinId];
          const twinBest = twinExisting ? Math.max(twinExisting.bestScore, score) : score;
          const twinSelfVerified = twinExisting?.selfVerified ?? false;
          const twinMastered = twinBest >= 85 || twinSelfVerified;
          const twinNeedsRetry = score < 75 && !twinSelfVerified;
          const twinWrongFlagged = score < 75 ? true : Boolean(twinExisting?.wrongFlagged);
          nextQuestionProgress[twinId] = {
            bestScore: twinBest,
            lastScore: score,
            attempts: Math.max(twinExisting?.attempts ?? 0, 1),
            lastAnswer: answer,
            lastAttemptAt: now,
            mastered: twinMastered,
            bookmarked: twinExisting?.bookmarked ?? false,
            selfVerified: twinSelfVerified,
            nextReviewAt,
            failedFirstAttempt:
              twinExisting && twinExisting.attempts > 0
                ? twinExisting.failedFirstAttempt
                : score < 75,
            needsRetry: twinNeedsRetry,
            retryCount: twinExisting?.needsRetry
              ? (twinExisting.retryCount ?? 0) + 1
              : twinExisting?.retryCount ?? 0,
            wrongFlagged: twinWrongFlagged,
            lastMode: mode,
          };
        }

        const nextAttempts: RecentAttempt[] = [
          { questionId, chapterId, score, mode, timestamp: now },
          ...prev.recentAttempts,
        ].slice(0, 60);

        return {
          ...prev,
          questionProgress: nextQuestionProgress,
          activityByDate: {
            ...prev.activityByDate,
            [todayKey]: (prev.activityByDate[todayKey] ?? 0) + 1,
          },
          recentAttempts: nextAttempts,
        };
      });
    },
    []
  );

  const toggleBookmark = useCallback((questionId: string) => {
    setProfile((prev) => {
      const existing = prev.questionProgress[questionId];
      const updated: QuestionProgress = existing
        ? { ...existing, bookmarked: !existing.bookmarked }
        : {
            bestScore: 0,
            lastScore: 0,
            attempts: 0,
            lastAnswer: '',
            lastAttemptAt: '',
            mastered: false,
            bookmarked: true,
            selfVerified: false,
            nextReviewAt: getLocalDateKey(),
            failedFirstAttempt: false,
            needsRetry: false,
            retryCount: 0,
            wrongFlagged: false,
            lastMode: 'mcq',
          };
      return {
        ...prev,
        questionProgress: {
          ...prev.questionProgress,
          [questionId]: updated,
        },
      };
    });
  }, []);

  const markSelfVerified = useCallback((questionId: string) => {
    setProfile((prev) => {
      const existing = prev.questionProgress[questionId];
      if (!existing) return prev;
      const nextProgress: Record<string, QuestionProgress> = {
        ...prev.questionProgress,
        [questionId]: {
          ...existing,
          selfVerified: true,
          mastered: true,
          needsRetry: false,
          nextReviewAt: addDaysKey(7),
        },
      };
      for (const twinId of getEquivalentQuestionIds(questionId)) {
        const twinExisting = prev.questionProgress[twinId];
        if (!twinExisting) continue;
        nextProgress[twinId] = {
          ...twinExisting,
          selfVerified: true,
          mastered: true,
          needsRetry: false,
          nextReviewAt: addDaysKey(7),
        };
      }
      return {
        ...prev,
        questionProgress: nextProgress,
      };
    });
  }, []);

  const clearWrongFlag = useCallback((questionId: string) => {
    setProfile((prev) => {
      const targetIds = [questionId, ...getEquivalentQuestionIds(questionId)];
      let changed = false;
      const nextProgress = { ...prev.questionProgress };
      for (const id of targetIds) {
        const cur = nextProgress[id];
        if (cur && (cur.wrongFlagged || cur.needsRetry)) {
          nextProgress[id] = {
            ...cur,
            wrongFlagged: false,
            needsRetry: false,
          };
          changed = true;
        }
      }
      return changed ? { ...prev, questionProgress: nextProgress } : prev;
    });
  }, []);

  const toggleSectionRead = useCallback((sectionId: string) => {
    setProfile((prev) => ({
      ...prev,
      readSections: {
        ...prev.readSections,
        [sectionId]: !prev.readSections[sectionId],
      },
    }));
  }, []);

  const updateStudentInfo = useCallback((patch: Partial<StudentInfo>) => {
    setProfile((prev) => ({
      ...prev,
      student: {
        ...prev.student,
        ...patch,
        examGoalChapters:
          patch.examGoalChapters !== undefined
            ? normalizeExamChapters(patch.examGoalChapters)
            : prev.student.examGoalChapters,
      },
    }));
  }, []);

  const completeOnboarding = useCallback(
    (name: string, examGoalTitle: string, examGoalChapters: number[], dailyGoal: number) => {
      setProfile((prev) => ({
        ...prev,
        student: {
          ...prev.student,
          name: name.trim(),
          examGoalTitle: examGoalTitle.trim() || 'الاختبار القادم',
          examGoalChapters: normalizeExamChapters(examGoalChapters),
          dailyGoal: Math.max(1, Math.min(50, dailyGoal)),
          onboardingCompleted: true,
        },
      }));
    },
    []
  );

  const toggleTheme = useCallback(() => {
    setProfile((prev) => ({
      ...prev,
      student: {
        ...prev.student,
        theme: prev.student.theme === 'light' ? 'dark' : 'light',
      },
    }));
  }, []);

  const importProfileJson = useCallback((jsonText: string): { ok: boolean; error?: string } => {
    try {
      const parsed: unknown = JSON.parse(jsonText);
      if (!isValidProfile(parsed)) {
        return { ok: false, error: 'صيغة الملف غير مطابقة لملف بيانات سلم ١٠٧.' };
      }
      setProfile(parsed);
      return { ok: true };
    } catch {
      return { ok: false, error: 'تعذّر قراءة ملف JSON؛ تأكد من سلامة الملف.' };
    }
  }, []);

  const resetProfile = useCallback(() => {
    setProfile(createDefaultProfile());
  }, []);

  const analytics = useMemo(() => {
    const todayKey = getLocalDateKey();
    const totalQuestions = ALL_QUESTIONS.length;
    const bankTotalQuestions = BANK_EXAM_QUESTIONS.length;
    const goalSet = new Set(profile.student.examGoalChapters);

    let answeredCount = 0;
    let masteredCount = 0;
    let bookmarkedCount = 0;
    let goalTotalQuestions = 0;
    let goalMasteredQuestions = 0;

    let bankAnsweredCount = 0;
    let bankMasteredQuestions = 0;
    let goalBankTotal = 0;
    let goalBankMastered = 0;

    const retryCandidates: { id: string; inGoal: boolean; score: number; isBank: boolean }[] = [];

    for (const q of ALL_QUESTIONS) {
      const inGoal = goalSet.has(q.chapterId);
      if (inGoal) goalTotalQuestions++;

      const prog = profile.questionProgress[q.id];
      if (!prog) continue;
      if (prog.attempts > 0) answeredCount++;
      if (prog.mastered) {
        masteredCount++;
        if (inGoal) goalMasteredQuestions++;
      }
      if (prog.bookmarked) bookmarkedCount++;

      if (prog.needsRetry || (prog.attempts > 0 && !prog.mastered && prog.bestScore < 75)) {
        retryCandidates.push({ id: q.id, inGoal, score: prog.lastScore, isBank: false });
      }
    }

    for (const bq of BANK_EXAM_QUESTIONS) {
      const inGoal = goalSet.has(bq.chapterId);
      if (inGoal) goalBankTotal++;

      const prog = profile.questionProgress[bq.id];
      if (!prog) continue;
      if (prog.attempts > 0) bankAnsweredCount++;
      if (prog.mastered) {
        bankMasteredQuestions++;
        if (inGoal) goalBankMastered++;
      }
      if (prog.bookmarked) bookmarkedCount++;

      if (prog.needsRetry || (prog.attempts > 0 && !prog.mastered && prog.bestScore < 75)) {
        retryCandidates.push({ id: bq.id, inGoal, score: prog.lastScore, isBank: true });
      }
    }

    // Prioritize exam-goal questions first, then lowest score, deduplicating exact twins
    retryCandidates.sort((a, b) => {
      if (a.inGoal !== b.inGoal) return a.inGoal ? -1 : 1;
      return a.score - b.score;
    });
    const seenCanonical = new Set<string>();
    const dedupedRetries = retryCandidates.filter((c) => {
      const key = getCanonicalQuestionKey(c.id);
      if (seenCanonical.has(key)) return false;
      seenCanonical.add(key);
      return true;
    });
    const retryQueueIds = dedupedRetries.map((c) => c.id);
    const weakCurriculumIds = dedupedRetries.filter((c) => !c.isBank).map((c) => c.id);
    const weakBankIds = dedupedRetries.filter((c) => c.isBank).map((c) => c.id);

    const wrongFlaggedRawIds = Object.entries(profile.questionProgress)
      .filter(([, p]) => Boolean(p.wrongFlagged))
      .map(([id]) => id);
    const seenWrongCanon = new Set<string>();
    const wrongFlaggedUniqueIds = wrongFlaggedRawIds.filter((id) => {
      const key = getCanonicalQuestionKey(id);
      if (seenWrongCanon.has(key)) return false;
      seenWrongCanon.add(key);
      return true;
    });

    const masteryPercent =
      totalQuestions > 0 ? Math.round((masteredCount / totalQuestions) * 100) : 0;
    const examReadinessPercent =
      goalTotalQuestions > 0 ? Math.round((goalMasteredQuestions / goalTotalQuestions) * 100) : 0;
    const bankMasteryPercent =
      bankTotalQuestions > 0 ? Math.round((bankMasteredQuestions / bankTotalQuestions) * 100) : 0;

    const todayCount = profile.activityByDate[todayKey] ?? 0;
    const streakDays = computeStreak(profile.activityByDate);

    const chapterStats = CHAPTERS.map((ch) => {
      const qs = ALL_QUESTIONS.filter((q) => q.chapterId === ch.id);
      const answered = qs.filter((q) => (profile.questionProgress[q.id]?.attempts ?? 0) > 0).length;
      const mastered = qs.filter((q) => profile.questionProgress[q.id]?.mastered).length;
      const retryInCh = qs.filter((q) => retryQueueIds.includes(q.id)).length;
      const readSecs = ch.sections.filter((s) => profile.readSections[s.id]).length;
      return {
        chapterId: ch.id,
        totalQuestions: qs.length,
        answered,
        mastered,
        retryCount: retryInCh,
        masteryPercent: qs.length ? Math.round((mastered / qs.length) * 100) : 0,
        readSections: readSecs,
        totalSections: ch.sections.length,
      };
    });

    const categories: QuestionCategory[] = [
      'definition',
      'evidence',
      'enumeration',
      'explanation',
      'comparison',
    ];
    const categoryStats = categories.map((cat) => {
      const qs = ALL_QUESTIONS.filter((q) => q.category === cat);
      const attempted = qs.filter((q) => (profile.questionProgress[q.id]?.attempts ?? 0) > 0);
      const avgScore = attempted.length
        ? Math.round(
            attempted.reduce((acc, q) => acc + (profile.questionProgress[q.id]?.bestScore ?? 0), 0) /
              attempted.length
          )
        : null;
      return {
        category: cat,
        total: qs.length,
        attempted: attempted.length,
        avgScore,
      };
    });

    // Compute deterministic guided next step so the student always knows where to go
    let nextGuidance: NextGuidance;
    const goalStats = chapterStats.filter((st) => goalSet.has(st.chapterId));
    const goalRetryId = retryCandidates.find((c) => c.inGoal)?.id ?? retryQueueIds[0];

    if (goalRetryId) {
      const targetQ = ALL_QUESTIONS.find((q) => q.id === goalRetryId);
      nextGuidance = {
        type: 'retry',
        title: `أعد حل الأسئلة التي تعثّرت فيها (${retryQueueIds.length})`,
        description:
          'سيركّز التدريب الآن على الأسئلة التي لم تتجاوز فيها ٧٥٪ لإعادتها وتثبيت إجابتها.',
        ctaLabel: 'ابدأ الإعادة التلقائية الآن',
        targetChapterId: targetQ?.chapterId,
        targetQuestionId: goalRetryId,
      };
    } else {
      const unreadChapter = goalStats.find((st) => st.readSections < st.totalSections);
      const unmasteredChapter = goalStats.find((st) => st.answered < st.totalQuestions);

      if (unreadChapter && unreadChapter.readSections === 0) {
        const chData = CHAPTERS.find((c) => c.id === unreadChapter.chapterId)!;
        nextGuidance = {
          type: 'study',
          title: `اقرأ ${chData.numberLabel}: ${chData.title}`,
          description:
            'ابدأ بقراءة الملخص المنظم والأدلة الشرعية لهذه الوحدة قبل الانتقال للتدريب.',
          ctaLabel: `افتح ${chData.numberLabel}`,
          targetChapterId: chData.id,
        };
      } else if (unmasteredChapter) {
        const chData = CHAPTERS.find((c) => c.id === unmasteredChapter.chapterId)!;
        const remaining = unmasteredChapter.totalQuestions - unmasteredChapter.answered;
        nextGuidance = {
          type: 'practice',
          title: `تدرّب على ${chData.numberLabel}: ${chData.title}`,
          description: `تبقّى لك ${remaining} سؤالاً لم تُجب عنها في هذه الوحدة ضمن خطة ${profile.student.examGoalTitle}.`,
          ctaLabel: 'متابعة التدريب',
          targetChapterId: chData.id,
        };
      } else if (unreadChapter) {
        const chData = CHAPTERS.find((c) => c.id === unreadChapter.chapterId)!;
        nextGuidance = {
          type: 'study',
          title: `أكمل قراءة ${chData.numberLabel}: ${chData.title}`,
          description: 'استكمل الأقسام المتبقية من المادة العلمية لتثبيت المراجعة النهائية.',
          ctaLabel: `استكمال ${chData.numberLabel}`,
          targetChapterId: chData.id,
        };
      } else {
        nextGuidance = {
          type: 'exam',
          title: `اختبر جاهزيتك في ${profile.student.examGoalTitle}`,
          description:
            'أتممت دراسة جميع وحدات خطتك؛ جرّب الآن محاكاة اختبار متكاملة وصحّح إجاباتك دفعة واحدة.',
          ctaLabel: 'بدء محاكاة اختبار',
        };
      }
    }

    return {
      totalQuestions,
      answeredCount,
      masteredCount,
      bankTotalQuestions,
      bankAnsweredCount,
      bankMasteredQuestions,
      bankMasteryPercent,
      goalBankTotal,
      goalBankMastered,
      weakCount: retryQueueIds.length,
      weakQuestionIds: retryQueueIds,
      weakCurriculumIds,
      weakBankIds,
      retryQueueIds,
      wrongFlaggedIds: wrongFlaggedRawIds,
      wrongFlaggedCount: wrongFlaggedUniqueIds.length,
      bookmarkedCount,
      masteryPercent,
      examReadinessPercent,
      goalTotalQuestions,
      goalMasteredQuestions,
      todayCount,
      streakDays,
      chapterStats,
      categoryStats,
      nextGuidance,
    };
  }, [profile]);

  return {
    profile,
    analytics,
    recordAttempt,
    toggleBookmark,
    markSelfVerified,
    clearWrongFlag,
    toggleSectionRead,
    updateStudentInfo,
    completeOnboarding,
    toggleTheme,
    importProfileJson,
    resetProfile,
  };
}
