import { useId } from "react";

/* Cover art for each tale: a steppe scene in the brand's earth palette with the tale's key motif,
   made to look like cut paper on felt (17.12.2026). Drawn as SVG, so it is ours, sharp at any size
   and light. */

type Palette = { top: string; bottom: string; hill: string; front: string };

const P: Record<string, Palette> = {
  sky: { top: "#64AAB4", bottom: "#0D6372", hill: "#2C8592", front: "#0A5664" },
  night: { top: "#3A4F7A", bottom: "#0F1A30", hill: "#223459", front: "#14223D" },
  jade: { top: "#93B89D", bottom: "#2F7A57", hill: "#4F8F6C", front: "#23704F" },
  sun: { top: "#E9C27A", bottom: "#B9862F", hill: "#CB9A45", front: "#A8761C" },
  felt: { top: "#D98A6A", bottom: "#9E3E26", hill: "#B5543A", front: "#8C341F" },
  dusk: { top: "#E2A07E", bottom: "#9E1B32", hill: "#B8453F", front: "#741224" },
  deep: { top: "#5B4A78", bottom: "#1C1530", hill: "#3A2D55", front: "#251C3B" },
};

const CREAM = "#FBF3E4";
const SUN = "#EDB035";
const SUN_DEEP = "#946510";
const INK = "#16181D";

