import { useEffect, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import { Check, X } from "lucide-react";
import { QoshqarMuyiz, Shanyraq, SteppeBackground, KilimStrip } from "./Ornaments";
import { useLang } from "../lang";
import { Badge } from "./Icons";
import { useEscape } from "../utils/useEscape";
import { useDialogFocus } from "../utils/useDialogFocus";

/* Brand mark used across screens: the qoşqar müiız horn pair. */
export const KazakhOrnament = ({ className = "w-6 h-6 text-sun-deep" }: { className?: string }) => (
  <QoshqarMuyiz className={className} strokeWidth={4} />
);

/* Kept under its old name so callers don't change. */
export const StaticOrnamentBg = SteppeBackground;

/* Logo: şañyraq with gold sun rays in an azure tile (same as favicon and app icons) plus the ERTEGI ENGLISH wordmark (one brand with the landing). */
export const BrandMark = ({ compact = false }: { compact?: boolean }) => (
  <div className="flex items-center gap-2.5">
    <span className="w-9 h-9 rounded-[11px] bg-ember bg-linear-to-b from-[#2459B0] to-ember-deep flex items-center justify-center">
      <Shanyraq className="w-6 h-6 text-white" tickClassName="text-sun" strokeWidth={4.5} />
    </span>
    {!compact && (
      <span className="font-display font-black text-[17px] tracking-[0.02em] text-ink leading-none whitespace-nowrap">
        ERTEGI <span className="text-ember-ink">ENGLISH</span>
      </span>
    )}
  </div>
);

export const XpToast = ({ toast }: { toast: { amount: number; key: number } | null }) => {
  if (!toast) return null;
  return (
    <span
      key={toast.key}
      className="absolute top-full left-1/2 -ml-6 pointer-events-none animate-xp-float"
    >
      <span className="font-display text-sm font-black text-sun-deep whitespace-nowrap">
        +{toast.amount} XP
      </span>
    </span>
  );
};

/* The same close button in every pop-up window. */
export const CloseButton = ({ onClick, className = "" }: { onClick: () => void; className?: string }) => {
  const kk = useLang() === "kk";
  return (
    <button
      onClick={onClick}
      aria-label={kk ? "Жабу" : "Close"}
      className={`w-11 h-11 rounded-full bg-sand-2 text-ink-2 hover:bg-sand-3 flex items-center justify-center shrink-0 ${className}`}
    >
      <X size={20} strokeWidth={2.6} />
    </button>
  );
};

const CONFETTI_COLORS = ["var(--color-ember)", "var(--color-sun)", "var(--color-sky)", "var(--color-jade)"];

export const LevelUpModal = ({ show, rank, onClose }: { show: boolean; rank: number; onClose: () => void }) => {
  const kk = useLang() === "kk";
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const confetti = useMemo(() => show ? Array.from({ length: 22 }, (_, i) => ({
    id: i,
    left: 4 + ((i * 53) % 92),
    delay: (i % 6) * 0.09,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  })) : [], [show]);

  useEffect(() => {
    if (!show) return;
    const timer = setTimeout(() => onCloseRef.current(), 2600);
    return () => clearTimeout(timer);
  }, [show]);

  useEscape(show, onClose);
  const boxRef = useDialogFocus<HTMLDivElement>(show);
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-ink/40 backdrop-blur-sm flex items-center justify-center p-6 animate-pop-in" role="dialog" aria-modal="true" onClick={onClose}>
      <div ref={boxRef} className="relative w-full max-w-[320px] outline-none" onClick={(e) => e.stopPropagation()}>
        {confetti.map((c) => (
          <span
            key={c.id}
            className="absolute top-0 w-2.5 h-2.5 rounded-[3px] animate-confetti"
            style={{ left: `${c.left}%`, backgroundColor: c.color, animationDelay: `${c.delay}s` }}
          />
        ))}
        <div className="relative card overflow-hidden p-7 text-center animate-rank-pop">
          <KilimStrip className="absolute top-0 inset-x-0 h-2 w-full" />
          <CloseButton onClick={onClose} className="absolute top-4 right-4" />
          <span className="mx-auto mt-2 w-20 h-20 rounded-full bg-ember flex items-center justify-center lift">
            <Shanyraq className="w-12 h-12 text-white" strokeWidth={4} />
          </span>
          <p className="eyebrow mt-5 text-sun-deep">{kk ? "Жаңа деңгей" : "Rank achieved"}</p>
          <h3 className="large-title mt-1">{kk ? `${rank + 1}-деңгей` : `Level ${rank + 1}`}</h3>
          <p className="text-sm text-ink-2 mt-2">{kk ? "Дала ертегілеріне берген еңбегің ақталып жатыр." : "Your dedication to the steppe tales is paying off."}</p>
        </div>
      </div>
    </div>
  );
};

