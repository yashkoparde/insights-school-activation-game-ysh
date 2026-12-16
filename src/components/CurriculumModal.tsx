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
  onClose: () => void;
}

export const CurriculumHubModal: React.FC<CurriculumHubProps> = ({
  completedModules,
  onOpenModule,
  onClose,
}) => {
  const pct = Math.round((completedModules.length / CURRICULUM_MODULES.length) * 100);

  useEffect(() => {
    gameAudio.playVoice('ananya_hub');
    return () => {
      gameAudio.stopVoice();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#090A0F]/80 p-4">
      <div className="animate-panel-in w-full max-w-3xl border border-[#292C37] bg-[#12141C] p-6 sm:p-8 max-h-[90vh] overflow-y-auto game-scroll">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-4 border-b border-[#292C37] pb-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#F5F5F7]">
              Curriculum Lab Console
            </h2>
            <p className="font-mono-game text-xs text-[#A1A1AA]">
              Ananya · Quick match, sort, and MCQ activities for the 45-min workshop
            </p>
