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
