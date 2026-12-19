import React from 'react';
import { MinimapState } from '../game/engine';

interface MinimapProps {
  state: MinimapState | null;
  onExpandMap: () => void;
}

export const Minimap: React.FC<MinimapProps> = ({ state, onExpandMap }) => {
  if (!state) return null;
  const { world, playerX, playerY, playerDir } = state;
  const mapW = 156;
  const scale = mapW / world.width;
  const mapH = Math.round(world.height * scale);

  const dirAngle =
    playerDir === 'right' ? 0 : playerDir === 'down' ? 90 : playerDir === 'left' ? 180 : -90;

  return (
    <button
      onClick={onExpandMap}
      title="Open India Expansion Map"
      className="group pointer-events-auto block border border-[#292C37] bg-[#12141C]/95 p-1.5 text-left hover:border-[#E60067] transition-colors"
    >
      <div className="mb-1 flex items-center justify-between px-0.5 font-mono-game text-[9px] uppercase tracking-wider text-[#A1A1AA]">
        <span>Minimap</span>
        <span className="text-[#FF2D85] group-hover:underline">World</span>
      </div>
      <svg
        width={mapW}
        height={mapH}
        viewBox={`0 0 ${world.width} ${world.height}`}
        className="block bg-[#090A0F] border border-[#1E2230]"
        aria-label={`Minimap of ${world.name}`}
      >
        {/* Floor regions */}
        {world.floors.map((f, i) => (
          <rect
            key={i}
            x={f.x}
            y={f.y}
            width={f.w}
            height={f.h}
            fill={f.kind === 'road' ? '#252936' : f.kind === 'carpet' ? '#241723' : '#141822'}
            stroke={f.borderColor === '#E60067' ? '#E60067' : 'none'}
            strokeWidth={f.borderColor === '#E60067' ? 10 : 0}
          />
        ))}

        {/* Props */}
        {world.props.map((p) => (
          <rect
            key={p.id}
            x={p.x}
            y={p.y}
            width={p.w}
            height={p.h}
            fill={
              p.kind === 'school_bldg'
                ? '#2B3245'
                : p.kind === 'tree' || p.kind === 'plant'
                  ? '#1F5C45'
                  : p.accentColor || '#33384C'
            }
          />
        ))}

        {/* Objective markers */}
        {world.interactables
          .filter((z) => z.highlight)
          .map((z) => (
            <rect
              key={z.id}
              x={z.x - 24}
              y={z.y - 24}
              width="48"
              height="48"
              fill="#FF2D85"
              stroke="#F5F5F7"
              strokeWidth="10"
            />
          ))}

        {/* NPCs */}
        {world.npcs.map((n) => (
          <circle key={n.id} cx={n.x} cy={n.y} r="18" fill={n.hasQuest ? '#FF2D85' : '#35B982'} />
        ))}

        {/* Player live position + facing arrow */}
        <g transform={`translate(${playerX}, ${playerY}) rotate(${dirAngle})`}>
          <polygon points="34,0 -22,-22 -12,0 -22,22" fill="#F5F5F7" stroke="#090A0F" strokeWidth="8" />
        </g>
      </svg>
    </button>
  );
};
