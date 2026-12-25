import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivationStepModal,
  ApprovalChecklistModal,
  MissionBoardModal,
  SchoolEvaluationModal,
  SchoolProfileModal,
  TrainingModal,
} from './components/ActivityModals';
import { CurriculumHubModal, CurriculumModuleModal } from './components/CurriculumModal';
import { IntroDialogueModal, OutreachDialogueModal } from './components/DialogueModal';
import { EndingScreen } from './components/EndingScreen';
import { FieldGuideModal } from './components/FieldGuideModal';
import { GameHud } from './components/GameHud';
import { IndiaMapModal } from './components/IndiaMapModal';
import { PauseMenu } from './components/PauseMenu';
import { PresenterChecklistModal } from './components/PresenterChecklistModal';
import { TitleScreen } from './components/TitleScreen';
import { ToastLayer } from './components/ToastLayer';
import { gameAudio } from './game/audio';
import {
  APPROVAL_ITEMS,
  createInitialProgress,
  CURRICULUM_MODULES,
  getLevelInfo,
  TRAINING_STEPS_LIST,
} from './game/data';
import { GameCanvasEngine, MinimapState } from './game/engine';
import {
  hasSavedProgress,
  loadProgress,
  resetSavedProgress,
  saveProgress,
} from './game/storage';
import {
  AchievementId,
  ActiveModal,
  CurriculumModuleId,
  GameProgress,
  GameScreen,
  InteractableZone,
  ToastItem,
  WorldId,
} from './game/types';
import { buildWorld } from './game/worlds';

