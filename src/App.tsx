import React, { useEffect, useRef, useState } from 'react';
import { Footer } from './components/Footer';
import { AppView, Header } from './components/Header';
import { OnboardingModal } from './components/OnboardingModal';
import { ALL_QUESTIONS } from './data/questions';
import { BANK_EXAM_QUESTIONS } from './data/questions/bankQuestions';
import { PriorityTier } from './data/examFrequency';
import { NextGuidance, useStudentProfile } from './store/profileStore';
import { trackEvent } from './utils/analytics';
import { scrollToElementById, scrollToPageTop } from './utils/scroll';
import { OverviewView } from './views/OverviewView';
import { PracticeFilters, PracticeView } from './views/PracticeView';
import { ProfileView } from './views/ProfileView';
import { StudyView } from './views/StudyView';

function parseHash(): { view: AppView; studyChapterId: number } {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (hash.startsWith('study')) {
    const parts = hash.split('/');
    const ch = Number(parts[1]);
    return {
      view: 'study',
      studyChapterId: ch >= 1 && ch <= 12 ? ch : 1,
    };
  }
  if (hash.startsWith('practice')) return { view: 'practice', studyChapterId: 1 };
  if (hash.startsWith('profile')) return { view: 'profile', studyChapterId: 1 };
  return { view: 'overview', studyChapterId: 1 };
}

