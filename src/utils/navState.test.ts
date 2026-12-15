import { describe, expect, it } from "vitest";
import { allowedTabs, NAV_TTL_MS, sanitize } from "./navState";

const rules = { teacher: false, research: false, storyIds: ["aldar_kose", "alpamys"], levels: ["A1", "A2", "B1", "B2", "C1"] };
const now = 1_800_000_000_000;
const state = { tab: "read", story: "alpamys", level: "B1", words: "listen", practice: "speak", scroll: 640, at: now - 1000 };

describe("nav state", () => {
  it("brings back the screen, tale, level, mode and scroll", () => {
    expect(sanitize(state, rules, now)).toEqual({ tab: "read", story: "alpamys", level: "B1", words: "listen", practice: "speak", scroll: 640 });
  });

  it("forgets it after the time limit, or when the clock is odd", () => {
    expect(sanitize({ ...state, at: now - NAV_TTL_MS - 1 }, rules, now)).toBeNull();
    expect(sanitize({ ...state, at: now + 10 * 60_000 }, rules, now)).toBeNull();
    expect(sanitize({ ...state, at: undefined }, rules, now)).toBeNull();
  });

  it("drops what this build or user cannot open", () => {
    expect(sanitize({ ...state, tab: "teacher" }, rules, now)).toBeNull();
    expect(sanitize({ ...state, tab: "teacher" }, { ...rules, teacher: true }, now)?.tab).toBe("teacher");
    expect(sanitize({ ...state, tab: "test" }, rules, now)).toBeNull();
    const research = sanitize({ ...state, tab: "words" }, { ...rules, research: true }, now)!;
    expect(research.words).toBe("cards"); // no wordbank or listen & type in the research build
    expect(sanitize({ ...state, tab: "cards" }, { ...rules, research: true }, now)).toBeNull();
  });

  it("drops an unknown tale, and a level without a tale", () => {
    const s = sanitize({ ...state, story: "zzz" }, rules, now)!;
    expect(s.story).toBeNull();
    expect(s.level).toBeNull();
    expect(sanitize({ ...state, level: "D9" }, rules, now)!.level).toBeNull();
  });

  it("ignores junk", () => {
    expect(sanitize(null, rules, now)).toBeNull();
    expect(sanitize("home", rules, now)).toBeNull();
    expect(sanitize({ ...state, scroll: -5 }, rules, now)!.scroll).toBe(0);
  });

  it("lists the tabs of each build", () => {
    expect(allowedTabs({ teacher: false, research: true })).toContain("test");
    expect(allowedTabs({ teacher: false, research: false })).toContain("cards");
  });
});
