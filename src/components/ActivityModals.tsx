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
