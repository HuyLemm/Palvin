import { useId } from 'react';
import { TREE_STAGES } from '../tree';

// A potted caladium, drawn as inline SVG. One component for all 12 growth
// stages: a tuber → a pink sprout → a first leaf → more and more heart-shaped
// leaves on arching stems, with the pink/red centre of each leaf spreading
// outward as the plant matures, ending in a golden "legendary" glow.

const SOIL_Y = 168;
const CX = 120;

// Where each leaf sits when fully grown, and the stage it first appears at.
// Ordered so the plant fills out evenly: centre first, then either side,
// then the outer and back leaves.
const SLOTS = [
  { ax: 120, ay: 95,  rot: 0,   L: 46, appear: 2,  v: 0 },
  { ax: 92,  ay: 112, rot: -35, L: 44, appear: 3,  v: 1 },
  { ax: 148, ay: 108, rot: 32,  L: 44, appear: 4,  v: 3 },
  { ax: 70,  ay: 135, rot: -62, L: 40, appear: 5,  v: 2 },
  { ax: 170, ay: 132, rot: 60,  L: 40, appear: 5,  v: 4 },
  { ax: 108, ay: 128, rot: -12, L: 38, appear: 6,  v: 0 },
  { ax: 134, ay: 126, rot: 14,  L: 36, appear: 6,  v: 1 },
  { ax: 62,  ay: 108, rot: -50, L: 36, appear: 7,  v: 3 },
  { ax: 178, ay: 106, rot: 48,  L: 36, appear: 7,  v: 0 },
  { ax: 120, ay: 72,  rot: 5,   L: 34, appear: 8,  v: 4 },
  { ax: 84,  ay: 90,  rot: -20, L: 32, appear: 9,  v: 1 },
  { ax: 158, ay: 88,  rot: 22,  L: 32, appear: 9,  v: 3 },
  { ax: 48,  ay: 145, rot: -78, L: 34, appear: 10, v: 0 },
  { ax: 192, ay: 143, rot: 78,  L: 34, appear: 10, v: 1 },
];

// Leaf colour varieties (centre → edge of the coloured zone, and vein colour).
const VARIANTS = [
  { c0: '#FCD9E2', c1: '#EE7F9F', vein: '#FFF3F6' }, // pink
  { c0: '#F27A8E', c1: '#B3224A', vein: '#FFE3E8' }, // red
  { c0: '#FFFFFF', c1: '#E9EEE2', vein: '#5E9A5A' }, // white
  { c0: '#FBE2E9', c1: '#E67F9A', vein: '#FFF3F6' }, // rose
  { c0: '#EC6BA2', c1: '#9E2A66', vein: '#FFE6F1' }, // magenta
];

// Heart-shaped leaf, tip pointing up (-y), notch at the origin, length 1.
const LEAF = 'M0,0 C-0.18,0.22 -0.62,0.2 -0.58,-0.18 C-0.55,-0.5 -0.2,-0.8 0,-1 C0.2,-0.8 0.55,-0.5 0.58,-0.18 C0.62,0.2 0.18,0.22 0,0 Z';

function Leaf({ id, v, inner, glossy }: { id: string; v: number; inner: number; glossy: boolean }) {
  const var_ = VARIANTS[v];
  const veinCount = [0.2, 0.37, 0.54, 0.71];
  return (
    <g>
      {/* green edge */}
      <path d={LEAF} fill={`url(#${id}-edge)`} />
      {/* coloured centre, spreading as `inner` grows */}
      <path d={LEAF} fill={`url(#${id}-v${v})`} transform={`translate(0 -0.4) scale(${inner}) translate(0 0.4)`} />
      {/* veins */}
      <g stroke={var_.vein} strokeLinecap="round" fill="none" opacity="0.85">
        <path d="M0,-0.02 L0,-0.93" strokeWidth="0.028" />
        {veinCount.map((t, i) => (
          <g key={i} strokeWidth="0.014">
            <path d={`M0,${-t} Q${-0.16},${-t - 0.06} ${-0.36 * (1 - i * 0.14)},${-t - 0.2}`} />
            <path d={`M0,${-t} Q${0.16},${-t - 0.06} ${0.36 * (1 - i * 0.14)},${-t - 0.2}`} />
          </g>
        ))}
      </g>
      {/* speckles on the red/magenta ones */}
      {(v === 1 || v === 4) && [[-0.2, -0.3], [0.22, -0.42], [-0.12, -0.65], [0.14, -0.2], [0.05, -0.78]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="0.018" fill="#FFE3E8" opacity="0.7" />
      ))}
      {glossy && <ellipse cx="-0.2" cy="-0.55" rx="0.08" ry="0.24" fill="#fff" opacity="0.22" transform="rotate(18 -0.2 -0.55)" />}
    </g>
  );
}

