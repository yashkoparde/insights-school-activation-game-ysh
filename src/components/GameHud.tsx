import React, { useRef } from 'react';
import { BookOpen, ClipboardCheck, Map, Menu, Music, Navigation, Volume2, VolumeX } from 'lucide-react';
import { gameAudio } from '../game/audio';
import { ACTIVATION_OBJECTIVES, getLevelInfo } from '../game/data';
import { MinimapState } from '../game/engine';
import { GameProgress, InteractableZone } from '../game/types';
import { Minimap } from './Minimap';

interface GameHudProps {
  progress: GameProgress;
  worldName: string;
  worldSubtitle: string;
  nearZone: InteractableZone | null;
  minimapState: MinimapState | null;
  showArrows: boolean;
  onInteract: () => void;
  onOpenMap: () => void;
  onOpenGuide: () => void;
  onOpenChecklist: () => void;
  onOpenPause: () => void;
  onToggleAudio: () => void;
  onToggleAmbient: () => void;
  onToggleArrows: () => void;
  onJoystickChange: (x: number, y: number) => void;
}

function getCurrentObjectiveText(p: GameProgress): string {
  if (!p.introAccepted) return 'Speak to the Mission Director in Headquarters.';
  if (!p.discoveryCompleted) {
    if (p.currentWorld !== 'discovery') return 'Use the Research Desk to visit Belagavi schools.';
    if (p.inspectedSchools.length < 3) {
      return `Investigate demo schools (${p.inspectedSchools.length}/3 inspected).`;
    }
    return 'Visit the School Selection Desk to pick the best match.';
  }
  if (!p.outreachCompleted) {
    if (p.currentWorld !== 'outreach') return 'Exit south from HQ to meet the school coordinator.';
    if (!p.outreachDialogueComplete) return 'Answer Mrs. Kulkarni’s program questions.';
    return `Complete the approval checklist (${p.approvalChecklist.length}/7).`;
  }
  if (!p.curriculumCompleted) {
    if (p.currentWorld !== 'curriculum') return 'Enter the Curriculum Lab inside HQ.';
    return `Complete curriculum modules (${p.completedModules.length}/7).`;
  }
  if (!p.trainingCompleted) {
    if (p.currentWorld !== 'training') return 'Enter the Presenter Training Room.';
    return `Finish presenter readiness (${p.trainingSteps.length}/6).`;
  }
  if (!p.activationCompleted) {
    if (p.currentWorld !== 'activation') return 'Deploy from the Operations Board to start activation.';
    const obj = ACTIVATION_OBJECTIVES[Math.min(p.activationStep, 8)];
    return `Step ${p.activationStep + 1}/9: ${obj.title}`;
  }
  if (!p.endingSeen) {
    return 'Belagavi workshop done! Open Map Table at HQ to submit presentation & get certificate.';
  }
  return 'Belagavi complete & certificate unlocked. Connect to launch in other cities.';
}

