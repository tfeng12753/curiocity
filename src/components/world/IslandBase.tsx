import type { ReactNode } from 'react';

interface IslandBaseProps {
  id: string;
  /** Grass / land colours. */
  land?: string;
  landShade?: string;
  rock?: string;
  rockShade?: string;
  children?: ReactNode;
  waterfall?: boolean;
}

// The skyline sits on a smiling cloud shared by the map and subject cards.
export function IslandBase({ id, land = '#83d9a0', children }: IslandBaseProps) {
  const face = id === 'math' ? '#b69aff' : id === 'physics' ? '#77cafa' : id === 'chem' ? '#ff968e' : land;
  return (
    <g>
      <path
        d="M67 151 Q110 118 180 141 Q290 116 309 155 C356 196 301 254 249 233 C237 288 123 288 108 234 C39 250 9 176 67 151Z"
        fill={face}
      />
      {children}
      <g fill="#191624">
        <ellipse cx="162" cy="214" rx="4.8" ry="8.8" />
        <ellipse cx="198" cy="214" rx="4.8" ry="8.8" />
        <path
          d={id === 'physics' ? 'M159 232 Q180 257 201 232 Z' : 'M161 233 Q180 251 199 233'}
          fill={id === 'physics' ? 'currentColor' : 'none'}
          stroke="#191624"
          strokeWidth="4.6"
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}

interface IsletProps {
  id: string;
  size?: number;
  land?: string;
  landShade?: string;
  rock?: string;
  rockShade?: string;
  /** Not-yet-earned state: the same shape, drained of colour rather than
   *  swapped for a flat placeholder, so it still reads as "an island". */
  muted?: boolean;
}

export function Islet({ size = 84, rock = '#c1acff', muted = false }: IsletProps) {
  return (
    <svg viewBox="0 0 100 88" width={size} height={size * 0.88} className="islet-svg" aria-hidden="true">
      <path
        fill={muted ? '#dcdcea' : rock}
        d="M15 30 Q8 10 35 14 Q53 -8 69 13 Q93 9 88 32 Q110 51 84 63 Q77 84 61 76 Q42 96 31 74 Q6 79 11 55 Q-8 38 15 30Z"
      />
    </svg>
  );
}

export function Tree({
  x,
  y,
  scale = 1,
  tone = '#2fae6b',
}: {
  x: number;
  y: number;
  scale?: number;
  tone?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="-3" y="-4" width="6" height="14" rx="3" fill="#a8763f" />
      <circle cx="0" cy="-12" r="13" fill={tone} />
      <circle cx="-7" cy="-5" r="9" fill={tone} />
      <circle cx="7" cy="-5" r="9" fill={tone} />
      <circle cx="-3" cy="-16" r="6" fill="#fff" opacity="0.22" />
    </g>
  );
}

export function Boat({ x, y, sail = '#ffffff' }: { x: number; y: number; sail?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-12 6 L12 6 L8 12 L-8 12 Z" fill="#ffffff" />
      <path d="M0 -14 L10 4 L0 4 Z" fill={sail} />
      <path d="M-2 -12 L-9 4 L-2 4 Z" fill={sail} opacity="0.8" />
    </g>
  );
}

export function Cloud({
  x,
  y,
  scale = 1,
  opacity = 0.9,
}: {
  x: number;
  y: number;
  scale?: number;
  opacity?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <ellipse cx="0" cy="0" rx="26" ry="14" fill="#fff" />
      <circle cx="-14" cy="-2" r="12" fill="#fff" />
      <circle cx="10" cy="-6" r="15" fill="#fff" />
    </g>
  );
}
