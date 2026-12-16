import React, { useEffect, useState } from 'react';
import { Check, RotateCcw, Volume2 } from 'lucide-react';
import { gameAudio } from '../game/audio';
import {
  CRAFT_STEPS,
  CURRICULUM_MODULES,
  GENAI_ITEMS,
  HALLUCINATION_CASES,
  INTRO_MATCH_PAIRS,
  PRACTICAL_BUILDER_OPTIONS,
  PROMPT_BATTLES,
  RESPONSIBLE_SCENARIOS,
} from '../game/data';
import { CurriculumModuleId } from '../game/types';

const MODULE_KIND_TAG: Record<CurriculumModuleId, string> = {
  intro: 'MATCH THE FOLLOWING',
  genai: 'SORT QUIZ',
  prompting: 'MCQ QUIZ',
  craft: 'TAP IN ORDER',
  hallucinations: 'SPOT THE FAKE · MCQ',
  responsible: 'SCENARIO MCQ',
  practical: 'PROMPT BUILDER',
};

interface CurriculumHubProps {
  completedModules: CurriculumModuleId[];
  onOpenModule: (id: CurriculumModuleId) => void;
