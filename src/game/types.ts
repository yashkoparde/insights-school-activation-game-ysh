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
