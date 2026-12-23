import React from 'react';
import { Award, Check, ExternalLink, MapPin, MessageCircle } from 'lucide-react';
import { gameAudio } from '../game/audio';
import { CITIES, WHATSAPP_DISPLAY, WHATSAPP_URL } from '../game/data';
import { GameProgress } from '../game/types';

// Accurate simplified geographic boundary polygon [lon, lat] for India
const INDIA_OUTLINE: [number, number][] = [
  [74.0, 36.8], [76.2, 36.5], [78.4, 35.4], [79.1, 34.0], [78.6, 32.5],
  [79.7, 31.1], [80.9, 30.2], [80.1, 29.0], [81.6, 27.9], [84.1, 27.4],
  [86.5, 26.8], [88.2, 27.9], [88.9, 27.3], [89.8, 26.8], [91.5, 26.9],
  [92.4, 27.7], [94.2, 28.4], [96.0, 29.1], [97.3, 28.2], [96.2, 26.9],
  [95.1, 25.4], [94.3, 24.1], [93.2, 22.1], [92.4, 22.6], [92.2, 24.1],
  [91.4, 24.9], [89.9, 25.3], [89.1, 24.3], [88.9, 22.0], [88.0, 21.6],
  [86.9, 21.4], [86.0, 20.3], [84.8, 19.2], [83.3, 17.7], [82.2, 16.7],
  [80.9, 15.8], [80.1, 14.3], [80.3, 13.0], [79.9, 11.4], [79.2, 10.2],
  [78.2, 8.8], [77.5, 8.08], [76.9, 8.5], [76.2, 10.1], [75.4, 11.8],
  [74.7, 13.3], [74.1, 15.0], [73.4, 16.9], [72.8, 19.0], [72.7, 20.8],
  [72.2, 21.6], [71.1, 20.8], [69.7, 21.5], [68.4, 22.8], [68.9, 23.6],
  [70.3, 24.4], [70.2, 25.7], [69.5, 26.9], [70.9, 28.2], [72.7, 29.8],
  [73.8, 31.1], [74.6, 32.3], [73.6, 33.8], [74.0, 35.4], [74.0, 36.8],
];

export function projectIndiaCoord(lat: number, lon: number): { x: number; y: number } {
  const minLon = 67.2;
  const maxLon = 98.2;
  const minLat = 6.8;
  const maxLat = 37.8;
  const width = 460;
  const height = 500;
  const x = ((lon - minLon) / (maxLon - minLon)) * width;
  const y = ((maxLat - lat) / (maxLat - minLat)) * height;
  return { x, y };
}

