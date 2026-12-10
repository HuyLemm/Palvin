import { TREE_STAGES } from '../tree';

// ── The tree itself ─────────────────────────────────────────────────────
// Drawn as inline SVG so it scales crisply and needs no image assets. One
// shape per growth stage; the crown turns sakura-pink at full bloom to match
// the app's identity.
const LEAF = '#7BB174';
const LEAF_DARK = '#5E9A5A';
const TRUNK = '#8B6B55';

export default function TreeArt({ stage, maxWidth = 260 }: { stage: number; maxWidth?: number }) {
  return (
    <svg viewBox="0 0 200 200" width="100%" style={{ maxWidth, display: 'block', margin: '0 auto' }} role="img" aria-label={`Tree: ${TREE_STAGES[stage].name}`}>
      <ellipse cx="100" cy="176" rx="64" ry="11" fill="var(--sakura-light)" />
      {stage === 0 && (
        <>
          <ellipse cx="100" cy="168" rx="22" ry="9" fill={TRUNK} opacity="0.55" />
          <ellipse cx="100" cy="162" rx="7" ry="5" fill={TRUNK} />
        </>
      )}
      {stage === 1 && (
        <>
          <path d="M100 172 C100 158 100 148 100 140" stroke={LEAF_DARK} strokeWidth="4" strokeLinecap="round" fill="none" />
          <ellipse cx="90" cy="140" rx="12" ry="7" fill={LEAF} transform="rotate(-25 90 140)" />
          <ellipse cx="111" cy="136" rx="12" ry="7" fill={LEAF_DARK} transform="rotate(25 111 136)" />
        </>
      )}
      {stage === 2 && (
        <>
          <path d="M100 172 C100 150 100 128 100 112" stroke={LEAF_DARK} strokeWidth="5" strokeLinecap="round" fill="none" />
          <ellipse cx="84" cy="140" rx="15" ry="8" fill={LEAF} transform="rotate(-30 84 140)" />
          <ellipse cx="117" cy="130" rx="15" ry="8" fill={LEAF_DARK} transform="rotate(30 117 130)" />
          <ellipse cx="88" cy="114" rx="13" ry="7" fill={LEAF_DARK} transform="rotate(-25 88 114)" />
          <ellipse cx="112" cy="108" rx="13" ry="7" fill={LEAF} transform="rotate(25 112 108)" />
        </>
      )}
      {stage === 3 && (
        <>
          <path d="M100 174 L100 104" stroke={TRUNK} strokeWidth="7" strokeLinecap="round" />
          <circle cx="100" cy="88" r="30" fill={LEAF} />
          <circle cx="82" cy="100" r="18" fill={LEAF_DARK} />
          <circle cx="118" cy="98" r="19" fill={LEAF_DARK} />
        </>
      )}
      {stage === 4 && (
        <>
          <path d="M100 174 L100 96" stroke={TRUNK} strokeWidth="11" strokeLinecap="round" />
          <circle cx="100" cy="72" r="38" fill={LEAF} />
          <circle cx="72" cy="90" r="24" fill={LEAF_DARK} />
          <circle cx="128" cy="90" r="24" fill={LEAF_DARK} />
          <circle cx="100" cy="56" r="22" fill={LEAF} opacity="0.85" />
        </>
      )}
      {stage === 5 && (
        <>
          <path d="M100 176 L100 90" stroke={TRUNK} strokeWidth="15" strokeLinecap="round" />
          <path d="M100 124 L72 100 M100 112 L130 92" stroke={TRUNK} strokeWidth="7" strokeLinecap="round" />
          <circle cx="100" cy="62" r="44" fill={LEAF} />
          <circle cx="64" cy="86" r="28" fill={LEAF_DARK} />
          <circle cx="136" cy="86" r="28" fill={LEAF_DARK} />
          <circle cx="100" cy="44" r="26" fill={LEAF} opacity="0.85" />
        </>
      )}
      {stage === 6 && (
        <>
          <path d="M100 176 L100 90" stroke={TRUNK} strokeWidth="15" strokeLinecap="round" />
          <path d="M100 124 L72 100 M100 112 L130 92" stroke={TRUNK} strokeWidth="7" strokeLinecap="round" />
          <circle cx="100" cy="62" r="46" fill="var(--sakura)" />
          <circle cx="62" cy="88" r="29" fill="var(--sakura-accent)" opacity="0.9" />
          <circle cx="138" cy="88" r="29" fill="var(--sakura-accent)" opacity="0.9" />
          <circle cx="100" cy="42" r="27" fill="var(--sakura-light)" />
          {[[78, 60], [118, 52], [100, 78], [66, 92], [134, 90], [96, 36], [84, 104], [120, 104]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="3.4" fill="#fff" opacity="0.9" />
          ))}
          {/* a couple of petals drifting down, same motion as elsewhere in the app */}
          {[[56, 150, 0], [148, 140, 1.2], [112, 160, 2.4]].map(([x, y, d], i) => (
            <ellipse key={i} cx={x} cy={y} rx="4" ry="2.6" fill="var(--sakura)" style={{ animation: `petalDrift 4s ease-in-out ${d}s infinite` }} />
          ))}
        </>
      )}
    </svg>
  );
}
