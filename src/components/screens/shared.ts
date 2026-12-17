import { createContext } from "react";
import { useLang } from "../../lang";
import type { DICT } from "../../dict";

/** Interface strings for one language. */
export type UiText = (typeof DICT)["kk"];

/* Picks the Kazakh or English UI string for the current language. */
export function useTr() {
  const kk = useLang() === "kk";
  return (kkText: string, enText: string) => (kk ? kkText : enText);
}

/** true when the word bank has its own tab in the navigation (five-tab learner app):
    the Words switcher then leaves it out instead of showing it twice. */
export const BankInNavContext = createContext(false);

// fg: label colour on the fill. White on gold (B1) is about 2:1, so B1 uses ink (stage 3, WCAG AA).
export const LEVEL_COLORS: Record<string, { bg: string; edge: string; island: string; soft: string; fg: string }> = {
  A1: { bg: "bg-jade-deep", edge: "lift", island: "lift", soft: "text-jade-deep", fg: "text-white" },
  A2: { bg: "bg-sky-deep", edge: "lift", island: "lift", soft: "text-sky-deep", fg: "text-white" },
  B1: { bg: "bg-sun", edge: "lift", island: "lift", soft: "text-sun-deep", fg: "text-ink" },
  B2: { bg: "bg-felt", edge: "lift", island: "lift", soft: "text-felt-deep", fg: "text-white" },
  C1: { bg: "bg-night", edge: "lift", island: "lift", soft: "text-night", fg: "text-white" },
};
