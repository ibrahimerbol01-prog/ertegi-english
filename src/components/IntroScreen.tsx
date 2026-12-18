import { ArrowRight, BookOpen, Users } from "lucide-react";
import { BrandMark } from "./UIHelpers";
import { Shanyraq, Tumar, SteppeBackground, KilimStrip, QoshqarMuyiz } from "./Ornaments";
import { lazy, Suspense, useState } from "react";
import { DICT } from "../dict";
import { StoryCover } from "./StoryCover";
import { RESEARCH_MODE } from "../research/mode";
import type { AuthMode } from "../utils/entry";

const PrivacyPolicySheet = lazy(() => import("./PrivacyPolicy").then((m) => ({ default: m.PrivacyPolicySheet })));
const DICT_EN = DICT.en;

/* The seven tales on the landing, by their heroes' names, in reading order. */
const TALES: { id: string; kk: string; en: string }[] = [
  { id: "aldar_kose", kk: "Алдар Көсе", en: "Aldar Köse" },
  { id: "zhirenshe", kk: "Жиренше шешен", en: "Zhirenshe" },
  { id: "er_tostik", kk: "Ер Төстік", en: "Er Töstik" },
  { id: "tazsha_bala", kk: "Тазша бала", en: "Tazsha" },
  { id: "ayaz_bi", kk: "Аяз би", en: "Ayaz Bi" },
  { id: "asan_kaigy", kk: "Асан қайғы", en: "Asan Kaigy" },
  { id: "alpamys", kk: "Алпамыс батыр", en: "Alpamys" },
];
// The sample looks words up in the full glossary: its own chunk, so the landing stays light.
const TapSample = __ERTEGI_RESEARCH__ ? () => null : lazy(() => import("./LandingSample"));

/* --- 1. INTRO SCREEN --- */
function ClassicIntro({ onFinish, t }: { onFinish: () => void; t: (typeof DICT)["kk"] }) {
  return (
    <main className="relative min-h-dvh w-full bg-sand flex flex-col overflow-hidden">
      <SteppeBackground />
      <KilimStrip className="absolute top-0 inset-x-0 h-2 w-full z-[1]" />

      <div className="relative z-10 flex flex-col flex-1 px-6 pt-[max(env(safe-area-inset-top),28px)] pb-[max(env(safe-area-inset-bottom),24px)] mx-auto w-full max-w-[440px]">
        <div className="flex justify-between items-center">
          <BrandMark />
          <button onClick={onFinish} className="text-sm font-semibold text-ink-2 hover:text-ink px-2 min-h-[44px]">
            {t.skip}
          </button>
        </div>

        <div className="my-auto py-10 text-center animate-pop-in">
          <div className="relative mx-auto w-[220px] h-[220px] mb-9">
            <div className="absolute inset-0 rounded-full bg-sun-soft" />
            <div className="absolute inset-5 rounded-full bg-ember bg-linear-to-b from-[#2459B0] to-ember-deep lift flex items-center justify-center animate-float">
              <Shanyraq className="w-28 h-28 text-white" tickClassName="text-sun" strokeWidth={3.2} />
            </div>
            <QoshqarMuyiz className="absolute -left-3 top-6 w-14 h-8 text-felt -rotate-[18deg]" strokeWidth={4.5} />
            <QoshqarMuyiz className="absolute -right-3 bottom-8 w-14 h-8 text-jade rotate-[160deg]" strokeWidth={4.5} />
            <Tumar className="absolute right-3 top-2 w-7 h-7 text-sun-deep" strokeWidth={3} />
          </div>

          <h1 className="font-display font-black text-[40px] leading-[1.05] tracking-tight text-ink">
            Дала аңыздары<br />
            <span className="text-sky">ағылшын тілінде</span>
          </h1>
          <p className="text-[17px] text-ink-2 max-w-[320px] mx-auto leading-relaxed mt-4">
            {t.homeSubtitle}
          </p>
        </div>

        <button onClick={onFinish} className="btn w-full">
          {t.enter} <ArrowRight size={18} strokeWidth={3} />
        </button>
      </div>
    </main>
  );
}


