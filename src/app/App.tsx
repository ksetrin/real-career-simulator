import { useEffect } from 'react';
import { useGameStore, registerGameStore } from '../shared/store/useGameStore';
import { useGameStoreImpl } from './store/useGameStore';
import { Header } from '../widgets/Header';

registerGameStore(useGameStoreImpl);
import { LevelUpModal } from '../widgets/LevelUpModal';
import { DashboardPage } from '../pages/DashboardPage';
import { ArenaPage } from '../pages/ArenaPage';
import { TalentsPage } from '../pages/TalentsPage';
import { TavernPage } from '../pages/TavernPage';
import { CareerPage } from '../pages/CareerPage';
import { TrainingPage } from '../pages/TrainingPage';
import { MainframePage } from '../pages/MainframePage';
import { ArchivePage } from '../pages/ArchivePage';
import { RaidPage } from '../pages/RaidPage';
import { ReviewPage } from '../pages/ReviewPage';
import { DailyChallengePage } from '../pages/DailyChallengePage';
import { ProblemsPage } from '../pages/ProblemsPage';
import { MockInterviewPage } from '../pages/MockInterviewPage';
import { SystemDesignPage } from '../pages/SystemDesignPage';
import { CodeReviewPage } from '../pages/CodeReviewPage';
import { BehavioralPage } from '../pages/BehavioralPage';
import { SalaryNegotiationPage } from '../pages/SalaryNegotiationPage';
import { FactionsPage } from '../pages/FactionsPage';
import { LearningPathsPage } from '../pages/LearningPathsPage';
import { MentorPage } from '../pages/MentorPage';
import { useNarrative } from '../features/narrative/model/useNarrative';
import { NarrativeModal } from '../features/narrative/ui/NarrativeModal';
import { NetworkMonitor } from '../widgets/NetworkMonitor';
import { ErrorBoundary } from '../shared/ui/ErrorBoundary';
import { useCloudSync } from '../features/cloud-sync/hooks/useCloudSync';

export default function App() {
  // Bootstrap Optional Cloud Synchronization
  useCloudSync();

  const currentView = useGameStore(state => state.currentView);
  const raidState = useGameStore(state => state.raidState);
  const level = useGameStore(state => state.level);
  const crystals = useGameStore(state => state.crystals);
  const streak = useGameStore(state => state.streak);
  const showLevelUp = useGameStore(state => state.showLevelUp);
  const setShowLevelUp = useGameStore(state => state.actions.setShowLevelUp);
  const checkDailyReset = useGameStore(state => state.actions.checkDailyReset);
  const checkDailyChallengeReset = useGameStore(state => state.actions.checkDailyChallengeReset);

  const narrative = useNarrative(level, crystals, streak);

  useEffect(() => {
    checkDailyReset();
    checkDailyChallengeReset();
  }, [checkDailyReset, checkDailyChallengeReset]);

  if (raidState !== 'inactive') {
    return (
      <ErrorBoundary>
        <RaidPage />
      </ErrorBoundary>
    );
  }

  const renderView = () => {
    switch (currentView) {
      case 'dashboard': return <DashboardPage />;
      case 'arena':     return <ErrorBoundary><ArenaPage /></ErrorBoundary>;
      case 'talents':   return <TalentsPage />;
      case 'tavern':    return <TavernPage />;
      case 'career':    return <CareerPage />;
      case 'training':  return <TrainingPage />;
      case 'mainframe': return <MainframePage />;
      case 'archive':   return <ErrorBoundary><ArchivePage /></ErrorBoundary>;
      case 'review':           return <ReviewPage />;
      case 'daily-challenge': return <DailyChallengePage />;
      case 'problems':        return <ProblemsPage />;
      case 'mock-interview':  return <MockInterviewPage />;
      case 'system-design':   return <SystemDesignPage />;
      case 'code-review':     return <CodeReviewPage />;
      case 'behavioral':          return <BehavioralPage />;
      case 'salary-negotiation': return <SalaryNegotiationPage />;
      case 'factions':           return <FactionsPage />;
      case 'learning-paths':     return <LearningPathsPage />;
      case 'mentor':             return <MentorPage />;
      default:                   return <DashboardPage />;
    }
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen w-full flex flex-col items-center bg-slate-50 text-slate-900 font-sans p-4 overflow-x-hidden">
        <Header />
        <div style={{ position: 'absolute', top: '20px', right: '20px', zIndex: 50 }}>
          <NetworkMonitor />
        </div>
        <main className="w-full flex flex-col items-center flex-1">
          {renderView()}
        </main>

        <footer className="mt-12 mb-4 text-[10px] text-slate-400 uppercase tracking-[0.2em] text-center">
          Wave 33: Competency Skill Matrix • Build 0.33.0
        </footer>

        <LevelUpModal
          level={level}
          show={showLevelUp}
          onClose={() => setShowLevelUp(false)}
        />

        {narrative.isOpen && narrative.pendingScene && (
          <NarrativeModal
            scene={narrative.pendingScene}
            currentMsgIndex={narrative.currentMsgIndex}
            advance={narrative.advance}
            close={narrative.close}
            interpolate={narrative.interpolate}
          />
        )}
      </div>
    </ErrorBoundary>
  );
}
