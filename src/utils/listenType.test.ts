import { describe, expect, it } from "vitest";
import { EXCLUDED_UNTIL_DELAYED_TEST } from "../data/wordbank/config";
import { check, firstLetterHint, isExcluded, LISTEN_LEVELS, listenItems, MAX_WORDS, shuffled, wordsOf } from "./listenType";

describe("listen & type", () => {
  it("splits typed text into words, keeping inner apostrophes", () => {
    expect(wordsOf("He doesn't run, he walks!")).toEqual(["He", "doesn't", "run", "he", "walks"]);
    expect(wordsOf("Aldar Köse’s coat")).toEqual(["Aldar", "Köse's", "coat"]);
  });

  it("has enough short sentences at every level", () => {
    for (const level of LISTEN_LEVELS) {
      const items = listenItems(level);
      expect(items.length, level).toBeGreaterThanOrEqual(20);
      for (const it of items) {
        expect(it.words.length).toBeLessThanOrEqual(MAX_WORDS[level]);
        expect(it.words.length).toBeGreaterThanOrEqual(3);
        expect(it.text).not.toMatch(/["“”]/);
      }
    }
  });

  it("never uses a study target word before the delayed test", () => {
    for (const level of LISTEN_LEVELS) {
      for (const it of listenItems(level)) {
        for (const w of it.words) expect(EXCLUDED_UNTIL_DELAYED_TEST, `${it.id}: ${w}`).not.toContain(w.toLowerCase());
      }
    }
    expect(isExcluded("Camels")).toBe(true);
    expect(isExcluded("villages")).toBe(true);
    expect(isExcluded("coat")).toBe(false);
  });

  it("checks word by word, ignoring case and punctuation", () => {
    const target = ["He", "has", "no", "coat"];
    expect(check(target, "he has no coat")).toEqual({ marks: ["right", "right", "right", "right"], done: true });
    expect(check(target, "He has a")).toEqual({ marks: ["right", "right", "wrong", "empty"], done: false });
    expect(check(target, "he has no coat today").done).toBe(false);
    expect(check(["Köse"], "kose").done).toBe(true);
  });

  it("the hint gives the first letter of the first word that is not right", () => {
    expect(firstLetterHint(["He", "has", "no", "coat"], "he has")).toBe("he has n");
    expect(firstLetterHint(["He", "has", "no", "coat"], "he hss")).toBe("he h");
    expect(firstLetterHint(["He"], "he")).toBe("he");
  });

  it("shuffles the same way for the same seed and keeps every item", () => {
    const a = [1, 2, 3, 4, 5, 6];
    expect(shuffled(a, 7)).toEqual(shuffled(a, 7));
    expect([...shuffled(a, 7)].sort()).toEqual(a);
  });
});