export default function TreeArt({ stage, maxWidth = 260 }: { stage: number; maxWidth?: number }) {
  const id = 'ca' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const s = Math.max(0, Math.min(TREE_STAGES.length - 1, stage));
  const legendary = s === TREE_STAGES.length - 1;
  const inner = Math.min(0.88, 0.4 + 0.045 * s);
  const showTuber = s <= 1;

  // Leaves visible at this stage, each partly grown until a couple of stages
  // after it appears (its stem lengthens and the leaf fills out together).
  const leaves = SLOTS.filter(sl => s >= sl.appear).map(sl => {
    const g = Math.max(0.4, Math.min(1, (s - sl.appear + 1) / 3));
    const ax = CX + (sl.ax - CX) * g;
    const ay = SOIL_Y + (sl.ay - SOIL_Y) * g;
    const sx = CX + (sl.ax - CX) * 0.28;
    return { ...sl, g, ax, ay, sx, size: sl.L * 1.15 * g };
  }).sort((a, b) => a.ay - b.ay); // higher (further back) leaves first

  return (
    <svg viewBox="0 0 240 232" width="100%" style={{ maxWidth, display: 'block', margin: '0 auto', overflow: 'visible' }} role="img" aria-label={`Caladium: ${TREE_STAGES[s].name}`}>
      <defs>
        <radialGradient id={`${id}-glow`} cx="50%" cy="55%" r="55%">
          <stop offset="0" stopColor={legendary ? '#FFE9A8' : '#FADCE4'} stopOpacity={legendary ? 0.85 : 0.7} />
          <stop offset="1" stopColor={legendary ? '#FFE9A8' : '#FADCE4'} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-edge`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7CC17C" />
          <stop offset="1" stopColor="#3C8553" />
        </linearGradient>
        {VARIANTS.map((vr, i) => (
          <radialGradient key={i} id={`${id}-v${i}`} cx="50%" cy="60%" r="60%">
            <stop offset="0" stopColor={vr.c0} />
            <stop offset="1" stopColor={vr.c1} />
          </radialGradient>
        ))}
        <linearGradient id={`${id}-pot`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#F3C5D1" />
          <stop offset="0.35" stopColor="#FFF3F6" />
          <stop offset="1" stopColor="#E9A9BA" />
        </linearGradient>
        <linearGradient id={`${id}-tuber`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#C9A27A" />
          <stop offset="1" stopColor="#8E6A48" />
        </linearGradient>
      </defs>

      {/* soft glow behind the plant */}
      <circle cx="120" cy="115" r={legendary ? 112 : 96} fill={`url(#${id}-glow)`} />

      {/* ground shadow + saucer */}
      <ellipse cx="120" cy="222" rx="56" ry="6" fill="#332A2D" opacity="0.12" />
      <ellipse cx="120" cy="216" rx="46" ry="6" fill="#E9A9BA" />
      <ellipse cx="120" cy="214" rx="44" ry="5" fill="#F7BFCC" />

      {/* pot */}
      <path d="M84,172 L156,172 L148,214 Q147,218 142,218 L98,218 Q93,218 92,214 Z" fill={`url(#${id}-pot)`} />
      <rect x="78" y="164" width="84" height="12" rx="6" fill={`url(#${id}-pot)`} />
      <rect x="78" y="164" width="84" height="4" rx="2" fill="#fff" opacity="0.35" />
      <path d="M100,184 Q120,190 140,184" stroke="#E67F9A" strokeWidth="1.6" fill="none" opacity="0.5" strokeLinecap="round" />
      <path d="M103,196 Q120,201 137,196" stroke="#E67F9A" strokeWidth="1.6" fill="none" opacity="0.35" strokeLinecap="round" />

      {/* soil */}
      <ellipse cx="120" cy="168" rx="38" ry="5.5" fill="#5A3F31" />
      <ellipse cx="120" cy="167" rx="36" ry="4" fill="#6E4E3B" />
      {[[102, 167], [114, 169], [128, 167], [138, 169], [120, 166]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.1" fill="#8A6650" opacity="0.8" />
      ))}

      {/* stage 0–1: the tuber, partly out of the soil */}
      {showTuber && (
        <g>
          <path d="M104,168 C102,156 112,148 122,150 C134,150 140,160 136,168 Z" fill={`url(#${id}-tuber)`} />
          <path d="M110,160 q4,-3 8,0 M122,156 q5,-2 8,2" stroke="#7A5A3C" strokeWidth="1" fill="none" opacity="0.6" strokeLinecap="round" />
          <circle cx="116" cy="154" r="2.2" fill="#F07C9B" />
          <circle cx="130" cy="158" r="1.8" fill="#F07C9B" opacity="0.8" />
        </g>
      )}

      {/* stage 1: a rolled-up pink spear pushing up */}
      {s === 1 && (
        <g>
          <path d="M120,152 Q122,138 120,124" stroke="#7CC17C" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M120,126 Q114,114 120,100 Q126,114 120,126 Z" fill={`url(#${id}-v0)`} />
          <path d="M120,126 Q117,114 120,102" stroke="#3C8553" strokeWidth="1" fill="none" opacity="0.6" />
        </g>
      )}

      {/* stems + leaves */}
      {leaves.map((lf, i) => (
        <g key={i}>
          <path
            d={`M${lf.sx},${SOIL_Y} Q${lf.sx + (lf.ax - lf.sx) * 0.1},${lf.ay + (SOIL_Y - lf.ay) * 0.45} ${lf.ax},${lf.ay}`}
            stroke="#6BA66B" strokeWidth={2.2 + lf.g * 0.8} fill="none" strokeLinecap="round"
          />
          <g transform={`translate(${lf.ax} ${lf.ay}) rotate(${lf.rot}) scale(${lf.size})`}>
            <Leaf id={id} v={lf.v} inner={inner} glossy={s >= 6} />
          </g>
        </g>
      ))}

      {/* late stages: falling petals-like sparkles and glints */}
      {s >= 9 && [[58, 80, 0], [186, 64, 1.1], [150, 40, 2.1]].map(([x, y, d], i) => (
        <g key={i} transform={`translate(${x} ${y})`} style={{ animation: `petalDrift 4s ease-in-out ${d}s infinite` }}>
          <path d="M0,-4 L1.2,-1.2 L4,0 L1.2,1.2 L0,4 L-1.2,1.2 L-4,0 L-1.2,-1.2 Z" fill={legendary ? '#FFD76A' : '#fff'} opacity="0.9" />
        </g>
      ))}
      {legendary && [[30, 120, 0.4], [210, 110, 1.4], [96, 28, 2.6], [176, 26, 0.9]].map(([x, y, d], i) => (
        <g key={i} transform={`translate(${x} ${y})`} style={{ animation: `petalDrift 5s ease-in-out ${d}s infinite` }}>
          <path d="M0,-5 L1.5,-1.5 L5,0 L1.5,1.5 L0,5 L-1.5,1.5 L-5,0 L-1.5,-1.5 Z" fill="#FFD76A" opacity="0.95" />
        </g>
      ))}
    </svg>
  );
}
