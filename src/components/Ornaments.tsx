/* Kazakh ornament set (oiu-örnek). All motifs are hand-drawn inline SVG that
   inherit currentColor, so color comes from Tailwind text-* tokens. Use them
   as accents: one band or corner per card at most, never as full fills. */
import { useId } from "react";

type OrnamentProps = { className?: string; strokeWidth?: number };

/* Qoşqar müiız (ram's horn): one horn pair, the core motif of the set.
   Spirals curl outward and down from a single stem. viewBox 64×36. */
const HORN_PATH =
  "M32 34 V24 C32 14 39 6 47 6 C55 6 60 11 59 17 C58 23 51 24 49 20 C47.5 17 50 14.5 52.5 16" +
  " M32 24 C32 14 25 6 17 6 C9 6 4 11 5 17 C6 23 13 24 15 20 C16.5 17 14 14.5 11.5 16";

export const QoshqarMuyiz = ({ className = "w-8 h-5", strokeWidth = 3 }: OrnamentProps) => (
  <svg viewBox="0 0 64 36" className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth}
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={HORN_PATH} />
  </svg>
);

/* Şañyraq: the yurt crown. Ring with crossed bent bars (kúldireuış) and
   short roof-pole (uyq) ticks around it. Used as the brand mark. */
export const Shanyraq = ({ className = "w-6 h-6", strokeWidth = 3, tickClassName }: OrnamentProps & { tickClassName?: string }) => {
  const clip = useId();
  const ticks = Array.from({ length: 16 }, (_, i) => (i * 360) / 16);
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth}
      strokeLinecap="round" aria-hidden="true">
      <defs>
        <clipPath id={clip}><circle cx="32" cy="32" r="20" /></clipPath>
      </defs>
      <circle cx="32" cy="32" r="20" />
      <g clipPath={`url(#${clip})`}>
        <path d="M22 10 C28 26 28 38 22 54 M32 10 V54 M42 10 C36 26 36 38 42 54" />
        <path d="M10 22 C26 28 38 28 54 22 M10 32 H54 M10 42 C26 36 38 36 54 42" />
      </g>
      <g className={tickClassName} stroke="currentColor">
        {ticks.map((a) => (
          <line key={a} x1="32" y1="5" x2="32" y2="9" transform={`rotate(${a} 32 32)`} />
        ))}
      </g>
    </svg>
  );
};

/* Tūmar: triangular amulet with a crown band. Small marker for badges and
   achievements. */
export const Tumar = ({ className = "w-4 h-4", strokeWidth = 3 }: OrnamentProps) => (
  <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth}
    strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <path d="M5 8 H27 L16 29 Z" />
    <path d="M5 8 V4 H27 V8" />
    <path d="M16 13 L20 18 L16 23 L12 18 Z" fill="currentColor" stroke="none" />
  </svg>
);

/* Horizontal band: alternating up/down horn pairs, like a syrmaq border.
   Stretches to the container width; height is set by className. */
