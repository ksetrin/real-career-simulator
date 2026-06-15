import { useEffect, useState } from 'react';
import { useGameStore, registerGameStore } from '../shared/store/useGameStore';
import { useGameStoreImpl } from './store/useGameStore';
import { VaultShell } from '../widgets/VaultShell/VaultShell';

registerGameStore(useGameStoreImpl);

import { LevelUpModal }          from '../widgets/LevelUpModal';
import { RankUpModal }           from '../widgets/RankUpModal';
import { HelpDrawer }            from '../widgets/HelpDrawer';
import { HELP_CONTENT }          from '../data/helpContent';
import { DashboardPage }         from '../pages/DashboardPage';
import { ArenaPage }             from '../pages/ArenaPage';
import { StudioPage }            from '../pages/StudioPage';
import { TalentsPage }           from '../pages/TalentsPage';
import { TavernPage }            from '../pages/TavernPage';
import { CareerPage }            from '../pages/CareerPage';
import { TrainingPage }          from '../pages/TrainingPage';
import { MainframePage }         from '../pages/MainframePage';
import { ArchivePage }           from '../pages/ArchivePage';
import { RaidPage }              from '../pages/RaidPage';
import { ReviewPage }            from '../pages/ReviewPage';
import { DailyChallengePage }    from '../pages/DailyChallengePage';
import { ProblemsPage }          from '../pages/ProblemsPage';
import { MockInterviewPage }     from '../pages/MockInterviewPage';
import { SystemDesignPage }      from '../pages/SystemDesignPage';
import { CodeReviewPage }        from '../pages/CodeReviewPage';
import { BehavioralPage }        from '../pages/BehavioralPage';
import { SalaryNegotiationPage } from '../pages/SalaryNegotiationPage';
import { FactionsPage }          from '../pages/FactionsPage';
import { LearningPathsPage }     from '../pages/LearningPathsPage';
import { MentorPage }            from '../pages/MentorPage';
import { SettingsPage }          from '../pages/SettingsPage';
import { LabPage }               from '../pages/LabPage';
import { OnboardingPage }        from '../pages/OnboardingPage';
import { useNarrative }          from '../features/narrative/model/useNarrative';
import { NarrativeModal }        from '../features/narrative/ui/NarrativeModal';
import { ErrorBoundary }         from '../shared/ui/ErrorBoundary';
import { useCloudSync }          from '../features/cloud-sync/hooks/useCloudSync';
import { useAutoBackup }         from '../features/cloud-sync/hooks/useAutoBackup';

