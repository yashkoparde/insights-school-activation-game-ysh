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
      gameAudio.playVoice(voiceId);
    }
    return () => {
      gameAudio.stopVoice();
    };
  }, [voiceId]);

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-[#090A0F]/75 p-4 sm:items-center sm:p-6">
      <div className="animate-panel-in w-full max-w-2xl border border-[#292C37] bg-[#12141C] p-6 sm:p-8">
        <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-[#292C37] pb-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#F5F5F7]">{speaker}</h2>
            <p className="font-mono-game text-xs text-[#A1A1AA]">{role}</p>
          </div>
          <div className="flex items-center gap-3">
            {voiceId && (
              <button
                onClick={() => gameAudio.playVoice(voiceId)}
                className="flex items-center gap-1.5 border border-[#292C37] bg-[#191C26] px-2.5 py-1 font-mono-game text-[11px] text-[#F5F5F7] hover:border-[#E60067]"
                title="Replay voiceover"
              >
                <Volume2 className="h-3.5 w-3.5 text-[#FF2D85]" />
                Voice
              </button>
            )}
            {onClose && (
              <button
                onClick={() => {
                  gameAudio.playSelect();
                  onClose();
                }}
                className="font-mono-game text-xs text-[#A1A1AA] hover:text-[#F5F5F7] whitespace-nowrap shrink-0"
              >
                Close
              </button>
            )}
          </div>
        </div>

        <div className="space-y-3 text-[15px] leading-relaxed text-[#E4E4E7]">
          {lines.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>

        <div className="mt-7 flex items-center justify-end gap-3">
          <button
            onClick={() => {
              gameAudio.stopVoice();
              gameAudio.playMissionAccept();
              onConfirm();
            }}
            className="bg-[#E60067] px-5 py-2.5 font-mono-game text-xs font-semibold uppercase tracking-wide text-[#F5F5F7] hover:bg-[#FF2D85] transition-colors whitespace-nowrap shrink-0"
          >
            {actionLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

interface OutreachDialogueModalProps {
  stage: number;
  rapport: number;
  alreadyDone: boolean;
  onAdvance: (nextStage: number, rapportDelta: number, completed: boolean) => void;
  onClose: () => void;
}

const QUESTION_VOICES: VoiceId[] = [
  'kulkarni_q1',
  'kulkarni_q2',
  'kulkarni_q3',
  'kulkarni_q4',
  'kulkarni_q5',
];

const REPLY_OK_VOICES: VoiceId[] = [
  'kulkarni_q1_ok',
  'kulkarni_q2_ok',
  'kulkarni_q3_ok',
  'kulkarni_q4_ok',
  'kulkarni_q5_ok',
];

const REPLY_WARN_VOICES: VoiceId[] = [
  'kulkarni_q1_warn',
  'kulkarni_q2_warn',
  'kulkarni_q3_warn',
  'kulkarni_q4_warn',
  'kulkarni_q5_warn',
];

export const OutreachDialogueModal: React.FC<OutreachDialogueModalProps> = ({
  stage,
  rapport,
  alreadyDone,
  onAdvance,
  onClose,
}) => {
  const [replyText, setReplyText] = useState<string | null>(null);
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null);

  const safeStage = Math.min(stage, OUTREACH_DIALOGUE.length - 1);
  const currentQ = OUTREACH_DIALOGUE[safeStage];
  const activeVoiceId: VoiceId = alreadyDone
    ? 'kulkarni_done'
    : lastCorrect === true
      ? REPLY_OK_VOICES[safeStage]
      : lastCorrect === false
        ? REPLY_WARN_VOICES[safeStage]
        : QUESTION_VOICES[safeStage];

  useEffect(() => {
    if (alreadyDone) {
      gameAudio.playVoice('kulkarni_done');
    } else {
      gameAudio.playVoice(QUESTION_VOICES[safeStage]);
    }
    return () => {
      gameAudio.stopVoice();
    };
  }, [alreadyDone, safeStage]);

  const handleChoose = (opt: { text: string; correct: boolean; reply: string }) => {
    setReplyText(opt.reply);
    setLastCorrect(opt.correct);
    if (opt.correct) {
      gameAudio.playCorrect();
      gameAudio.playVoice(REPLY_OK_VOICES[safeStage]);
    } else {
      gameAudio.playWrong();
      gameAudio.playVoice(REPLY_WARN_VOICES[safeStage]);
      onAdvance(safeStage, -10, false);
    }
  };

  const handleContinue = () => {
    gameAudio.stopVoice();
    setReplyText(null);
    setLastCorrect(null);
    if (safeStage + 1 >= OUTREACH_DIALOGUE.length) {
      onAdvance(OUTREACH_DIALOGUE.length, 5, true);
    } else {
      onAdvance(safeStage + 1, 5, false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#090A0F]/80 p-4">
      <div className="animate-panel-in w-full max-w-2xl border border-[#292C37] bg-[#12141C] p-6 sm:p-8 max-h-[90vh] overflow-y-auto game-scroll">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-4 border-b border-[#292C37] pb-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#F5F5F7]">
              Mrs. Anita Kulkarni
            </h2>
            <p className="font-mono-game text-xs text-[#A1A1AA]">
              School Coordinator (Fictional) · Question {Math.min(safeStage + 1, OUTREACH_DIALOGUE.length)} of {OUTREACH_DIALOGUE.length}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => gameAudio.playVoice(activeVoiceId)}
              className="flex items-center gap-1.5 border border-[#292C37] bg-[#191C26] px-2.5 py-1 font-mono-game text-[11px] text-[#F5F5F7] hover:border-[#E60067]"
              title="Replay voiceover"
            >
              <Volume2 className="h-3.5 w-3.5 text-[#FF2D85]" />
              Voice
            </button>
            <span className="font-mono-game text-xs text-[#E7AD55]">
              Rapport: {Math.max(20, Math.min(100, rapport))}%
            </span>
            <button
              onClick={onClose}
              className="font-mono-game text-xs text-[#A1A1AA] hover:text-[#F5F5F7] whitespace-nowrap shrink-0"
            >
              Close
            </button>
          </div>
        </div>

        {alreadyDone ? (
          <div className="space-y-4">
            <p className="text-[15px] leading-relaxed text-[#E4E4E7]">
              "We agree on the learning goals, timetable, and offline setup. Walk over to the Approval Desk and complete every item on the checklist."
            </p>
            <div className="flex justify-end">
              <button
                onClick={onClose}
                className="bg-[#E60067] px-5 py-2.5 font-mono-game text-xs font-semibold uppercase tracking-wide text-[#F5F5F7] hover:bg-[#FF2D85]"
              >
                Go to Approval Desk
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="border border-[#292C37] bg-[#191C26] p-4">
              <p className="font-mono-game mb-1 text-[11px] uppercase tracking-wide text-[#A1A1AA]">
                Coordinator asks
              </p>
              <p className="text-base text-[#F5F5F7]">"{currentQ.prompt}"</p>
            </div>

            {replyText && (
              <div
                className={`border p-4 ${
                  lastCorrect
                    ? 'border-[#35B982] bg-[#121F1B]'
                    : 'border-[#E7AD55] bg-[#1F1A12]'
                }`}
              >
                <p
                  className={`font-mono-game mb-1 text-[11px] uppercase tracking-wide ${
                    lastCorrect ? 'text-[#35B982]' : 'text-[#E7AD55]'
                  }`}
                >
                  {lastCorrect ? 'Coordinator agrees' : 'Try a clearer answer'}
                </p>
                <p className="text-[15px] text-[#F5F5F7]">"{replyText}"</p>
                {lastCorrect && (
                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={handleContinue}
                      className="bg-[#35B982] px-4 py-2 font-mono-game text-xs font-semibold uppercase tracking-wide text-[#090A0F] hover:bg-[#46CC95]"
                    >
                      {safeStage + 1 >= OUTREACH_DIALOGUE.length
                        ? 'Proceed to Approval Checklist'
                        : 'Next Question'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {!lastCorrect && (
              <div className="space-y-2.5">
                <p className="font-mono-game text-[11px] uppercase tracking-wide text-[#A1A1AA]">
                  Choose your response
                </p>
                {currentQ.options.map((opt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleChoose(opt)}
                    className="w-full border border-[#292C37] bg-[#191C26] p-3.5 text-left text-[14px] leading-snug text-[#F5F5F7] hover:border-[#E60067] hover:bg-[#1F1620] transition-colors"
                  >
                    <span className="font-mono-game mr-2 text-xs text-[#FF2D85]">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    {opt.text}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
