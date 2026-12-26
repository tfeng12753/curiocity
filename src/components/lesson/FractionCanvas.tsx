import { Pizza, Chocolate } from './Food';
import { useId, useCallback, useMemo, useState } from 'react';
import { InteractiveSurface, type SurfacePoint } from '../../tracker/InteractiveSurface';
import {
  buildRegions,
  cutFromStroke,
  cutGuideLine,
  isDuplicateCut,
  isInsideShape,
  regionAt,
  SHAPE_METRICS,
  type Cut,
  type CutAxis,
  type Region,
  type ShapeKind,
} from './fractionGeometry';

export type Skin = 'pizza' | 'chocolate' | 'plain';

const SKINS: Record<Skin, { base: string; shaded: string; edge: string; crust?: string }> = {
  pizza: { base: '#ffd98a', shaded: '#ff9351', edge: '#e08a12', crust: '#f0b64a' },
  chocolate: { base: '#9b6142', shaded: '#5d3721', edge: '#4a2c1a' },
  plain: { base: '#ded6ff', shaded: '#7a5cf0', edge: '#5b3fe0' },
};

interface FractionCanvasProps {
  kind: ShapeKind;
  skin?: Skin;
  mode: 'view' | 'cut' | 'shade';
  cuts: Cut[];
  shaded?: string[];
  allow?: CutAxis[];
  maxCuts?: number;
  /** Positions cuts should snap onto - see targetFractions. */
  targets?: number[];
  exploded?: boolean;
  nudge?: boolean;
  size?: number;
  onCut?: (cut: Cut) => void;
  onToggleRegion?: (region: Region) => void;
  caption?: string;
}

