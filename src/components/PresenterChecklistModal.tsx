import React, { useEffect, useState } from 'react';
import { Check, ClipboardCheck, Copy, Pause, Play, RotateCcw } from 'lucide-react';
import { gameAudio } from '../game/audio';

const CHECKLIST_STORAGE_KEY = 'insights_presenter_checklist_v1';

interface LiveChecklistState {
  schoolName: string;
  coordinatorRoom: string;
  studentCount: number;
  networkMode: 'wifi' | 'hotspot' | 'offline';
  checkedIds: string[];
  attendedCount: number;
  questionsCount: number;
  signupsCount: number;
  timerRunning: boolean;
  accumulatedSeconds: number;
  startedAtMs: number | null;
}

const DEFAULT_STATE: LiveChecklistState = {
  schoolName: 'Sahyadri Public Academy',
  coordinatorRoom: 'Mrs. Kulkarni · Auditorium',
  studentCount: 120,
  networkMode: 'wifi',
  checkedIds: [],
  attendedCount: 0,
  questionsCount: 0,
  signupsCount: 0,
  timerRunning: false,
  accumulatedSeconds: 0,
  startedAtMs: null,
};

const PRESENTER_CHECK_ITEMS = [
  { id: 'perm', phase: 'T-15m', label: 'Principal / Coordinator permission confirmed' },
  { id: 'av', phase: 'T-15m', label: 'Projector, HDMI/Type-C dongle, and stage mic tested' },
  { id: 'offline', phase: 'T-15m', label: 'Offline slide deck and printed CRAFT cards ready' },
  { id: 'devices', phase: 'T-10m', label: 'Group setup verified (no student smartphone needed)' },
  { id: 'safety', phase: 'Live', label: 'Teacher observer in room and privacy rule stated' },
  { id: 'feedback', phase: 'Post', label: 'Student and teacher feedback forms collected' },
  { id: 'log', phase: 'Post', label: 'Headcount, sprint signups, and Fellow nominees logged' },
];

const PACING_SEGMENTS = [
  { startMin: 0, endMin: 5, label: '00-05m · Curiosity Hook ("AI vs. Human Brain")' },
  { startMin: 5, endMin: 15, label: '05-15m · Live iNSIGHTS Demo (Deep Search, Doc Intel, Multilingual)' },
  { startMin: 15, endMin: 28, label: '15-28m · CRAFT Prompt Battle on Stage' },
  { startMin: 28, endMin: 37, label: '28-37m · Hallucination Detective Check' },
  { startMin: 37, endMin: 42, label: '37-42m · Student Q&A & 7-Day Sprint Launch' },
  { startMin: 42, endMin: 45, label: '42-45m · Closing Badges & Feedback Forms' },
];

function getRecommendedTeam(count: number): { size: number; split: string } {
  if (count <= 35) return { size: 3, split: '1 Lead/Presenter, 1 Tech Demo, 1 Engagement' };
  if (count <= 75) return { size: 5, split: '1 Lead, 1 Presenter, 1 Tech Demo, 2 Facilitators' };
  if (count <= 120) return { size: 8, split: '1 Lead, 1 Presenter, 1 Tech, 3 Facilitators, 1 Floater, 1 Media' };
  return { size: 12, split: '1 Lead, 1 Liaison, 2 Presenters, 1 Tech, 4 Facilitators, 2 Floaters, 1 Media' };
}

function loadChecklistState(): LiveChecklistState {
  try {
    const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    return { ...DEFAULT_STATE, ...(JSON.parse(raw) as Partial<LiveChecklistState>) };
  } catch {
    return DEFAULT_STATE;
  }
}

