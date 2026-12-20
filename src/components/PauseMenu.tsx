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
            <button
              onClick={onResume}
              className="w-full bg-[#E60067] py-3 font-mono-game text-xs font-semibold uppercase text-[#F5F5F7] hover:bg-[#FF2D85]"
            >
              Resume Game
            </button>
            <button
              onClick={onOpenJournal}
              className="w-full border border-[#292C37] bg-[#191C26] py-3 font-mono-game text-xs text-[#F5F5F7] hover:border-[#E60067]"
            >
              Mission Journal ({progress.completedMissions.length}/{MISSIONS.length})
            </button>
            <button
              onClick={onOpenMap}
              className="w-full border border-[#292C37] bg-[#191C26] py-3 font-mono-game text-xs text-[#F5F5F7] hover:border-[#E60067]"
            >
              {progress.activationCompleted
                ? 'Submit Presentation & Certificate'
                : 'Belagavi Activation Map'}
            </button>
            <button
              onClick={onMainMenu}
              className="w-full border border-[#292C37] bg-[#191C26] py-3 font-mono-game text-xs text-[#F5F5F7] hover:border-[#E60067]"
            >
              Main Menu
            </button>

            {!confirmReset ? (
              <button
                onClick={() => {
                  gameAudio.playSelect();
                  setConfirmReset(true);
                }}
                className="w-full border border-[#292C37] py-2.5 font-mono-game text-xs text-[#A1A1AA] hover:border-[#E7AD55] hover:text-[#E7AD55]"
              >
                Reset Progress
              </button>
            ) : (
              <div className="border border-[#E7AD55] bg-[#1F1A12] p-4">
                <p className="text-xs text-[#F5F5F7]">
                  Are you sure? This erases all saved XP, achievements, and unlocked worlds from this browser.
                </p>
                <div className="mt-3 flex gap-2 justify-end">
                  <button
                    onClick={() => setConfirmReset(false)}
                    className="border border-[#292C37] px-3 py-1.5 font-mono-game text-xs text-[#F5F5F7]"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={onResetConfirm}
                    className="bg-[#E7AD55] px-3 py-1.5 font-mono-game text-xs font-semibold text-[#090A0F]"
                  >
                    Confirm Reset
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'achievements' && (
          <div className="space-y-2.5">
            {ACHIEVEMENTS.map((a) => {
              const unlocked = progress.achievements.includes(a.id);
              return (
                <div
                  key={a.id}
                  className={`flex items-start justify-between gap-3 border p-3.5 ${
                    unlocked
                      ? 'border-[#35B982] bg-[#131C19]'
                      : 'border-[#292C37] bg-[#191C26] opacity-65'
                  }`}
                >
                  <div>
                    <p className="flex items-center gap-2 font-display text-base font-semibold text-[#F5F5F7]">
                      <Award className={`h-4 w-4 ${unlocked ? 'text-[#35B982]' : 'text-[#52586B]'}`} />
                      {a.title}
                    </p>
                    <p className="mt-1 text-xs text-[#A1A1AA]">{a.description}</p>
                  </div>
                  <span className={`font-mono-game text-[11px] shrink-0 ${unlocked ? 'text-[#35B982]' : 'text-[#52586B]'}`}>
                    {unlocked ? <Check className="h-4 w-4" /> : 'Locked'}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'travel' && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {WORLD_LABELS.map((w) => {
              const open = progress.unlockedWorlds.includes(w.id);
              const isHere = progress.currentWorld === w.id;
              return (
                <button
                  key={w.id}
                  disabled={!open}
                  onClick={() => {
                    gameAudio.playSelect();
                    onTravelWorld(w.id);
                  }}
                  className={`flex items-center justify-between border p-3 text-left font-mono-game text-xs ${
                    isHere
                      ? 'border-[#FF2D85] bg-[#21141F] text-[#F5F5F7]'
                      : open
                        ? 'border-[#292C37] bg-[#191C26] text-[#F5F5F7] hover:border-[#E60067]'
                        : 'border-[#1F222C] bg-[#0F1118] text-[#52586B]'
                  }`}
                >
                  <span>{w.label}</span>
                  {open ? (
                    <span className={isHere ? 'text-[#FF2D85]' : 'text-[#35B982]'}>
                      {isHere ? 'Here' : 'Go'}
                    </span>
                  ) : (
                    <Lock className="h-3.5 w-3.5" />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
