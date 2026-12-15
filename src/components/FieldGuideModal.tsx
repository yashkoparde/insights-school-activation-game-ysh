import React, { useState } from 'react';
import { BookOpen, Check } from 'lucide-react';
import { gameAudio } from '../game/audio';
import {
  ACTIVATION_TIMETABLE,
  CRAFT_STEPS,
  FIELD_ESSENTIALS,
  INSIGHTS_OVERVIEW,
  SCHOOL_FORMATS,
  STUDY_SPRINT_DAYS,
} from '../game/data';
import { GameProgress } from '../game/types';

type GuideTabId = 'insights' | 'basics' | 'craft' | 'timetable' | 'sprint' | 'safety';

const GUIDE_TABS: { id: GuideTabId; number: string; title: string }[] = [
  { id: 'insights', number: '01', title: 'Meet iNSIGHTS' },
  { id: 'basics', number: '02', title: 'AI Basics & 3-Word Code' },
  { id: 'craft', number: '03', title: 'CRAFT Prompting' },
  { id: 'timetable', number: '04', title: 'Activation Timetable' },
  { id: 'sprint', number: '05', title: '7-Day Study Sprint' },
  { id: 'safety', number: '06', title: 'Safety & Backup Plan' },
];

export const FieldGuideModal: React.FC<{
  progress: GameProgress;
  onClose: () => void;
}> = ({ progress, onClose }) => {
  const [selectedId, setSelectedId] = useState<GuideTabId>('insights');

  const completedStats = [
    { label: 'Discovery', done: progress.discoveryCompleted },
    { label: 'Outreach', done: progress.outreachCompleted },
    { label: 'Curriculum', done: `${progress.completedModules.length}/7` },
    { label: 'Training', done: `${progress.trainingSteps.length}/6` },
    { label: 'Activation', done: progress.activationCompleted ? 'Done' : `${progress.activationStep}/9` },
    { label: 'Certificate', done: progress.endingSeen ? 'Ready' : progress.activationCompleted ? 'Submit' : 'Locked' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090A0F]/85 p-3 sm:p-6">
      <div className="animate-panel-in flex h-[86vh] w-full max-w-4xl flex-col border border-[#292C37] bg-[#12141C] overflow-hidden">
        <div className="flex items-center justify-between gap-4 border-b border-[#292C37] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-[#FF2D85]" />
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#F5F5F7]">
                iNSIGHTS School Field Guide
              </h2>
              <p className="font-mono-game text-xs text-[#A1A1AA]">
                Platform intro, CRAFT prompting, session timetables, and classroom rules
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="border border-[#292C37] px-3.5 py-2 font-mono-game text-xs text-[#F5F5F7] hover:border-[#E60067]"
          >
            Close
          </button>
        </div>

        {/* Compact progress strip */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-b border-[#292C37] bg-[#0B0D14] px-5 py-2.5 font-mono-game text-[11px]">
          {completedStats.map((s) => (
            <span key={s.label} className="text-[#A1A1AA]">
              {s.label}:{' '}
              <span className={s.done === true || s.done === 'Done' ? 'text-[#35B982]' : 'text-[#F5F5F7]'}>
                {s.done === true ? 'Done' : s.done === false ? 'Pending' : s.done}
              </span>
            </span>
          ))}
        </div>

        <div className="grid flex-1 grid-cols-1 overflow-hidden md:grid-cols-[240px_1fr]">
          {/* Topic list */}
          <div className="overflow-y-auto border-b border-[#292C37] bg-[#0E1017] p-2 md:border-b-0 md:border-r game-scroll">
            {GUIDE_TABS.map((t) => {
              const active = t.id === selectedId;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    gameAudio.playSelect();
                    setSelectedId(t.id);
                  }}
                  className={`mb-1 flex w-full items-start gap-2.5 border p-3 text-left transition-colors ${
                    active
                      ? 'border-[#E60067] bg-[#1D141C] text-[#F5F5F7]'
                      : 'border-transparent text-[#A1A1AA] hover:bg-[#161923] hover:text-[#F5F5F7]'
                  }`}
                >
                  <span className="font-mono-game text-xs text-[#FF2D85]">{t.number}</span>
                  <span className="text-xs font-medium leading-snug">{t.title}</span>
                </button>
              );
            })}
          </div>

          {/* Reading panel */}
          <div className="overflow-y-auto p-6 sm:p-8 game-scroll">
            {selectedId === 'insights' && (
              <div className="space-y-6">
                <div>
                  <p className="font-mono-game text-xs text-[#FF2D85]">Reference 01</p>
                  <h3 className="mt-1 font-display text-3xl font-semibold text-[#F5F5F7]">
                    Meet iNSIGHTS
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#E4E4E7]">
                    {INSIGHTS_OVERVIEW.tagline} {INSIGHTS_OVERVIEW.summary}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {INSIGHTS_OVERVIEW.tracks.map((tr) => (
                    <div key={tr.name} className="border border-[#292C37] bg-[#191C26] p-4">
                      <p className="font-mono-game text-[11px] text-[#FF2D85]">{tr.name}</p>
                      <p className="mt-1 font-display text-base font-semibold text-[#F5F5F7]">
                        {tr.title}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">{tr.focus}</p>
                    </div>
                  ))}
                </div>

                <div className="space-y-2.5 border-t border-[#292C37] pt-5">
                  <p className="font-mono-game text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                    Core iNSIGHTS Tools
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {INSIGHTS_OVERVIEW.tools.map((tool) => (
                      <div key={tool.name} className="border border-[#292C37] bg-[#161923] p-3">
                        <p className="text-sm font-semibold text-[#F5F5F7]">{tool.name}</p>
                        <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">{tool.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {selectedId === 'basics' && (
              <div className="space-y-5">
                <div>
                  <p className="font-mono-game text-xs text-[#FF2D85]">Reference 02</p>
                  <h3 className="mt-1 font-display text-3xl font-semibold text-[#F5F5F7]">
                    AI Basics & The 3-Word Code
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#E4E4E7]">
                    Normal software follows fixed rules, like a calculator. AI learns patterns from millions of examples to make smart predictions across text, sound, and images.
                  </p>
                </div>

                <div className="space-y-2.5 border-t border-[#292C37] pt-5">
                  <p className="font-mono-game text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                    The 3-Word Student Code
                  </p>
                  <div className="flex items-start gap-2.5 text-sm text-[#F5F5F7]">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#35B982]" />
                    <span><strong>ASK:</strong> Give your class, topic, and what you want instead of typing one word.</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-sm text-[#F5F5F7]">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#35B982]" />
                    <span><strong>CHECK:</strong> Compare dates, formulas, and facts against your NCERT textbook.</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-sm text-[#F5F5F7]">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#35B982]" />
                    <span><strong>THINK:</strong> Try solving the problem first. Use AI for hints and quizzes, not copying.</span>
                  </div>
                </div>

                <div className="border border-[#292C37] bg-[#191C26] p-4">
                  <p className="font-mono-game text-[11px] uppercase tracking-wider text-[#E7AD55]">
                    Classroom Example: The Mango Test
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#E4E4E7]">
                    You learned to recognize a ripe mango by seeing dozens of mangoes, not by memorizing a rulebook. AI learns from examples the same way, except it needs millions of digital files.
                  </p>
                </div>
              </div>
            )}

            {selectedId === 'craft' && (
              <div className="space-y-5">
                <div>
                  <p className="font-mono-game text-xs text-[#FF2D85]">Reference 03</p>
                  <h3 className="mt-1 font-display text-3xl font-semibold text-[#F5F5F7]">
                    CRAFT Prompting
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#E4E4E7]">
                    Lazy one-word prompts give generic answers. Use CRAFT so the reply fits your exact grade and study goal.
                  </p>
                </div>

                <div className="space-y-2">
                  {CRAFT_STEPS.map((c) => (
                    <div key={c.key} className="flex items-baseline gap-3 border border-[#292C37] bg-[#191C26] p-3">
                      <span className="font-display text-xl font-bold text-[#FF2D85] w-6">{c.key}</span>
                      <div>
                        <p className="text-sm font-semibold text-[#F5F5F7]">{c.word}</p>
                        <p className="text-xs text-[#A1A1AA]">{c.def}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="border border-[#E7AD55]/60 bg-[#1F1A12] p-3.5">
                    <p className="font-mono-game text-[11px] text-[#E7AD55]">Lazy Prompt</p>
                    <p className="mt-1 text-xs text-[#F5F5F7]">"Photosynthesis."</p>
                  </div>
                  <div className="border border-[#35B982]/60 bg-[#131C19] p-3.5">
                    <p className="font-mono-game text-[11px] text-[#35B982]">CRAFT Prompt</p>
                    <p className="mt-1 text-xs text-[#F5F5F7]">
                      "I am in Class 8. Act as a patient science teacher. Explain photosynthesis in 4 steps using a kitchen analogy, then ask 1 quiz question. Keep it simple."
                    </p>
                  </div>
                </div>
              </div>
            )}

            {selectedId === 'timetable' && (
              <div className="space-y-6">
                <div>
                  <p className="font-mono-game text-xs text-[#FF2D85]">Reference 04</p>
                  <h3 className="mt-1 font-display text-3xl font-semibold text-[#F5F5F7]">
                    School Activation Timetable
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#E4E4E7]">
                    Follow the standard 45-minute run-of-show for a single school period, or pick another slot length when needed.
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="font-mono-game text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                    Standard 45-Minute Run-of-Show
                  </p>
                  {ACTIVATION_TIMETABLE.map((slot) => (
                    <div
                      key={slot.time}
                      className="grid grid-cols-1 gap-1 border border-[#292C37] bg-[#191C26] p-3 sm:grid-cols-[95px_150px_1fr] sm:items-center sm:gap-3"
                    >
                      <span className="font-mono-game text-xs text-[#FF2D85]">{slot.time}</span>
                      <span className="text-xs font-semibold text-[#F5F5F7]">{slot.phase}</span>
                      <span className="text-xs text-[#A1A1AA]">{slot.detail}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2 border-t border-[#292C37] pt-5">
                  <p className="font-mono-game text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                    Flexible School Period Formats
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {SCHOOL_FORMATS.map((f) => (
                      <div key={f.name} className="border border-[#292C37] bg-[#161923] p-3">
                        <div className="flex items-center justify-between font-mono-game text-[11px]">
                          <span className="text-[#F5F5F7] font-semibold">{f.name}</span>
                          <span className="text-[#35B982]">{f.duration}</span>
                        </div>
                        <p className="mt-1 text-xs text-[#A1A1AA]">{f.use}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {selectedId === 'sprint' && (
              <div className="space-y-5">
                <div>
                  <p className="font-mono-game text-xs text-[#FF2D85]">Reference 05</p>
                  <h3 className="mt-1 font-display text-3xl font-semibold text-[#F5F5F7]">
                    7-Day Explorer Study Sprint
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#E4E4E7]">
                    Students build a daily habit during evening study hours (4:30 to 8:30 PM) with one 10-minute iNSIGHTS task per day.
                  </p>
                </div>

                <div className="space-y-2">
                  {STUDY_SPRINT_DAYS.map((item) => (
                    <div
                      key={item.day}
                      className="flex items-start gap-3 border border-[#292C37] bg-[#191C26] p-3"
                    >
                      <span className="font-mono-game text-xs font-semibold text-[#FF2D85] w-14 shrink-0">
                        {item.day}
                      </span>
                      <span className="text-xs leading-relaxed text-[#F5F5F7]">{item.task}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedId === 'safety' && (
              <div className="space-y-5">
                <div>
                  <p className="font-mono-game text-xs text-[#FF2D85]">Reference 06</p>
                  <h3 className="mt-1 font-display text-3xl font-semibold text-[#F5F5F7]">
                    Safety, Privacy & Backup Plan
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#E4E4E7]">
                    Every school activation runs under teacher supervision, protects student privacy, and works even without Wi-Fi or individual smartphones.
                  </p>
                </div>

                <div className="space-y-2.5 border-t border-[#292C37] pt-5">
                  <p className="font-mono-game text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                    Field Essentials
                  </p>
                  {FIELD_ESSENTIALS.map((rule, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-sm text-[#F5F5F7]">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#35B982]" />
                      <span>{rule}</span>
                    </div>
                  ))}
                </div>

                <div className="border border-[#292C37] bg-[#191C26] p-4">
                  <p className="font-mono-game text-[11px] uppercase tracking-wider text-[#E7AD55]">
                    Privacy Rule
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#E4E4E7]">
                    Never type full names, home addresses, phone numbers, or passwords into public AI chats. Use blank placeholders like [Student Name] instead.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
