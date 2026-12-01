import React, { useEffect, useState } from 'react';
import { AppView, Header } from './components/Header';
import { ALL_QUESTIONS } from './data/questions';
import { useStudentProfile } from './store/profileStore';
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
      studyChapterId: ch >= 1 && ch <= 5 ? ch : 1,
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
    chapterId: 'all',
    category: 'all',
    status: 'all',
  });

  const {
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
  } = useStudentProfile();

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

  const navigate = (nextView: AppView, chapterOverride?: number) => {
    setView(nextView);
    if (nextView === 'study') {
      const ch = chapterOverride ?? studyChapterId;
      setStudyChapterId(ch);
      window.location.hash = `#/study/${ch}`;
    } else {
      window.location.hash = `#/${nextView}`;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenPractice = (opts?: {
    chapterId?: number;
    status?: PracticeFilters['status'];
    focusQuestionId?: string;
  }) => {
    setPracticeFilters({
      chapterId: opts?.chapterId ?? 'all',
      category: 'all',
      status: opts?.status ?? 'all',
      focusQuestionId: opts?.focusQuestionId,
    });
    navigate('practice');
  };

  return (
    <div className="app-shell">
      <Header
        currentView={view}
        onNavigate={(v) => navigate(v)}
        theme={profile.student.theme}
        onToggleTheme={toggleTheme}
      />

      <main className="main-content">
        <div className="container">
          {view === 'overview' && (
            <OverviewView
              studentName={profile.student.name}
              dailyGoal={profile.student.dailyGoal}
              masteryPercent={analytics.masteryPercent}
              answeredCount={analytics.answeredCount}
              totalQuestions={analytics.totalQuestions}
              todayCount={analytics.todayCount}
              streakDays={analytics.streakDays}
              weakCount={analytics.weakCount}
              chapterStats={analytics.chapterStats}
              onOpenStudy={(chId) => navigate('study', chId)}
              onOpenPractice={(opts) => handleOpenPractice(opts)}
            />
          )}

          {view === 'study' && (
            <StudyView
              selectedChapterId={studyChapterId}
              onSelectChapter={(chId) => navigate('study', chId)}
              readSections={profile.readSections}
              onToggleSectionRead={toggleSectionRead}
              onPracticeChapter={(chId) =>
                handleOpenPractice({ chapterId: chId, status: 'all' })
              }
            />
          )}

          {view === 'practice' && (
            <PracticeView
              filters={practiceFilters}
              onChangeFilters={setPracticeFilters}
              questionProgress={profile.questionProgress}
              weakQuestionIds={analytics.weakQuestionIds}
              onRecordAttempt={recordAttempt}
              onToggleBookmark={toggleBookmark}
              onMarkSelfVerified={markSelfVerified}
            />
          )}

          {view === 'profile' && (
            <ProfileView
              student={profile.student}
              onUpdateStudent={updateStudentInfo}
              chapterStats={analytics.chapterStats}
              categoryStats={analytics.categoryStats}
              weakQuestionIds={analytics.weakQuestionIds}
              recentAttempts={profile.recentAttempts}
              fullProfileJson={JSON.stringify(profile, null, 2)}
              onImportJson={importProfileJson}
              onResetProfile={resetProfile}
              onReviewQuestion={(qId) => {
                const q = ALL_QUESTIONS.find((item) => item.id === qId);
                handleOpenPractice({
                  chapterId: q?.chapterId,
                  status: 'all',
                  focusQuestionId: qId,
                });
              }}
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;

