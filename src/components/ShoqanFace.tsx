/* Shoqan's face for round avatars (chat button, chat header, home tip,
   Thinking Trail, WeekWords). An original flat illustration in brand colours:
   a 19th-century officer's portrait (side-parted hair, moustache, dark coat
   with a high collar) on gold. Not a copy of any photograph.
   Tap: a short bounce and a wink. Idle: a slow blink. Both stop under
   prefers-reduced-motion. */
import { useState } from "react";
import "./ShoqanFace.css";

const SKIN = "#EBC29A";
const SKIN_SHADE = "#D7A47B";
const INK = "#16181D";

export default function ShoqanFace({ label = "" }: { label?: string }) {
  const [pokes, setPokes] = useState(0);
  const cls = pokes ? (pokes % 2 ? "shqf-poke-a" : "shqf-poke-b") : "";

  return (
    <svg
      viewBox="16 14 88 88"
      onClick={() => setPokes((n) => n + 1)}
      className={`shq-face ${cls} block w-full h-full cursor-pointer select-none`}
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
    >
      <rect width="120" height="120" fill="#EDB035" />
      <circle cx="60" cy="58" r="44" fill="#F4C55B" />
      <g className="shq-face-rig">
        {/* coat, collar, buttons */}
        <path d="M10 122 C12 102 27 93 46 90 Q60 96 74 90 C93 93 108 102 110 122Z" fill="#14223D" />
        <rect x="53" y="72" width="14" height="14" fill={SKIN_SHADE} />
        <path d="M47.5 83 Q60 88 72.5 83 L73.5 93 Q60 98 46.5 93Z" fill="#9E1B32" stroke="#EDB035" strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="60" cy="104" r="1.8" fill="#EDB035" />
        <circle cx="60" cy="114" r="1.8" fill="#EDB035" />
        {/* head */}
        <ellipse cx="43" cy="56" rx="3.2" ry="5.2" fill={SKIN} />
        <ellipse cx="77" cy="56" rx="3.2" ry="5.2" fill={SKIN_SHADE} />
        <path d="M43 52 C43 37 50 29 60 29 C70 29 77 37 77 52 C77 66 72 78 60 82 C48 78 43 66 43 52Z" fill={SKIN} />
        <path d="M60 82 C72 78 77 66 77 52 C77 45 75 40 72 36 C74 46 73 60 68 70 C65 76 62 80 60 82Z" fill={SKIN_SHADE} opacity=".9" />
        <path d="M41.5 57 C39 44 42 33 50 28.5 C56 25.5 66 25.5 72 29 C79 33 81 43 78.5 57 C77.5 50 76 45 73.5 41.5 C70 39.5 66 39 61 39.5 C58 36 54 34.5 51 35 C53 37 54.5 38.5 55 40 C50.5 41 47 43.5 44.5 47.5 C43.2 50 42.2 53.5 41.5 57Z" fill={INK} />
        <path className="shq-face-brows" d="M47.5 49.5 Q52 47.3 57 48.6 M63 48.6 Q68 47.3 72.5 49.5" stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <g className="shq-face-eyes">
          <path d="M48.5 54.5 Q52.5 51.3 56.5 54.3" stroke={INK} strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <circle cx="52.6" cy="55" r="2.1" fill={INK} />
          <g className="shq-face-eye-r">
            <path d="M63.5 54.3 Q67.5 51.3 71.5 54.5" stroke={INK} strokeWidth="1.5" fill="none" strokeLinecap="round" />
            <circle cx="67.4" cy="55" r="2.1" fill={INK} />
          </g>
        </g>
        <path className="shq-face-wink" d="M63.5 55 Q67.5 57.5 71.5 55" stroke={INK} strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <path d="M60 55 C59 60 58 62 57.5 63.5 Q60 64.8 62 63.8" stroke={INK} strokeWidth="1.3" fill="none" opacity=".55" strokeLinecap="round" />
        <path className="shq-face-stache" d="M49 68.5 C53 65.5 57.5 66 60 67.5 C62.5 66 67 65.5 71 68.5 C67.5 70.5 63.5 70.3 60 69.3 C56.5 70.3 52.5 70.5 49 68.5Z" fill={INK} />
        <path className="shq-face-mouth" d="M56.5 73.5 Q60 75 63.5 73.5" stroke={INK} strokeWidth="1.4" fill="none" opacity=".6" strokeLinecap="round" />
      </g>
    </svg>
  );
}
