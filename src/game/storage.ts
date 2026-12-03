import { createInitialProgress } from './data';
import { GameProgress } from './types';

const STORAGE_KEY = 'insights_ai_activation_quest_v1';

export function hasSavedProgress(): boolean {
  try {
    return Boolean(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return false;
  }
}

export function loadProgress(): GameProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<GameProgress>;
    const defaults = createInitialProgress();
    return {
      ...defaults,
      ...parsed,
      unlockedWorlds: Array.isArray(parsed.unlockedWorlds) ? parsed.unlockedWorlds : defaults.unlockedWorlds,
      achievements: Array.isArray(parsed.achievements)
        ? parsed.achievements.filter((a) =>
            ['FIRST_CONTACT', 'SCHOOL_APPROVED', 'CURRICULUM_COMPLETE', 'PRESENTER_READY', 'FIRST_ACTIVATION'].includes(a)
          )
        : defaults.achievements,
      completedMissions: Array.isArray(parsed.completedMissions)
        ? parsed.completedMissions.filter((m) => m !== 'm_expansion')
