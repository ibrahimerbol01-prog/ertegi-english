import { useEffect, useRef } from "react";
import { Flame, Play } from "lucide-react";
import { Shanyraq, KilimStrip, QoshqarMuyiz } from "./Ornaments";
import { StoryCover } from "./StoryCover";
import ShoqanFace from "./ShoqanFace";

/* Entry-flow stage (18.12.2026): what a learner sees first after signing in, or on coming back
   after a few hours. One greeting, the one lesson that is next, one big button that opens it.
   Why (docs/entry-flow-2026-12.md): the app opened on a busy home screen, and a returning learner
   was first stopped by the visitors' landing. Here the first tap already starts the reading. */
export function WelcomeScreen({ name, lang, isNew, streak, storyId, storyTitle, stepLabel, onStart, onClose, t }: {
  name: string;
  lang: "kk" | "en";
  isNew: boolean;
  streak: number;
  storyId: string;
  storyTitle: string;
  stepLabel: string;
  onStart: () => void;
  onClose: () => void;
  t: { startFree: string; welcomeNew: string; welcomeBack: string; welcomeStreak: string; welcomeHome: string };
}) {
  const kk = lang === "kk";
  // Focus goes to the dialog itself (its title is read out); the first Tab reaches the start button.
  // A focused button would show its focus ring to every touch user as a stray outline.
  const boxRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    boxRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const first = name.split(/[\s@]/)[0];
  const delay = (ms: number) => ({ animationDelay: `${ms}ms` });

  return (
    <div ref={boxRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="welcome-title" className="fixed inset-0 z-[90] night-sky text-white flex flex-col overflow-y-auto outline-none">
      <KilimStrip className="absolute top-0 inset-x-0 h-2 w-full" />
      <div className="relative flex-1 flex flex-col items-center justify-center text-center px-6 pt-[max(env(safe-area-inset-top),40px)] pb-[max(env(safe-area-inset-bottom),28px)] mx-auto w-full max-w-[440px]">
        {/* The crown of the yurt opens and the sun's rays light up: the day's lesson begins. */}
        <div className="relative w-[188px] h-[188px] mb-7" aria-hidden="true">
          <div className="absolute inset-0 rounded-full bg-sun/15 animate-halo" />
          <div className="absolute inset-4 rounded-full bg-sun/20 animate-halo" style={delay(120)} />
          <div className="absolute inset-8 rounded-full bg-ember bg-linear-to-b from-[#2459B0] to-ember-deep flex items-center justify-center shadow-[0_18px_40px_-14px_rgb(0_0_0/0.6)]">
            <Shanyraq className="w-[92px] h-[92px] text-white animate-shanyraq-open" tickClassName="text-sun" strokeWidth={3.4} />
          </div>
          <span className="absolute -left-4 top-8 animate-rise" style={delay(700)}><QoshqarMuyiz className="block w-14 h-8 text-sun/80 -rotate-[18deg]" strokeWidth={4.5} /></span>
          <span className="absolute -right-4 bottom-10 animate-rise" style={delay(800)}><QoshqarMuyiz className="block w-14 h-8 text-sun/80 rotate-[160deg]" strokeWidth={4.5} /></span>
          <span className="absolute -bottom-1 -right-1 w-[60px] h-[60px] rounded-full overflow-hidden ring-[3px] ring-sun ring-offset-2 ring-offset-night animate-rise" style={delay(900)}>
            <ShoqanFace label="" />
          </span>
        </div>

        <p className="eyebrow !text-sun animate-rise" style={delay(500)}>{isNew ? t.welcomeNew : t.welcomeBack}</p>
        <h1 id="welcome-title" className="mt-2 font-display font-black text-[40px] leading-[1.05] tracking-tight animate-rise" style={delay(620)}>
          {kk ? "Сәлем" : "Hi"}{first ? `, ${first}` : ""}!
        </h1>
        {streak > 0 && (
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[15px] font-bold text-sun animate-rise" style={delay(740)}>
            <Flame size={16} aria-hidden="true" /> {streak} {t.welcomeStreak}
          </p>
        )}

        {/* The one lesson that is next: the same one the home screen's continue card opens. */}
        <div className="mt-7 w-full flex items-center gap-4 rounded-[22px] bg-white/[0.08] border border-white/15 p-3.5 text-left animate-rise" style={delay(860)}>
          <StoryCover id={storyId} className="w-[72px] h-[72px] shrink-0 rounded-[16px]" />
          <span className="min-w-0">
            <span className="block font-display font-black text-[19px] leading-tight">{storyTitle}</span>
            <span className="block mt-1 text-[15px] text-white/75">{stepLabel}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={onStart}
          className="btn btn-ember w-full mt-6 min-h-[62px] text-[19px] animate-start-cta"
        >
          <Play size={18} className="fill-white" aria-hidden="true" /> {isNew ? t.startFree : (kk ? "Жалғастыру" : "Continue")}
        </button>
        <button type="button" onClick={onClose} className="mt-2 min-h-[48px] px-4 text-[15px] font-semibold text-white/80 hover:text-white underline underline-offset-4 animate-rise" style={delay(1080)}>
          {t.welcomeHome}
        </button>
      </div>
    </div>
  );
}
