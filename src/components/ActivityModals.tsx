import React, { useEffect, useState } from 'react';
import { Check, Lock, Volume2 } from 'lucide-react';
import { gameAudio, VoiceId } from '../game/audio';
import {
  ACTIVATION_OBJECTIVES,
  ACTIVATION_TIMETABLE,
  APPROVAL_ITEMS,
  DEMO_SCHOOLS,
  MISSIONS,
  TRAINING_QA,
} from '../game/data';
import { GameProgress } from '../game/types';

const SCHOOL_VOICES: Record<string, VoiceId> = {
  school_01: 'school_01_note',
  school_02: 'school_02_note',
  school_03: 'school_03_note',
};

export const SchoolProfileModal: React.FC<{
  schoolId: string;
  onClose: () => void;
}> = ({ schoolId, onClose }) => {
  const school = DEMO_SCHOOLS.find((s) => s.id === schoolId);
  const voiceId = SCHOOL_VOICES[schoolId];

  useEffect(() => {
    if (voiceId) {
      gameAudio.playVoice(voiceId);
    }
    return () => {
      gameAudio.stopVoice();
    };
  }, [voiceId]);

  if (!school) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#090A0F]/80 p-4">
      <div className="animate-panel-in w-full max-w-lg border border-[#292C37] bg-[#12141C] p-6 sm:p-7">
        <div className="mb-1 flex items-center justify-between gap-2">
          <p className="font-mono-game text-xs uppercase tracking-wide text-[#FF2D85]">
            School Discovered · Fictional Gameplay Data
          </p>
          {voiceId && (
            <button
              onClick={() => gameAudio.playVoice(voiceId)}
              className="flex items-center gap-1.5 border border-[#292C37] bg-[#191C26] px-2.5 py-1 font-mono-game text-[11px] text-[#F5F5F7] hover:border-[#E60067]"
              title="Replay coordinator voice"
            >
              <Volume2 className="h-3.5 w-3.5 text-[#FF2D85]" />
              Voice
            </button>
          )}
        </div>
        <h2 className="font-display text-2xl font-semibold text-[#F5F5F7]">{school.name}</h2>
        <p className="mt-1 font-mono-game text-xs text-[#A1A1AA]">{school.district}</p>

