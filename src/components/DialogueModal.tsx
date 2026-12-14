import React, { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { gameAudio, VoiceId } from '../game/audio';
import { OUTREACH_DIALOGUE } from '../game/data';

interface IntroDialogueProps {
  speaker: string;
  role: string;
  lines: string[];
  actionLabel: string;
  voiceId?: VoiceId;
  onConfirm: () => void;
  onClose?: () => void;
}

export const IntroDialogueModal: React.FC<IntroDialogueProps> = ({
  speaker,
  role,
  lines,
  actionLabel,
  voiceId,
  onConfirm,
  onClose,
}) => {
  useEffect(() => {
    if (voiceId) {
