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