export const AchievementBanner = ({ achievement, onDone }: { achievement: { icon: string; badge?: { glyph: string; color: string }; title: string; desc: string; kk?: { title: string; desc: string } } | null; onDone: () => void }) => {
  const kk = useLang() === "kk";
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    if (achievement) {
      const timer = setTimeout(() => onDoneRef.current(), 2800);
      return () => clearTimeout(timer);
    }
  }, [achievement]);

  if (!achievement) return null;

  return (
    // Stage 3: above the tab bar (bottom), not over the screen title and the counters at the top.
    // Stage 4: a compact pill (badge, label, title) so it covers as little of the screen as possible;
    // it never shows during a lesson (KazakhTalesApp holds the queue until the lesson ends).
    <div role="status" className="fixed bottom-[calc(env(safe-area-inset-bottom)+84px)] md:bottom-8 left-1/2 md:left-[calc(50%+128px)] -translate-x-1/2 z-[70] max-w-[calc(100%-32px)] pointer-events-none">
      <div title={kk && achievement.kk ? achievement.kk.desc : achievement.desc} className="animate-achievement rounded-full bg-night text-white shadow-[0_12px_32px_-12px_rgb(var(--shadow-rgb)/0.6)] pl-1.5 pr-1 py-1 flex items-center gap-2.5 pointer-events-auto">
        {achievement.badge
          ? <Badge glyph={achievement.badge.glyph} color={achievement.badge.color} size={36} className="shrink-0" />
          : <span className="w-9 h-9 rounded-full bg-sun-soft flex items-center justify-center text-lg shrink-0" aria-hidden="true">{achievement.icon}</span>}
        <p className="min-w-0 truncate text-[14px] leading-tight">
          <span className="font-bold text-sun">{kk ? "Белгі ашылды" : "Badge unlocked"}</span>
          <span className="text-white/50" aria-hidden="true"> · </span>
          <span className="font-semibold">{kk && achievement.kk ? achievement.kk.title : achievement.title}</span>
          <span className="sr-only">. {kk && achievement.kk ? achievement.kk.desc : achievement.desc}</span>
        </p>
        <CloseButton onClick={() => onDoneRef.current()} className="!w-9 !h-9 !min-w-0 !min-h-0 !bg-white/10 !text-white hover:!bg-white/20" />
      </div>
    </div>
  );
};

export const SaveErrorToast = ({ show, message, onClose }: { show: boolean; message: string; onClose?: () => void }) => {
  const kk = useLang() === "kk";
  if (!show) return null;
  return (
    <div role="alert" className="fixed bottom-28 left-1/2 -translate-x-1/2 z-[80] max-w-[340px] w-[calc(100%-32px)] pointer-events-none">
      <div className="animate-pop-in bg-ink text-white rounded-2xl pl-4 pr-1.5 py-1.5 text-sm shadow-2xl flex items-center gap-2 pointer-events-auto">
        <span className="flex-1 py-1.5">{message}</span>
        {onClose && (
          <button type="button" onClick={onClose} aria-label={kk ? "Жабу" : "Close"} className="w-11 h-11 rounded-full text-white/80 hover:text-white flex items-center justify-center shrink-0">
            <X size={18} strokeWidth={2.5} />
          </button>
        )}
      </div>
    </div>
  );
};


/* Apple Activity-style ring. Sun while in progress, jade when the goal is met. */
export const DailyGoalRing = ({ current, goal, size = 72 }: { current: number; goal: number; size?: number }) => {
  const stroke = size * 0.12;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, Math.min(current / goal, 1));
  const offset = circumference * (1 - progress);
  const complete = progress >= 1;

  return (
    <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="var(--color-sand-2)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          stroke={complete ? "var(--color-jade)" : "var(--color-sun)"}
          strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.6s cubic-bezier(0.16,1,0.3,1), stroke 0.4s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {complete ? (
          <Check size={size * 0.32} strokeWidth={3.5} className="text-jade" />
        ) : (
          <>
            <span className="font-display text-base font-black text-ink leading-none">{current}</span>
            <span className="text-xs font-semibold text-ink-3 mt-0.5">/ {goal}</span>
          </>
        )}
      </div>
    </div>
  );
};

/* Screen header used by every tab: eyebrow + Apple large title + optional trailing slot. */
export const ScreenHeader = ({ eyebrow, title, trailing, onBack, backLabel }: {
  eyebrow?: string;
  title: string;
  trailing?: React.ReactNode;
  onBack?: () => void;
  backLabel?: string;
}) => (
  <div className="pt-2 pb-4">
    {onBack && (
      <button onClick={onBack} className="-ml-1 mb-2 flex items-center gap-0.5 text-[#075F75] font-semibold text-[15px] min-h-[44px]">
        <span className="text-2xl leading-none -mt-0.5">‹</span> {backLabel}
      </button>
    )}
    <div className="flex items-end justify-between gap-3">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow eyebrow-mark mb-1">{eyebrow}</p>}
        <h1 tabIndex={-1} className="large-title outline-none">{title}</h1>
      </div>
      {trailing}
    </div>
  </div>
);

/* Bottom sheet used for word details, choices and the booklet. */
export const Sheet = ({ open, onClose, children, label }: { open: boolean; onClose: () => void; children: React.ReactNode; label: string }) => {
  useEscape(open, onClose);
  const boxRef = useDialogFocus<HTMLDivElement>(open);
  if (!open) return null;
  // Portal to body: animated ancestors would otherwise trap position:fixed.
  return createPortal(
    <div className="fixed inset-0 z-[68] flex items-end sm:items-center justify-center" role="dialog" aria-modal="true" aria-label={label}>
      {/* The backdrop closes on tap; keyboard users have the close button and Esc. */}
      <button aria-hidden="true" tabIndex={-1} onClick={onClose} className="absolute inset-0 bg-ink/35 backdrop-blur-[2px] animate-pop-in" />
      <div ref={boxRef} className="relative outline-none w-full sm:max-w-[420px] max-h-[85dvh] overflow-y-auto bg-card rounded-t-[28px] sm:rounded-[28px] shadow-2xl animate-sheet-up sm:animate-pop-in pb-[max(env(safe-area-inset-bottom),16px)]">
        {/* An opaque bar of its own: titles and scrolled text never run under the close button. */}
        <div className="sticky top-0 z-10 flex justify-end px-3 pt-3 pb-1 bg-card">
          <div className="sm:hidden absolute left-1/2 -translate-x-1/2 top-2.5 w-10 h-1.5 rounded-full bg-sand-3" />
          <CloseButton onClick={onClose} />
        </div>
        {children}
      </div>
    </div>,
    document.body
  );
};
