import { useCallback, useEffect, useMemo, useState } from 'react';
import { CHAPTERS } from '../data/chapters';
import { ALL_QUESTIONS } from '../data/questions';
import { QuestionCategory } from '../types/ic107';

const STORAGE_KEY = 'ic107_student_profile_v1';

export interface StudentInfo {
  name: string;
  academicId: string;
  dailyGoal: number;
  theme: 'light' | 'dark';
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
}

export interface RecentAttempt {
  questionId: string;
  chapterId: number;
  score: number;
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

export function createDefaultProfile(): StudentProfileState {
  return {
    version: 1,
    student: {
      name: '',
      academicId: '',
      dailyGoal: 5,
      theme: 'light',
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
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProfile();
    const parsed: unknown = JSON.parse(raw);
    if (!isValidProfile(parsed)) return createDefaultProfile();
    return {
      ...createDefaultProfile(),
      ...parsed,
      student: {
        ...createDefaultProfile().student,
        ...parsed.student,
      },
    };
  } catch {
    return createDefaultProfile();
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

  const recordAttempt = useCallback((questionId: string, chapterId: number, score: number, answer: string) => {
    const now = new Date().toISOString();
    const todayKey = getLocalDateKey();
    const reviewDelay = score >= 85 ? 7 : score >= 60 ? 2 : 0;
    const nextReviewAt = addDaysKey(reviewDelay);

    setProfile((prev) => {
      const existing = prev.questionProgress[questionId];
      const bestScore = existing ? Math.max(existing.bestScore, score) : score;
      const mastered = bestScore >= 85 || Boolean(existing?.selfVerified);

      const updatedProgress: QuestionProgress = {
        bestScore,
        lastScore: score,
        attempts: (existing?.attempts ?? 0) + 1,
        lastAnswer: answer,
        lastAttemptAt: now,
        mastered,
        bookmarked: existing?.bookmarked ?? false,
        selfVerified: existing?.selfVerified ?? false,
        nextReviewAt,
      };

      const nextAttempts: RecentAttempt[] = [
        { questionId, chapterId, score, timestamp: now },
        ...prev.recentAttempts,
      ].slice(0, 50);

      return {
        ...prev,
        questionProgress: {
          ...prev.questionProgress,
          [questionId]: updatedProgress,
        },
        activityByDate: {
          ...prev.activityByDate,
          [todayKey]: (prev.activityByDate[todayKey] ?? 0) + 1,
        },
        recentAttempts: nextAttempts,
      };
    });
  }, []);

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
      return {
        ...prev,
        questionProgress: {
          ...prev.questionProgress,
          [questionId]: {
            ...existing,
            selfVerified: true,
            mastered: true,
            nextReviewAt: addDaysKey(7),
          },
        },
      };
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
      },
    }));
  }, []);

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
    let answeredCount = 0;
    let masteredCount = 0;
    let weakCount = 0;
    let bookmarkedCount = 0;

    const weakQuestionIds: string[] = [];

    for (const q of ALL_QUESTIONS) {
      const prog = profile.questionProgress[q.id];
      if (!prog) continue;
      if (prog.attempts > 0) answeredCount++;
      if (prog.mastered) masteredCount++;
      if (prog.bookmarked) bookmarkedCount++;
      if (prog.attempts > 0 && !prog.mastered && (prog.bestScore < 75 || prog.nextReviewAt <= todayKey)) {
        weakCount++;
        weakQuestionIds.push(q.id);
      }
    }

    const masteryPercent = totalQuestions > 0 ? Math.round((masteredCount / totalQuestions) * 100) : 0;
    const todayCount = profile.activityByDate[todayKey] ?? 0;
    const streakDays = computeStreak(profile.activityByDate);

    const chapterStats = CHAPTERS.map((ch) => {
      const qs = ALL_QUESTIONS.filter((q) => q.chapterId === ch.id);
      const answered = qs.filter((q) => (profile.questionProgress[q.id]?.attempts ?? 0) > 0).length;
      const mastered = qs.filter((q) => profile.questionProgress[q.id]?.mastered).length;
      const readSecs = ch.sections.filter((s) => profile.readSections[s.id]).length;
      return {
        chapterId: ch.id,
        totalQuestions: qs.length,
        answered,
        mastered,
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

    return {
      totalQuestions,
      answeredCount,
      masteredCount,
      weakCount,
      weakQuestionIds,
      bookmarkedCount,
      masteryPercent,
      todayCount,
      streakDays,
      chapterStats,
      categoryStats,
    };
  }, [profile]);

  return {
    profile,
    analytics,
    recordAttempt,
    toggleBookmark,
    markSelfVerified,
    toggleSectionRead,
    updateStudentInfo,
    toggleTheme,
    importProfileJson,
    resetProfile,
  };
}