function formatClock(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const PresenterChecklistModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [state, setState] = useState<LiveChecklistState>(loadChecklistState);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state]);

  useEffect(() => {
    if (!state.timerRunning) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [state.timerRunning]);

  const elapsedSeconds =
    state.accumulatedSeconds +
    (state.timerRunning && state.startedAtMs ? Math.max(0, Math.floor((nowMs - state.startedAtMs) / 1000)) : 0);
  const remainingSeconds = Math.max(0, 45 * 60 - elapsedSeconds);
  const elapsedMinutes = elapsedSeconds / 60;
  const activeSegment =
    PACING_SEGMENTS.find((s) => elapsedMinutes >= s.startMin && elapsedMinutes < s.endMin) ||
    PACING_SEGMENTS[PACING_SEGMENTS.length - 1];

  const team = getRecommendedTeam(state.studentCount);
  const conversionPct =
    state.attendedCount > 0 ? Math.min(100, Math.round((state.signupsCount / state.attendedCount) * 100)) : 0;

  const toggleTimer = () => {
    gameAudio.playSelect();
    const now = Date.now();
    setNowMs(now);
    setState((prev) => {
      if (prev.timerRunning) {
        const extra = prev.startedAtMs ? Math.max(0, Math.floor((now - prev.startedAtMs) / 1000)) : 0;
        return {
          ...prev,
          timerRunning: false,
          accumulatedSeconds: prev.accumulatedSeconds + extra,
          startedAtMs: null,
        };
      }
      return { ...prev, timerRunning: true, startedAtMs: now };
    });
  };

  const resetTimer = () => {
    gameAudio.playSelect();
    setState((prev) => ({
      ...prev,
      timerRunning: false,
      accumulatedSeconds: 0,
      startedAtMs: null,
    }));
  };

  const toggleCheck = (id: string) => {
    setState((prev) => {
      const exists = prev.checkedIds.includes(id);
      if (exists) {
        gameAudio.playSelect();
      } else {
        gameAudio.playCorrect();
      }
      return {
        ...prev,
        checkedIds: exists ? prev.checkedIds.filter((x) => x !== id) : [...prev.checkedIds, id],
      };
    });
  };

  const copySummary = async () => {
    const report = [
      `iNSIGHTS 45-Min Activation Live Report`,
      `School: ${state.schoolName || 'N/A'}`,
      `Venue/Coordinator: ${state.coordinatorRoom || 'N/A'}`,
      `Target Cohort: ${state.studentCount} students (Recommended team: ${team.size})`,
      `Network Mode: ${state.networkMode.toUpperCase()}`,
      `Workshop Timer: ${formatClock(elapsedSeconds)} / 45:00 (${activeSegment.label})`,
      `Checklist: ${state.checkedIds.length}/${PRESENTER_CHECK_ITEMS.length} verified`,
      `Attendance: ${state.attendedCount} | Questions: ${state.questionsCount} | Signups: ${state.signupsCount} (${conversionPct}%)`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(report);
      gameAudio.playCorrect();
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090A0F]/85 p-3 sm:p-6">
      <div className="animate-panel-in flex h-[88vh] w-full max-w-4xl flex-col border border-[#292C37] bg-[#12141C] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#292C37] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ClipboardCheck className="h-5 w-5 text-[#FF2D85]" />
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#F5F5F7]">
                Live Presenter Checklist
              </h2>
              <p className="font-mono-game text-xs text-[#A1A1AA]">
                Real-time 45-minute pacing, setup checks, team sizing, and attendance tracker
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={copySummary}
              className="flex items-center gap-1.5 border border-[#35B982] bg-[#131C19] px-3 py-2 font-mono-game text-xs text-[#35B982] hover:bg-[#192822]"
            >
              <Copy className="h-3.5 w-3.5" />
              {copied ? 'Copied Report' : 'Copy Report'}
            </button>
            <button
              onClick={onClose}
              className="border border-[#292C37] px-3.5 py-2 font-mono-game text-xs text-[#F5F5F7] hover:border-[#E60067]"
            >
              Close
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 game-scroll">
          {/* Row 1: Real-Time 45-Min Pacing Clock */}
          <div className="border border-[#E60067]/70 bg-[#19141D] p-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-mono-game text-[11px] uppercase tracking-wider text-[#FF2D85]">
                  Live 45-Minute Workshop Pacing
                </p>
                <div className="mt-1 flex items-baseline gap-4 font-mono-game">
                  <span className="text-3xl font-bold text-[#F5F5F7]">{formatClock(elapsedSeconds)}</span>
                  <span className="text-xs text-[#A1A1AA]">
                    Remaining: <strong className="text-[#35B982]">{formatClock(remainingSeconds)}</strong>
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[#E4E4E7]">
                  Current slot: <strong className="text-[#FF2D85]">{activeSegment.label}</strong>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={toggleTimer}
                  className="flex items-center gap-1.5 bg-[#E60067] px-4 py-2 font-mono-game text-xs font-semibold uppercase text-[#F5F5F7] hover:bg-[#FF2D85]"
                >
                  {state.timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {state.timerRunning ? 'Pause' : 'Start Timer'}
                </button>
                <button
                  onClick={resetTimer}
                  className="flex items-center gap-1 border border-[#292C37] bg-[#12141C] px-3 py-2 font-mono-game text-xs text-[#A1A1AA] hover:text-[#F5F5F7]"
                  title="Reset timer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>
            </div>
          </div>

          {/* Row 2: Live Session Info + Recommended Team Size */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block border border-[#292C37] bg-[#161923] p-3">
              <span className="font-mono-game text-[10px] uppercase text-[#A1A1AA]">School / Campus</span>
              <input
                type="text"
                value={state.schoolName}
                onChange={(e) => setState((p) => ({ ...p, schoolName: e.target.value }))}
                className="mt-1 w-full bg-[#0D0F16] border border-[#292C37] px-2.5 py-1.5 text-xs text-[#F5F5F7] focus:border-[#E60067] focus:outline-none"
              />
            </label>
            <label className="block border border-[#292C37] bg-[#161923] p-3">
              <span className="font-mono-game text-[10px] uppercase text-[#A1A1AA]">Coordinator & Room</span>
              <input
                type="text"
                value={state.coordinatorRoom}
                onChange={(e) => setState((p) => ({ ...p, coordinatorRoom: e.target.value }))}
                className="mt-1 w-full bg-[#0D0F16] border border-[#292C37] px-2.5 py-1.5 text-xs text-[#F5F5F7] focus:border-[#E60067] focus:outline-none"
              />
            </label>
            <label className="block border border-[#292C37] bg-[#161923] p-3">
              <span className="font-mono-game text-[10px] uppercase text-[#A1A1AA]">Expected Students</span>
              <input
                type="number"
                min={10}
                max={1000}
                value={state.studentCount}
                onChange={(e) =>
                  setState((p) => ({ ...p, studentCount: Math.max(1, Number(e.target.value) || 30) }))
                }
                className="mt-1 w-full bg-[#0D0F16] border border-[#292C37] px-2.5 py-1.5 font-mono-game text-xs text-[#F5F5F7] focus:border-[#E60067] focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="border border-[#292C37] bg-[#161923] p-3.5">
              <p className="font-mono-game text-[11px] text-[#35B982]">
                Recommended Team: {team.size} Members
              </p>
              <p className="mt-1 text-xs text-[#E4E4E7]">{team.split}</p>
            </div>
            <div className="border border-[#292C37] bg-[#161923] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-game text-[11px] text-[#E7AD55]">Venue Connectivity</span>
                <div className="flex gap-1">
                  {(['wifi', 'hotspot', 'offline'] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => {
                        gameAudio.playSelect();
                        setState((p) => ({ ...p, networkMode: m }));
                      }}
                      className={`px-2 py-0.5 font-mono-game text-[10px] uppercase border ${
                        state.networkMode === m
                          ? 'border-[#FF2D85] bg-[#21141F] text-[#F5F5F7]'
                          : 'border-[#292C37] bg-[#0D0F16] text-[#A1A1AA]'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
              <p className="mt-1.5 text-xs text-[#E4E4E7]">
                {state.networkMode === 'wifi'
                  ? 'Live Deep Search and Document Intelligence ready. Keep offline slides cached.'
                  : state.networkMode === 'hotspot'
                    ? 'Run demo on dual 5G hotspot; collect student prompts on team tables or slips.'
                    : 'Use offline deck, pre-recorded screen captures, and printed Hallucination cards.'}
              </p>
            </div>
          </div>

          {/* Row 3: Live Session Counters */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { key: 'attendedCount' as const, label: 'Students Attended', val: state.attendedCount, step: 10 },
              { key: 'questionsCount' as const, label: 'Student Questions', val: state.questionsCount, step: 1 },
              {
                key: 'signupsCount' as const,
                label: `Sprint Signups (${conversionPct}%)`,
                val: state.signupsCount,
                step: 10,
              },
            ].map((c) => (
              <div key={c.key} className="border border-[#292C37] bg-[#161923] p-3.5">
                <p className="font-mono-game text-[10px] uppercase text-[#A1A1AA]">{c.label}</p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className="font-mono-game text-2xl font-bold text-[#F5F5F7]">{c.val}</span>
                  <div className="flex gap-1">
                    <button
                      onClick={() =>
                        setState((p) => ({ ...p, [c.key]: Math.max(0, p[c.key] - 1) }))
                      }
                      className="border border-[#292C37] bg-[#0D0F16] px-2 py-1 font-mono-game text-xs text-[#A1A1AA] hover:text-[#F5F5F7]"
                    >
                      -1
                    </button>
                    <button
                      onClick={() => setState((p) => ({ ...p, [c.key]: p[c.key] + 1 }))}
                      className="border border-[#292C37] bg-[#0D0F16] px-2 py-1 font-mono-game text-xs text-[#F5F5F7] hover:border-[#E60067]"
                    >
                      +1
                    </button>
                    {c.step > 1 && (
                      <button
                        onClick={() => setState((p) => ({ ...p, [c.key]: p[c.key] + c.step }))}
                        className="border border-[#35B982] bg-[#131C19] px-2 py-1 font-mono-game text-xs text-[#35B982]"
                      >
                        +{c.step}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Row 4: Interactive Event-Day Checklist */}
          <div className="space-y-2">
            <div className="flex items-center justify-between font-mono-game text-xs">
              <span className="uppercase tracking-wider text-[#A1A1AA]">Event-Day Execution Checklist</span>
              <span className="text-[#35B982]">
                {state.checkedIds.length}/{PRESENTER_CHECK_ITEMS.length} Ready
              </span>
            </div>
            {PRESENTER_CHECK_ITEMS.map((item) => {
              const checked = state.checkedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  onClick={() => toggleCheck(item.id)}
                  className={`flex w-full items-center justify-between gap-3 border p-3 text-left transition-colors ${
                    checked
                      ? 'border-[#35B982] bg-[#131C19] text-[#F5F5F7]'
                      : 'border-[#292C37] bg-[#191C26] text-[#E4E4E7] hover:border-[#E60067]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono-game text-[11px] text-[#FF2D85] w-11 shrink-0">
                      {item.phase}
                    </span>
                    <span className="text-xs sm:text-sm">{item.label}</span>
                  </div>
                  <span className={`font-mono-game text-xs shrink-0 flex items-center gap-1 ${checked ? 'text-[#35B982]' : 'text-[#A1A1AA]'}`}>
                    {checked ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Done
                      </>
                    ) : (
                      'Pending'
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
