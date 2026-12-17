import { useState } from "react";
import { ChevronLeft, Play, Volume2 } from "lucide-react";
import { safePlayVoice } from "../utils/voice";
import { TapWords } from "./TapWords";
import { StoryCover } from "./StoryCover";
import { lookUp, bare } from "../utils/tapText";
import type { DICT } from "../dict";

/* The landing's live "tap a word" sample (redesign stage 7), shown since stage 4 of the
   2026-12 redesign inside a phone, as the reader really looks: the product, not a paragraph.
   Meanings come from the real glossary. The frame is decorative; the text and words are live. */
export default function TapSample({ t }: { t: (typeof DICT)["kk"] }) {
  const [active, setActive] = useState<{ i: number; word: string } | null>(null);
  const meaning = active ? lookUp(active.word) : undefined;
  return (
    <section aria-labelledby="try-now" className="relative mx-auto w-full max-w-[340px] lg:mr-0">
      {/* soft sun glow behind the phone */}
      <div aria-hidden="true" className="absolute -inset-8 rounded-full bg-sun/15 blur-3xl" />
      <div className="relative rounded-[44px] bg-[#12100D] p-2.5 ring-1 ring-white/10 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.8)]">
        <div className="relative rounded-[36px] bg-sand overflow-hidden text-ink">
          {/* status bar */}
          <div aria-hidden="true" className="h-9 px-6 flex items-center justify-between text-[13px] font-semibold text-ink">
            <span>9:41</span>
            <span className="w-20 h-5 rounded-full bg-[#12100D]" />
            <span className="w-6 h-2.5 rounded-sm border border-ink/60" />
          </div>
          {/* reader header, as in the app */}
          <div aria-hidden="true" className="px-4 pt-1 pb-3 flex items-center gap-2">
            <ChevronLeft size={20} strokeWidth={2.5} className="text-ink-2 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-bold text-ember-ink">{t.landingChapter}</p>
              <p className="font-display font-semibold text-[16px] leading-tight">Aldar Köse & the Rich Man's Coat</p>
            </div>
            <span className="shrink-0 w-9 h-9 rounded-full bg-jade-ink text-white text-[13px] font-bold flex items-center justify-center">A1</span>
          </div>
          <div aria-hidden="true" className="mx-4 h-1 rounded-full bg-sand-3 overflow-hidden">
            <div className="h-full w-1/3 rounded-full bg-ember" />
          </div>
          <StoryCover id="aldar_kose" wide className="mt-3 mx-4 w-[calc(100%-32px)] h-24 rounded-2xl" />
          {/* the live text */}
          <div className="mx-4 mt-3 mb-3 rounded-2xl bg-card p-4 shadow-[var(--elev-1)]">
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="w-8 h-8 rounded-full bg-sky text-white flex items-center justify-center"><Play size={14} className="fill-white" /></span>
              <h2 id="try-now" className="text-[13px] font-bold text-ember-ink">{t.tryNowLabel}</h2>
            </div>
            <TapWords
              text={t.landingSample}
              active={active?.i ?? null}
              onTap={(word, i) => setActive({ i, word })}
              className="mt-2 text-[17px] leading-[1.75] text-ink"
            />
          </div>
          {/* the word sheet, as in the reader */}
          <div aria-live="polite" className="mx-2 mb-2 min-h-[64px] rounded-[26px] bg-night text-white px-4 py-3 flex items-center text-[16px]">
            {active ? (
              <span className="flex w-full items-center justify-between gap-3">
                <span><span lang="en" className="font-display font-semibold text-sun">{bare(active.word)}</span>{" — "}<span lang="kk">{meaning ?? "—"}</span></span>
                <button type="button" onClick={() => safePlayVoice(bare(active.word))} aria-label={t.listen} className="w-11 h-11 rounded-full bg-sky text-white flex items-center justify-center shrink-0">
                  <Volume2 size={20} aria-hidden="true" />
                </button>
              </span>
            ) : (
              <span className="text-white/80 text-[14px] leading-snug">{t.tapWordHint}</span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
