/* Where the learner was: the screen, the tale and level, the practice mode and
   the scroll position. A reload (or reopening the app soon after) brings them
   back there instead of to Home. Kept in localStorage, not the URL: Supabase
   uses the URL hash for sign-in and password-reset tokens. Expires after
   NAV_TTL_MS so the app opened the next day starts at Home again. */

export interface NavState {
  tab: string;
  story: string | null;
  level: string | null;
  words: string;
  practice: "words" | "speak" | "quiz";
  scroll: number;
}

const KEY = "ertegi_nav_v1";
export const NAV_TTL_MS = 12 * 60 * 60 * 1000;

export interface NavRules {
  teacher: boolean;
  research: boolean;
  storyIds: readonly string[];
  levels: readonly string[];
}

/** The screens this build and this user can land on. */
export function allowedTabs({ teacher, research }: Pick<NavRules, "teacher" | "research">): string[] {
  const tabs = ["home", "read", "quiz", "words", "speak", "profile"];
  if (!research) tabs.push("cards");
  if (research) tabs.push("test");
  if (teacher) tabs.push("teacher");
  return tabs;
}

/** A stored state that still fits this build, or null. */
export function sanitize(raw: unknown, rules: NavRules, now = Date.now()): NavState | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.at !== "number" || now - r.at > NAV_TTL_MS || r.at > now + 60_000) return null;
  if (typeof r.tab !== "string" || !allowedTabs(rules).includes(r.tab)) return null;
  const story = typeof r.story === "string" && rules.storyIds.includes(r.story) ? r.story : null;
  const level = story && typeof r.level === "string" && rules.levels.includes(r.level) ? r.level : null;
  const wordModes = rules.research ? ["cards", "match"] : ["cards", "match", "bank", "listen"];
  const words = typeof r.words === "string" && wordModes.includes(r.words) ? r.words : "cards";
  const practice = r.practice === "speak" || r.practice === "quiz" ? r.practice : "words";
  const scroll = typeof r.scroll === "number" && r.scroll >= 0 && r.scroll < 100_000 ? Math.round(r.scroll) : 0;
  // The reader needs a tale; without one the tab shows the tale list, which is fine.
  return { tab: r.tab, story, level, words, practice, scroll };
}

export function loadNav(rules: NavRules): NavState | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? sanitize(JSON.parse(raw), rules) : null;
  } catch {
    return null;
  }
}

export function saveNav(state: NavState) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...state, at: Date.now() }));
  } catch {
    // storage full or blocked: nothing to keep
  }
}

export function clearNav() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}