function Motif({ id }: { id: string }) {
  switch (id) {
    case "aldar_kose": // the rich man's coat, blown by the wind
      return (
        <g>
          <circle cx="78" cy="22" r="9" fill={SUN} />
          <path d="M14 40h12M10 48h14M16 56h10" stroke={CREAM} strokeWidth="2.5" strokeLinecap="round" opacity=".7" />
          <path d="M38 28 50 34 62 28 77 39 71 51 64 46V77H36V46l-7 5-6-12Z" fill={CREAM} />
          <path d="M43 28 50 41 57 28" fill="none" stroke={SUN_DEEP} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M50 41V77" stroke={SUN_DEEP} strokeWidth="2" />
          <path d="M36 71h28v6H36z" fill={SUN} />
          <path d="M38 74l3-3 3 3 3-3 3 3 3-3 3 3 3-3 3 3 3-3" fill="none" stroke={SUN_DEEP} strokeWidth="1.5" />
        </g>
      );
    case "zhirenshe": // the khan's yurt and the riddles traded under the stars
      return (
        <g>
          {[[22, 26, 0.85], [50, 17, 1], [78, 26, 0.85]].map(([x, y, k]) => (
            <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
              <path d="M-10-6h20a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H2l-4 5v-5h-8a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3Z" fill={SUN} />
              <circle cx="-5" cy="1" r="1.6" fill={INK} /><circle cx="0" cy="1" r="1.6" fill={INK} /><circle cx="5" cy="1" r="1.6" fill={INK} />
            </g>
          ))}
          <circle cx="10" cy="44" r="1.1" fill={CREAM} /><circle cx="90" cy="42" r="1.1" fill={CREAM} /><circle cx="36" cy="38" r=".9" fill={CREAM} />
          <path d="M26 60Q50 34 74 60Z" fill={CREAM} />
          <path d="M30 60h40v18H30z" fill={CREAM} />
          <path d="M50 40 36 58M50 40 64 58M50 40V58" stroke={SUN_DEEP} strokeWidth="1.6" />
          <circle cx="50" cy="41" r="3" fill="none" stroke={SUN_DEEP} strokeWidth="1.6" />
          <path d="M30 64h40" stroke="#B5462B" strokeWidth="2.5" />
          <ellipse cx="50" cy="80" rx="16" ry="2.6" fill={SUN} opacity=".3" />
          <path d="M44.5 65.5h11V78h-11z" fill="#B5462B" />
          <path d="M46.5 67.5h7V78h-7z" fill={SUN} />
        </g>
      );
    case "er_tostik": // the golden Samruk over Bayterek, the tree of life, with her golden egg in its crown
      return (
        <g>
          <ellipse cx="50" cy="81" rx="16" ry="2.4" fill="#000" opacity=".18" />
          <path d="M47 82c1-6 1-12 0-18l-7-5 1-2 7 4v-4h4v4l7-4 1 2-7 5c-1 6-1 12 0 18Z" fill="#4A3320" />
          <circle cx="36" cy="58" r="9" fill="#0F5E42" /><circle cx="64" cy="58" r="9" fill="#0F5E42" />
          <circle cx="42" cy="50" r="10" fill="#167A55" /><circle cx="58" cy="50" r="10" fill="#167A55" />
          <circle cx="50" cy="56" r="11" fill="#167A55" />
          <circle cx="50" cy="45" r="9" fill="#1E8C62" />
          <path d="M42 44a8 8 0 0 1 6-5M56 48a7 7 0 0 1 4-4" stroke="#5FB98A" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity=".8" />
          <ellipse cx="50" cy="46" rx="4" ry="5" fill={SUN} />
          <path d="M48 43.5a2.6 2.6 0 0 1 2-1.5" stroke="#FFF1C9" strokeWidth="1" fill="none" strokeLinecap="round" />
          <path d="M44 48c1 4 11 4 12 0" stroke="#4A3320" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <g transform="translate(7.5 1) scale(.85)">
            <path d="M50 22C42 12 28 9 10 14c7 1 12 3 16 6-3 0-6 1-8 3 6-1 11 0 15 2-2 1-4 2-5 4 7-2 13-2 18 0 2-2 3-3 4-7Z" fill={SUN} />
            <path d="M50 22c8-10 22-13 40-8-7 1-12 3-16 6 3 0 6 1 8 3-6-1-11 0-15 2 2 1 4 2 5 4-7-2-13-2-18 0-2-2-3-3-4-7Z" fill={SUN} />
            <path d="M46 26c0-6 2-10 4-10s4 4 4 10c0 4-2 7-4 7s-4-3-4-7Z" fill={SUN} />
            <path d="M50 32l-5 9 5-3 5 3Z" fill={SUN_DEEP} />
            <circle cx="50" cy="15" r="3.6" fill={SUN} />
            <path d="M48 12l-1.5-4 3 2.5 1.5-3.5.5 4" fill={SUN_DEEP} />
            <path d="M53 14.5l3.4 1.2-3.4 1.1Z" fill={SUN_DEEP} />
            <circle cx="51" cy="14.4" r=".8" fill={INK} />
            <path d="M22 16c6 0 11 2 16 6M78 16c-6 0-11 2-16 6M26 22c4 0 8 1 11 3M74 22c-4 0-8 1-11 3" fill="none" stroke={SUN_DEEP} strokeWidth="1" opacity=".6" />
          </g>
        </g>
      );
    case "tazsha_bala": // the bald boy squeezes "water" from a "stone" (a lump of curd) in front of the giant
      return (
        <g>
          <ellipse cx="52" cy="87" rx="40" ry="2.6" fill="#000" opacity=".16" />
          <path d="M58 87V54c0-9 6-15 14-16h4c8 1 14 7 14 16v33Z" fill="#5A3A12" />
          <path d="M58 67h32v3.5H58z" fill="#3E2808" />
          <path d="M70 87v-9M78 87v-9" stroke="#3E2808" strokeWidth="1.6" />
          <circle cx="74" cy="28" r="10" fill="#5A3A12" />
          <path d="M68 22l4 2M80 22l-4 2" stroke={CREAM} strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="70.5" cy="27.5" r="1.4" fill={CREAM} /><circle cx="77.5" cy="27.5" r="1.4" fill={CREAM} />
          <path d="M70 33.5q4-2 8 0" stroke={CREAM} strokeWidth="1.2" fill="none" strokeLinecap="round" />
          <path d="M60 52l-8 6" stroke="#5A3A12" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M88 54l5-26" stroke="#3E2808" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="93.5" cy="26" r="4" fill="#3E2808" />
          <circle cx="25" cy="56" r="6.5" fill={CREAM} />
          <path d="M21.8 52.6a4.6 4.6 0 0 1 3.8-1.9" stroke="#FFFFFF" strokeWidth="1.3" fill="none" strokeLinecap="round" />
          <circle cx="27.4" cy="56" r=".9" fill={INK} />
          <path d="M16 87c0-14 4-23 9-23s9 9 9 23Z" fill={CREAM} />
          <path d="M16 74h18" stroke={SUN} strokeWidth="2" />
          <path d="M30 68l9-15" stroke={CREAM} strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="41" cy="48" rx="5.6" ry="4.4" fill="#FFFFFF" />
          <path d="M37.5 47c2-1 5-1 7 0" stroke="#D9CDB6" strokeWidth="1.2" fill="none" strokeLinecap="round" />
          {[[44, 58], [48, 64], [42, 66]].map(([x, y]) => (
            <path key={`${x}${y}`} d={`M${x} ${y - 4}c-2 3-3 4.5-3 5.8a3 3 0 0 0 6 0c0-1.3-1-2.8-3-5.8Z`} fill="#CFE6EA" />
          ))}
        </g>
      );
    case "ayaz_bi": // the chest that holds only his old shepherd clothes and crook
      return (
        <g>
          <circle cx="50" cy="48" r="26" fill={SUN} opacity=".22" />
          <circle cx="50" cy="48" r="17" fill={SUN} opacity=".22" />
          {[[22, 30, 1], [80, 26, 0.8], [84, 50, 0.6], [16, 50, 0.7]].map(([x, y, k]) => (
            <path key={x} transform={`translate(${x} ${y}) scale(${k})`} d="M0-5 1.2-1.2 5 0 1.2 1.2 0 5-1.2 1.2-5 0-1.2-1.2Z" fill="#FFF1C9" />
          ))}
          <ellipse cx="50" cy="79" rx="28" ry="2.6" fill="#000" opacity=".2" />
          <path d="M30 54 31 38c0-4 4-6 8-6h22c4 0 8 2 8 6l1 16Z" fill="#5E2C14" />
          <path d="M31 42h38" stroke={SUN_DEEP} strokeWidth="2" />
          <path d="M28 52h44v5H28z" fill="#2E150A" />
          <path d="M62 56 68 26" stroke="#C9A26A" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M68 26c1-4 6-4 6 0s-3 4-4 2" fill="none" stroke="#C9A26A" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M34 58c1-7 7-10 15-10 9 0 15 3 17 10Z" fill="#2F6F73" />
          <path d="M40 52c3 2 7 3 12 2M46 49l2 5" stroke="#1F5558" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <path d="M26 56h48v23H26z" fill="#8E4A26" />
          <path d="M26 60h48M26 75h48M34 56v23M66 56v23" stroke={SUN} strokeWidth="2.2" />
          <rect x="45" y="62" width="10" height="9" rx="2" fill={SUN} />
          <circle cx="50" cy="65.5" r="1.4" fill="#5E2C14" />
          <path d="M50 66v3" stroke="#5E2C14" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    case "asan_kaigy": // Asan on his camel Zhelmaya, searching the steppe for Zheruiyk, the land of plenty
      return (
        <g>
          <path d="M80 12a9 9 0 1 0 6 15 7 7 0 1 1-6-15Z" fill={CREAM} />
          <circle cx="64" cy="18" r="1.3" fill={CREAM} /><circle cx="20" cy="16" r="1.1" fill={CREAM} />
          <g fill={CREAM} opacity=".45">
            {[[8, 79], [12, 77.5], [16, 79], [20, 77.5]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="1.4" ry=".7" />)}
          </g>
          <ellipse cx="46" cy="75" rx="24" ry="2.4" fill="#000" opacity=".22" />
          <g fill="none" stroke={INK} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M31 58l-1.4 8 1.4 8.6M37 59l1.2 7-1.2 8.4M59 59l-1.2 7 1.2 8.4M65 58l1.4 8-1.4 8.6" />
          </g>
          <path
            d="M26 52C26 46 30 44 33 44C34 36 41 36 42 44C44 42.5 46 42.5 48 44C49 36 56 36 57 44C60 45 63 47 65 50C67 46 68 40 70 36C71 33 74 31 77 32L81 33.5C82.5 34.5 82.5 36.5 80 37.2L75.5 37.5C73.5 39.5 72.5 44 71.5 50C70.5 55 68.5 58.5 66 60C60 61.5 34 61.5 30 59.5C27 58.5 26 56 26 52Z"
            fill={INK}
          />
          <path d="M26 50q-3 4-2 10" stroke={INK} strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <path d="M40 43h16v6c-5 2-11 2-16 0Z" fill="#B5462B" />
          <path d="M40 47.5c5 1.6 11 1.6 16 0" stroke={SUN} strokeWidth="1.4" fill="none" />
          <path d="M44.5 43c0-7 1.5-11 4-11s4 4 4 11Z" fill={INK} />
          <circle cx="48.5" cy="29.5" r="2.8" fill={INK} />
          <path d="M45.2 28.2h6.6L48.5 22Z" fill={INK} />
          <path d="M51 36 59 18" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    case "alpamys": // Alpamys in the khan's deep pit, a rope let down to him, his great bow waiting above
      return (
        <g>
          <path d="M70 8l2.6 7.4L80 18l-7.4 2.6L70 28l-2.6-7.4L60 18l7.4-2.6Z" fill={SUN} />
          <circle cx="70" cy="18" r="13" fill={SUN} opacity=".15" />
          <path d="M-100 54H200V100H-100Z" fill="#2A2238" />
          <path d="M-100 54H200V58.5H-100Z" fill="#4A3D66" />
          <path d="M-100 68Q40 66 200 69M-100 80Q40 78 200 81" stroke="#352B45" strokeWidth="2" fill="none" />
          <g fill="#3A3048">
            <ellipse cx="62" cy="64" rx="3" ry="1.8" /><ellipse cx="84" cy="74" rx="2.4" ry="1.5" /><ellipse cx="8" cy="72" rx="2.2" ry="1.4" /><ellipse cx="70" cy="86" rx="3" ry="1.8" />
          </g>
          <path d="M16 54C17.5 64 15 76 18 88Q28 93 38 88C41 76 38.5 64 40 54Z" fill="#0A0710" />
          <path d="M23 54H40L34 89Q27 91 21 89Z" fill={CREAM} opacity=".09" />
          <path d="M40 54C38.5 64 41 76 38 88L36 88.5C38.5 76 36.5 64 37.6 54Z" fill="#4D4060" />
          <circle cx="27" cy="76" r="3.2" fill={CREAM} />
          <path d="M23 90c0-7 2-10.5 4-10.5s4 3.5 4 10.5Z" fill={CREAM} />
          <path d="M24.5 81.5l-2.5-6M29.5 81.5l2.5-6" stroke={CREAM} strokeWidth="2" strokeLinecap="round" />
          <path d="M53 50Q46 49 40 55.5Q35 61 33 73" fill="none" stroke={SUN} strokeWidth="1.6" strokeLinecap="round" strokeDasharray="2.4 1.4" />
          <path d="M53 55V45" stroke="#7A6038" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M76 26Q93 40 76 54" fill="none" stroke={CREAM} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M76 26V54" stroke={CREAM} strokeWidth="1" opacity=".8" />
          <path d="M70 54 86 28" stroke={SUN} strokeWidth="1.3" strokeLinecap="round" />
          <path d="M86 28l-3.6 1 1.6 2.6Z" fill={SUN} />
        </g>
      );
    default:
      return <circle cx="50" cy="40" r="12" fill={SUN} />;
  }
}

const PALETTE_FOR: Record<string, keyof typeof P> = {
  aldar_kose: "sky",
  zhirenshe: "night",
  er_tostik: "jade",
  tazsha_bala: "sun",
  ayaz_bi: "felt",
  asan_kaigy: "dusk",
  alpamys: "deep",
};

const NIGHT_SKY = new Set<keyof typeof P>(["night", "deep", "dusk"]);
// A far yurt, a small sign that people live in this steppe, where the motif leaves room for it.
const YURT_AT: Record<string, [number, number] | undefined> = {
  aldar_kose: [86, 69],
  er_tostik: [86, 70],
  ayaz_bi: [88, 70],
  asan_kaigy: [88, 72],
};
const NO_BIRDS = new Set(["er_tostik", "zhirenshe", "alpamys", "asan_kaigy"]);

function Cloud({ x, y, k = 1, fill }: { x: number; y: number; k?: number; fill: string }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${k})`}
      d="M2 9a4 4 0 0 1 1-7.8A6 6 0 0 1 14 -1a5 5 0 0 1 9 3 3.6 3.6 0 0 1 1 7Z"
      fill={fill}
    />
  );
}

function Yurt({ x, y, fill, lit = false }: { x: number; y: number; fill: string; lit?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-6 0Q0-7 6 0Z" fill={fill} />
      <path d="M-5.5 0h11v5h-11z" fill={fill} />
      {/* kerege lattice under a felt band, and the crown ring on the dome */}
      <path d="M-5 1.4l1.6 3.3M-3.4 1.4L-5 4.7M2.4 1.4l1.6 3.3M4 1.4l-1.6 3.3" stroke="#000" strokeOpacity=".16" strokeWidth=".35" />
      <path d="M-5.5 .9h11" stroke="#B5462B" strokeOpacity=".7" strokeWidth=".7" />
      <path d="M-1.4-4.6h2.8" stroke="#000" strokeOpacity=".2" strokeWidth=".5" strokeLinecap="round" />
      {lit ? <path d="M-1.2 1.5h2.4V5h-2.4z" fill={SUN} /> : <path d="M-1.2 1.5h2.4V5h-2.4z" fill="#000" opacity=".25" />}
    </g>
  );
}

// `wide` widens the scene to 3:1 for banner slots, so the whole motif shows and the steppe runs on
// at both sides. Look: a picture-book scene of cut paper on felt. Far mesas, hills and the front
// each cast a soft shadow on the layer behind, the sky carries paper clouds or stars, grass and a
// far yurt sit in the land, a fine grain lies over everything, and square covers get a stitched edge.
export function StoryCover({ id, className = "", wide = false }: { id: string; className?: string; wide?: boolean }) {
  const key = PALETTE_FOR[id] || "sky";
  const p = P[key];
  const night = NIGHT_SKY.has(key);
  const gid = `cover-${id}-${useId().replace(/:/g, "")}`;
  const paper = `url(#${gid}-paper)`;
  const yurt = YURT_AT[id];
  return (
    <svg viewBox={wide ? "-100 0 300 100" : "0 0 100 100"} className={className} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.top} />
          <stop offset="1" stopColor={p.bottom} />
        </linearGradient>
        <filter id={`${gid}-paper`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="1.4" stdDeviation="1" floodColor="#000" floodOpacity=".32" />
        </filter>
        <filter id={`${gid}-grain`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="7" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.1 1" />
        </filter>
        <radialGradient id={`${gid}-glow`} cx=".5" cy=".28" r=".6">
          <stop offset="0" stopColor="#FFF6E2" stopOpacity=".38" />
          <stop offset="1" stopColor="#FFF6E2" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="-100" width="300" height="100" fill={`url(#${gid})`} />
      <rect x="-100" width="300" height="100" fill={`url(#${gid}-glow)`} />

      {/* sky: stars at night, paper clouds and two birds by day */}
      {night ? (
        <g fill={CREAM}>
          {[[-86, 12, 0.9], [-64, 26, 0.7], [-40, 9, 1], [-22, 30, 0.6], [6, 8, 0.8], [30, 6, 0.6], [92, 6, 0.7], [118, 22, 0.9], [140, 10, 0.7], [166, 28, 0.6], [186, 12, 0.9]].map(([x, y, r]) => (
            <circle key={`${x}`} cx={x} cy={y} r={r} opacity=".85" />
          ))}
        </g>
      ) : (
        <g opacity=".55" filter={paper}>
          <Cloud x={-80} y={16} k={1.1} fill={CREAM} />
          <Cloud x={-34} y={10} k={0.8} fill={CREAM} />
          {!NO_BIRDS.has(id) && <Cloud x={13} y={13} k={0.75} fill={CREAM} />}
          <Cloud x={116} y={12} k={1} fill={CREAM} />
          <Cloud x={160} y={20} k={0.8} fill={CREAM} />
        </g>
      )}
      {!night && !NO_BIRDS.has(id) && (
        <path d="M38 20q2-2 4 0q2-2 4 0M47 14q1.6-1.6 3.2 0q1.6-1.6 3.2 0" fill="none" stroke={INK} strokeWidth=".9" strokeLinecap="round" opacity=".55" />
      )}

      {/* land: far mesas, far hills, near hills, front with grass */}
      <path
        d="M-100 64L-86 53H-66L-58 59L-44 49H-22L-12 57L2 51H16L24 58L38 50H52L60 57L74 47H94L104 56L118 51H134L144 59L158 49H180L190 57L200 54V100H-100Z"
        fill={p.hill}
        opacity=".32"
      />
      <path d="M-100 66Q-66 54 -30 64Q0 54 30 62Q56 52 84 60T140 57Q170 52 200 60V100H-100Z" fill={p.hill} opacity=".55" filter={paper} />
      {yurt && <Yurt x={yurt[0]} y={yurt[1]} fill={night ? p.front : CREAM} lit={night} />}
      <path d="M-100 74Q-66 64 -30 76Q0 64 30 74Q52 64 74 72T128 69Q164 62 200 74V100H-100Z" fill={p.hill} filter={paper} />
      <path d="M-100 86Q-62 78 -24 87Q8 78 40 86T104 83Q150 76 200 86V100H-100Z" fill={p.front} filter={paper} />
      <g fill="none" stroke={p.hill} strokeWidth="1" strokeLinecap="round" opacity=".9">
        {[-88, -62, -36, -10, 12, 30, 70, 88, 112, 138, 164, 188].map((x, n) => (
          <path key={x} d={`M${x} ${92 - (n % 3)}l1.2-3.4M${x + 2} ${92 - (n % 3)}l0-4M${x + 4} ${92 - (n % 3)}l-1.2-3.4`} />
        ))}
      </g>

      <g filter={paper}>
        <Motif id={id} />
      </g>
      <g fill="none" stroke={SUN} strokeWidth="1.3" strokeLinecap="round" opacity=".7">
        {/* қошқар мүйіз, the ram's-horn ornament, stitched into the front hill */}
        <path d="M50 95v-5M50 90c-2-3-6-3-7 0s2 4 3.5 2.4M50 90c2-3 6-3 7 0s-2 4-3.5 2.4" />
      </g>
      <rect x="-100" width="300" height="100" filter={`url(#${gid}-grain)`} opacity=".16" style={{ mixBlendMode: "multiply" }} />
      {!wide && (
        <rect x="4.5" y="4.5" width="91" height="91" rx="9" fill="none" stroke={CREAM} strokeWidth="1" strokeDasharray="3 2.4" opacity=".42" />
      )}
    </svg>
  );
}
