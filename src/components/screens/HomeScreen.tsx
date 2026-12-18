import { useState } from "react";
import ShoqanFace from "../ShoqanFace";
import { Play, Trophy, Check, BookOpen, Lock, ChevronDown } from "lucide-react";
import { DailyGoalRing } from "../UIHelpers";
import { displayTitle } from "../../utils/text";
import { OrnamentBand, PathProp, Tumar, type PathPropKind } from "../Ornaments";
import { LEVEL_DETAILS } from "../../constants";
import { RESEARCH_MODE } from "../../research/mode";
import { APP_STORIES as STORIES } from "../../research/stories";
import { MaqalCard } from "../Culture";
import { LegendDeckEntry } from "../LegendCards";
import { CouncilCard } from "../Council";
import { WeekWordsCard } from "../WeekWords";
import { StoryCover } from "../StoryCover";
import type { ReactNode } from "react";
import type { Lang } from "../../lang";
import { LEVEL_COLORS, type UiText } from "./shared";
import { DAILY_GOAL_XP } from "../../research/params";

/* Shoqan's tip of the day on the home path: one per day, same for everyone. */
const SHOQAN_TIPS = [
  { kk: "Бір мәтінді екі деңгейде оқып көр: алдымен A2, сосын B1. Жаңа сөздер бірден көзге түседі.", en: "Read one tale at two levels: A2 first, then B1. The new words jump out.", ask: "Which words change between the A2 and B1 versions of a tale?" },
  { kk: "Таныс емес сөзді бас та, сақта. Ертеңіне ол «Сөздер» бөліміне қайталауға келеді.", en: "Tap an unknown word and save it. It comes back for review in Words the next day.", ask: "How should I review the words I saved?" },
  { kk: "«Бірге оқу» батырмасын басып, дауыспен бірге оқы. Айтылымға жақсы жаттығу.", en: "Turn on Read along and read out loud with it. Great practice for pronunciation.", ask: "How can I practise English pronunciation with the stories?" },
  { kk: "Алдар Көсе — айлакер. Ағылшынша оны «clever» немесе «cunning» дейді. Айырмасы неде?", en: "Aldar Köse is a trickster. In English he is \"clever\" or \"cunning\". What's the difference?", ask: "What is the difference between clever and cunning?" },
  { kk: "Күн сайын 10 минут — аптасына бір сағаттан артық. Кішкене қадам да қадам.", en: "Ten minutes a day adds up to over an hour a week. Small steps count.", ask: "Give me a 10-minute daily English routine." },
  { kk: "Сынақта қателессең, мәтінге қайтып, сол сөйлемді тап. Осылай есте жақсы қалады.", en: "Missed a quiz question? Go back and find that sentence in the text. It sticks better.", ask: "Why do I keep forgetting new English words?" },
  { kk: "Жиренше шешен үш сұраққа жауап берді. Сен ағылшынша бір сұрақ қойып көр!", en: "Zhirenshe answered three questions. Try asking me one in English!", ask: "What is the fastest thing in the world?" },
];

/* --- 2. HOME SCREEN: greeting, daily goal, and the caravan path --- */
const PATH_OFFSETS = [0, 52, 78, 52, 0, -52, -78, -52];
// Props beside the road; undefined leaves a gap so the path breathes (Duolingo-style map dressing).
const PATH_PROPS: (PathPropKind | undefined)[] = ["tulips", undefined, "yurt", "grass", "tree", undefined, "balbal"];
// Fills are one step deeper than the brand tokens so white text keeps 4.5:1 (same values as .btn).
// Stage 3: one brand colour for every unit header (night with a gold label), no 3D edge.
const UNIT_COLORS = [{ bg: "bg-night", edge: "lift" }];

/* One island on the path: a level badge (A1–C1), C2 as "coming soon",
   then the story quiz. Shape mirrors Duolingo's oval nodes. */
