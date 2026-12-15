/* «Тыңда да жаз» / Listen & type (ordinary site only): the learner hears one
   sentence of a tale in the app's voice and types it. Pure functions here;
   the screen is src/components/ListenType.tsx.

   Sentences come from the tales at the learner's level and are short enough
   to hold in memory (MAX_WORDS). A sentence with a target word of the study
   is left out until the delayed test (EXCLUDED_UNTIL_DELAYED_TEST), so the
   drill never trains those words outside the protocol. */
import { STORIES } from "../constants";
import { splitSentences } from "../data/trailClaims";
import { EXCLUDED_UNTIL_DELAYED_TEST } from "../data/wordbank/config";

export const LISTEN_LEVELS = ["A1", "A2", "B1"] as const;
export type ListenLevel = (typeof LISTEN_LEVELS)[number];

/** Longest sentence per level, in words: dictation trains listening, not memory. */
export const MAX_WORDS: Record<ListenLevel, number> = { A1: 6, A2: 8, B1: 10 };
const MIN_WORDS = 3;

export interface ListenItem { id: string; storyId: string; level: ListenLevel; text: string; words: string[] }

/** Words of a sentence as the learner types them: letters, digits and inner apostrophes. */
export const wordsOf = (text: string): string[] =>
  (text.replace(/[’‘]/g, "'").match(/[A-Za-zÀ-ÖØ-öø-ÿ0-9]+(?:'[A-Za-z]+)?/g) ?? []);

const norm = (w: string) => w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/’/g, "'");

/** true when the word is a study target or a plain inflection of one (camels, villages, heroes). */
export function isExcluded(word: string, excluded: readonly string[] = EXCLUDED_UNTIL_DELAYED_TEST): boolean {
  const w = norm(word);
  return excluded.some((t) => w === t || w === `${t}s` || w === `${t}es` || w === `${t}d` || w === `${t}ed` || (t.endsWith("e") && w === `${t}d`));
}

/** Every usable sentence of the tales at one level. */
export function listenItems(level: ListenLevel, stories: { id: string; levels: Record<string, string> }[] = STORIES, excluded: readonly string[] = EXCLUDED_UNTIL_DELAYED_TEST): ListenItem[] {
  const out: ListenItem[] = [];
  for (const s of stories) {
    const text = s.levels[level];
    if (!text) continue;
    splitSentences(text).forEach((sentence, i) => {
      const clean = sentence.replace(/^["“”]+|["“”]+$/g, "").trim();
      const words = wordsOf(clean);
      if (words.length < MIN_WORDS || words.length > MAX_WORDS[level]) return;
      if (/["“”]/.test(clean)) return; // dialogue halves read badly on their own
      if (words.some((w) => isExcluded(w, excluded))) return;
      out.push({ id: `${s.id}:${level}:${i}`, storyId: s.id, level, text: clean, words });
    });
  }
  return out;
}

export type WordMark = "empty" | "right" | "wrong";

/** Compares what the learner typed with the sentence, word by word; case and punctuation do not count. */
export function check(target: string[], typed: string): { marks: WordMark[]; done: boolean } {
  const got = wordsOf(typed).map(norm);
  const marks = target.map((w, i): WordMark => (got[i] === undefined ? "empty" : got[i] === norm(w) ? "right" : "wrong"));
  return { marks, done: got.length === target.length && marks.every((m) => m === "right") };
}

/** Hint: the typed text plus the first letter of the first word that is not right yet. */
export function firstLetterHint(target: string[], typed: string): string {
  const got = wordsOf(typed);
  const { marks } = check(target, typed);
  const i = marks.findIndex((m) => m !== "right");
  if (i < 0) return typed;
  return [...got.slice(0, i), target[i][0]].join(" ");
}

/** A fixed shuffle (same order for the same seed), so a reload does not reshuffle the round. */
export function shuffled<T>(items: T[], seed: number): T[] {
  const a = items.slice();
  let x = seed || 1;
  for (let i = a.length - 1; i > 0; i--) {
    x = (x * 1103515245 + 12345) % 2147483648;
    const j = x % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