function formatTime(secs: number): string {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const GameHud: React.FC<GameHudProps> = ({
  progress,
  worldName,
  worldSubtitle,
  nearZone,
  minimapState,
  showArrows,
  onInteract,
  onOpenMap,
  onOpenGuide,
  onOpenChecklist,
  onOpenPause,
  onToggleAudio,
  onToggleAmbient,
  onToggleArrows,
  onJoystickChange,
}) => {
  const levelInfo = getLevelInfo(progress.xp);
  const objective = getCurrentObjectiveText(progress);
  const joyBaseRef = useRef<HTMLDivElement>(null);
  const joyKnobRef = useRef<HTMLDivElement>(null);

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const base = joyBaseRef.current;
    const knob = joyKnobRef.current;
    const touch = e.targetTouches[0] || e.touches[0];
    if (!base || !knob || !touch) return;
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = touch.clientX - cx;
    let dy = touch.clientY - cy;
    const maxR = rect.width * 0.36;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    onJoystickChange(dx / maxR, dy / maxR);
  };

  const handleTouchEnd = () => {
    if (joyKnobRef.current) {
      joyKnobRef.current.style.transform = 'translate(0px, 0px)';
    }
    onJoystickChange(0, 0);
  };

  return (
    <>
      {/* Top Bar */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-3 sm:p-4">
        {/* Top-left: Logo + World Name */}
        <div className="pointer-events-auto border border-[#292C37] bg-[#12141C]/95 px-3.5 py-2">
          <div className="font-display text-base font-bold tracking-tight text-[#F5F5F7] whitespace-nowrap">
            iNSIGHTS AI
          </div>
          <div className="font-mono-game text-[11px] text-[#A1A1AA] whitespace-nowrap">
            {worldName} · {worldSubtitle}
          </div>
        </div>

        {/* Top-right: Level/XP + Functional Buttons */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          <div className="hidden border border-[#292C37] bg-[#12141C]/95 px-3.5 py-2 lg:block">
            <div className="flex items-baseline justify-between gap-4 font-mono-game text-xs">
              <span className="text-[#F5F5F7]">
                Lv {levelInfo.current.level} · {levelInfo.current.title}
              </span>
              <span className="text-[#FF2D85]">{progress.xp} XP</span>
            </div>
            <div className="mt-1.5 h-1.5 w-40 bg-[#191C26]">
              <div
                className="h-full bg-[#E60067] transition-all duration-300"
                style={{ width: `${levelInfo.progressPct}%` }}
              />
            </div>
          </div>

          <button
            onClick={() => {
              gameAudio.playSelect();
              onOpenGuide();
            }}
            title="iNSIGHTS School Field Guide"
            aria-label="Open Field Guide"
            className="flex h-10 items-center gap-1.5 border border-[#292C37] bg-[#12141C]/95 px-2.5 sm:px-3 font-mono-game text-xs text-[#F5F5F7] hover:border-[#E60067] whitespace-nowrap shrink-0"
          >
            <BookOpen className="h-4 w-4 text-[#35B982]" />
            <span className="hidden md:inline">Guide</span>
          </button>

          <button
            onClick={() => {
              gameAudio.playSelect();
              onOpenChecklist();
            }}
            title="Live Presenter Checklist & 45-Min Timer"
            aria-label="Open Live Presenter Checklist"
            className="flex h-10 items-center gap-1.5 border border-[#292C37] bg-[#12141C]/95 px-2.5 sm:px-3 font-mono-game text-xs text-[#F5F5F7] hover:border-[#E60067] whitespace-nowrap shrink-0"
          >
            <ClipboardCheck className="h-4 w-4 text-[#E7AD55]" />
            <span className="hidden md:inline">Checklist</span>
          </button>

          <button
            onClick={() => {
              gameAudio.playSelect();
              onOpenMap();
            }}
            title="Open India Map"
            aria-label="Open India Map"
            className="flex h-10 items-center gap-1.5 border border-[#292C37] bg-[#12141C]/95 px-2.5 sm:px-3 font-mono-game text-xs text-[#F5F5F7] hover:border-[#E60067] whitespace-nowrap shrink-0"
          >
            <Map className="h-4 w-4 text-[#FF2D85]" />
            <span className="hidden md:inline">{progress.activationCompleted ? 'Submit' : 'Map'}</span>
          </button>

          <button
            onClick={() => {
              gameAudio.playSelect();
              onToggleArrows();
            }}
            title={showArrows ? 'Hide waypoint arrows' : 'Show waypoint arrows'}
            aria-label="Toggle navigation arrows"
            className={`flex h-10 w-10 items-center justify-center border bg-[#12141C]/95 transition-colors shrink-0 ${
              showArrows ? 'border-[#E60067] text-[#FF2D85]' : 'border-[#292C37] text-[#A1A1AA]'
            }`}
          >
            <Navigation className="h-4 w-4" />
          </button>

          <button
            onClick={onToggleAmbient}
            title={progress.ambientEnabled ? 'Mute ambient pulse' : 'Enable ambient pulse'}
            aria-label="Toggle ambient sound"
            className={`hidden h-10 w-10 items-center justify-center border bg-[#12141C]/95 transition-colors sm:flex shrink-0 ${
              progress.ambientEnabled && progress.audioEnabled
                ? 'border-[#35B982] text-[#35B982]'
                : 'border-[#292C37] text-[#A1A1AA]'
            }`}
          >
            <Music className="h-4 w-4" />
          </button>

          <button
            onClick={onToggleAudio}
            title={progress.audioEnabled ? 'Mute audio' : 'Unmute audio'}
            aria-label={progress.audioEnabled ? 'Mute audio' : 'Unmute audio'}
            className="flex h-10 w-10 items-center justify-center border border-[#292C37] bg-[#12141C]/95 text-[#F5F5F7] hover:border-[#E60067] shrink-0"
          >
            {progress.audioEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-[#A1A1AA]" />}
          </button>

          <button
            onClick={() => {
              gameAudio.playSelect();
              onOpenPause();
            }}
            aria-label="Open Pause Menu"
            className="flex h-10 items-center gap-1.5 border border-[#292C37] bg-[#12141C]/95 px-2.5 sm:px-3 font-mono-game text-xs text-[#F5F5F7] hover:border-[#E60067] whitespace-nowrap shrink-0"
          >
            <Menu className="h-4 w-4" />
            <span className="hidden md:inline">Menu</span>
          </button>
        </div>
      </div>

      {/* Left Side: Current Objective Tracker + Live Classroom Meters */}
      <div className="pointer-events-none fixed left-3 top-[74px] z-20 max-w-[260px] sm:left-4 sm:top-[84px]">
        <div className="border border-[#292C37] bg-[#12141C]/92 px-3.5 py-2.5">
          <p className="font-mono-game text-[10px] uppercase tracking-wider text-[#FF2D85]">
            Active Objective
          </p>
          <p className="mt-1 text-xs leading-snug text-[#F5F5F7]">{objective}</p>
        </div>

        {progress.currentWorld === 'activation' && !progress.activationCompleted && (
          <div className="mt-2 border border-[#292C37] bg-[#12141C]/92 px-3.5 py-2.5 font-mono-game text-[11px]">
            <div className="flex justify-between gap-3">
              <span className="text-[#A1A1AA]">Session Time</span>
              <span className="text-[#F5F5F7]">{formatTime(progress.activationElapsedSeconds)}</span>
            </div>
            <div className="mt-2 flex justify-between gap-3">
              <span className="text-[#A1A1AA]">Engagement (Sim)</span>
              <span className="text-[#35B982]">{progress.activationEngagement}%</span>
            </div>
            <div className="mt-1 h-1.5 w-full bg-[#191C26]">
              <div
                className="h-full bg-[#35B982] transition-all duration-300"
                style={{ width: `${progress.activationEngagement}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Bottom Right: Live World Minimap (Desktop) */}
      <div className="pointer-events-none fixed bottom-4 right-4 z-20 hidden sm:block">
        <Minimap state={minimapState} onExpandMap={onOpenMap} />
      </div>

      {/* Bottom Center: Context Interaction Prompt */}
      <div className="pointer-events-none fixed inset-x-0 bottom-28 z-20 flex flex-col items-center gap-2 px-4 [@media(pointer:fine)]:sm:bottom-4">
        {nearZone ? (
          <button
            onClick={onInteract}
            className="pointer-events-auto flex items-center gap-3 border border-[#E60067] bg-[#12141C] px-4 py-2.5 text-left hover:bg-[#1F141D] transition-colors"
          >
            <span className="border border-[#FF2D85] bg-[#E60067] px-2 py-0.5 font-mono-game text-xs font-semibold text-[#F5F5F7]">
              E
            </span>
            <div>
              <p className="font-display text-sm font-semibold text-[#F5F5F7] leading-tight">
                {nearZone.label}
              </p>
              {nearZone.sublabel && (
                <p className="font-mono-game text-[11px] text-[#A1A1AA]">{nearZone.sublabel}</p>
              )}
            </div>
          </button>
        ) : (
          <>
            <div className="hidden border border-[#292C37] bg-[#12141C]/90 px-3.5 py-1.5 font-mono-game text-[11px] text-[#A1A1AA] [@media(pointer:fine)]:sm:block">
              WASD / Arrows / Drag or Tap · Shift sprint · E interact · ESC menu
            </div>
            <div className="border border-[#292C37] bg-[#12141C]/85 px-3 py-1 font-mono-game text-[10px] text-[#A1A1AA] [@media(pointer:fine)]:sm:hidden">
              Tap or drag anywhere to move
            </div>
          </>
        )}
      </div>

      {/* Mobile Touch Controls */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex items-end justify-between px-4 [@media(pointer:fine)]:sm:hidden">
        <div
          ref={joyBaseRef}
          onTouchStart={handleTouchMove}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
          className="pointer-events-auto touch-none relative flex h-24 w-24 items-center justify-center rounded-full border border-[#292C37] bg-[#12141C]/85"
          aria-label="Movement joystick"
        >
          <div
            ref={joyKnobRef}
            className="h-10 w-10 rounded-full bg-[#E60067]/85 border border-[#FF2D85]"
          />
        </div>
        <button
          onClick={onInteract}
          disabled={!nearZone}
          className={`pointer-events-auto flex h-14 w-24 items-center justify-center border font-mono-game text-xs font-semibold uppercase transition-colors ${
            nearZone
              ? 'border-[#FF2D85] bg-[#E60067] text-[#F5F5F7] active:bg-[#FF2D85]'
              : 'border-[#292C37] bg-[#12141C]/85 text-[#7A8094]'
          }`}
        >
          Interact
        </button>
      </div>
    </>
  );
};
