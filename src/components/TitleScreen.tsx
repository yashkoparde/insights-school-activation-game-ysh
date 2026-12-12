import React, { useState } from 'react';
import { gameAudio } from '../game/audio';

interface TitleScreenProps {
  hasSave: boolean;
  onNewGame: () => void;
  onContinue: () => void;
  onResetSave: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasSave,
  onNewGame,
  onContinue,
  onResetSave,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="fixed inset-0 z-30 flex flex-col items-center justify-center bg-[#090A0F]/68 p-5">
      <div className="animate-panel-in w-full max-w-xl border border-[#292C37] bg-[#12141C] p-8 sm:p-10 text-center">
        <p className="font-mono-game text-xs uppercase tracking-[0.22em] text-[#FF2D85]">