export function FractionCanvas({
  kind,
  skin = 'plain',
  mode,
  cuts,
  shaded = [],
  allow = kind === 'circle' ? ['radial'] : ['v'],
  maxCuts = 3,
  targets,
  exploded = false,
  nudge = false,
  size = 340,
  onCut,
  onToggleRegion,
  caption,
}: FractionCanvasProps) {
  const { width, height } = SHAPE_METRICS[kind];
  const palette = SKINS[skin];
  const regions = useMemo(() => buildRegions(kind, cuts), [kind, cuts]);

  const [preview, setPreview] = useState<Cut | null>(null);
  const [hotRegion, setHotRegion] = useState<string | null>(null);
  const [strokePath, setStrokePath] = useState<string | null>(null);

  const atMaxCuts = cuts.length >= maxCuts;
  const slicing = mode === 'cut' && !atMaxCuts;

  const insideShape = useCallback(
    (point: SurfacePoint) => isInsideShape(kind, point),
    [kind],
  );

  const handleHover = useCallback(
    (point: SurfacePoint | null) => {
      if (!point) {
        setHotRegion(null);
        return;
      }
      if (mode === 'shade') {
        setHotRegion(regionAt(regions, kind, point)?.id ?? null);
      }
    },
    [mode, kind, regions],
  );

  // The stroke is drawn as it happens, so the child sees the blade following
  // their finger and can tell that the cut lands where they swiped.
  const handleStroke = useCallback(
    (points: SurfacePoint[] | null) => {
      if (!points || points.length < 2) {
        setStrokePath(null);
        setPreview(null);
        return;
      }
      setStrokePath(points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' '));
      // Preview the cut this stroke would produce if it were finished now.
      setPreview(cutFromStroke(kind, points, { allow, targets }));
    },
    [kind, allow, targets],
  );

  const handleSlice = useCallback(
    (points: SurfacePoint[]) => {
      setStrokePath(null);
      setPreview(null);
      if (atMaxCuts) return;
      const cut = cutFromStroke(kind, points, { allow, targets });
      if (!cut || isDuplicateCut(cuts, cut)) return;
      onCut?.(cut);
    },
    [kind, allow, targets, cuts, atMaxCuts, onCut],
  );

  const dwellKey = useCallback(
    (point: SurfacePoint) => (mode === 'shade' ? (regionAt(regions, kind, point)?.id ?? null) : null),
    [mode, kind, regions],
  );

  const handleCommit = useCallback(
    (point: SurfacePoint) => {
      if (mode !== 'shade') return;
      const region = regionAt(regions, kind, point);
      if (region) onToggleRegion?.(region);
    },
    [mode, kind, regions, onToggleRegion],
  );

  const guide = preview ? cutGuideLine(kind, preview) : null;
  const clipId = useId();

  return (
    <div className={`fraction-canvas ${nudge ? 'is-nudge' : ''}`} data-kind={kind} data-mode={mode} style={{ width: size }}>
      <InteractiveSurface
        viewW={width}
        viewH={height}
        enabled={mode !== 'view'}
        getDwellKey={dwellKey}
        onHover={handleHover}
        onCommit={handleCommit}
        dwellMs={750}
        sliceMode={slicing}
        isInsideTarget={insideShape}
        onSlice={handleSlice}
        onStroke={handleStroke}
        className="fraction-canvas__surface"
        role="application"
        ariaLabel={caption ?? 'Interactive fraction shape'}
      >
        <svg viewBox={`0 0 ${width} ${height}`} className="fraction-canvas__svg">
          <defs>
            <g id={clipId+'food'}>
              {skin==='pizza' && <Pizza id={clipId}/>}
              {skin==='chocolate' && <Chocolate/>}
            </g>
            <clipPath id={clipId}>
              {kind === 'circle' ? (
                <circle cx="50" cy="50" r="44" />
              ) : (
                <rect x="4" y="4" width={width - 8} height={height - 8} rx="10" />
              )}
            </clipPath>
            <filter id={clipId+"shadow"} x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="2.4" stdDeviation="2" floodColor="#2b1d63" floodOpacity="0.28" />
            </filter>
          </defs>

          {/* plate / board under the food */}
          {kind === 'circle' ? (
            <circle cx="50" cy="50" r="48" fill="#fffdf6" stroke="#e9defb" strokeWidth="1.8" />
          ) : (
            <rect x="0" y="0" width={width} height={height} rx="14" fill="#ffffff" opacity="0.45" />
          )}

          <g clipPath={exploded ? undefined : `url(#${clipId})`}>
            {regions.map((region) => {
              const isShaded = shaded.includes(region.id);
              const isHot = hotRegion === region.id && mode === 'shade';
              const offsetX = exploded ? (region.cx - width / 2) * 0.1 : 0;
              const offsetY = exploded ? (region.cy - height / 2) * 0.1 : 0;

              return (
                <g
                  key={region.id}
                  transform={`translate(${offsetX} ${offsetY})`}
                  className="fraction-piece"
                  filter={exploded ? `url(#${clipId}shadow)` : undefined}
                >
                  <path
                    d={region.path}
                    fill={isShaded ? palette.shaded : palette.base}
                    stroke={palette.edge}
                    strokeWidth={kind === 'circle' ? 1.6 : 1.2}
                    strokeLinejoin="round"
                  />
                  {skin!=='plain' && <>
                    <clipPath id={clipId+region.id}><path d={region.path}/></clipPath>
                    <g clipPath={`url(#${clipId}${region.id})`} pointerEvents="none">
                      <use href={'#'+clipId+'food'}/>
                      {isShaded && <path d={region.path} fill="#5626bd" opacity=".72"/>}
                    </g>
                    <path d={region.path} stroke={skin==='pizza'?'#a94920':'#522e25'} fill="none" strokeWidth={cuts.length?1.4:.6}/>
                  </>}
                  {isShaded && (
                    <path d={region.path} fill="#ffffff" opacity="0.14" className="fraction-piece__sheen" />
                  )}
                  {isHot && !isShaded && (
                    <path d={region.path} fill="#ffffff" opacity="0.38" />
                  )}
                  {isShaded && (
                    <text
                      x={region.cx}
                      y={region.cy + 2}
                      textAnchor="middle"
                      fontSize="9"
                      fontWeight="800"
                      fill="#fff"
                      opacity="0.9"
                      style={{ pointerEvents: 'none' }}
                    >
                      ✓
                    </text>
                  )}
                </g>
              );
            })}

          </g>

          {guide && (
            <g className="cut-guide" style={{ pointerEvents: 'none' }}>
              <line x1={guide.x1} y1={guide.y1} x2={guide.x2} y2={guide.y2} className="cut-guide__glow" />
              <line x1={guide.x1} y1={guide.y1} x2={guide.x2} y2={guide.y2} className="cut-guide__line" />
            </g>
          )}

          {/* The path the finger has actually travelled, so the slice reads as
              a physical motion rather than an invisible one that only shows up
              as a result. */}
          {strokePath && (
            <path d={strokePath} className="slice-trail" style={{ pointerEvents: 'none' }} />
          )}
        </svg>
      </InteractiveSurface>

      {caption && <p className="fraction-canvas__caption">{caption}</p>}
    </div>
  );
}