export const IndiaSvgMap: React.FC<{
  unlockedCities: string[];
  selectedCityId?: string | null;
  onSelectCity?: (id: string) => void;
  compact?: boolean;
}> = ({ unlockedCities, selectedCityId, onSelectCity, compact = false }) => {
  const pathD =
    INDIA_OUTLINE.map(([lon, lat], i) => {
      const { x, y } = projectIndiaCoord(lat, lon);
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ') + ' Z';

  return (
    <svg
      viewBox="0 0 460 500"
      className={compact ? 'h-full w-full max-h-[340px]' : 'h-full w-full max-h-[520px]'}
      role="img"
      aria-label="Map of India showing Belagavi as the completed iNSIGHTS activation hub"
    >
      {/* Subtle coordinate graticule lines */}
      {[100, 200, 300, 400].map((g) => (
        <g key={g} opacity="0.22">
          <line x1={g} y1={0} x2={g} y2={500} stroke="#292C37" strokeWidth="1" />
          <line x1={0} y1={g} x2={460} y2={g} stroke="#292C37" strokeWidth="1" />
        </g>
      ))}

      {/* Crisp minimal compass rose */}
      <g transform="translate(414, 48)" opacity="0.8">
        <line x1="0" y1="-16" x2="0" y2="16" stroke="#52586B" strokeWidth="1.2" />
        <line x1="-12" y1="0" x2="12" y2="0" stroke="#52586B" strokeWidth="1.2" />
        <polygon points="0,-18 -4,-9 4,-9" fill="#FF2D85" />
        <text x="0" y="-22" textAnchor="middle" fill="#A1A1AA" fontSize="9" fontFamily="IBM Plex Mono, monospace">
          N
        </text>
      </g>

      {/* Flat India silhouette */}
      <path d={pathD} fill="#141722" stroke="#2F3548" strokeWidth="2" strokeLinejoin="round" />

      {/* Network lines connecting unlocked cities with directional traveling dots */}
      {CITIES.map((city) => {
        const from = projectIndiaCoord(city.lat, city.lon);
        return city.connections.map((targetId, idx) => {
          const target = CITIES.find((c) => c.id === targetId);
          if (!target) return null;
          const to = projectIndiaCoord(target.lat, target.lon);
          const active =
            unlockedCities.includes(city.id) && unlockedCities.includes(target.id);
          const midX = (from.x + to.x) / 2;
          const midY = (from.y + to.y) / 2;
          const ang = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;
          return (
            <g key={`${city.id}-${targetId}`}>
              <line
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke={active ? '#FF2D85' : '#292C37'}
                strokeWidth={active ? 2 : 1.2}
                strokeDasharray={active ? undefined : '4 4'}
              />
              {/* Directional midpoint chevron */}
              <g transform={`translate(${midX.toFixed(1)}, ${midY.toFixed(1)}) rotate(${ang.toFixed(1)})`}>
                <polygon
                  points="4,0 -3,-3.5 -3,3.5"
                  fill={active ? '#F5F5F7' : '#52586B'}
                />
              </g>
              {active && (
                <circle r="2.5" fill="#F5F5F7">
                  <animateMotion
                    dur={`${2.6 + idx * 0.5}s`}
                    repeatCount="indefinite"
                    path={`M${from.x.toFixed(1)},${from.y.toFixed(1)} L${to.x.toFixed(1)},${to.y.toFixed(1)}`}
                  />
                </circle>
              )}
            </g>
          );
        });
      })}

      {/* City Markers */}
      {CITIES.map((city) => {
        const pt = projectIndiaCoord(city.lat, city.lon);
        const unlocked = unlockedCities.includes(city.id);
        const isSel = selectedCityId === city.id;
        const labelOffsetX = -10;
        const textAnchor = 'end';
        const labelOffsetY = 4;

        return (
          <g
            key={city.id}
            onClick={() => onSelectCity && onSelectCity(city.id)}
            className={onSelectCity ? 'cursor-pointer' : undefined}
          >
            {unlocked && (
              <circle
                cx={pt.x}
                cy={pt.y}
                r="7"
                fill="none"
                stroke="#FF2D85"
                strokeWidth="1.2"
                opacity="0.7"
              >
                <animate attributeName="r" from="6.5" to="16" dur="2.2s" repeatCount="indefinite" />
                <animate attributeName="opacity" from="0.75" to="0" dur="2.2s" repeatCount="indefinite" />
              </circle>
            )}
            {isSel && (
              <rect
                x={pt.x - 11}
                y={pt.y - 11}
                width="22"
                height="22"
                fill="none"
                stroke="#F5F5F7"
                strokeWidth="1.5"
              />
            )}
            <circle
              cx={pt.x}
              cy={pt.y}
              r={unlocked ? 6.5 : 5}
              fill={unlocked ? '#E60067' : '#292C37'}
              stroke={unlocked ? '#FF2D85' : '#52586B'}
              strokeWidth="2"
            />
            {unlocked && (
              <circle cx={pt.x} cy={pt.y} r="2" fill="#F5F5F7" />
            )}
            <text
              x={pt.x + labelOffsetX}
              y={pt.y + labelOffsetY}
              textAnchor={textAnchor}
              fill={unlocked ? '#F5F5F7' : '#8A90A2'}
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight={isSel || unlocked ? '600' : '400'}
            >
              {city.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

interface IndiaMapModalProps {
  progress: GameProgress;
  onViewEnding: () => void;
  onClose: () => void;
}

export const IndiaMapModal: React.FC<IndiaMapModalProps> = ({
  progress,
  onViewEnding,
  onClose,
}) => {
  const city = CITIES[0];
  const unlocked = progress.unlockedCities.includes(city.id);
  const belagaviDone = progress.activationCompleted;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#090A0F]/85 p-3 sm:p-6">
      <div className="animate-panel-in flex h-[90vh] w-full max-w-5xl flex-col border border-[#292C37] bg-[#12141C] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#292C37] px-5 py-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#F5F5F7]">
              {belagaviDone ? 'Submit Finished Presentation' : 'Belagavi Activation Map'}
            </h2>
            <p className="font-mono-game text-xs text-[#A1A1AA]">
              {belagaviDone
                ? 'Belagavi is done. Time to bring the workshop to other cities.'
                : 'Belagavi HQ · Complete the 45-minute school workshop to submit'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {belagaviDone && (
              <button
                onClick={() => {
                  gameAudio.playMissionComplete();
                  onViewEnding();
                }}
                className="flex items-center gap-2 bg-[#35B982] px-4 py-2 font-mono-game text-xs font-semibold uppercase text-[#090A0F] hover:bg-[#44cf94]"
              >
                <Award className="h-3.5 w-3.5" />
                Submit & Get Certificate
              </button>
            )}
            <button
              onClick={onClose}
              className="border border-[#292C37] px-3.5 py-2 font-mono-game text-xs text-[#F5F5F7] hover:border-[#E60067]"
            >
              Close Map
            </button>
          </div>
        </div>

        <div className="grid flex-1 grid-cols-1 overflow-y-auto game-scroll lg:grid-cols-[1.15fr_0.85fr]">
          {/* Map Canvas */}
          <div className="flex flex-col items-center justify-center border-b border-[#292C37] bg-[#0B0D14] p-4 lg:border-b-0 lg:border-r">
            <IndiaSvgMap
              unlockedCities={progress.unlockedCities}
              selectedCityId={city.id}
            />
            <div className="mt-2 flex flex-wrap items-center justify-center gap-5 font-mono-game text-[11px] text-[#A1A1AA]">
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#E60067]" />
                Belagavi (Origin Hub)
              </span>
              <span>Other cities: Ready for activation</span>
            </div>
          </div>

          {/* City & Submission Panel */}
          <div className="flex flex-col justify-between gap-6 p-5 sm:p-6">
            <div className="space-y-5">
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="flex items-center gap-2 font-display text-3xl font-semibold text-[#F5F5F7]">
                    <MapPin className="h-6 w-6 text-[#FF2D85]" />
                    {city.name}
                  </h3>
                  <span className="font-mono-game text-xs text-[#A1A1AA]">{city.state}</span>
                </div>
                <p className="mt-1 font-mono-game text-xs text-[#FF2D85]">
                  {belagaviDone
                    ? '45-Minute School Workshop Complete'
                    : unlocked
                      ? 'Origin Activation Hub'
                      : 'Preparing Hub'}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#E4E4E7]">{city.summary}</p>
              </div>

              <div
                className={`border p-4 ${
                  belagaviDone
                    ? 'border-[#35B982] bg-[#131C19]'
                    : 'border-[#292C37] bg-[#191C26]'
                }`}
              >
                <div className="flex items-center gap-2 font-mono-game text-xs font-semibold uppercase tracking-wide">
                  {belagaviDone ? (
                    <>
                      <Check className="h-4 w-4 text-[#35B982]" />
                      <span className="text-[#35B982]">Belagavi is done</span>
                    </>
                  ) : (
                    <span className="text-[#E7AD55]">Presentation Pending</span>
                  )}
                </div>
                <p className="mt-2 font-display text-lg font-semibold text-[#F5F5F7]">
                  {belagaviDone
                    ? 'Now it is time for other cities.'
                    : 'Finish your Belagavi school presentation first.'}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
                  {belagaviDone
                    ? 'Your Belagavi workshop is wrapped up. Submit your finished presentation now to claim your completion certificate.'
                    : 'Complete all 6 core missions and finish the 45-minute live classroom session in Belagavi before submitting.'}
                </p>
                {belagaviDone && (
                  <button
                    onClick={() => {
                      gameAudio.playMissionComplete();
                      onViewEnding();
                    }}
                    className="mt-4 flex w-full items-center justify-center gap-2 bg-[#35B982] px-4 py-3 font-mono-game text-xs font-semibold uppercase tracking-wide text-[#090A0F] hover:bg-[#44cf94]"
                  >
                    <Award className="h-4 w-4" />
                    Submit Finished Presentation & Generate Certificate
                  </button>
                )}
              </div>
            </div>

            {/* Side Connect Card */}
            <div className="border border-[#E60067]/50 bg-[#19111B] p-4 space-y-3">
              <p className="font-mono-game text-[11px] uppercase tracking-wider text-[#FF2D85]">
                Expand to Your Campus
              </p>
              <h4 className="font-display text-lg font-semibold text-[#F5F5F7]">
                Want to do this in your city or school? Connect.
              </h4>
              <p className="text-xs leading-relaxed text-[#D4D4D8]">
                Book a 45-minute iNSIGHTS AI Student OS workshop or reach out to run an activation in your city.
              </p>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 bg-[#25D366] px-4 py-2.5 font-mono-game text-xs font-bold text-[#090A0F] hover:bg-[#32e274] transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp · {WHATSAPP_DISPLAY}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
