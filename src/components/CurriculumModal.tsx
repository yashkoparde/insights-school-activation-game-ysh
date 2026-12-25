import React, { useEffect, useRef, useState } from 'react';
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

type HubEntryVoice = 'ananya_hub' | 'ananya_module_done' | 'ananya_module_retry';

interface CurriculumHubProps {
  completedModules: CurriculumModuleId[];
  entryVoice?: HubEntryVoice;
  onOpenModule: (id: CurriculumModuleId) => void;
  onClose: () => void;
}

export const CurriculumHubModal: React.FC<CurriculumHubProps> = ({
  completedModules,
  entryVoice = 'ananya_hub',
  onOpenModule,
  onClose,
}) => {
  const pct = Math.round((completedModules.length / CURRICULUM_MODULES.length) * 100);

  useEffect(() => {
    gameAudio.playVoice(entryVoice);
    return () => {
      gameAudio.stopVoice();
    };
  }, [entryVoice]);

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
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => gameAudio.playVoice('ananya_hub')}
              className="flex items-center gap-1.5 border border-[#292C37] bg-[#191C26] px-2.5 py-1 font-mono-game text-[11px] text-[#F5F5F7] hover:border-[#E60067]"
              title="Replay Ananya's intro"
            >
              <Volume2 className="h-3.5 w-3.5 text-[#FF2D85]" />
              Voice
            </button>
            <button
              onClick={onClose}
              className="font-mono-game text-xs text-[#A1A1AA] hover:text-[#F5F5F7]"
            >
              Close
            </button>
          </div>
        </div>

        <div className="mb-6">
          <div className="mb-2 flex items-center justify-between font-mono-game text-xs">
            <span className="text-[#A1A1AA]">Curriculum Readiness</span>
            <span className={pct === 100 ? 'text-[#35B982]' : 'text-[#FF2D85]'}>{pct}%</span>
          </div>
          <div className="h-2 w-full bg-[#191C26] border border-[#292C37]">
            <div
              className={`h-full transition-all duration-300 ${
                pct === 100 ? 'bg-[#35B982]' : 'bg-[#E60067]'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {CURRICULUM_MODULES.map((mod) => {
            const isDone = completedModules.includes(mod.id);
            return (
              <button
                key={mod.id}
                onClick={() => {
                  gameAudio.playSelect();
                  onOpenModule(mod.id);
                }}
                className={`flex flex-col items-start border p-4 text-left transition-colors ${
                  isDone
                    ? 'border-[#35B982] bg-[#131C19] hover:bg-[#17231E]'
                    : 'border-[#292C37] bg-[#191C26] hover:border-[#E60067]'
                }`}
              >
                <div className="mb-1.5 flex w-full items-center justify-between gap-2 font-mono-game text-[11px]">
                  <span className="border border-[#292C37] bg-[#12141C] px-2 py-0.5 text-[#E7AD55]">
                    {mod.number} · {MODULE_KIND_TAG[mod.id]}
                  </span>
                  <span className={isDone ? 'text-[#35B982]' : 'text-[#FF2D85]'}>
                    {isDone ? 'Complete' : 'Play'}
                  </span>
                </div>
                <h3 className="font-display text-lg font-semibold text-[#F5F5F7]">
                  {mod.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">{mod.shortDesc}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface CurriculumModuleModalProps {
  moduleId: CurriculumModuleId;
  onComplete: (moduleId: CurriculumModuleId) => void;
  onBackToHub: () => void;
  onClose: () => void;
}

export const CurriculumModuleModal: React.FC<CurriculumModuleModalProps> = ({
  moduleId,
  onComplete,
  onBackToHub,
  onClose,
}) => {
  const def = CURRICULUM_MODULES.find((m) => m.id === moduleId)!;
  const exitedViaCompleteOrHubRef = useRef(false);

  useEffect(() => {
    exitedViaCompleteOrHubRef.current = false;
    return () => {
      if (!exitedViaCompleteOrHubRef.current) {
        gameAudio.playVoice('ananya_module_retry');
      }
    };
  }, [moduleId]);

  const handleComplete = (id: CurriculumModuleId) => {
    exitedViaCompleteOrHubRef.current = true;
    onComplete(id);
  };

  const handleBackToHub = () => {
    exitedViaCompleteOrHubRef.current = true;
    onBackToHub();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#090A0F]/85 p-4">
      <div className="animate-panel-in w-full max-w-2xl border border-[#292C37] bg-[#12141C] p-6 sm:p-8 max-h-[90vh] overflow-y-auto game-scroll">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-4 border-b border-[#292C37] pb-3">
          <div>
            <div className="flex items-center gap-2">
              <p className="font-mono-game text-xs text-[#FF2D85]">Module {def.number} of 07</p>
              <span className="border border-[#292C37] bg-[#191C26] px-2 py-0.5 font-mono-game text-[10px] text-[#E7AD55]">
                {MODULE_KIND_TAG[moduleId]}
              </span>
            </div>
            <h2 className="mt-1 font-display text-2xl font-semibold text-[#F5F5F7]">{def.title}</h2>
          </div>
          <div className="flex items-center gap-4 font-mono-game text-xs">
            <button onClick={handleBackToHub} className="text-[#A1A1AA] hover:text-[#F5F5F7]">
              All Modules
            </button>
            <button onClick={onClose} className="text-[#A1A1AA] hover:text-[#F5F5F7]">
              Close
            </button>
          </div>
        </div>

        {moduleId === 'intro' && <IntroMatchGame onDone={() => handleComplete('intro')} />}
        {moduleId === 'genai' && <GenAiClassifier onDone={() => handleComplete('genai')} />}
        {moduleId === 'prompting' && <PromptBattleGame onDone={() => handleComplete('prompting')} />}
        {moduleId === 'craft' && <CraftOrderGame onDone={() => handleComplete('craft')} />}
        {moduleId === 'hallucinations' && <HallucinationGame onDone={() => handleComplete('hallucinations')} />}
        {moduleId === 'responsible' && <ResponsibleGame onDone={() => handleComplete('responsible')} />}
        {moduleId === 'practical' && <PracticalBuilderGame onDone={() => handleComplete('practical')} />}
      </div>
    </div>
  );
};

const SHUFFLED_MATCH_DESCS = [
  { ...INTRO_MATCH_PAIRS[2], letter: 'A' },
  { ...INTRO_MATCH_PAIRS[0], letter: 'B' },
  { ...INTRO_MATCH_PAIRS[3], letter: 'C' },
  { ...INTRO_MATCH_PAIRS[1], letter: 'D' },
];

const IntroMatchGame: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [selectedApp, setSelectedApp] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string>(
    'Step 1: Click a tool on the left. Step 2: Click what it does on the right.'
  );

  const selectedLabel = INTRO_MATCH_PAIRS.find((p) => p.id === selectedApp)?.app;

  const handleDesc = (id: string) => {
    if (!selectedApp) {
      setFeedback('First pick a numbered tool on the left.');
      return;
    }
    if (selectedApp === id) {
      gameAudio.playCorrect();
      const next = [...matched, id];
      setMatched(next);
      setSelectedApp(null);
      setFeedback(
        next.length === INTRO_MATCH_PAIRS.length
          ? 'All 4 pairs matched. Great job!'
          : `Matched! (${next.length}/4 done). Pick the next tool on the left.`
      );
    } else {
      gameAudio.playWrong();
      setFeedback('Not that one. Read the tool name and try another description on the right.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border border-[#292C37] bg-[#161923] px-3.5 py-2.5">
        <p className="text-xs text-[#E4E4E7]">
          {selectedLabel ? (
            <>
              Selected: <strong className="text-[#FF2D85]">{selectedLabel}</strong>. Now click its match on the right.
            </>
          ) : (
            feedback
          )}
        </p>
        <span className="font-mono-game text-xs text-[#35B982] shrink-0">
          {matched.length}/4 Matched
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <p className="font-mono-game text-[11px] uppercase tracking-wider text-[#FF2D85]">
            1. Pick Tool
          </p>
          {INTRO_MATCH_PAIRS.map((p, idx) => {
            const isMatched = matched.includes(p.id);
            const isSel = selectedApp === p.id;
            const matchLetter = SHUFFLED_MATCH_DESCS.find((d) => d.id === p.id)?.letter;
            return (
              <button
                key={p.id}
                disabled={isMatched}
                onClick={() => {
                  gameAudio.playSelect();
                  setSelectedApp(p.id);
                }}
                className={`flex w-full items-center justify-between gap-2 border p-3 text-left text-sm transition-colors ${
                  isMatched
                    ? 'border-[#35B982] bg-[#131C19] text-[#35B982]'
                    : isSel
                      ? 'border-[#FF2D85] bg-[#21141F] text-[#F5F5F7]'
                      : 'border-[#292C37] bg-[#191C26] text-[#F5F5F7] hover:border-[#E60067]'
                }`}
              >
                <span>
                  <span className="font-mono-game mr-2 text-xs text-[#FF2D85]">{idx + 1}.</span>
                  {p.app}
                </span>
                {isMatched && (
                  <span className="font-mono-game text-xs text-[#35B982] shrink-0">
                    = {matchLetter}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="space-y-2">
          <p className="font-mono-game text-[11px] uppercase tracking-wider text-[#35B982]">
            2. Match Meaning
          </p>
          {SHUFFLED_MATCH_DESCS.map((p) => {
            const isMatched = matched.includes(p.id);
            const matchNum = INTRO_MATCH_PAIRS.findIndex((item) => item.id === p.id) + 1;
            return (
              <button
                key={p.id}
                disabled={isMatched}
                onClick={() => handleDesc(p.id)}
                className={`flex w-full items-start justify-between gap-2 border p-3 text-left text-xs leading-relaxed transition-colors ${
                  isMatched
                    ? 'border-[#35B982] bg-[#131C19] text-[#35B982]'
                    : selectedApp
                      ? 'border-[#E60067]/55 bg-[#191C26] text-[#F5F5F7] hover:border-[#FF2D85]'
                      : 'border-[#292C37] bg-[#191C26] text-[#D4D4D8] hover:border-[#E60067]'
                }`}
              >
                <span>
                  <span className="font-mono-game mr-2 text-xs text-[#E7AD55]">{p.letter}.</span>
                  {p.description}
                </span>
                {isMatched && (
                  <span className="font-mono-game text-xs text-[#35B982] shrink-0">
                    = {matchNum}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {matched.length === INTRO_MATCH_PAIRS.length && (
        <div className="flex justify-end">
          <button
            onClick={onDone}
            className="bg-[#35B982] px-5 py-2.5 font-mono-game text-xs font-semibold uppercase text-[#090A0F]"
          >
            Complete Module 01
          </button>
        </div>
      )}
    </div>
  );
};

const GenAiClassifier: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<string[]>([]);

  const choose = (id: string, guessGenAi: boolean, actual: boolean) => {
    if (guessGenAi === actual) {
      gameAudio.playCorrect();
      setAnswers((prev) => ({ ...prev, [id]: guessGenAi }));
      setErrors((prev) => prev.filter((e) => e !== id));
    } else {
      gameAudio.playWrong();
      setErrors((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }
  };

  const solvedCount = Object.keys(answers).length;
  const allSolved = solvedCount === GENAI_ITEMS.length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 border border-[#292C37] bg-[#161923] px-3.5 py-2.5">
        <p className="text-xs text-[#E4E4E7]">
          Tap <strong>Generative AI</strong> if it creates new text/ideas, or <strong>Normal Tool</strong> if it follows fixed rules.
        </p>
        <span className="font-mono-game text-xs text-[#35B982] shrink-0">
          {solvedCount}/{GENAI_ITEMS.length}
        </span>
      </div>
      <div className="space-y-2.5">
        {GENAI_ITEMS.map((item, idx) => {
          const solved = answers[item.id] !== undefined;
          const wrong = errors.includes(item.id);
          return (
            <div
              key={item.id}
              className={`flex flex-col gap-3 border p-3.5 sm:flex-row sm:items-center sm:justify-between ${
                solved
                  ? 'border-[#35B982] bg-[#131C19]'
                  : wrong
                    ? 'border-[#E7AD55] bg-[#1F1A12]'
                    : 'border-[#292C37] bg-[#191C26]'
              }`}
            >
              <span className="text-sm text-[#F5F5F7]">
                <span className="font-mono-game mr-2 text-xs text-[#A1A1AA]">{idx + 1}.</span>
                {item.label}
              </span>
              {solved ? (
                <span className="font-mono-game text-xs text-[#35B982] whitespace-nowrap shrink-0 flex items-center gap-1">
                  <Check className="h-3.5 w-3.5" />
                  {item.isGenAi ? 'Generative AI' : 'Normal Tool'}
                </span>
              ) : (
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => choose(item.id, true, item.isGenAi)}
                    className="border border-[#292C37] bg-[#12141C] px-3 py-1.5 font-mono-game text-xs text-[#F5F5F7] hover:border-[#E60067]"
                  >
                    Generative AI
                  </button>
                  <button
                    onClick={() => choose(item.id, false, item.isGenAi)}
                    className="border border-[#292C37] bg-[#12141C] px-3 py-1.5 font-mono-game text-xs text-[#F5F5F7] hover:border-[#E60067]"
                  >
                    Normal Tool
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
      {allSolved && (
        <div className="flex justify-end">
          <button
            onClick={onDone}
            className="bg-[#35B982] px-5 py-2.5 font-mono-game text-xs font-semibold uppercase text-[#090A0F]"
          >
            Complete Module 02
          </button>
        </div>
      )}
    </div>
  );
};

const PromptBattleGame: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [idx, setIdx] = useState(0);
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);

  const round = PROMPT_BATTLES[idx];

  const pick = (opt: { better: boolean; why: string }, i: number) => {
    setPickedIndex(i);
    setMsg(opt.why);
    if (opt.better) {
      gameAudio.playCorrect();
      setSolved(true);
    } else {
      gameAudio.playWrong();
      setSolved(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="border border-[#292C37] bg-[#161923] p-3.5">
        <p className="font-mono-game text-[11px] uppercase text-[#FF2D85]">
          MCQ {idx + 1} of {PROMPT_BATTLES.length} · Pick the Better Prompt
        </p>
        <p className="mt-1 text-sm text-[#F5F5F7]">Goal: {round.goal}</p>
      </div>
      <div className="space-y-3">
        {round.options.map((o, i) => {
          const isPicked = pickedIndex === i;
          return (
            <button
              key={i}
              onClick={() => pick(o, i)}
              className={`w-full border p-4 text-left text-sm leading-relaxed transition-colors ${
                isPicked && o.better
                  ? 'border-[#35B982] bg-[#131C19] text-[#F5F5F7]'
                  : isPicked && !o.better
                    ? 'border-[#E7AD55] bg-[#1F1A12] text-[#F5F5F7]'
                    : 'border-[#292C37] bg-[#191C26] text-[#F5F5F7] hover:border-[#E60067]'
              }`}
            >
              <span className="font-mono-game mr-2 text-xs text-[#FF2D85]">
                {String.fromCharCode(65 + i)}.
              </span>
              "{o.text}"
            </button>
          );
        })}
      </div>
      {msg && (
        <div
          className={`border p-3.5 text-sm ${
            solved ? 'border-[#35B982] bg-[#131C19] text-[#F5F5F7]' : 'border-[#E7AD55] bg-[#1F1A12] text-[#F5F5F7]'
          }`}
        >
          {msg}
        </div>
      )}
      {solved && (
        <div className="flex justify-end">
          <button
            onClick={() => {
              gameAudio.playSelect();
              if (idx + 1 >= PROMPT_BATTLES.length) {
                onDone();
              } else {
                setIdx(idx + 1);
                setPickedIndex(null);
                setMsg(null);
                setSolved(false);
              }
            }}
            className="bg-[#35B982] px-5 py-2.5 font-mono-game text-xs font-semibold uppercase text-[#090A0F]"
          >
            {idx + 1 >= PROMPT_BATTLES.length ? 'Complete Module 03' : 'Next Question'}
          </button>
        </div>
      )}
    </div>
  );
};

const SCRAMBLED_CRAFT = [
  CRAFT_STEPS[2], // A
  CRAFT_STEPS[4], // T
  CRAFT_STEPS[0], // C
  CRAFT_STEPS[3], // F
  CRAFT_STEPS[1], // R
];

const CraftOrderGame: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [placedKeys, setPlacedKeys] = useState<string[]>([]);
  const [hint, setHint] = useState<string>('Tap the 5 cards below in order to spell C - R - A - F - T.');

  const nextNeeded = CRAFT_STEPS[placedKeys.length];
  const allPlaced = placedKeys.length === CRAFT_STEPS.length;

  const tapCard = (step: (typeof CRAFT_STEPS)[number]) => {
    if (!nextNeeded || placedKeys.includes(step.key)) return;
    if (step.key === nextNeeded.key) {
      gameAudio.playCorrect();
      const next = [...placedKeys, step.key];
      setPlacedKeys(next);
      setHint(
        next.length === CRAFT_STEPS.length
          ? 'CRAFT order complete: Context, Role, Action, Format, Tone.'
          : `Nice! Now tap "${CRAFT_STEPS[next.length].key}" (${CRAFT_STEPS[next.length].word}).`
      );
    } else {
      gameAudio.playWrong();
      setHint(`Slot ${placedKeys.length + 1} needs "${nextNeeded.key}" (${nextNeeded.word}).`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 border border-[#292C37] bg-[#161923] px-3.5 py-2.5">
        <p className="text-xs text-[#E4E4E7]">{hint}</p>
        {placedKeys.length > 0 && !allPlaced && (
          <button
            onClick={() => {
              gameAudio.playSelect();
              setPlacedKeys([]);
              setHint('Tap the 5 cards below in order to spell C - R - A - F - T.');
            }}
            className="flex items-center gap-1 font-mono-game text-[11px] text-[#A1A1AA] hover:text-[#F5F5F7] shrink-0"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        )}
      </div>

      {/* 5 target slots */}
      <div className="grid grid-cols-5 gap-2">
        {CRAFT_STEPS.map((step, i) => {
          const filled = i < placedKeys.length;
          const isCurrent = i === placedKeys.length;
          return (
            <div
              key={step.key}
              className={`border p-2.5 text-center ${
                filled
                  ? 'border-[#35B982] bg-[#131C19]'
                  : isCurrent
                    ? 'border-[#FF2D85] bg-[#21141F]'
                    : 'border-[#292C37] bg-[#12141C]'
              }`}
            >
              <p className="font-mono-game text-[10px] text-[#A1A1AA]">Slot {i + 1}</p>
              <p className={`mt-1 font-display text-2xl font-bold ${filled ? 'text-[#35B982]' : 'text-[#52586B]'}`}>
                {filled ? step.key : '?'}
              </p>
              <p className="mt-0.5 font-mono-game text-[10px] text-[#E4E4E7] truncate">
                {filled ? step.word : 'Next'}
              </p>
            </div>
          );
        })}
      </div>

      {/* Scrambled tap choices */}
      <div className="space-y-2">
        {SCRAMBLED_CRAFT.map((step) => {
          const used = placedKeys.includes(step.key);
          return (
            <button
              key={step.key}
              disabled={used}
              onClick={() => tapCard(step)}
              className={`flex w-full items-center justify-between gap-3 border p-3 text-left transition-colors ${
                used
                  ? 'border-[#35B982]/40 bg-[#131C19]/50 opacity-50'
                  : 'border-[#292C37] bg-[#191C26] hover:border-[#E60067]'
              }`}
            >
              <div className="flex items-baseline gap-3">
                <span className="font-display text-xl font-bold text-[#FF2D85] w-6">{step.key}</span>
                <div>
                  <p className="text-sm font-semibold text-[#F5F5F7]">{step.word}</p>
                  <p className="text-xs text-[#A1A1AA]">{step.def}</p>
                </div>
              </div>
              <span className="font-mono-game text-xs text-[#FF2D85] shrink-0">
                {used ? 'Placed' : 'Tap'}
              </span>
            </button>
          );
        })}
      </div>

      {allPlaced && (
        <div className="flex justify-end">
          <button
            onClick={onDone}
            className="bg-[#35B982] px-5 py-2.5 font-mono-game text-xs font-semibold uppercase text-[#090A0F]"
          >
            Complete Module 04
          </button>
        </div>
      )}
    </div>
  );
};

const HallucinationGame: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [idx, setIdx] = useState(0);
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const [status, setStatus] = useState<'idle' | 'wrong' | 'right'>('idle');
  const current = HALLUCINATION_CASES[idx];

  const pick = (needsCheck: boolean, i: number) => {
    setPickedIndex(i);
    if (needsCheck) {
      gameAudio.playCorrect();
      setStatus('right');
    } else {
      gameAudio.playWrong();
      setStatus('wrong');
    }
  };

  return (
    <div className="space-y-4">
      <div className="border border-[#292C37] bg-[#161923] p-3.5">
        <p className="font-mono-game text-[11px] uppercase text-[#FF2D85]">
          MCQ {idx + 1} of {HALLUCINATION_CASES.length} · {current.topic}
        </p>
        <p className="mt-1 text-sm text-[#F5F5F7]">
          Which statement is the <strong>fake AI fact</strong>?
        </p>
      </div>
      <div className="space-y-2.5">
        {current.statements.map((st, i) => {
          const isPicked = pickedIndex === i;
          return (
            <button
              key={i}
              onClick={() => pick(st.needsCheck, i)}
              className={`w-full border p-4 text-left text-sm leading-relaxed transition-colors ${
                isPicked && st.needsCheck
                  ? 'border-[#35B982] bg-[#131C19] text-[#F5F5F7]'
                  : isPicked && !st.needsCheck
                    ? 'border-[#E7AD55] bg-[#1F1A12] text-[#F5F5F7]'
                    : 'border-[#292C37] bg-[#191C26] text-[#F5F5F7] hover:border-[#E60067]'
              }`}
            >
              <span className="font-mono-game mr-2 text-xs text-[#FF2D85]">
                {String.fromCharCode(65 + i)}.
              </span>
              {st.text}
            </button>
          );
        })}
      </div>
      {status === 'wrong' && (
        <p className="border border-[#E7AD55] bg-[#1F1A12] p-3 text-sm text-[#F5F5F7]">
          That statement is true. Pick the one with a wrong date, wrong city, or unverified notice.
        </p>
      )}
      {status === 'right' && (
        <div className="space-y-3 border border-[#35B982] bg-[#131C19] p-4">
          <p className="text-sm text-[#F5F5F7]">Caught it: {current.explanation}</p>
          <div className="flex justify-end">
            <button
              onClick={() => {
                if (idx + 1 >= HALLUCINATION_CASES.length) {
                  onDone();
                } else {
                  setIdx(idx + 1);
                  setPickedIndex(null);
                  setStatus('idle');
                }
              }}
              className="bg-[#35B982] px-4 py-2 font-mono-game text-xs font-semibold uppercase text-[#090A0F]"
            >
              {idx + 1 >= HALLUCINATION_CASES.length ? 'Complete Module 05' : 'Next Question'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const ResponsibleGame: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [idx, setIdx] = useState(0);
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const [fb, setFb] = useState<{ ok: boolean; text: string } | null>(null);
  const sc = RESPONSIBLE_SCENARIOS[idx];

  return (
    <div className="space-y-4">
      <div className="border border-[#292C37] bg-[#161923] p-3.5">
        <p className="font-mono-game text-[11px] uppercase text-[#FF2D85]">
          Scenario MCQ {idx + 1} of {RESPONSIBLE_SCENARIOS.length}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-[#F5F5F7]">{sc.prompt}</p>
      </div>
      <div className="space-y-2.5">
        {sc.options.map((o, i) => {
          const isPicked = pickedIndex === i;
          return (
            <button
              key={i}
              onClick={() => {
                setPickedIndex(i);
                if (o.correct) gameAudio.playCorrect();
                else gameAudio.playWrong();
                setFb({ ok: o.correct, text: o.feedback });
              }}
              className={`w-full border p-3.5 text-left text-sm transition-colors ${
                isPicked && o.correct
                  ? 'border-[#35B982] bg-[#131C19] text-[#F5F5F7]'
                  : isPicked && !o.correct
                    ? 'border-[#E7AD55] bg-[#1F1A12] text-[#F5F5F7]'
                    : 'border-[#292C37] bg-[#191C26] text-[#F5F5F7] hover:border-[#E60067]'
              }`}
            >
              <span className="font-mono-game mr-2 text-xs text-[#FF2D85]">
                {String.fromCharCode(65 + i)}.
              </span>
              {o.text}
            </button>
          );
        })}
      </div>
      {fb && (
        <div
          className={`border p-3.5 text-sm ${
            fb.ok ? 'border-[#35B982] bg-[#131C19]' : 'border-[#E7AD55] bg-[#1F1A12]'
          }`}
        >
          <p className="text-[#F5F5F7]">{fb.text}</p>
          {fb.ok && (
            <div className="mt-3 flex justify-end">
              <button
                onClick={() => {
                  if (idx + 1 >= RESPONSIBLE_SCENARIOS.length) {
                    onDone();
                  } else {
                    setIdx(idx + 1);
                    setPickedIndex(null);
                    setFb(null);
                  }
                }}
                className="bg-[#35B982] px-4 py-2 font-mono-game text-xs font-semibold uppercase text-[#090A0F]"
              >
                {idx + 1 >= RESPONSIBLE_SCENARIOS.length ? 'Complete Module 06' : 'Next Scenario'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const PracticalBuilderGame: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [choice, setChoice] = useState({
    context: PRACTICAL_BUILDER_OPTIONS.context[1],
    role: PRACTICAL_BUILDER_OPTIONS.role[1],
    action: PRACTICAL_BUILDER_OPTIONS.action[1],
    format: PRACTICAL_BUILDER_OPTIONS.format[1],
    tone: PRACTICAL_BUILDER_OPTIONS.tone[1],
  });

  const isOptimal =
    choice.context === PRACTICAL_BUILDER_OPTIONS.context[0] &&
    choice.role === PRACTICAL_BUILDER_OPTIONS.role[0] &&
    choice.action === PRACTICAL_BUILDER_OPTIONS.action[0] &&
    choice.format === PRACTICAL_BUILDER_OPTIONS.format[0] &&
    choice.tone === PRACTICAL_BUILDER_OPTIONS.tone[0];

  const rows: { key: keyof typeof choice; letter: string; label: string }[] = [
    { key: 'context', letter: 'C', label: 'Context' },
    { key: 'role', letter: 'R', label: 'Role' },
    { key: 'action', letter: 'A', label: 'Action' },
    { key: 'format', letter: 'F', label: 'Format' },
    { key: 'tone', letter: 'T', label: 'Tone' },
  ];

  return (
    <div className="space-y-4">
      <div className="border border-[#292C37] bg-[#161923] px-3.5 py-2.5">
        <p className="text-xs text-[#E4E4E7]">
          Pick the clearer, specific option in each row to finish the CRAFT study prompt.
        </p>
      </div>
      <div className="space-y-2.5">
        {rows.map((r) => (
          <div key={r.key} className="grid grid-cols-1 gap-2 sm:grid-cols-[110px_1fr_1fr] sm:items-center">
            <span className="font-mono-game text-xs text-[#FF2D85]">
              <strong className="mr-1.5 text-[#F5F5F7]">{r.letter}</strong>
              {r.label}
            </span>
            {PRACTICAL_BUILDER_OPTIONS[r.key].map((opt) => {
              const active = choice[r.key] === opt;
              return (
                <button
                  key={opt}
                  onClick={() => {
                    gameAudio.playSelect();
                    setChoice((prev) => ({ ...prev, [r.key]: opt }));
                  }}
                  className={`border p-2.5 text-left text-xs leading-snug transition-colors ${
                    active
                      ? 'border-[#E60067] bg-[#21141F] text-[#F5F5F7]'
                      : 'border-[#292C37] bg-[#191C26] text-[#A1A1AA] hover:text-[#F5F5F7]'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div className="border border-[#292C37] bg-[#0D0F16] p-4 font-mono-game text-xs leading-relaxed text-[#E4E4E7]">
        Prompt Preview: "{choice.context}. Act as a {choice.role}. {choice.action}. Output as {choice.format}. Keep tone {choice.tone}."
      </div>

      <div className="flex items-center justify-between gap-4">
        <span className={`font-mono-game text-xs ${isOptimal ? 'text-[#35B982]' : 'text-[#E7AD55]'}`}>
          {isOptimal ? 'CRAFT prompt ready for class.' : 'Select the strong option in all 5 rows.'}
        </span>
        <button
          disabled={!isOptimal}
          onClick={onDone}
          className="bg-[#35B982] px-5 py-2.5 font-mono-game text-xs font-semibold uppercase text-[#090A0F] disabled:opacity-35"
        >
          Complete Module 07
        </button>
      </div>
    </div>
  );
};
