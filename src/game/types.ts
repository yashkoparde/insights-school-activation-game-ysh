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
