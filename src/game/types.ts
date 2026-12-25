import type { VoiceId } from './audio';

export type GameScreen = 'TITLE' | 'PLAYING' | 'PAUSED' | 'ENDING';

export type WorldId =
  | 'hq'
  | 'discovery'
  | 'outreach'
  | 'curriculum'
  | 'training'
  | 'activation';

export type Direction = 'up' | 'down' | 'left' | 'right';

export type AchievementId =
  | 'FIRST_CONTACT'
  | 'SCHOOL_APPROVED'
  | 'CURRICULUM_COMPLETE'
  | 'PRESENTER_READY'
  | 'FIRST_ACTIVATION';

export interface AchievementDef {
  id: AchievementId;
  title: string;
  description: string;
  xpBonus: number;
}

export interface MissionDef {
  id: string;
  world: WorldId | 'expansion';
  title: string;
  shortObjective: string;
  xpReward: number;
}

export interface LevelDef {
  level: number;
  title: string;
  minXp: number;
}

export type CurriculumModuleId =
  | 'intro'
  | 'genai'
  | 'prompting'
  | 'craft'
  | 'hallucinations'
  | 'responsible'
  | 'practical';

export interface GameProgress {
  playerName: string;
  currentWorld: WorldId;
  playerX: number;
  playerY: number;
  xp: number;
  audioEnabled: boolean;
  ambientEnabled: boolean;
  introAccepted: boolean;
  unlockedWorlds: WorldId[];
  completedMissions: string[];
  achievements: AchievementId[];

  // World 02: Discovery
  inspectedSchools: string[];
  selectedSchoolId: string | null;
  discoveryCompleted: boolean;

  // World 03: Outreach
  outreachDialogueStage: number;
  outreachRapport: number;
  outreachDialogueComplete: boolean;
  approvalChecklist: string[];
  outreachCompleted: boolean;

  // World 04: Curriculum
  completedModules: CurriculumModuleId[];
  curriculumCompleted: boolean;

  // World 05: Training
  trainingSteps: string[];
  mockSessionAnswered: string[];
  mockSessionScore: number;
  trainingCompleted: boolean;

  // World 06: Activation
  activationStep: number; // 0..9
  activationEngagement: number; // simulated gameplay meter 0..100
  activationElapsedSeconds: number;
  activationCompleted: boolean;

  // World 07: Expansion
  unlockedCities: string[];
  cityMissionsDone: Record<string, string[]>;
  endingSeen: boolean;
}

export type ActiveModal =
  | null
  | { type: 'DIALOGUE'; dialogueId: 'intro' | 'coordinator' | 'generic'; speaker?: string; lines?: string[]; nextAction?: string; voiceId?: VoiceId }
  | { type: 'SCHOOL_PROFILE'; schoolId: string }
  | { type: 'SCHOOL_EVALUATION' }
  | { type: 'OUTREACH_DIALOGUE' }
  | { type: 'APPROVAL_CHECKLIST' }
  | {
      type: 'CURRICULUM_HUB';
      entryVoice?: 'ananya_hub' | 'ananya_module_done' | 'ananya_module_retry';
    }
  | { type: 'CURRICULUM_MODULE'; moduleId: CurriculumModuleId }
  | { type: 'TRAINING_STEP'; stepId: 'review' | 'slides' | 'demo' | 'practice' | 'mock' | 'feedback' }
  | { type: 'ACTIVATION_ACTION'; step: number }
  | { type: 'MISSION_BOARD' }
  | { type: 'INDIA_MAP'; focusCityId?: string }
  | { type: 'FIELD_GUIDE' }
  | { type: 'PRESENTER_CHECKLIST' };

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface WorldProp {
  id: string;
  kind:
    | 'desk'
    | 'terminal'
    | 'server'
    | 'plant'
    | 'table_map'
    | 'board'
    | 'bookshelf'
    | 'couch'
    | 'school_bldg'
    | 'tree'
    | 'lamp'
    | 'projector'
    | 'screen'
    | 'lectern'
    | 'student_desk'
    | 'reception_desk'
    | 'door'
    | 'bench'
    | 'pillar';
  x: number;
  y: number;
  w: number;
  h: number;
  color?: string;
  accentColor?: string;
  label?: string;
  solid?: boolean;
  variant?: number;
}

export interface WorldNpc {
  id: string;
  name: string;
  role: string;
  x: number;
  y: number;
  dir: Direction;
  shirtColor: string;
  hairColor: string;
  skinColor: string;
  hasQuest?: boolean;
  interactLabel: string;
  interactAction: string;
  seated?: boolean;
}

export interface InteractableZone {
  id: string;
  label: string;
  sublabel?: string;
  x: number;
  y: number;
  radius: number;
  action: string;
  highlight?: boolean;
}

export interface FloorZone {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  borderColor?: string;
  label?: string;
  tileGrid?: number;
  kind?: 'floor' | 'road' | 'sidewalk' | 'grass' | 'carpet' | 'crosswalk';
}

export interface WorldDefinition {
  id: WorldId;
  name: string;
  subtitle: string;
  width: number;
  height: number;
  bgColor: string;
  spawnX: number;
  spawnY: number;
  floors: FloorZone[];
  walls: Rect[];
  props: WorldProp[];
  npcs: WorldNpc[];
  interactables: InteractableZone[];
}

export interface ToastItem {
  id: number;
  title: string;
  detail?: string;
  tone: 'accent' | 'success' | 'warning' | 'neutral';
}

export interface CityLocation {
  id: string;
  name: string;
  state: string;
  lat: number;
  lon: number;
  isRealLocation: true;
  summary: string;
  simulatedMissions: {
    id: string;
    title: string;
    description: string;
    xp: number;
    challengeQuestion: string;
    options: string[];
    correctIndex: number;
  }[];
  connections: string[];
}