/* --- Landing (redesign stage 7, "Шаңырақ 2.0"): night hero with the main action, a live
   "tap a word" sample from the real glossary, three steps, teachers, an honest note, footer.
   Two columns from 1024 px. The research build keeps ClassicIntro: no guest mode there. --- */
function Landing({ onFinish, onTry, t }: { onFinish: (mode?: AuthMode) => void; onTry?: () => void; t: (typeof DICT)["kk"] }) {
  const [showPolicy, setShowPolicy] = useState(false);
  const steps = [
    { n: 1, title: t.step1Title, text: t.step1Text },
    { n: 2, title: t.step2Title, text: t.step2Text },
    { n: 3, title: t.step3Title, text: t.step3Text },
  ];
  const en = t === DICT_EN;
  return (
    <div className="min-h-dvh w-full bg-sand flex flex-col">
      <main className="flex-1">
        <section className="night-sky text-white overflow-hidden">
          <div className="mx-auto w-full max-w-[1120px] px-5 md:px-8 pt-[max(env(safe-area-inset-top),20px)] pb-14 lg:pb-20">
            <div className="flex justify-between items-center gap-3">
              <span className="flex items-center gap-2.5">
                <span className="w-10 h-10 rounded-[12px] bg-ember bg-linear-to-b from-[#2459B0] to-ember-deep flex items-center justify-center" aria-hidden="true">
                  <Shanyraq className="w-6 h-6 text-white" tickClassName="text-sun" strokeWidth={4.5} />
                </span>
                <span className="font-display font-black text-[17px] tracking-[0.02em] leading-none">ERTEGI ENGLISH</span>
              </span>
              <button type="button" onClick={() => onFinish("signin")} className="btn btn-sm btn-night border-2 border-white/30">
                {t.signIn}
              </button>
            </div>
            <div className="mt-10 lg:mt-14 grid gap-12 lg:grid-cols-[1fr_380px] lg:items-center">
              <div>
                <p className="inline-flex items-start gap-2 rounded-[14px] border border-sun/35 bg-sun/10 px-3.5 py-1.5 text-[14px] font-bold leading-snug text-sun max-w-[460px] lg:max-w-none"><span aria-hidden="true" className="mt-[7px] w-1.5 h-1.5 shrink-0 rounded-full bg-sun" />{t.landingBadge}</p>
                <h1 className="mt-4 font-display font-black text-[40px] md:text-[52px] lg:text-[64px] leading-[1.05] tracking-tight">
                  {t.landingTitle1}<br />
                  <span className="text-sun">{t.landingTitle2}</span>
                </h1>
                <p className="mt-4 text-[17px] leading-relaxed text-white/85 max-w-[460px]">{t.landingSub}</p>
                {/* Entry-flow stage (18.12.2026): one big «Бастау» for a newcomer, "try" beside it,
                    then one line each for a learner with an account and one with a class code. */}
                <div className="mt-7 flex flex-col sm:flex-row sm:flex-wrap gap-3 [&>button]:whitespace-nowrap">
                  <button type="button" onClick={() => onFinish("signup")} className="btn btn-ember min-h-[60px] px-8 text-[18px] shadow-[0_10px_28px_-10px_rgb(237_176_53/0.55)] ring-2 ring-sun/70">
                    {t.startFree} <ArrowRight size={20} strokeWidth={3} aria-hidden="true" />
                  </button>
                  {onTry && (
                    <button type="button" onClick={onTry} className="btn btn-night border-2 border-white/30 min-h-[60px] px-6">
                      <BookOpen size={18} strokeWidth={2.5} aria-hidden="true" /> {t.tryWithoutSignup}
                    </button>
                  )}
                </div>
                <div className="mt-4 flex flex-col gap-0.5 text-[15px] text-white/80">
                  <p className="flex flex-wrap items-center gap-x-1">
                    {t.haveAccountQ}
                    <button type="button" onClick={() => onFinish("signin")} className="font-bold text-sun underline underline-offset-4 min-h-[44px] px-1">{t.signIn}</button>
                  </p>
                  <p className="flex flex-wrap items-center gap-x-1">
                    {t.classCodeQ}
                    <button type="button" onClick={() => onFinish("join")} className="font-bold text-sun underline underline-offset-4 min-h-[44px] px-1">{t.joinAction}</button>
                  </p>
                </div>
              </div>
              <Suspense fallback={<div className="mx-auto w-full max-w-[340px] min-h-[560px] rounded-[44px] bg-white/5" />}>
                <TapSample t={t} />
              </Suspense>
            </div>
          </div>
        </section>

        {/* Stage 4: who it is for (one line each), then the three steps in a row, then the honest note. */}
        <div className="mx-auto w-full max-w-[1120px] px-5 md:px-8 py-12 lg:py-16 flex flex-col gap-12">
          <div className="grid gap-4 md:grid-cols-2">
            <section aria-labelledby="for-learners" className="bg-card rounded-[24px] p-6 shadow-[var(--elev-1)] flex gap-4">
              <span aria-hidden="true" className="shrink-0 w-12 h-12 rounded-2xl bg-ember-soft text-ember-ink flex items-center justify-center"><BookOpen size={24} /></span>
              <span>
                <h2 id="for-learners" className="font-display font-black text-[22px] text-ink">{t.forStudents}</h2>
                <p className="mt-1 text-[15px] text-ink-2 leading-relaxed">{t.studentsText}</p>
              </span>
            </section>
            <section aria-labelledby="for-teachers" className="bg-card rounded-[24px] p-6 shadow-[var(--elev-1)] flex gap-4">
              <span aria-hidden="true" className="shrink-0 w-12 h-12 rounded-2xl bg-sky-soft text-sky-ink flex items-center justify-center"><Users size={24} /></span>
              <span>
                <h2 id="for-teachers" className="font-display font-black text-[22px] text-ink">{t.forTeachers}</h2>
                <p className="mt-1 text-[15px] text-ink-2 leading-relaxed">{t.teachersText}</p>
              </span>
            </section>
          </div>

          <section aria-labelledby="three-steps">
            <h2 id="three-steps" className="heading-orn font-display font-black text-[28px] text-ink">{t.threeSteps}</h2>
            <ol className="mt-5 grid gap-3 md:grid-cols-3">
              {steps.map((s) => (
                <li key={s.n} className="flex md:flex-col md:items-start items-center gap-4 bg-card rounded-[22px] p-5 shadow-[var(--elev-1)]">
                  <span className="shrink-0 w-11 h-11 rounded-full bg-night text-sun flex items-center justify-center font-display font-black text-lg" aria-hidden="true">{s.n}</span>
                  <span>
                    <span className="block font-display font-black text-[18px] text-ink">{s.title}</span>
                    <span className="block mt-0.5 text-[15px] text-ink-2">{s.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </section>

          {/* The shelf: all seven tales, so a visitor sees what they will read before signing up. */}
          <section aria-labelledby="seven-tales">
            <h2 id="seven-tales" className="heading-orn font-display font-black text-[28px] text-ink">{en ? "Seven tales" : "Жеті ертегі"}</h2>
            <p className="mt-1 text-[15px] text-ink-2">{t.proofTalesLabel}</p>
            <ul className="mt-5 -mx-5 px-5 md:mx-0 md:px-0 flex md:grid md:grid-cols-7 gap-3 md:gap-4 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-2 [scrollbar-width:none]">
              {TALES.map((tale) => (
                <li key={tale.id} className="snap-start shrink-0 w-[132px] md:w-auto">
                  <StoryCover id={tale.id} className="block w-full aspect-square rounded-[22px] lift" />
                  <p className="mt-2 text-[14px] font-bold text-ink leading-tight text-center">{en ? tale.en : tale.kk}</p>
                </li>
              ))}
            </ul>
          </section>

          {/* Proof: a claim we can keep (we measure, we don't promise) and three checkable facts. */}
          <section aria-labelledby="honest" className="relative overflow-hidden night-sky text-white rounded-[28px] px-6 py-8 md:px-10 md:py-10">
            <span aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 w-64 h-64 text-sun/10"><Shanyraq className="w-full h-full" strokeWidth={2} /></span>
            <p className="eyebrow !text-sun">{t.honestEyebrow}</p>
            <h2 id="honest" className="mt-2 font-display font-bold text-[30px] md:text-[40px] leading-[1.08] max-w-[16ch] md:max-w-[24ch]">{t.honestTitle}</h2>
            <p className="mt-4 text-[16px] text-white/80 leading-relaxed max-w-[56ch]">{t.honestText}</p>
            <dl className="mt-8 grid gap-px bg-white/10 rounded-2xl overflow-hidden sm:grid-cols-3">
              {[
                [t.proofTalesValue, t.proofTalesLabel],
                [t.proofAwardValue, t.proofAwardLabel],
                [t.proofStudyValue, t.proofStudyLabel],
              ].map(([v, l]) => (
                <div key={v} className="bg-night px-5 py-4 flex flex-col-reverse">
                  <dt className="mt-1 text-[14px] text-white/70 leading-snug">{l}</dt>
                  <dd className="font-serif font-bold text-[30px] leading-none text-sun [font-variant-numeric:lining-nums]">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          {/* The page ends on the action, not on a fact: one more «Бастау» after the proof. */}
          <section aria-labelledby="cta" className="text-center bg-card rounded-[28px] px-6 py-10 shadow-[var(--elev-1)] relative overflow-hidden">
            <KilimStrip className="absolute top-0 inset-x-0 h-2 w-full" />
            <span className="mx-auto w-16 h-16 rounded-[20px] bg-ember bg-linear-to-b from-[#2459B0] to-ember-deep flex items-center justify-center lift" aria-hidden="true">
              <Shanyraq className="w-11 h-11 text-white" tickClassName="text-sun" strokeWidth={4} />
            </span>
            <h2 id="cta" className="mt-5 font-display font-black text-[28px] md:text-[34px] text-ink leading-tight">{t.ctaTitle}</h2>
            <p className="mt-2 text-[16px] text-ink-2">{t.ctaText}</p>
            <button type="button" onClick={() => onFinish("signup")} className="btn btn-ember mt-6 min-h-[60px] px-10 text-[18px] mx-auto">
              {t.startFree} <ArrowRight size={20} strokeWidth={3} aria-hidden="true" />
            </button>
            <p className="mt-3 text-[15px] text-ink-2">
              {t.haveAccountQ}{" "}
              <button type="button" onClick={() => onFinish("signin")} className="font-bold text-sky-ink underline underline-offset-4 min-h-[44px] px-1">{t.signIn}</button>
            </p>
          </section>
        </div>
      </main>

      <footer>
        <KilimStrip className="block h-2 w-full" />
        <div className="mx-auto w-full max-w-[1120px] px-5 md:px-8 py-5 pb-[max(env(safe-area-inset-bottom),20px)] flex flex-wrap gap-x-6 gap-y-2 items-center">
          <BrandMark />
          <button type="button" onClick={() => setShowPolicy(true)} className="text-[15px] font-semibold text-sky-ink underline underline-offset-4 min-h-[44px]">
            {t.privacyPolicy}
          </button>
        </div>
      </footer>
      {showPolicy && (
        <Suspense fallback={null}>
          <PrivacyPolicySheet lang={en ? "en" : "kk"} onClose={() => setShowPolicy(false)} />
        </Suspense>
      )}
    </div>
  );
}

export function IntroScreen(props: { onFinish: (mode?: AuthMode) => void; onTry?: () => void; t: (typeof DICT)["kk"] }) {
  return RESEARCH_MODE ? <ClassicIntro onFinish={() => props.onFinish()} t={props.t} /> : <Landing {...props} />;
}
