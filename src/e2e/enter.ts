import { fireEvent, screen, waitFor } from "@testing-library/react";

/* Entry-flow stage (18.12.2026): with a saved sign-in the app opens straight away, with no
   landing. A learner first sees the welcome screen (at most once every three hours on a
   device); «Басты бетке» goes on to the home screen. A teacher, or a learner welcomed
   recently, lands in the app directly. */
export async function enterApp() {
  await waitFor(() => {
    if (!screen.queryByRole("button", { name: "Басты бетке" }) && !screen.queryAllByRole("navigation").length) throw new Error("app not open yet");
  }, { timeout: 10_000 });
  const home = screen.queryByRole("button", { name: "Басты бетке" });
  if (home) fireEvent.click(home);
}