function addAchievement(list: AchievementId[], id: AchievementId): AchievementId[] {
  return list.includes(id) ? list : [...list, id];
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameCanvasEngine | null>(null);
  const toastIdRef = useRef(1);

  const [saveExists, setSaveExists] = useState<boolean>(() => hasSavedProgress());
  const [progress, setProgress] = useState<GameProgress>(() =>
    hasSavedProgress() ? loadProgress() : createInitialProgress()
  );
  const [screen, setScreen] = useState<GameScreen>('TITLE');
  const [modal, setModal] = useState<ActiveModal>(null);
  const [nearZone, setNearZone] = useState<InteractableZone | null>(null);
  const [minimapState, setMinimapState] = useState<MinimapState | null>(null);
  const [showArrows, setShowArrows] = useState(true);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [activationSeconds, setActivationSeconds] = useState<number>(() => progress.activationElapsedSeconds);

  const progressRef = useRef(progress);
  const screenRef = useRef(screen);
  const modalRef = useRef(modal);
  const activationSecondsRef = useRef(activationSeconds);
  activationSecondsRef.current = activationSeconds;

  useEffect(() => {
    gameAudio.setEnabled(progress.audioEnabled);
    gameAudio.setAmbient(progress.ambientEnabled);
  }, [progress.audioEnabled, progress.ambientEnabled]);

  useEffect(() => {
    progressRef.current = progress;
    if (screen !== 'TITLE') {
      saveProgress({
        ...progress,
        activationElapsedSeconds: activationSecondsRef.current,
      });
      setSaveExists(true);
    }
  }, [progress, screen]);

  useEffect(() => {
    const persistPosition = () => {
      if (screenRef.current === 'TITLE') return;
      saveProgress({
        ...progressRef.current,
        activationElapsedSeconds: activationSecondsRef.current,
      });
    };
    window.addEventListener('beforeunload', persistPosition);
    return () => window.removeEventListener('beforeunload', persistPosition);
  }, []);

  useEffect(() => {
    screenRef.current = screen;
    modalRef.current = modal;
    engineRef.current?.setControlsLocked(screen !== 'PLAYING' || modal !== null);
  }, [screen, modal]);

  const pushToast = useCallback(
    (title: string, detail?: string, tone: ToastItem['tone'] = 'accent') => {
      const id = toastIdRef.current++;
      setToasts((prev) => [...prev.slice(-3), { id, title, detail, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3800);
    },
    []
  );

  const mutateProgress = useCallback(
    (updater: (prev: GameProgress) => GameProgress, burstText?: string, burstColor = '#FF2D85') => {
      setProgress((prev) => {
        const merged: GameProgress = {
          ...prev,
          playerX: progressRef.current.playerX,
          playerY: progressRef.current.playerY,
          activationElapsedSeconds: activationSecondsRef.current,
        };
        const next = updater(merged);
        const prevLv = getLevelInfo(merged.xp).current.level;
        const nextLv = getLevelInfo(next.xp).current.level;
        if (nextLv > prevLv) {
          const info = getLevelInfo(next.xp).current;
          window.setTimeout(() => {
            gameAudio.playAchievement();
            pushToast(`Level ${info.level} Reached`, info.title, 'warning');
          }, 260);
        }
        return next;
      });
      if (burstText) {
        engineRef.current?.spawnPlayerBurst(burstColor, burstText);
      }
    },
    [pushToast]
  );

  const travelToWorld = useCallback(
    (worldId: WorldId) => {
      const current = progressRef.current;
      const worldDef = buildWorld(worldId, current);
      engineRef.current?.setWorld(worldDef, false);
      setModal(null);
      setScreen('PLAYING');
      mutateProgress((p) => ({
        ...p,
        currentWorld: worldId,
        playerX: worldDef.spawnX,
        playerY: worldDef.spawnY,
        unlockedWorlds: p.unlockedWorlds.includes(worldId)
          ? p.unlockedWorlds
          : [...p.unlockedWorlds, worldId],
      }));
      pushToast(worldDef.name, worldDef.subtitle, 'neutral');
    },
    [mutateProgress, pushToast]
  );

  const handleAction = useCallback(
    (action: string) => {
      const p = progressRef.current;

      if (action === 'npc_director') {
        if (!p.introAccepted) {
          setModal({ type: 'DIALOGUE', dialogueId: 'intro' });
        } else {
          const tipInfo: { text: string; voiceId: import('./game/audio').VoiceId } = !p.discoveryCompleted
            ? {
                text: 'Head to the Research Desk to inspect our three demo schools in Belagavi.',
                voiceId: 'director_tip_discovery',
              }
            : !p.outreachCompleted
              ? {
                  text: 'Take the south exit to meet Mrs. Kulkarni and lock the 45-minute timetable.',
                  voiceId: 'director_tip_outreach',
                }
              : !p.curriculumCompleted
                ? {
                    text: 'Step into the Curriculum Lab and complete all seven school-grade AI modules.',
                    voiceId: 'director_tip_curriculum',
                  }
                : !p.trainingCompleted
                  ? {
                      text: 'Run through the Presenter Training Room and pass the mock classroom Q&A.',
                      voiceId: 'director_tip_training',
                    }
                  : !p.activationCompleted
                    ? {
                        text: 'Deploy from the Operations Board to run your first live school activation.',
                        voiceId: 'director_tip_activation',
                      }
                    : {
                        text: 'Belagavi is complete. Open the HQ Map Table to submit your presentation and claim your certificate.',
                        voiceId: 'director_tip_expansion',
                      };
          setModal({
            type: 'DIALOGUE',
            dialogueId: 'generic',
            speaker: 'Mission Director',
            lines: [tipInfo.text],
            voiceId: tipInfo.voiceId,
          });
        }
        return;
      }

      if (action === 'open_mission_board') {
        setModal({ type: 'MISSION_BOARD' });
        return;
      }

      if (action === 'open_india_map') {
        setModal({ type: 'INDIA_MAP' });
        return;
      }

      if (action === 'go_hq') {
        travelToWorld('hq');
        return;
      }

      if (action === 'go_discovery') {
        if (!p.introAccepted) {
          pushToast('Briefing Needed', 'Speak with the Mission Director first.', 'warning');
          return;
        }
        travelToWorld('discovery');
        return;
      }

      if (action === 'hq_south_exit') {
        if (!p.introAccepted) {
          pushToast('Briefing Needed', 'Speak with the Mission Director first.', 'warning');
          return;
        }
        if (!p.discoveryCompleted) {
          travelToWorld('discovery');
        } else if (!p.outreachCompleted) {
          travelToWorld('outreach');
        } else if (!p.curriculumCompleted) {
          travelToWorld('curriculum');
        } else if (!p.trainingCompleted) {
          travelToWorld('training');
        } else {
          travelToWorld('activation');
        }
        return;
      }

      if (action === 'go_curriculum' || action === 'hq_curriculum') {
        if (!p.unlockedWorlds.includes('curriculum')) {
          pushToast('Lab Locked', 'Complete School Outreach and Approval first.', 'warning');
          return;
        }
        travelToWorld('curriculum');
        return;
      }

      if (action === 'go_training') {
        if (!p.unlockedWorlds.includes('training')) {
          pushToast('Training Locked', 'Finish all 7 Curriculum Lab modules first.', 'warning');
          return;
        }
        travelToWorld('training');
        return;
      }

      if (action === 'go_activation') {
        if (!p.unlockedWorlds.includes('activation')) {
          pushToast('Deployment Locked', 'Complete Presenter Training readiness first.', 'warning');
          return;
        }
        travelToWorld('activation');
        return;
      }

      if (action === 'npc_guide') {
        setModal({
          type: 'DIALOGUE',
          dialogueId: 'generic',
          speaker: 'Vikram',
          lines: [
            'Check all three fictional demo schools on this map before heading to the Selection Desk in the plaza.',
            'Look at target grades, working projector access, and whether a 45-minute timetable slot is open.',
          ],
          voiceId: 'vikram_guide',
        });
        return;
      }

      if (action.startsWith('inspect_school_')) {
        const schoolId = action.replace('inspect_', '');
        if (!p.inspectedSchools.includes(schoolId)) {
          const nextCount = Math.min(3, p.inspectedSchools.length + 1);
          mutateProgress(
            (prev) => ({
              ...prev,
              inspectedSchools: prev.inspectedSchools.includes(schoolId)
                ? prev.inspectedSchools
                : [...prev.inspectedSchools, schoolId],
            }),
            '+Profile',
            '#FF2D85'
          );
          pushToast('School Profile Recorded', `${nextCount}/3 inspected`, 'accent');
        }
        setModal({ type: 'SCHOOL_PROFILE', schoolId });
        return;
      }

      if (action === 'open_school_eval') {
        setModal({ type: 'SCHOOL_EVALUATION' });
        return;
      }

      if (action === 'open_outreach_dialogue') {
        setModal({ type: 'OUTREACH_DIALOGUE' });
        return;
      }

      if (action === 'open_approval_checklist') {
        setModal({ type: 'APPROVAL_CHECKLIST' });
        return;
      }

      if (action === 'open_curriculum_hub') {
        setModal({ type: 'CURRICULUM_HUB' });
        return;
      }

      if (action.startsWith('open_module_')) {
        const modId = action.replace('open_module_', '') as CurriculumModuleId;
        setModal({ type: 'CURRICULUM_MODULE', moduleId: modId });
        return;
      }

      if (action.startsWith('train_')) {
        const stepId = action.replace('train_', '') as
          | 'review'
          | 'slides'
          | 'demo'
          | 'practice'
          | 'mock'
          | 'feedback';
        setModal({ type: 'TRAINING_STEP', stepId });
        return;
      }

      if (action === 'act_screen_info') {
        setModal({
          type: 'DIALOGUE',
          dialogueId: 'generic',
          speaker: 'Classroom Screen',
          lines: [
            p.activationCompleted
              ? 'Session finished! Return to Headquarters and open the India Expansion Map.'
              : `Follow the active marker in sequence. Current objective: Step ${p.activationStep + 1} of 9.`,
          ],
        });
        return;
      }

      if (action.startsWith('act_step_')) {
        const reqStep = Number(action.replace('act_step_', ''));
        if (p.activationCompleted) {
          setModal({
            type: 'DIALOGUE',
            dialogueId: 'generic',
            speaker: 'Activation Complete',
            lines: [
              'First classroom activated. Head back to Headquarters and inspect the India Expansion Map to grow the network.',
            ],
            voiceId: 'act_complete',
          });
          return;
        }
        if (reqStep !== p.activationStep) {
          pushToast('Follow Sequence', `Complete Step ${p.activationStep + 1} first.`, 'warning');
          return;
        }
        setModal({ type: 'ACTIVATION_ACTION', step: reqStep });
      }
    },
    [mutateProgress, pushToast, travelToWorld]
  );

  // Initialize Canvas engine once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const initialWorld = buildWorld(progressRef.current.currentWorld, progressRef.current);
    const engine = new GameCanvasEngine(
      canvas,
      initialWorld,
      {
        onInteract: (action) => handleAction(action),
        onNearInteractableChange: (zone) => setNearZone(zone),
        onPlayerMove: (x, y) => {
          progressRef.current = { ...progressRef.current, playerX: x, playerY: y };
        },
        onMinimapTick: (state) => {
          setMinimapState(state);
        },
      },
      progressRef.current.playerX,
      progressRef.current.playerY
    );
    engineRef.current = engine;
    engine.setControlsLocked(true);
    engine.start();

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [handleAction]);

  const currentWorldDef = useMemo(
    () => buildWorld(progress.currentWorld, progress),
    [
      progress.currentWorld,
      progress.introAccepted,
      progress.inspectedSchools,
      progress.discoveryCompleted,
      progress.outreachDialogueComplete,
      progress.approvalChecklist,
      progress.outreachCompleted,
      progress.completedModules,
      progress.curriculumCompleted,
      progress.trainingSteps,
      progress.trainingCompleted,
      progress.activationStep,
      progress.activationCompleted,
      progress.unlockedWorlds,
    ]
  );

  // Keep dynamic world markers synced whenever world metadata changes
  useEffect(() => {
    engineRef.current?.updateWorldMetadata(currentWorldDef);
  }, [currentWorldDef]);

  // Live session timer during World 06 activation
  useEffect(() => {
    if (
      screen !== 'PLAYING' ||
      progress.currentWorld !== 'activation' ||
      progress.activationCompleted
    ) {
      return;
    }
    const id = window.setInterval(() => {
      setActivationSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [screen, progress.currentWorld, progress.activationCompleted]);

  // Global ESC key handler
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (modalRef.current) {
          setModal(null);
          return;
        }
        if (screenRef.current === 'PLAYING') {
          setScreen('PAUSED');
        } else if (screenRef.current === 'PAUSED') {
          setScreen('PLAYING');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleStartNewGame = () => {
    const fresh = resetSavedProgress();
    setProgress(fresh);
    setActivationSeconds(0);
    setSaveExists(true);
    engineRef.current?.setWorld(buildWorld('hq', fresh), false);
    setScreen('PLAYING');
    setModal({ type: 'DIALOGUE', dialogueId: 'intro' });
  };

  const handleContinueGame = () => {
    const saved = loadProgress();
    setProgress(saved);
    setActivationSeconds(saved.activationElapsedSeconds);
    const w = buildWorld(saved.currentWorld, saved);
    engineRef.current?.setWorld(w, false);
    setScreen('PLAYING');
    if (!saved.introAccepted) {
      setModal({ type: 'DIALOGUE', dialogueId: 'intro' });
    }
  };

  const handleResetProgress = () => {
    const fresh = resetSavedProgress();
    setProgress(fresh);
    setActivationSeconds(0);
    setSaveExists(false);
    setModal(null);
    engineRef.current?.setWorld(buildWorld('hq', fresh), false);
    setScreen('TITLE');
    pushToast('Progress Reset', 'Saved game cleared.', 'neutral');
  };

  const hudProgress = useMemo(
    () => ({ ...progress, activationElapsedSeconds: activationSeconds }),
    [progress, activationSeconds]
  );

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-[#090A0F] touch-none select-none">
      <canvas ref={canvasRef} className="block h-full w-full touch-none select-none" />

      {screen === 'TITLE' && (
        <TitleScreen
          hasSave={saveExists}
          onNewGame={handleStartNewGame}
          onContinue={handleContinueGame}
          onResetSave={handleResetProgress}
        />
      )}

      {screen === 'PLAYING' && (
        <GameHud
          progress={hudProgress}
          worldName={currentWorldDef.name}
          worldSubtitle={currentWorldDef.subtitle}
          nearZone={modal ? null : nearZone}
          minimapState={minimapState}
          showArrows={showArrows}
          onInteract={() => engineRef.current?.triggerInteract()}
          onOpenMap={() => setModal({ type: 'INDIA_MAP' })}
          onOpenGuide={() => setModal({ type: 'FIELD_GUIDE' })}
          onOpenChecklist={() => setModal({ type: 'PRESENTER_CHECKLIST' })}
          onOpenPause={() => setScreen('PAUSED')}
          onToggleAudio={() => {
            mutateProgress((p) => ({
              ...p,
              audioEnabled: !p.audioEnabled,
            }));
          }}
          onToggleAmbient={() => {
            gameAudio.unlock();
            mutateProgress((p) => ({
              ...p,
              audioEnabled: true,
              ambientEnabled: !p.ambientEnabled,
            }));
          }}
          onToggleArrows={() => {
            setShowArrows((prev) => {
              const next = !prev;
              engineRef.current?.setShowArrows(next);
              return next;
            });
          }}
          onJoystickChange={(x, y) => engineRef.current?.setJoystickVector(x, y)}
        />
      )}

      {screen === 'PAUSED' && (
        <PauseMenu
          progress={hudProgress}
          onResume={() => setScreen('PLAYING')}
          onOpenJournal={() => {
            setScreen('PLAYING');
            setModal({ type: 'MISSION_BOARD' });
          }}
          onOpenMap={() => {
            setScreen('PLAYING');
            setModal({ type: 'INDIA_MAP' });
          }}
          onTravelWorld={(w) => travelToWorld(w)}
          onResetConfirm={handleResetProgress}
          onMainMenu={() => setScreen('TITLE')}
        />
      )}

      {screen === 'ENDING' && (
        <EndingScreen
          progress={hudProgress}
          onSavePlayerName={(name) => {
            mutateProgress((p) => ({ ...p, playerName: name }));
          }}
          onPlayAgain={handleStartNewGame}
          onReturnToMap={() => {
            setScreen('PLAYING');
            setModal({ type: 'INDIA_MAP' });
          }}
        />
      )}

      {modal?.type === 'DIALOGUE' && modal.dialogueId === 'intro' && (
        <IntroDialogueModal
          speaker="Mission Director"
          role="iNSIGHTS AI Headquarters"
          voiceId="director_intro"
          lines={[
            'Welcome to iNSIGHTS, the AI Student OS built for all students across school, college, and exam prep.',
            'Students use AI Deep Search with citations, Document Intelligence for PDFs and notes, Multilingual Search in 10+ Indian languages, ARTH for money basics, and Creatya for presentations.',
            'This campaign brings iNSIGHTS into schools with a focused 45-minute workshop on CRAFT prompting and fact-checking.',
            'Start at the Research Desk to inspect three Belagavi demo schools and pick the best match for a 45-minute workshop.',
          ]}
          actionLabel="Accept First Mission"
          onConfirm={() => {
            gameAudio.playXp();
            engineRef.current?.shake(3, 0.14);
            mutateProgress(
              (p) => ({
                ...p,
                introAccepted: true,
                xp: p.completedMissions.includes('m_intro') ? p.xp : p.xp + 25,
                completedMissions: p.completedMissions.includes('m_intro')
                  ? p.completedMissions
                  : [...p.completedMissions, 'm_intro'],
                unlockedWorlds: p.unlockedWorlds.includes('discovery')
                  ? p.unlockedWorlds
                  : [...p.unlockedWorlds, 'discovery'],
              }),
              '+25 XP',
              '#FF2D85'
            );
            setModal(null);
            pushToast('Mission Accepted', 'Visit the Research Desk to explore Belagavi schools.', 'accent');
          }}
        />
      )}

      {modal?.type === 'DIALOGUE' && modal.dialogueId === 'generic' && (
        <IntroDialogueModal
          speaker={modal.speaker || 'Note'}
          role={currentWorldDef.name}
          voiceId={modal.voiceId}
          lines={modal.lines || []}
          actionLabel="Continue"
          onConfirm={() => setModal(null)}
        />
      )}

      {modal?.type === 'SCHOOL_PROFILE' && (
        <SchoolProfileModal schoolId={modal.schoolId} onClose={() => setModal(null)} />
      )}

      {modal?.type === 'SCHOOL_EVALUATION' && (
        <SchoolEvaluationModal
          inspectedSchools={progress.inspectedSchools}
          alreadyDone={progress.discoveryCompleted}
          onSelectBest={(schoolId) => {
            gameAudio.playMissionComplete();
            engineRef.current?.shake(5, 0.2);
            mutateProgress(
              (p) => ({
                ...p,
                selectedSchoolId: schoolId,
                discoveryCompleted: true,
                xp: p.completedMissions.includes('m_discovery') ? p.xp : p.xp + 100,
                completedMissions: p.completedMissions.includes('m_discovery')
                  ? p.completedMissions
                  : [...p.completedMissions, 'm_discovery'],
                unlockedWorlds: p.unlockedWorlds.includes('outreach')
                  ? p.unlockedWorlds
                  : [...p.unlockedWorlds, 'outreach'],
                achievements: addAchievement(p.achievements, 'FIRST_CONTACT'),
              }),
              '+100 XP',
              '#35B982'
            );
            setModal(null);
            pushToast('Achievement Unlocked', 'First Contact · +100 XP', 'success');
            pushToast('School Outreach Unlocked', 'Travel to Coordinator Office via HQ or Menu.', 'accent');
          }}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.type === 'OUTREACH_DIALOGUE' && (
        <OutreachDialogueModal
          stage={progress.outreachDialogueStage}
          rapport={progress.outreachRapport}
          alreadyDone={progress.outreachDialogueComplete}
          onAdvance={(nextStage, rapportDelta, completed) => {
            mutateProgress((p) => ({
              ...p,
              outreachDialogueStage: nextStage,
              outreachRapport: Math.max(20, Math.min(100, p.outreachRapport + rapportDelta)),
              outreachDialogueComplete: completed || p.outreachDialogueComplete,
            }));
            if (completed) {
              setModal({ type: 'APPROVAL_CHECKLIST' });
            }
          }}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.type === 'APPROVAL_CHECKLIST' && (
        <ApprovalChecklistModal
          dialogueDone={progress.outreachDialogueComplete}
          checkedIds={progress.approvalChecklist}
          completed={progress.outreachCompleted}
          onToggleItem={(id) => {
            const current = progressRef.current;
            const alreadyComplete = current.outreachCompleted;
            const nextList = current.approvalChecklist.includes(id)
              ? current.approvalChecklist
              : [...current.approvalChecklist, id];
            const finishingNow = !alreadyComplete && nextList.length === APPROVAL_ITEMS.length;

            mutateProgress(
              (p) => {
                const list = p.approvalChecklist.includes(id) ? p.approvalChecklist : [...p.approvalChecklist, id];
                const fin = !p.outreachCompleted && list.length === APPROVAL_ITEMS.length;
                return {
                  ...p,
                  approvalChecklist: list,
                  outreachCompleted: fin || p.outreachCompleted,
                  xp: fin ? p.xp + 250 : p.xp,
                  completedMissions:
                    fin && !p.completedMissions.includes('m_outreach')
                      ? [...p.completedMissions, 'm_outreach']
                      : p.completedMissions,
                  unlockedWorlds:
                    fin && !p.unlockedWorlds.includes('curriculum')
                      ? [...p.unlockedWorlds, 'curriculum']
                      : p.unlockedWorlds,
                  achievements: fin ? addAchievement(p.achievements, 'SCHOOL_APPROVED') : p.achievements,
                };
              },
              finishingNow ? '+250 XP' : undefined,
              '#35B982'
            );

            if (finishingNow) {
              gameAudio.playMissionComplete();
              engineRef.current?.shake(5, 0.22);
              pushToast('Mission Completed', 'School Approved · +250 XP', 'success');
              pushToast('Unlocked', 'The Curriculum Lab is now open.', 'accent');
            }
          }}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.type === 'CURRICULUM_HUB' && (
        <CurriculumHubModal
          completedModules={progress.completedModules}
          entryVoice={modal.entryVoice}
          onOpenModule={(moduleId) => setModal({ type: 'CURRICULUM_MODULE', moduleId })}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.type === 'CURRICULUM_MODULE' && (
        <CurriculumModuleModal
          moduleId={modal.moduleId}
          onComplete={(moduleId) => {
            const current = progressRef.current;
            const isNew = !current.completedModules.includes(moduleId);
            const nextMods = isNew ? [...current.completedModules, moduleId] : current.completedModules;
            const finishAll = !current.curriculumCompleted && nextMods.length === CURRICULUM_MODULES.length;

            mutateProgress(
              (p) => {
                const modIsNew = !p.completedModules.includes(moduleId);
                const mods = modIsNew ? [...p.completedModules, moduleId] : p.completedModules;
                const allDone = !p.curriculumCompleted && mods.length === CURRICULUM_MODULES.length;
                return {
                  ...p,
                  completedModules: mods,
                  curriculumCompleted: allDone || p.curriculumCompleted,
                  xp: allDone ? p.xp + 400 : modIsNew ? p.xp + 20 : p.xp,
                  completedMissions:
                    allDone && !p.completedMissions.includes('m_curriculum')
                      ? [...p.completedMissions, 'm_curriculum']
                      : p.completedMissions,
                  unlockedWorlds:
                    allDone && !p.unlockedWorlds.includes('training')
                      ? [...p.unlockedWorlds, 'training']
                      : p.unlockedWorlds,
                  achievements: allDone ? addAchievement(p.achievements, 'CURRICULUM_COMPLETE') : p.achievements,
                };
              },
              finishAll ? '+400 XP' : isNew ? '+20 XP' : undefined,
              '#35B982'
            );

            if (finishAll) {
              gameAudio.playMissionComplete();
              engineRef.current?.shake(6, 0.24);
              pushToast('Curriculum Complete', 'Presenter Training unlocked · +400 XP', 'success');
              setModal(null);
            } else {
              pushToast('Module Saved', `${nextMods.length}/7 curriculum modules complete`, 'accent');
              setModal({ type: 'CURRICULUM_HUB', entryVoice: 'ananya_module_done' });
            }
          }}
          onBackToHub={() => setModal({ type: 'CURRICULUM_HUB', entryVoice: 'ananya_module_retry' })}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.type === 'TRAINING_STEP' && (
        <TrainingModal
          stepId={modal.stepId}
          trainingSteps={progress.trainingSteps}
          mockAnswered={progress.mockSessionAnswered}
          onCompleteStep={(stepId) => {
            const current = progressRef.current;
            const nextSteps = current.trainingSteps.includes(stepId)
              ? current.trainingSteps
              : [...current.trainingSteps, stepId];
            const finishing = !current.trainingCompleted && nextSteps.length >= TRAINING_STEPS_LIST.length;

            mutateProgress(
              (p) => {
                const steps = p.trainingSteps.includes(stepId) ? p.trainingSteps : [...p.trainingSteps, stepId];
                const fin = !p.trainingCompleted && steps.length >= TRAINING_STEPS_LIST.length;
                return {
                  ...p,
                  trainingSteps: steps,
                  trainingCompleted: fin || p.trainingCompleted,
                  xp: fin ? p.xp + 350 : p.xp,
                  completedMissions:
                    fin && !p.completedMissions.includes('m_training')
                      ? [...p.completedMissions, 'm_training']
                      : p.completedMissions,
                  unlockedWorlds:
                    fin && !p.unlockedWorlds.includes('activation')
                      ? [...p.unlockedWorlds, 'activation']
                      : p.unlockedWorlds,
                  achievements: fin ? addAchievement(p.achievements, 'PRESENTER_READY') : p.achievements,
                };
              },
              finishing ? '+350 XP' : '+Step',
              finishing ? '#35B982' : '#E7AD55'
            );

            if (finishing) {
              gameAudio.playMissionComplete();
              engineRef.current?.shake(5, 0.22);
              pushToast('Presenter Readiness Complete', 'Field Activation unlocked · +350 XP', 'success');
            }
          }}
          onAnswerMock={(qaId, correct) => {
            if (!correct) return;
            mutateProgress((p) => ({
              ...p,
              mockSessionAnswered: p.mockSessionAnswered.includes(qaId)
                ? p.mockSessionAnswered
                : [...p.mockSessionAnswered, qaId],
              mockSessionScore: p.mockSessionScore + 1,
            }));
          }}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.type === 'ACTIVATION_ACTION' && (
        <ActivationStepModal
          step={modal.step}
          onCompleteStep={(step, boost) => {
            const finishAll = step >= 8;
            mutateProgress(
              (p) => ({
                ...p,
                activationStep: Math.min(9, step + 1),
                activationEngagement: Math.min(100, p.activationEngagement + boost),
                activationCompleted: finishAll || p.activationCompleted,
                xp: finishAll ? p.xp + 750 : p.xp + 15,
                completedMissions:
                  finishAll && !p.completedMissions.includes('m_activation')
                    ? [...p.completedMissions, 'm_activation']
                    : p.completedMissions,
                achievements: finishAll ? addAchievement(p.achievements, 'FIRST_ACTIVATION') : p.achievements,
              }),
              finishAll ? '+750 XP' : '+15 XP',
              '#35B982'
            );

            setModal(null);
            if (finishAll) {
              engineRef.current?.shake(7, 0.3);
              pushToast('Belagavi Classroom Activated!', 'Achievement: Classroom Pioneer · +750 XP', 'success');
              pushToast(
                'Ready to Submit Presentation',
                'Open the HQ Map Table or Map button to submit & claim your certificate.',
                'accent'
              );
            } else {
              pushToast(`Step ${step + 1} Complete`, 'Proceed to the next pink marker.', 'accent');
            }
          }}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.type === 'MISSION_BOARD' && (
        <MissionBoardModal
          progress={hudProgress}
          onTravel={(target) => {
            if (target === 'expansion') {
              setModal({ type: 'INDIA_MAP' });
            } else {
              travelToWorld(target);
            }
          }}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.type === 'INDIA_MAP' && (
        <IndiaMapModal
          progress={hudProgress}
          onViewEnding={() => {
            mutateProgress((p) => ({ ...p, endingSeen: true }));
            setModal(null);
            setScreen('ENDING');
          }}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.type === 'FIELD_GUIDE' && (
        <FieldGuideModal progress={hudProgress} onClose={() => setModal(null)} />
      )}

      {modal?.type === 'PRESENTER_CHECKLIST' && (
        <PresenterChecklistModal onClose={() => setModal(null)} />
      )}

      <ToastLayer toasts={toasts} />
    </div>
  );
}
