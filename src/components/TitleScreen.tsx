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
          iNSIGHTS School Activation
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold leading-tight text-[#F5F5F7] sm:text-5xl text-balance">
          iNSIGHTS AI: The Activation Quest
        </h1>
        <p className="mt-3 font-mono-game text-xs uppercase tracking-[0.14em] text-[#A1A1AA]">
          The AI Student OS · 45-Minute School Workshop
        </p>

        <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-[#D4D4D8]">
          Play as an Activation Lead for iNSIGHTS, the AI Student OS for all students. Pick a school, lock the 45-minute timetable, teach CRAFT prompting and iNSIGHTS tools, train presenters, and run your first live workshop.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          {hasSave ? (
            <>
              <button
                onClick={() => {
                  gameAudio.unlock();
                  gameAudio.playMissionAccept();
                  onContinue();
                }}
                className="bg-[#E60067] px-7 py-3 font-mono-game text-xs font-semibold uppercase tracking-wider text-[#F5F5F7] hover:bg-[#FF2D85] transition-colors"
              >
                Continue Quest
              </button>
              <button
                onClick={() => {
                  gameAudio.unlock();
                  gameAudio.playSelect();
                  onNewGame();
                }}
                className="border border-[#292C37] bg-[#191C26] px-6 py-3 font-mono-game text-xs font-semibold uppercase tracking-wider text-[#F5F5F7] hover:border-[#E60067] transition-colors"
              >
                New Game
              </button>
            </>
          ) : (
            <button
              onClick={() => {
                gameAudio.unlock();
                gameAudio.playMissionAccept();
                onNewGame();
              }}
              className="bg-[#E60067] px-8 py-3.5 font-mono-game text-xs font-semibold uppercase tracking-wider text-[#F5F5F7] hover:bg-[#FF2D85] transition-colors"
            >
              Start Quest
            </button>
          )}
        </div>

        {hasSave && !confirmReset && (
          <button
            onClick={() => setConfirmReset(true)}
            className="mt-5 font-mono-game text-[11px] text-[#8A90A2] hover:text-[#E7AD55]"
          >
            Reset saved progress
          </button>
        )}

        {confirmReset && (
          <div className="mt-5 border border-[#E7AD55] bg-[#1F1A12] p-3 text-xs text-[#F5F5F7]">
            <p>Erase your saved checkpoint and start fresh?</p>
            <div className="mt-2.5 flex justify-center gap-2">
              <button
                onClick={() => setConfirmReset(false)}
                className="border border-[#292C37] px-3 py-1 font-mono-game text-xs"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setConfirmReset(false);
                  onResetSave();
                }}
                className="bg-[#E7AD55] px-3 py-1 font-mono-game text-xs font-semibold text-[#090A0F]"
              >
                Reset
              </button>
            </div>
          </div>
        )}

        <p className="mt-8 border-t border-[#292C37] pt-4 font-mono-game text-[11px] text-[#7A8094]">
          Controls: WASD / Arrow Keys · E to interact · ESC menu
        </p>
      </div>
    </div>
  );
};
