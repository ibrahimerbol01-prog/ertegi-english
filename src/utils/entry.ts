/* The way in (entry-flow stage, 18.12.2026): who is at the door decides the first screen.
   - hasStoredSession: a saved sign-in on this device, read before Supabase answers, so a
     returning learner never sees the visitors' landing flash by.
   - join intent: «Сынып коды бар ма? Қосылу» on the landing is remembered through sign-up,
     then the class-code sheet opens in the app (before, the code field was buried in the profile).
   - welcome: the «Сәлем!» screen with one big start button, at most once every few hours. */

export type AuthMode = "signin" | "signup" | "join";

export function hasStoredSession(): boolean {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i) || "";
      if (k.startsWith("sb-") && k.endsWith("-auth-token") && localStorage.getItem(k)) return true;
    }
  } catch { /* storage blocked */ }
  return false;
}

const JOIN = "ertegi_join_intent";
export function setJoinIntent() { try { localStorage.setItem(JOIN, "1"); } catch { /* storage blocked */ } }
export function peekJoinIntent(): boolean { try { return localStorage.getItem(JOIN) === "1"; } catch { return false; } }
export function clearJoinIntent() { try { localStorage.removeItem(JOIN); } catch { /* storage blocked */ } }

/** Hours between two welcome screens on one device: once per sitting, not on every reload. */
export const WELCOME_GAP_MS = 3 * 60 * 60 * 1000;
const welcomeKey = (userId: string) => `ertegi_welcome_${userId}`;

export function shouldWelcome(userId: string, now = Date.now()): boolean {
  try {
    const last = Number(localStorage.getItem(welcomeKey(userId)) || 0);
    return !last || now - last >= WELCOME_GAP_MS || last > now;
  } catch {
    return false;
  }
}
export function markWelcomed(userId: string, now = Date.now()) {
  try { localStorage.setItem(welcomeKey(userId), String(now)); } catch { /* storage blocked */ }
}
