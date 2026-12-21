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
