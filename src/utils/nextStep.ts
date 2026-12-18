import { LEVEL_DETAILS } from "../constants";
import { APP_STORIES as STORIES } from "../research/stories";

/* The next step on the tales path: the first level (A1–C1) or quiz not yet finished, in order.
   Shared by the home screen's continue card and the welcome screen, so both start the same lesson. */
export function nextPathStep(progress: Set<string>) {
  const steps = STORIES.flatMap((s) => [...LEVEL_DETAILS.map((l) => ({ story: s, step: l.id as string })), { story: s, step: "quiz" }]);
  const current = steps.find((x) => !progress.has(`${x.story.id}:${x.step}`)) || null;
  const story = current?.story || STORIES[0];
  const level = current && current.step !== "quiz" ? LEVEL_DETAILS.find((l) => l.id === current.step) ?? null : null;
  return { current, story, level, isQuiz: current?.step === "quiz" };
}