export const OrnamentBand = ({ className = "h-3 w-full", strokeWidth = 2.6 }: OrnamentProps) => {
  const id = useId();
  return (
    <svg className={className} aria-hidden="true" preserveAspectRatio="none">
      <defs>
        <pattern id={id} width="56" height="16" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
            <g transform="translate(0 0.5) scale(0.4375 0.42)"><path d={HORN_PATH} /></g>
            <g transform="translate(28 15.5) scale(0.4375 -0.42)"><path d={HORN_PATH} /></g>
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
};

/* Thin rule with a horn pair centred on it. Section divider. */
export const OrnamentDivider = ({ className = "text-sun-deep/70" }: { className?: string }) => (
  <div className={`flex items-center gap-3 ${className}`} aria-hidden="true">
    <span className="h-px flex-1 bg-gradient-to-r from-transparent to-current opacity-60" />
    <QoshqarMuyiz className="w-7 h-4 shrink-0" strokeWidth={3.5} />
    <span className="h-px flex-1 bg-gradient-to-l from-transparent to-current opacity-60" />
  </div>
);

/* Corner curl for framed cards. Rotate via the `corner` prop. */
export const OrnamentCorner = ({ className = "w-8 h-8", corner = "tl" }: { className?: string; corner?: "tl" | "tr" | "bl" | "br" }) => {
  const rot = { tl: "", tr: "scale-x-[-1]", bl: "scale-y-[-1]", br: "scale-[-1]" }[corner];
  return (
    <svg viewBox="0 0 40 40" className={`${className} ${rot}`} fill="none" stroke="currentColor" strokeWidth="2.4"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 37 V12 C3 7 7 3 12 3 H37" />
      <path d="M9 37 V18 C9 13 13 9 18 9 C23 9 25 13 23 16 C21.5 18.5 18 18 18 15.5" />
      <circle cx="3" cy="37" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="37" cy="3" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
};

/* Four corners inside a relative parent. */
export const OrnamentFrame = ({ className = "text-sun-deep/40", size = "w-7 h-7" }: { className?: string; size?: string }) => (
  <div className={`pointer-events-none absolute inset-2 ${className}`} aria-hidden="true">
    <OrnamentCorner className={`absolute top-0 left-0 ${size}`} corner="tl" />
    <OrnamentCorner className={`absolute top-0 right-0 ${size}`} corner="tr" />
    <OrnamentCorner className={`absolute bottom-0 left-0 ${size}`} corner="bl" />
    <OrnamentCorner className={`absolute bottom-0 right-0 ${size}`} corner="br" />
  </div>
);

/* Page background: plain warm paper. Sits behind every authenticated tab and the auth screen. */
export const SteppeBackground = () => {
  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none" style={{ zIndex: 0 }} aria-hidden="true">
      <div className="absolute inset-0 bg-sand paper-grain" />
      {/* Plain paper (15.12.2026): the horn lattice was one ornament too many (design audit P2 #14). */}
    </div>
  );
};

/* Kilem strip: a row of felt rhombs in the brand colours, like the woven
   edge of a syrmaq. Thin accent for card tops and section breaks. */
export const KilimStrip = ({ className = "h-2 w-full" }: { className?: string }) => {
  const id = useId();
  return (
    <svg className={className} aria-hidden="true" preserveAspectRatio="none">
      <defs>
        <pattern id={id} width="48" height="8" patternUnits="userSpaceOnUse">
          <path d="M6 0 L12 4 L6 8 L0 4 Z" fill="var(--color-sky)" />
          <path d="M18 0 L24 4 L18 8 L12 4 Z" fill="var(--color-sun)" />
          <path d="M30 0 L36 4 L30 8 L24 4 Z" fill="var(--color-felt)" />
          <path d="M42 0 L48 4 L42 8 L36 4 Z" fill="var(--color-jade)" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
};

/* A small steppe at the foot of the desktop sidebar: far mesas, two hills, a yurt with a lit door and
   the flag's gold sun, over a kilim edge. Decoration only, in soft brand tints so it never pulls the
   eye from the navigation above it. */
export const SidebarSteppe = ({ className = "w-full" }: { className?: string }) => (
  <div className={className} aria-hidden="true">
    <svg viewBox="0 0 256 104" className="block w-full h-auto">
      <circle cx="196" cy="34" r="13" fill="var(--color-sun)" opacity=".85" />
      <circle cx="196" cy="34" r="22" fill="var(--color-sun)" opacity=".12" />
      <path d="M0 70l18-10h30l10 6 22-12h30l12 9 20-7h26l12 8 24-13h34l18 10v43H0Z" fill="var(--color-ember-soft)" />
      <path d="M0 84q46-20 104-6t88-4 64 6v24H0Z" fill="color-mix(in srgb, var(--color-sky) 22%, var(--color-sand))" />
      <path d="M0 94q70-16 140-2t116-6v18H0Z" fill="color-mix(in srgb, var(--color-sky) 38%, var(--color-sand))" />
      <g transform="translate(70 78)">
        <path d="M-12 0Q0-13 12 0Z" fill="var(--color-card)" />
        <path d="M-11 0h22v10h-22z" fill="var(--color-card)" />
        <path d="M-11 1.6h22" stroke="var(--color-felt)" strokeWidth="1.4" />
        <path d="M-9 3.5l3 6M-6 3.5l-3 6M6 3.5l3 6M9 3.5l-3 6" stroke="var(--color-ink)" strokeOpacity=".14" strokeWidth=".7" />
        <path d="M-2.4 3h4.8v7h-4.8z" fill="var(--color-sun)" />
        <path d="M-3 -9h6" stroke="var(--color-ink)" strokeOpacity=".2" strokeWidth="1" strokeLinecap="round" />
      </g>
      <path d="M150 64q4-3 8 0M160 58q4-3 8 0" stroke="var(--color-ink-2)" strokeOpacity=".35" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    </svg>
    <KilimStrip className="block h-2 w-full" />
  </div>
);

/* Steppe props that stand beside the tale path, the way a picture-book map dresses its road:
   red tulips (the steppe's spring), a yurt, a lone saxaul tree, a balbal stone and a tuft of
   feather grass. Small, flat, in brand tints; never on a tap target. */
export type PathPropKind = "tulips" | "yurt" | "tree" | "balbal" | "grass";
export const PathProp = ({ kind, className = "w-14 h-14" }: { kind: PathPropKind; className?: string }) => (
  <svg viewBox="0 0 56 56" className={className} aria-hidden="true">
    <ellipse cx="28" cy="50" rx="20" ry="3.5" fill="var(--color-ink)" opacity=".07" />
    {kind === "tulips" && (
      <g>
        <path d="M18 50V32M28 50V26M38 50V34" stroke="var(--color-jade)" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M28 40q-8-2-10-9 7 1 10 6M28 44q8-2 10-8-7 0-10 5" fill="var(--color-jade)" />
        {[[18, 32], [28, 26], [38, 34]].map(([x, y]) => (
          <path key={x} d={`M${x - 5} ${y - 9}l2.5 4 2.5-5 2.5 5 2.5-4v5a5 5 0 0 1-10 0Z`} transform={`translate(0 ${2})`} fill="var(--color-felt)" />
        ))}
      </g>
    )}
    {kind === "yurt" && (
      <g>
        <path d="M10 34Q28 14 46 34Z" fill="var(--color-card)" stroke="var(--color-line-2)" strokeWidth="1.2" />
        <path d="M11 34h34v15H11z" fill="var(--color-card)" stroke="var(--color-line-2)" strokeWidth="1.2" />
        <path d="M11 37h34" stroke="var(--color-felt)" strokeWidth="2.2" />
        <path d="M14 40l4 8M18 40l-4 8M38 40l4 8M42 40l-4 8" stroke="var(--color-ink)" strokeOpacity=".15" strokeWidth="1" />
        <path d="M24 39h8v10h-8z" fill="var(--color-sun)" />
        <path d="M23 22.5h10" stroke="var(--color-ink)" strokeOpacity=".25" strokeWidth="1.6" strokeLinecap="round" />
      </g>
    )}
    {kind === "tree" && (
      <g>
        <path d="M28 50V32M28 40l-7-6M28 36l6-5" stroke="var(--color-sun-deep)" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <circle cx="20" cy="28" r="8" fill="var(--color-jade)" />
        <circle cx="34" cy="25" r="9" fill="var(--color-jade)" />
        <circle cx="27" cy="18" r="8" fill="color-mix(in srgb, var(--color-jade) 80%, white)" />
      </g>
    )}
    {kind === "balbal" && (
      <g>
        <path d="M20 50V24q0-10 8-10t8 10v26Z" fill="color-mix(in srgb, var(--color-sand-3, #E2E1DA) 70%, var(--color-ink-3))" />
        <path d="M24 24h3M30 24h3M25 30q3 2 6 0M23 38h10" stroke="var(--color-ink)" strokeOpacity=".35" strokeWidth="1.4" strokeLinecap="round" fill="none" />
      </g>
    )}
    {kind === "grass" && (
      <path d="M28 50q-2-18-10-26M28 50q0-20 2-30M28 50q4-16 12-22M28 50q-6-10-16-12M28 50q6-8 16-8" stroke="var(--color-sun-deep)" strokeOpacity=".55" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    )}
  </svg>
);

/* Five steps from A1 to C1, the top one gold: the spot picture on the level check card. */
export const LevelSteps = ({ className = "w-20 h-16" }: { className?: string }) => (
  <svg viewBox="0 0 80 64" className={className} aria-hidden="true">
    {[0, 1, 2, 3, 4].map((i) => (
      <rect key={i} x={4 + i * 15} y={52 - i * 10} width="12" height={10 + i * 10} rx="3"
        fill={i === 4 ? "var(--color-sun)" : `color-mix(in srgb, var(--color-ember) ${30 + i * 15}%, var(--color-ember-soft))`} />
    ))}
    <path d="M66 6l1.6 3.4 3.7.5-2.7 2.6.7 3.7-3.3-1.8-3.3 1.8.7-3.7-2.7-2.6 3.7-.5Z" fill="var(--color-sun-deep)" />
  </svg>
);
