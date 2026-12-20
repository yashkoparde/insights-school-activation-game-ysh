import React, { useState } from 'react';
import { Award, Check, Lock } from 'lucide-react';
import { gameAudio } from '../game/audio';
import { ACHIEVEMENTS, getLevelInfo, MISSIONS } from '../game/data';
import { GameProgress, WorldId } from '../game/types';

interface PauseMenuProps {
  progress: GameProgress;
  onResume: () => void;
  onOpenJournal: () => void;
  onOpenMap: () => void;
  onTravelWorld: (world: WorldId) => void;
  onResetConfirm: () => void;
  onMainMenu: () => void;
}

const WORLD_LABELS: { id: WorldId; label: string }[] = [
  { id: 'hq', label: 'Headquarters' },
  { id: 'discovery', label: 'School Discovery' },
  { id: 'outreach', label: 'Coordinator Office' },
  { id: 'curriculum', label: 'Curriculum Lab' },
  { id: 'training', label: 'Training Room' },
  { id: 'activation', label: 'School Activation' },
];

export const PauseMenu: React.FC<PauseMenuProps> = ({
  progress,
  onResume,
  onOpenJournal,
  onOpenMap,
  onTravelWorld,
  onResetConfirm,
  onMainMenu,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [tab, setTab] = useState<'menu' | 'achievements' | 'travel'>('menu');
  const levelInfo = getLevelInfo(progress.xp);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090A0F]/85 p-4">
      <div className="animate-panel-in w-full max-w-xl border border-[#292C37] bg-[#12141C] p-6 sm:p-8 max-h-[90vh] overflow-y-auto game-scroll">
        <div className="mb-5 flex items-baseline justify-between border-b border-[#292C37] pb-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#F5F5F7]">Paused</h2>
            <p className="font-mono-game text-xs text-[#A1A1AA]">
              {progress.playerName} · Lv {levelInfo.current.level} {levelInfo.current.title} · {progress.xp} XP
            </p>
          </div>
          <button
            onClick={onResume}
            className="font-mono-game text-xs text-[#FF2D85] hover:underline"
          >
            Resume
          </button>
        </div>

        <div className="mb-5 flex gap-1 border border-[#292C37] bg-[#0B0D14] p-1">
          {(['menu', 'achievements', 'travel'] as const).map((t) => (
            <button
              key={t}
              onClick={() => {
                gameAudio.playSelect();
                setTab(t);
              }}
              className={`flex-1 py-2 font-mono-game text-xs capitalize transition-colors ${
                tab === t
                  ? 'bg-[#E60067] text-[#F5F5F7]'
                  : 'text-[#A1A1AA] hover:text-[#F5F5F7]'
              }`}
            >
              {t === 'travel' ? 'Locations' : t}
            </button>
          ))}
        </div>

        {tab === 'menu' && (
          <div className="space-y-2.5">
