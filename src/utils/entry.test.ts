import { beforeEach, describe, expect, it } from "vitest";
import { clearJoinIntent, hasStoredSession, markWelcomed, peekJoinIntent, setJoinIntent, shouldWelcome, WELCOME_GAP_MS } from "./entry";
import { nextPathStep } from "./nextStep";

class MemoryStorage {
  private m = new Map<string, string>();
  get length() { return this.m.size; }
  key(i: number) { return [...this.m.keys()][i] ?? null; }
  getItem(k: string) { return this.m.get(k) ?? null; }
  setItem(k: string, v: string) { this.m.set(k, String(v)); }
  removeItem(k: string) { this.m.delete(k); }
  clear() { this.m.clear(); }
}
beforeEach(() => { (globalThis as { localStorage: unknown }).localStorage = new MemoryStorage(); });

describe("entry flow helpers", () => {
  it("sees a saved Supabase sign-in, and only that", () => {
    expect(hasStoredSession()).toBe(false);
    localStorage.setItem("ertegi_lang", "kk");
    expect(hasStoredSession()).toBe(false);
    localStorage.setItem("sb-abc-auth-token", "{}");
    expect(hasStoredSession()).toBe(true);
  });

  it("remembers the class-code intent through sign-up", () => {
    expect(peekJoinIntent()).toBe(false);
    setJoinIntent();
    expect(peekJoinIntent()).toBe(true);
    clearJoinIntent();
    expect(peekJoinIntent()).toBe(false);
  });

  it("welcomes once, then not again for three hours", () => {
    const t0 = 1_800_000_000_000;
    expect(shouldWelcome("u1", t0)).toBe(true);
    markWelcomed("u1", t0);
    expect(shouldWelcome("u1", t0 + 60_000)).toBe(false);
    expect(shouldWelcome("u1", t0 + WELCOME_GAP_MS)).toBe(true);
    expect(shouldWelcome("u2", t0 + 60_000)).toBe(true);
  });

  it("the next step: the first tale at A1 for a new learner, then the next unfinished one", () => {
    const fresh = nextPathStep(new Set());
    expect(fresh.level?.id).toBe("A1");
    expect(fresh.isQuiz).toBe(false);
    const after = nextPathStep(new Set([`${fresh.story.id}:A1`]));
    expect(after.story.id).toBe(fresh.story.id);
    expect(after.level?.id).toBe("A2");
  });
});