function PathIsland({ label, caption, color, edge, x, onClick, locked, highlight, done, ariaLabel, bubble, prop, children }: {
  label?: string; caption?: string; bubble?: string; color: string; edge: string; x: number; prop?: PathPropKind;
  onClick?: () => void; locked?: boolean; highlight?: boolean; done?: boolean; ariaLabel: string; children?: React.ReactNode;
}) {
  const Tag = onClick ? "button" : "div";
  return (
    <div className={`relative flex flex-col items-center ${bubble ? "mt-12" : ""}`} style={{ transform: `translateX(${x}px)` }}>
      {highlight && <span aria-hidden="true" className="absolute top-0 w-[92px] h-[86px] -mt-2 rounded-[50%] border-4 border-sun/40 animate-pulse" />}
      {/* A steppe prop on the open side of the road (decoration, never a tap target). */}
      {prop && <PathProp kind={prop} className={`pointer-events-none absolute top-1 w-14 h-14 md:w-[72px] md:h-[72px] md:-top-1 ${x > 0 ? "right-[calc(100%+36px)]" : "left-[calc(100%+36px)]"}`} />}
      {bubble && (
        <span className="absolute bottom-full mb-3 left-1/2 animate-bob whitespace-nowrap px-3 py-1.5 rounded-xl bg-card border-2 border-line font-display font-black text-xs text-ember-ink">
          {bubble}
          <span aria-hidden="true" className="absolute top-full left-1/2 -translate-x-1/2 -mt-[5px] w-2.5 h-2.5 rotate-45 bg-card border-r-2 border-b-2 border-line" />
        </span>
      )}
      <Tag
        onClick={onClick}
        aria-label={ariaLabel}
        className={`relative w-[76px] h-[70px] rounded-[50%] flex items-center justify-center font-display font-black text-[22px] ${color} ${edge} ${
          onClick ? "transition-transform active:scale-95" : ""
        } ${locked ? "text-ink-3" : /text-ink\b/.test(color) ? "" : "text-white"}`}
      >
        {children ?? label}
        {done && (
          <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-jade border-[3px] border-card flex items-center justify-center">
            <Check size={14} strokeWidth={4} className="text-white" />
          </span>
        )}
        {locked && (
          <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-card border-2 border-line flex items-center justify-center">
            <Lock size={12} strokeWidth={3} className="text-ink-3" />
          </span>
        )}
      </Tag>
      {caption && <span className="mt-3 text-xs font-bold text-ink-2">{caption}</span>}
    </div>
  );
}

export interface HomeScreenProps {
  onStartRead: (storyId: string, level?: string) => void;
  onStartQuiz: (storyId: string) => void;
  t: UiText;
  lang: Lang;
  userName?: string;
  sessionXp?: number;
  dailyGoal?: number;
  progress?: Set<string>;
  userId?: string;
  onReward?: (xp: number) => void;
  onOpenCards?: () => void;
  /** The teacher's assignments card, shown first on the path. */
  assignments?: ReactNode;
  /** Shoqan the mascot (ordinary site only, KazakhTalesApp.tsx). */
  mascot?: ReactNode;
  /** The placement check offer or result (ordinary site only, KazakhTalesApp.tsx). */
  placement?: ReactNode;
  /** Saved words due for review today, and how to open the review (ordinary site only). */
  dueWords?: number;
  onOpenReview?: () => void;
}

