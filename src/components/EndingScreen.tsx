import React, { useEffect, useState } from 'react';
import {
  Award,
  Download,
  ExternalLink,
  MessageCircle,
  Pencil,
  Printer,
  Volume2,
} from 'lucide-react';
import { gameAudio } from '../game/audio';
import {
  ACHIEVEMENTS,
  getLevelInfo,
  WHATSAPP_DISPLAY,
  WHATSAPP_URL,
} from '../game/data';
import { GameProgress } from '../game/types';
import { IndiaSvgMap } from './IndiaMapModal';

interface EndingScreenProps {
  progress: GameProgress;
  onSavePlayerName: (name: string) => void;
  onPlayAgain: () => void;
  onReturnToMap: () => void;
}

function downloadCertificatePng(
  recipientName: string,
  rankLabel: string,
  xp: number,
  dateStr: string
): void {
  const canvas = document.createElement('canvas');
  canvas.width = 1400;
  canvas.height = 920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background
  ctx.fillStyle = '#0B0D14';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle top bar glow
  const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
  grad.addColorStop(0, '#E60067');
  grad.addColorStop(0.5, '#FF2D85');
  grad.addColorStop(1, '#E7AD55');
  ctx.fillStyle = grad;
  ctx.fillRect(48, 48, canvas.width - 96, 8);

  // Outer and inner border frames
  ctx.strokeStyle = '#292C37';
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, canvas.width - 96, canvas.height - 96);

  ctx.strokeStyle = '#E60067';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(66, 66, canvas.width - 132, canvas.height - 132);

  // Header badge
  ctx.fillStyle = '#FF2D85';
  ctx.font = 'bold 20px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('iNSIGHTS  ·  AI STUDENT OS  ·  SCHOOL ACTIVATION', canvas.width / 2, 138);

  // Certificate Title
  ctx.fillStyle = '#F5F5F7';
  ctx.font = 'bold 54px "Space Grotesk", sans-serif';
  ctx.fillText('GAME COMPLETED CERTIFICATE', canvas.width / 2, 215);

  ctx.fillStyle = '#A1A1AA';
  ctx.font = '24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('This certifies that', canvas.width / 2, 285);

  // Recipient Name
  ctx.fillStyle = '#E7AD55';
  ctx.font = 'bold 62px "Space Grotesk", sans-serif';
  ctx.fillText(recipientName, canvas.width / 2, 368);

  // Name underline
  ctx.strokeStyle = '#3F4454';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(320, 392);
  ctx.lineTo(1080, 392);
  ctx.stroke();

  // Body lines
  ctx.fillStyle = '#E4E4E7';
  ctx.font = '24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    'successfully completed iNSIGHTS AI: The Activation Quest and wrapped the',
    canvas.width / 2,
    458
  );
  ctx.fillText(
    '45-minute Belagavi school workshop using CRAFT prompting and ASK, CHECK, THINK.',
    canvas.width / 2,
    498
  );

  // Belagavi complete line
  ctx.fillStyle = '#35B982';
  ctx.font = 'bold 22px "IBM Plex Mono", monospace';
  ctx.fillText('BELAGAVI COMPLETE  ·  READY FOR OTHER CITIES', canvas.width / 2, 560);

  // Metadata boxes
  const boxes = [
    { label: 'FINAL RANK', value: rankLabel },
    { label: 'TOTAL XP', value: `${xp} XP` },
    { label: 'ISSUED ON', value: dateStr },
  ];
  boxes.forEach((b, idx) => {
    const bw = 340;
    const gap = 36;
    const startX = (canvas.width - (bw * 3 + gap * 2)) / 2;
    const x = startX + idx * (bw + gap);
    const y = 605;

    ctx.fillStyle = '#12141C';
    ctx.fillRect(x, y, bw, 94);
    ctx.strokeStyle = '#292C37';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, bw, 94);

    ctx.fillStyle = '#A1A1AA';
    ctx.font = '16px "IBM Plex Mono", monospace';
    ctx.fillText(b.label, x + bw / 2, y + 34);

    ctx.fillStyle = '#F5F5F7';
    ctx.font = 'bold 22px "Space Grotesk", sans-serif';
    ctx.fillText(b.value, x + bw / 2, y + 68);
  });

  // WhatsApp reach-out strip inside certificate
  ctx.fillStyle = '#131C19';
  ctx.fillRect(140, 738, canvas.width - 280, 92);
  ctx.strokeStyle = '#25D366';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(140, 738, canvas.width - 280, 92);

  ctx.fillStyle = '#F5F5F7';
  ctx.font = 'bold 21px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Want to do this in your city or school? Connect on WhatsApp:', canvas.width / 2, 775);

  ctx.fillStyle = '#25D366';
  ctx.font = 'bold 24px "IBM Plex Mono", monospace';
  ctx.fillText(WHATSAPP_DISPLAY, canvas.width / 2, 811);

  const safeSlug = recipientName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'presenter';

  const link = document.createElement('a');
  link.download = `iNSIGHTS-Certificate-${safeSlug}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export const EndingScreen: React.FC<EndingScreenProps> = ({
  progress,
  onSavePlayerName,
  onPlayAgain,
  onReturnToMap,
}) => {
  const [beat, setBeat] = useState(0);
  const [nameInput, setNameInput] = useState(progress.playerName || '');
  const [certName, setCertName] = useState(progress.playerName || '');
  const [editingName, setEditingName] = useState(!progress.playerName);
  const [nameError, setNameError] = useState(false);

  const levelInfo = getLevelInfo(progress.xp);
  const rankLabel = `Lv ${levelInfo.current.level} · ${levelInfo.current.title}`;
  const issuedDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  useEffect(() => {
    gameAudio.playVoice('ending_narration');
    const timers = [
      window.setTimeout(() => setBeat(1), 450),
      window.setTimeout(() => setBeat(2), 900),
      window.setTimeout(() => setBeat(3), 1300),
    ];
    return () => {
      timers.forEach(window.clearTimeout);
      gameAudio.stopVoice();
    };
  }, []);

  const handleGenerateCertificate = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim();
    if (!cleaned) {
      gameAudio.playWrong();
      setNameError(true);
      return;
    }
    setNameError(false);
    gameAudio.playMissionComplete();
    setCertName(cleaned);
    setEditingName(false);
    onSavePlayerName(cleaned);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-[#090A0F] p-4 sm:p-6 overflow-y-auto game-scroll">
      <div className="my-auto w-full max-w-6xl border border-[#292C37] bg-[#12141C] p-5 sm:p-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.3fr_0.7fr]">
          {/* Left Column: Presentation Submitted + Certificate */}
          <div className="space-y-5">
            <div className="space-y-2 border-b border-[#292C37] pb-5">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono-game text-xs uppercase tracking-[0.18em] text-[#FF2D85]">
                  Presentation Submitted · Quest Complete
                </p>
                <button
                  onClick={() => gameAudio.playVoice('ending_narration')}
                  className="no-print flex items-center gap-1.5 border border-[#292C37] bg-[#191C26] px-2.5 py-1 font-mono-game text-[11px] text-[#F5F5F7] hover:border-[#E60067]"
                  title="Replay ending narration"
                >
                  <Volume2 className="h-3.5 w-3.5 text-[#FF2D85]" />
                  Voice
                </button>
              </div>
              <h2 className="font-display text-3xl font-bold leading-tight text-[#F5F5F7] sm:text-4xl">
                Belagavi is done. Now time for other cities.
              </h2>
              {beat >= 1 && (
                <p className="animate-fade-in text-base font-medium text-[#E4E4E7]">
                  CRAFT prompting, fact-checking, and 45-minute school workshops are ready to scale. Students leave with the 3-Word Code: ASK, CHECK, THINK.
                </p>
              )}
            </div>

            {/* Name Form or Generated Certificate */}
            {editingName || !certName ? (
              <form
                onSubmit={handleGenerateCertificate}
                className="border border-[#E60067]/60 bg-[#0B0D14] p-5 sm:p-6 space-y-4"
              >
                <div>
                  <p className="font-mono-game text-xs uppercase tracking-wider text-[#FF2D85]">
                    Step Final · Certificate Claim
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-semibold text-[#F5F5F7]">
                    Enter your name to generate your Game Completed Certificate
                  </h3>
                  <p className="mt-1 text-sm text-[#A1A1AA]">
                    Your certificate records your Belagavi activation completion, final rank, and direct connect details.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => {
                      setNameInput(e.target.value);
                      if (nameError) setNameError(false);
                    }}
                    placeholder="Enter your full name (e.g. Aarav Kulkarni)"
                    maxLength={48}
                    autoFocus
                    className="flex-1 border border-[#292C37] bg-[#12141C] px-4 py-3 text-sm text-[#F5F5F7] placeholder:text-[#6B7280] focus:border-[#FF2D85] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="bg-[#35B982] px-6 py-3 font-mono-game text-xs font-semibold uppercase tracking-wide text-[#090A0F] hover:bg-[#44cf94] whitespace-nowrap"
                  >
                    Generate Certificate
                  </button>
                </div>
                {nameError && (
                  <p className="font-mono-game text-xs text-[#E7AD55]">
                    Please enter your name before generating the certificate.
                  </p>
                )}
              </form>
            ) : (
              <div className="space-y-4">
                {/* Printable / On-Screen Certificate Card */}
                <div
                  id="completion-certificate"
                  className="relative border-2 border-[#E60067] bg-[#0B0D14] p-6 sm:p-8 text-center shadow-[0_0_0_1px_#292C37]"
                >
                  <div className="mx-auto max-w-2xl space-y-4">
                    <p className="font-mono-game text-[11px] uppercase tracking-[0.2em] text-[#FF2D85]">
                      iNSIGHTS · AI Student OS · School Activation
                    </p>
                    <h3 className="font-display text-2xl font-bold tracking-tight text-[#F5F5F7] sm:text-3xl">
                      GAME COMPLETED CERTIFICATE
                    </h3>
                    <p className="text-xs uppercase tracking-widest text-[#A1A1AA]">
                      Presented to
                    </p>
                    <div className="border-b border-[#292C37] pb-3">
                      <p className="font-display text-3xl font-bold text-[#E7AD55] sm:text-4xl">
                        {certName}
                      </p>
                    </div>
                    <p className="text-sm leading-relaxed text-[#E4E4E7]">
                      for completing <span className="font-semibold text-[#F5F5F7]">iNSIGHTS AI: The Activation Quest</span> and delivering the 45-minute Belagavi school workshop on CRAFT prompting and{' '}
                      <span className="font-mono-game text-[#FF2D85]">ASK · CHECK · THINK</span>.
                    </p>

                    <div className="grid grid-cols-1 gap-2.5 pt-2 sm:grid-cols-3">
                      <div className="border border-[#292C37] bg-[#12141C] px-3 py-2.5">
                        <p className="font-mono-game text-[10px] uppercase text-[#A1A1AA]">
                          Belagavi Status
                        </p>
                        <p className="mt-0.5 font-mono-game text-xs font-semibold text-[#35B982]">
                          Done · Next: Other Cities
                        </p>
                      </div>
                      <div className="border border-[#292C37] bg-[#12141C] px-3 py-2.5">
                        <p className="font-mono-game text-[10px] uppercase text-[#A1A1AA]">
                          Rank & Score
                        </p>
                        <p className="mt-0.5 font-mono-game text-xs font-semibold text-[#F5F5F7]">
                          {rankLabel} ({progress.xp} XP)
                        </p>
                      </div>
                      <div className="border border-[#292C37] bg-[#12141C] px-3 py-2.5">
                        <p className="font-mono-game text-[10px] uppercase text-[#A1A1AA]">
                          Issued On
                        </p>
                        <p className="mt-0.5 font-mono-game text-xs font-semibold text-[#F5F5F7]">
                          {issuedDate}
                        </p>
                      </div>
                    </div>

                    {/* Inside-Certificate One-Click WhatsApp Reach-Out */}
                    <div className="mt-3 border border-[#25D366]/60 bg-[#131C19] px-4 py-3">
                      <p className="text-xs font-medium text-[#E4E4E7]">
                        Want to do this in your city or school? Connect:
                      </p>
                      <a
                        href={WHATSAPP_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1.5 font-mono-game text-sm font-bold text-[#25D366] hover:underline"
                      >
                        <MessageCircle className="h-4 w-4" />
                        {WHATSAPP_DISPLAY}
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                </div>

                {/* Certificate Export / Edit Controls */}
                <div className="no-print flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={() => {
                      gameAudio.playSelect();
                      downloadCertificatePng(certName, rankLabel, progress.xp, issuedDate);
                    }}
                    className="flex items-center gap-2 bg-[#35B982] px-4 py-2.5 font-mono-game text-xs font-semibold uppercase text-[#090A0F] hover:bg-[#44cf94]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download PNG
                  </button>
                  <button
                    onClick={() => {
                      gameAudio.playSelect();
                      window.print();
                    }}
                    className="flex items-center gap-2 border border-[#292C37] bg-[#191C26] px-4 py-2.5 font-mono-game text-xs text-[#F5F5F7] hover:border-[#E60067]"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print / Save PDF
                  </button>
                  <button
                    onClick={() => {
                      setNameInput(certName);
                      setEditingName(true);
                    }}
                    className="flex items-center gap-1.5 border border-[#292C37] bg-[#12141C] px-3.5 py-2.5 font-mono-game text-xs text-[#A1A1AA] hover:text-[#F5F5F7]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit Name
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Side Panel: One-Click WhatsApp Connect, Map, Rank, Replay */}
          <div className="no-print flex flex-col justify-between space-y-5">
            {/* Highlighted Side WhatsApp Reach-Out */}
            <div className="border border-[#25D366]/60 bg-[#111B18] p-5 space-y-3">
              <p className="font-mono-game text-[11px] uppercase tracking-wider text-[#25D366]">
                Take This To Your City
              </p>
              <h3 className="font-display text-xl font-semibold text-[#F5F5F7]">
                Want to do this in your city or school? Connect.
              </h3>
              <p className="text-xs leading-relaxed text-[#D4D4D8]">
                Belagavi is done. Message the iNSIGHTS School Activation team directly on WhatsApp to schedule a 45-minute workshop at your school or city.
              </p>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 bg-[#25D366] px-4 py-3 font-mono-game text-xs font-bold uppercase tracking-wide text-[#090A0F] hover:bg-[#32e274] transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                Connect · {WHATSAPP_DISPLAY}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            {/* Map Preview */}
            <div className="flex flex-col items-center justify-center border border-[#292C37] bg-[#0B0D14] p-4">
              <IndiaSvgMap unlockedCities={progress.unlockedCities} compact />
              <p className="mt-2 text-center font-mono-game text-[11px] text-[#A1A1AA]">
                Belagavi complete · Ready for other cities
              </p>
            </div>

            {/* Final Rank & Achievements */}
            <div className="border border-[#292C37] bg-[#191C26] p-4 space-y-3">
              <div className="flex items-baseline justify-between font-mono-game text-xs">
                <span className="text-[#A1A1AA]">Final Rank</span>
                <span className="text-[#F5F5F7]">
                  {rankLabel} ({progress.xp} XP)
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ACHIEVEMENTS.filter((a) => progress.achievements.includes(a.id)).map((a) => (
                  <span
                    key={a.id}
                    className="flex items-center gap-1 border border-[#35B982] bg-[#131C19] px-2 py-1 font-mono-game text-[10px] text-[#35B982]"
                  >
                    <Award className="h-3 w-3" />
                    {a.title}
                  </span>
                ))}
              </div>
            </div>

            {beat >= 2 && (
              <div className="animate-fade-in flex flex-col gap-2.5">
                <button
                  onClick={onPlayAgain}
                  className="w-full border border-[#292C37] bg-[#191C26] px-5 py-2.5 font-mono-game text-xs font-semibold uppercase tracking-wide text-[#F5F5F7] hover:border-[#E60067]"
                >
                  Play Again
                </button>
                <button
                  onClick={onReturnToMap}
                  className="w-full py-1 font-mono-game text-xs text-[#A1A1AA] hover:text-[#F5F5F7]"
                >
                  Return to game world
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