export default function App() {
  useCloudSync();
  useAutoBackup();

  const [showHelp, setShowHelp] = useState(false);

  const currentView  = useGameStore(s => s.currentView);
  const raidState    = useGameStore(s => s.raidState);
  const faction      = useGameStore(s => s.faction);
  const level        = useGameStore(s => s.level);
  const gold         = useGameStore(s => s.gold);
  const streak       = useGameStore(s => s.streak);
  const theme        = useGameStore(s => s.theme);
  const showLevelUp  = useGameStore(s => s.showLevelUp);
  const rankUpGrade  = useGameStore(s => s.rankUpGrade);
  const fontScale    = useGameStore(s => s.fontScale);
  const soundEnabled = useGameStore(s => s.soundEnabled);
  const soundVolume  = useGameStore(s => s.soundVolume);
  const setShowLevelUp           = useGameStore(s => s.actions.setShowLevelUp);
  const setRankUpGrade           = useGameStore(s => s.actions.setRankUpGrade);
  const checkDailyReset          = useGameStore(s => s.actions.checkDailyReset);
  const checkDailyChallengeReset = useGameStore(s => s.actions.checkDailyChallengeReset);
  const incrementSession         = useGameStore(s => s.actions.incrementSession);

  const narrative = useNarrative(level, gold, streak);
  const helpData = HELP_CONTENT[currentView] || { title: 'RCS', sections: [] };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('dev_unlock') === 'true') {
      const raw = localStorage.getItem('iid_gamestate');
      const saved = raw ? (JSON.parse(raw) as { state?: Record<string, unknown>; version?: number }) : {};
      const state: Record<string, unknown> = (saved.state as Record<string, unknown> | undefined) ?? {};
      state.level = 22;
      state.exp = 58000;
      state.streak = 30;
      state.faction = (state.faction as string | undefined) ?? 'frontend';
      state.targetRole = (state.targetRole as string | undefined) ?? 'frontend';
      state.onboardingStep = 'graduated';
      state.gold = 25000;
      state.crypto = 80000;
      state.unlockedSkills = [
        'ats_optimization', 'headhunter_magnet', 'small_talk',
        'stress_tolerance', 'clean_architecture', 'system_design_mastery'
      ];
      localStorage.setItem('iid_gamestate', JSON.stringify({ state, version: 0 }));
      const newUrl = window.location.origin + window.location.pathname;
      window.history.replaceState({}, document.title, newUrl);
      window.location.reload();
    }
  }, []);

  useEffect(() => {
    checkDailyReset();
    checkDailyChallengeReset();
  }, [checkDailyReset, checkDailyChallengeReset]);

  // Session counter — record duration on page hide or unload
  useEffect(() => {
    const sessionStart = Date.now();
    const endSession = () => {
      const dur = Date.now() - sessionStart;
      if (dur > 10_000) incrementSession(dur); // ignore accidental sub-10s reloads
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') endSession();
    };
    window.addEventListener('beforeunload', endSession);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('beforeunload', endSession);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme || 'vault';
  }, [theme]);

  useEffect(() => {
    document.body.dataset.fontScale = fontScale || 'normal';
  }, [fontScale]);

  useEffect(() => {
    import('../shared/utils/soundEffects').then(({ sound }) => {
      sound.setEnabled(!!soundEnabled);
    });
  }, [soundEnabled]);

  useEffect(() => {
    import('../shared/utils/soundEffects').then(({ sound }) => {
      sound.setVolume(soundVolume);
    });
  }, [soundVolume]);

  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const isInteractive = target.closest('button, .btn, a, input, select, textarea, [role="button"], [role="tab"]');
      if (isInteractive) {
        import('../shared/utils/soundEffects').then(({ sound }) => sound.playClick());
      }
    };

    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) return;
      if (!useGameStore.getState().keyboardSoundEnabled) return;
      import('../shared/utils/soundEffects').then(({ sound }) => sound.playClick());
    };

    window.addEventListener('click', handleGlobalClick);
    window.addEventListener('keydown', handleGlobalKeyDown);

    const triggerPowerOn = () => {
      import('../shared/utils/soundEffects').then(({ sound }) => sound.playPowerOn());
      window.removeEventListener('click', triggerPowerOn);
      window.removeEventListener('keydown', triggerPowerOn);
    };
    window.addEventListener('click', triggerPowerOn);
    window.addEventListener('keydown', triggerPowerOn);

    return () => {
      window.removeEventListener('click', handleGlobalClick);
      window.removeEventListener('keydown', handleGlobalKeyDown);
      window.removeEventListener('click', triggerPowerOn);
      window.removeEventListener('keydown', triggerPowerOn);
    };
  }, []);

  // Raid is a full-screen mode that replaces the shell entirely
  if (raidState !== 'inactive') {
    return (
      <ErrorBoundary>
        <RaidPage />
      </ErrorBoundary>
    );
  }

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':          return <DashboardPage />;
      case 'arena':              return <ErrorBoundary><ArenaPage /></ErrorBoundary>;
      case 'studio':             return <StudioPage />;
      case 'matrix':
      case 'talents':            return <TalentsPage />;
      case 'tavern':             return <TavernPage />;
      case 'career':             return <CareerPage />;
      case 'training':           return <TrainingPage />;
      case 'mainframe':          return <MainframePage />;
      case 'archive':            return <ErrorBoundary><ArchivePage /></ErrorBoundary>;
      case 'review':             return <ReviewPage />;
      case 'daily-challenge':    return <DailyChallengePage />;
      case 'problems':           return <ProblemsPage />;
      case 'mock-interview':     return <MockInterviewPage />;
      case 'system-design':      return <SystemDesignPage />;
      case 'code-review':        return <CodeReviewPage />;
      case 'behavioral':         return <BehavioralPage />;
      case 'salary-negotiation': return <SalaryNegotiationPage />;
      case 'factions':           return <FactionsPage />;
      case 'learning-paths':     return <LearningPathsPage />;
      case 'mentor':             return <MentorPage />;
      case 'settings':           return <SettingsPage />;
      case 'lab':                return <LabPage />;
      default:                   return <DashboardPage />;
    }
  };

  if (!faction) {
    return (
      <ErrorBoundary>
        <OnboardingPage />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <VaultShell onHelpClick={() => setShowHelp(true)}>
        {renderView()}
      </VaultShell>

      {/* Global overlays — position:fixed, sit above the shell */}
      <LevelUpModal
        level={level}
        show={showLevelUp}
        onClose={() => setShowLevelUp(false)}
      />
      <RankUpModal
        grade={rankUpGrade}
        onClose={() => setRankUpGrade(null)}
      />
      <HelpDrawer 
        isOpen={showHelp} 
        onClose={() => setShowHelp(false)} 
        pageTitle={helpData.title} 
        sections={helpData.sections} 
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
    </ErrorBoundary>
  );
}