export function HomeScreen({ onStartRead, onStartQuiz, t, lang, userName = "", sessionXp = 0, dailyGoal = DAILY_GOAL_XP, progress = new Set<string>(), userId, onReward = () => {}, onOpenCards = () => {}, assignments = null, placement = null, mascot = null, dueWords = 0, onOpenReview = () => {} }: HomeScreenProps) {
  // Next step on the path: first level or quiz not yet finished, in order.
  const steps = STORIES.flatMap((s) => [...LEVEL_DETAILS.map((l) => ({ story: s, step: l.id })), { story: s, step: "quiz" }]);
  const current = steps.find((x) => !progress.has(`${x.story.id}:${x.step}`)) || null;
  const featured = current?.story || STORIES[0];
  const featuredLevel = current && current.step !== "quiz" ? LEVEL_DETAILS.find((l) => l.id === current.step) : null;
  const totalPlanned = 10;
  const comingSoon = RESEARCH_MODE ? 0 : totalPlanned - STORIES.length;

  const firstName = (userName || "").split(/[\s@]/)[0];
  // Only the unit you are on is open; the rest are one-line headers (fewer than 50 islands on screen).
  const [openUnit, setOpenUnit] = useState<string | null>(() => current?.story.id ?? STORIES[0]?.id ?? null);
  const [tipIdx, setTipIdx] = useState(() => Math.floor(Date.now() / 86400000) % SHOQAN_TIPS.length);
  const tip = SHOQAN_TIPS[tipIdx];
  // Shanyraq 2.0 (docs/design-audit-2026-11.md): one "continue" card first, the extras folded away.
  // The research build keeps the earlier home screen unchanged.
  const v2 = !RESEARCH_MODE;
  const featuredSteps = [...LEVEL_DETAILS.map((l) => l.id), "quiz"];
  const featuredDone = featuredSteps.filter((st) => progress.has(`${featured.id}:${st}`)).length;
  const goContinue = () => (current?.step === "quiz" ? onStartQuiz(featured.id) : onStartRead(featured.id, featuredLevel?.id));

  return (
    <div className="space-y-6 animate-pop-in">
      <div className="pt-2">
        <p className="eyebrow eyebrow-mark mb-1">{lang === "kk" ? "Бүгін" : "Today"}</p>
        <h1 className="large-title">{lang === "kk" ? "Сәлем" : "Hi"}{firstName ? `, ${firstName}` : ""}!</h1>
        {/* Stage 4: the v2 home drops the daily repeated tagline; the continue card says what to do. */}
        {!v2 && <p className="text-[15px] text-ink-2 mt-2 leading-relaxed">{t.homeSubtitle}</p>}
      </div>

      {mascot}

      {/* Shanyraq 2.0 home: continue, today (goal + due words), then the rest. */}
      {v2 && (
        <section className="relative overflow-hidden rounded-[26px] night-sky text-white p-5 shadow-[0_18px_40px_-18px_rgb(var(--shadow-rgb)/0.6)]">
          <OrnamentBand className="absolute top-3 inset-x-0 h-3 w-full text-white/10" />
          <StoryCover id={featured.id} className="absolute top-5 right-5 w-20 h-20 rounded-[18px] rotate-3" />
          <p className="eyebrow !text-sun pr-24">{progress.size > 0 ? (lang === "kk" ? "Жалғастыру" : "Continue") : t.startReading}</p>
          <h2 className="font-display font-black text-[24px] leading-tight mt-2 pr-24">{displayTitle(featured.title)}</h2>
          <p className="text-[15px] text-white/80 mt-1 pr-24">
            {featuredLevel ? `${featuredLevel.id} · ${lang === "kk" ? featuredLevel.kkTitle : featuredLevel.title}` : current?.step === "quiz" ? t.takeQuiz : ""}
          </p>
          <div className="mt-4 flex items-center gap-3">
            <div className="flex-1 h-2 rounded-full bg-white/15 overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={featuredSteps.length} aria-valuenow={featuredDone} aria-label={displayTitle(featured.title)}>
              <div className="h-full rounded-full bg-sun" style={{ width: `${(featuredDone / featuredSteps.length) * 100}%` }} />
            </div>
            <span className="text-sm font-bold text-white/80">{featuredDone}/{featuredSteps.length}</span>
          </div>
          <button onClick={goContinue} className="btn btn-ember w-full mt-4 min-h-[56px] text-[18px]">
            <Play size={16} className="fill-white" aria-hidden="true" /> {progress.size > 0 ? (lang === "kk" ? "Жалғастыру" : "Continue") : t.startReading}
          </button>
        </section>
      )}

      {v2 && (
        <div className="grid grid-cols-2 gap-3 xl:hidden">
          <div className="card p-4 flex flex-col gap-2">
            <DailyGoalRing current={sessionXp} goal={dailyGoal} size={56} />
            <p className="font-display font-extrabold text-ink text-[16px] leading-tight">{lang === "kk" ? "Күнделікті мақсат" : "Daily goal"}</p>
            <p className="text-sm text-ink-2">
              {sessionXp >= dailyGoal
                ? (lang === "kk" ? "Орындалды!" : "Done for today!")
                : `${dailyGoal - sessionXp} XP ${lang === "kk" ? "қалды" : "to go"}`}
            </p>
          </div>
          <button onClick={onOpenReview} className="card p-4 flex flex-col gap-2 text-left bg-sun-soft">
            <span className="font-display font-black text-[32px] leading-none text-ink">{dueWords}</span>
            <span className="font-display font-extrabold text-ink text-[16px] leading-tight">{lang === "kk" ? "Сөздер" : "Words"}</span>
            <span className="text-sm text-ink-2">{dueWords > 0 ? (lang === "kk" ? "қайталауға" : "due") : (lang === "kk" ? "Қайталау" : "Practice")}</span>
          </button>
        </div>
      )}

      {/* Daily goal — on wide screens this lives in the right rail */}
      {!v2 && <div className="card p-4 flex items-center gap-4 xl:hidden">
        <DailyGoalRing current={sessionXp} goal={dailyGoal} size={60} />
        <div className="flex-1 min-w-0">
          <p className="font-display font-extrabold text-ink text-[17px]">{lang === "kk" ? "Күнделікті мақсат" : "Daily goal"}</p>
          <p className="text-sm text-ink-2">
            {sessionXp >= dailyGoal
              ? (lang === "kk" ? "Орындалды! Жарайсың." : "Done for today. Nice work!")
              : `${dailyGoal - sessionXp} XP ${lang === "kk" ? "қалды" : "to go"}`}
          </p>
        </div>
      </div>}

      {/* The teacher's assignments come first: they have a due date. */}
      {assignments}
      {/* Stage 4: the level check is offered up front only before any progress; later it lives in More. */}
      {(!v2 || progress.size === 0) && placement}

      {/* Continue card: only once there is progress, otherwise the first island is the start */}
      {!v2 && progress.size > 0 && (
      <button
        onClick={() => (current?.step === "quiz" ? onStartQuiz(featured.id) : onStartRead(featured.id, featuredLevel?.id))}
        className="group relative w-full text-left rounded-[28px] overflow-hidden night-sky lift active:scale-[0.99] transition-transform"
      >
        <StoryCover id={featured.id} className="absolute top-4 right-4 w-24 h-24 rounded-[20px] rotate-3" />
        <OrnamentBand className="absolute top-3 inset-x-0 h-3 w-full text-white/15" />
        <div className="relative p-5 pt-[124px]">
          <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-white/15 backdrop-blur text-white text-xs font-bold">
            <BookOpen size={13} /> {featuredLevel ? `${featuredLevel.id} · ${lang === "kk" ? featuredLevel.kkTitle : featuredLevel.title}` : current?.step === "quiz" ? t.takeQuiz : lang === "kk" ? featured.sceneLabelKk : displayTitle(featured.sceneLabel)}
          </span>
          <h2 className="font-display font-black text-white text-2xl leading-tight mt-3">{displayTitle(featured.title)}</h2>
          <p className="text-white/75 text-sm mt-1.5 line-clamp-2">{featured.storyDesc[lang as "en" | "kk"] || featured.storyDesc.en}</p>
          <span className="btn btn-sun btn-sm mt-4 pointer-events-none">
            <Play size={15} className="fill-ink" /> {lang === "kk" ? "Жалғастыру" : "Continue"}
          </span>
        </div>
      </button>
      )}

      {/* R4: the research build keeps the core loop only. */}
      {!RESEARCH_MODE && (
        <details className="group card p-0 overflow-hidden">
          <summary className="list-none cursor-pointer min-h-[56px] px-4 py-3 flex items-center justify-between gap-3 font-display font-extrabold text-[17px] text-ink">
            <span aria-hidden="true" className="w-11 h-11 rounded-full overflow-hidden ring-2 ring-sun ring-offset-2 ring-offset-card shrink-0"><ShoqanFace label="" /></span>
            <span className="flex-1 min-w-0">
              {lang === "kk" ? "Тағы" : "More"}
              <span className="block font-body font-normal text-[14px] text-ink-2">{lang === "kk" ? "Шоқанның кеңесі, апта сөздері, мақалдар" : "Shoqan's tip, words of the week, proverbs"}</span>
            </span>
            <span aria-hidden="true" className="text-ink-3 transition-transform group-open:rotate-90">›</span>
          </summary>
          <div className="space-y-6 p-4 pt-0">
            {/* Shoqan's tip of the day (in More since stage 4) */}
            {!RESEARCH_MODE && <div key={tipIdx} className="card p-4 flex items-start gap-3.5 animate-pop-in">
              <button type="button" onClick={() => setTipIdx((i) => (i + 1) % SHOQAN_TIPS.length)} aria-label={lang === "kk" ? "Шоқанның келесі кеңесі" : "Shoqan's next tip"}
                className="w-14 h-14 rounded-full overflow-hidden ring-2 ring-sun ring-offset-2 ring-offset-card shrink-0 transition-transform duration-150 active:scale-95"><ShoqanFace label="" /></button>
              <div className="min-w-0 flex-1">
                <p className="eyebrow">{lang === "kk" ? "Шоқанның кеңесі" : "Shoqan's tip"}</p>
                <p className="text-[15px] text-ink mt-1 leading-snug">{tip[lang === "kk" ? "kk" : "en"]}</p>
                <button
                  onClick={() => window.dispatchEvent(new CustomEvent("shoqan:open", { detail: tip.ask }))}
                  className="mt-2 min-h-[44px] -mb-2 text-[15px] font-semibold text-sky-ink"
                >
                  {lang === "kk" ? "Шоқаннан сұра ›" : "Ask Shoqan ›"}
                </button>
              </div>
            </div>}
            {v2 && progress.size > 0 && placement}
            {!RESEARCH_MODE && <WeekWordsCard lang={lang} userId={userId} progress={progress} onReward={onReward} />}
            {!RESEARCH_MODE && <MaqalCard lang={lang} userId={userId} onReward={onReward} />}
            {!RESEARCH_MODE && <LegendDeckEntry lang={lang} userId={userId} onOpen={onOpenCards} />}
            {!RESEARCH_MODE && <CouncilCard lang={lang} userId={userId} progress={progress} onReward={onReward} />}
          </div>
        </details>
      )}

      {v2 && (
        <h2 className="heading-orn font-display font-black text-[24px] text-ink pt-4">{lang === "kk" ? "Ертегілер жолы" : "Your path"}</h2>
      )}

      {/* Caravan path: one unit per story, islands are CEFR levels */}
      {STORIES.map((story, si) => {
        const unit = UNIT_COLORS[si % UNIT_COLORS.length];
        const isDone = (step: string) => progress.has(`${story.id}:${step}`);
        const isCurrent = (step: string) => current?.story.id === story.id && current?.step === step;
        const doneCount = [...LEVEL_DETAILS.map((l) => l.id), "quiz"].filter(isDone).length;
        const open = openUnit === story.id;
        const panelId = `unit-${story.id}`;
        return (
          <section key={story.id} className={open ? "space-y-6" : ""}>
            <h2>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenUnit(open ? null : story.id)}
                className={`relative w-full text-left rounded-[20px] ${unit.bg} ${open ? unit.edge : ""} text-white overflow-hidden ${open ? "px-5 pt-[96px] pb-4" : "pl-[68px] pr-4 py-3"}`}
              >
                {/* The tale's own scene: a banner over the open unit, a small cover beside a closed one. */}
                {open ? (
                  <span aria-hidden="true" className="absolute inset-0">
                    <StoryCover id={story.id} wide className="absolute inset-x-0 top-0 w-full h-[150px]" />
                    <span className="absolute inset-0 bg-linear-to-b from-transparent via-night/55 to-night" />
                  </span>
                ) : (
                  <StoryCover id={story.id} className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-[12px]" />
                )}
                {open && <OrnamentBand className="absolute -bottom-0.5 inset-x-0 h-4 w-full text-white/20" />}
                <span className="relative eyebrow block !text-sun">{lang === "kk" ? `${si + 1}-бөлім` : `Unit ${si + 1}`}</span>
                <span className="relative flex items-center justify-between gap-3">
                  <span className={`font-serif font-bold leading-tight [font-variant-numeric:lining-nums] ${open ? "text-[22px]" : "text-[19px]"}`}>{displayTitle(story.title)}</span>
                  <span className="flex items-center gap-2 shrink-0">
                    <span className="text-sm font-semibold tabular-nums bg-white/15 rounded-full px-3 h-7 flex items-center">{doneCount}/{LEVEL_DETAILS.length + 1}</span>
                    <ChevronDown size={18} aria-hidden="true" className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
                  </span>
                </span>
              </button>
            </h2>

            {open && <div id={panelId} className="flex flex-col items-center gap-6 pb-2 animate-pop-in">
              {LEVEL_DETAILS.map((lvl, li) => {
                const c = LEVEL_COLORS[lvl.id];
                return (
                  <PathIsland
                    key={lvl.id}
                    label={lvl.id}
                    caption={lang === "kk" ? lvl.kkTitle : lvl.title}
                    color={`${c.bg} ${c.fg}`}
                    edge={c.island}
                    x={PATH_OFFSETS[li % PATH_OFFSETS.length]}
                    prop={PATH_PROPS[(si + li) % PATH_PROPS.length]}
                    highlight={isCurrent(lvl.id)}
                    bubble={progress.size === 0 && isCurrent(lvl.id) ? t.startReading : undefined}
                    done={isDone(lvl.id)}
                    onClick={() => onStartRead(story.id, lvl.id)}
                    ariaLabel={`${displayTitle(story.title)}: ${lvl.id} ${lvl.title}`}
                  />
                );
              })}
              <PathIsland
                caption={t.takeQuiz}
                color="bg-sun"
                edge="lift"
                x={PATH_OFFSETS[5]}
                onClick={() => onStartQuiz(story.id)}
                highlight={isCurrent("quiz")}
                done={isDone("quiz")}
                ariaLabel={`${t.takeQuiz}: ${displayTitle(story.title)}`}
              >
                <Trophy size={30} strokeWidth={2.6} className="text-ink" />
              </PathIsland>
            </div>}
          </section>
        );
      })}

      {comingSoon > 0 && (
        <div className="flex flex-col items-center gap-3 pt-2 pb-4">
          <div className="w-[88px] h-[76px] rounded-[22px] bg-sand-3 flex items-center justify-center text-ink-3">
            <Tumar className="w-10 h-10" strokeWidth={3} />
          </div>
          <p className="text-sm text-ink-3 font-semibold pt-1">
            {lang === "kk" ? `Тағы ${comingSoon} аңыз жақында` : `${comingSoon} more tales coming soon`}
          </p>
        </div>
      )}
    </div>
  );
}