export const App: React.FC = () => {
  const initial = parseHash();
  const [view, setView] = useState<AppView>(initial.view);
  const [studyChapterId, setStudyChapterId] = useState<number>(initial.studyChapterId);
  const [practiceFilters, setPracticeFilters] = useState<PracticeFilters>({
    chapterId: 'goal',
    category: 'all',
    status: 'all',
    priorityTier: 'all',
    sortByPriority: false,
    mode: 'guided',
    bankSource: 'all',
  });
  const isFirstRenderRef = useRef(true);
  const pendingScrollTargetRef = useRef<string | null>(null);

  const {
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
  } = useStudentProfile();

  useEffect(() => {
    trackEvent('page_view', { view });
  }, [view]);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHash();
      setView(parsed.view);
      if (parsed.view === 'study') {
        setStudyChapterId(parsed.studyChapterId);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }
    const targetId = pendingScrollTargetRef.current;
    pendingScrollTargetRef.current = null;
    if (targetId) {
      scrollToElementById(targetId, 'smooth');
    } else {
      scrollToPageTop('smooth');
    }
  }, [view, studyChapterId]);

  const navigate = (nextView: AppView, chapterOverride?: number, scrollTargetId?: string) => {
    const prevView = view;
    const prevChapter = studyChapterId;
    const targetChapter = chapterOverride ?? studyChapterId;
    pendingScrollTargetRef.current = scrollTargetId ?? null;

    setView(nextView);
    if (nextView === 'study') {
      setStudyChapterId(targetChapter);
      window.location.hash = `#/study/${targetChapter}`;
    } else {
      window.location.hash = `#/${nextView}`;
    }

    // If view and chapter did not change, still scroll cleanly to target or top
    if (prevView === nextView && (nextView !== 'study' || prevChapter === targetChapter)) {
      pendingScrollTargetRef.current = null;
      if (scrollTargetId) {
        scrollToElementById(scrollTargetId, 'smooth');
      } else {
        scrollToPageTop('smooth');
      }
    }
  };

  const handleOpenPractice = (opts?: {
    chapterId?: number | 'all' | 'goal';
    status?: PracticeFilters['status'];
    priorityTier?: PriorityTier | 'all';
    sortByPriority?: boolean;
    focusQuestionId?: string;
    mode?: 'guided' | 'bank' | 'exam';
    bankSource?: string;
    examSource?: 'bank' | 'guided' | 'mixed' | 'wrong';
  }) => {
    const inferredMode =
      opts?.mode ?? (opts?.focusQuestionId?.startsWith('bank-') ? 'bank' : 'guided');
    setPracticeFilters({
      chapterId: opts?.chapterId ?? 'goal',
      category: 'all',
      status: opts?.status ?? 'all',
      priorityTier: opts?.priorityTier ?? 'all',
      sortByPriority: opts?.sortByPriority ?? false,
      focusQuestionId: opts?.focusQuestionId,
      mode: inferredMode,
      bankSource: opts?.bankSource ?? 'all',
      examSource: opts?.examSource,
    });
    navigate('practice');
  };

  const handleExecuteGuidance = (guidance: NextGuidance) => {
    if (guidance.type === 'retry') {
      const targetIsBank =
        guidance.targetQuestionId?.startsWith('bank-') ||
        (analytics.weakCurriculumIds.length === 0 && analytics.weakBankIds.length > 0);
      handleOpenPractice({
        chapterId: 'all',
        status: 'weak',
        focusQuestionId: guidance.targetQuestionId,
        mode: targetIsBank ? 'bank' : 'guided',
      });
    } else if (guidance.type === 'study') {
      navigate('study', guidance.targetChapterId ?? profile.student.examGoalChapters[0] ?? 1);
    } else if (guidance.type === 'practice') {
      handleOpenPractice({
        chapterId: guidance.targetChapterId ?? 'goal',
        status: 'unanswered',
      });
    } else {
      handleOpenPractice({ chapterId: 'goal', status: 'all', mode: 'exam' });
    }
  };

  return (
    <div className="app-shell">
      {!profile.student.onboardingCompleted && (
        <OnboardingModal
          initialName={profile.student.name}
          initialGoalTitle={profile.student.examGoalTitle}
          initialGoalChapters={profile.student.examGoalChapters}
          initialDailyGoal={profile.student.dailyGoal}
          onComplete={(name, title, chapters, dailyGoal) => {
            completeOnboarding(name, title, chapters, dailyGoal);
            trackEvent('onboarding_completed', {
              chaptersCount: chapters.length,
              examGoalTitle: title,
            });
          }}
        />
      )}

      <Header
        currentView={view}
        onNavigate={(v) => {
          if (v === 'practice') {
            setPracticeFilters((prev) =>
              prev.focusQuestionId ? { ...prev, focusQuestionId: undefined } : prev
            );
          }
          navigate(v);
        }}
        theme={profile.student.theme}
        onToggleTheme={toggleTheme}
        retryBadgeCount={analytics.weakCount}
      />

      <main className="main-content">
        <div className="container">
          <div
            key={view}
            className="view-stage"
          >
            {view === 'overview' && (
            <OverviewView
              studentName={profile.student.name}
              examGoalTitle={profile.student.examGoalTitle}
              examGoalChapters={profile.student.examGoalChapters}
              examReadinessPercent={analytics.examReadinessPercent}
              goalMasteredQuestions={analytics.goalMasteredQuestions}
              goalTotalQuestions={analytics.goalTotalQuestions}
              bankTotalQuestions={analytics.bankTotalQuestions}
              bankAnsweredCount={analytics.bankAnsweredCount}
              bankMasteredQuestions={analytics.bankMasteredQuestions}
              bankMasteryPercent={analytics.bankMasteryPercent}
              goalBankTotal={analytics.goalBankTotal}
              goalBankMastered={analytics.goalBankMastered}
              dailyGoal={profile.student.dailyGoal}
              todayCount={analytics.todayCount}
              streakDays={analytics.streakDays}
              retryCount={analytics.weakCount}
              wrongFlaggedCount={analytics.wrongFlaggedCount}
              retryPreferBank={
                analytics.weakCurriculumIds.length === 0 && analytics.weakBankIds.length > 0
              }
              questionProgress={profile.questionProgress}
              chapterStats={analytics.chapterStats}
              nextGuidance={analytics.nextGuidance}
              onExecuteGuidance={handleExecuteGuidance}
              onOpenStudy={(chId) => navigate('study', chId)}
              onOpenPractice={(opts) => handleOpenPractice(opts)}
              onOpenGoalSettings={() => navigate('profile', undefined, 'goal-settings')}
            />
          )}

          {view === 'study' && (
            <StudyView
              selectedChapterId={studyChapterId}
              examGoalChapters={profile.student.examGoalChapters}
              onSelectChapter={(chId) => navigate('study', chId)}
              readSections={profile.readSections}
              onToggleSectionRead={toggleSectionRead}
              onPracticeChapter={(chId) =>
                handleOpenPractice({ chapterId: chId, status: 'all' })
              }
              onPracticeQuestion={(chId, qId) =>
                handleOpenPractice({
                  chapterId: chId,
                  status: 'all',
                  priorityTier: 'all',
                  focusQuestionId: qId,
                })
              }
            />
          )}

          {view === 'practice' && (
            <PracticeView
              filters={practiceFilters}
              examGoalChapters={profile.student.examGoalChapters}
              examGoalTitle={profile.student.examGoalTitle}
              onChangeFilters={setPracticeFilters}
              onOpenStudy={(chId) => navigate('study', chId)}
              questionProgress={profile.questionProgress}
              weakQuestionIds={analytics.weakQuestionIds}
              wrongFlaggedIds={analytics.wrongFlaggedIds}
              onRecordAttempt={recordAttempt}
              onToggleBookmark={toggleBookmark}
              onMarkSelfVerified={markSelfVerified}
              onClearWrongFlag={clearWrongFlag}
              fastAnswerAutoNext={profile.student.fastAnswerAutoNext}
            />
          )}

          {view === 'profile' && (
            <ProfileView
              student={profile.student}
              onUpdateStudent={updateStudentInfo}
              chapterStats={analytics.chapterStats}
              categoryStats={analytics.categoryStats}
              weakQuestionIds={analytics.weakQuestionIds}
              wrongFlaggedIds={analytics.wrongFlaggedIds}
              recentAttempts={profile.recentAttempts}
              fullProfileJson={JSON.stringify(profile, null, 2)}
              onImportJson={importProfileJson}
              onResetProfile={resetProfile}
              onClearWrongFlag={clearWrongFlag}
              onStartWrongExam={() =>
                handleOpenPractice({ chapterId: 'all', mode: 'exam', examSource: 'wrong' })
              }
              onReviewQuestion={(qId) => {
                const q = ALL_QUESTIONS.find((item) => item.id === qId);
                const bq = BANK_EXAM_QUESTIONS.find((item) => item.id === qId);
                handleOpenPractice({
                  chapterId: q?.chapterId ?? bq?.chapterId ?? 'all',
                  status: 'all',
                  focusQuestionId: qId,
                  mode: bq && !q ? 'bank' : 'guided',
                });
              }}
            />
          )}
          </div>
        </div>
      </main>

      <Footer onStartPractice={() => handleOpenPractice({ chapterId: 'goal', status: 'all' })} />
    </div>
  );
};

export default App;
