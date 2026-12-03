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
        : defaults.completedMissions,
      inspectedSchools: Array.isArray(parsed.inspectedSchools) ? parsed.inspectedSchools : defaults.inspectedSchools,
      approvalChecklist: Array.isArray(parsed.approvalChecklist) ? parsed.approvalChecklist : defaults.approvalChecklist,
      completedModules: Array.isArray(parsed.completedModules) ? parsed.completedModules : defaults.completedModules,
      trainingSteps: Array.isArray(parsed.trainingSteps) ? parsed.trainingSteps : defaults.trainingSteps,
      mockSessionAnswered: Array.isArray(parsed.mockSessionAnswered) ? parsed.mockSessionAnswered : defaults.mockSessionAnswered,
      unlockedCities: Array.isArray(parsed.unlockedCities) ? parsed.unlockedCities : defaults.unlockedCities,
      cityMissionsDone: parsed.cityMissionsDone && typeof parsed.cityMissionsDone === 'object' ? parsed.cityMissionsDone : defaults.cityMissionsDone,
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: GameProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetSavedProgress(): GameProgress {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors gracefully
  }
  return createInitialProgress();
}
