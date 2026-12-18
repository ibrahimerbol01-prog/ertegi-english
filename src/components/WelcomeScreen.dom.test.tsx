// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { WelcomeScreen } from "./WelcomeScreen";
import { DICT } from "../dict";

afterEach(cleanup);

const props = (over = {}) => ({
  name: "Айгерім Сейт", lang: "kk" as const, isNew: true, streak: 0, storyId: "aldar_kose",
  storyTitle: "Aldar Köse & the Rich Man's Coat", stepLabel: "A1 · Бастауыш",
  onStart: vi.fn(), onClose: vi.fn(), t: DICT.kk, ...over,
});

describe("WelcomeScreen", () => {
  it("a new learner: greets by first name, shows the first tale, and the big button starts it", () => {
    const p = props();
    render(<WelcomeScreen {...p} />);
    expect(screen.getByRole("dialog", { name: "Сәлем, Айгерім!" })).toBeTruthy();
    expect(screen.getByText("Бірінші ертегің дайын")).toBeTruthy();
    expect(screen.getByText("A1 · Бастауыш")).toBeTruthy();
    const start = screen.getByRole("button", { name: "Бастау" });
    expect(document.activeElement).toBe(screen.getByRole("dialog"));
    fireEvent.click(start);
    expect(p.onStart).toHaveBeenCalledOnce();
  });

  it("a returning learner: «Жалғастыру», the streak, and Escape or «Басты бетке» closes it", () => {
    const p = props({ isNew: false, streak: 4 });
    render(<WelcomeScreen {...p} />);
    expect(screen.getByText("Қайта қош келдің!")).toBeTruthy();
    expect(screen.getByText(/4 күн қатарынан/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Жалғастыру" })).toBeTruthy();
    fireEvent.keyDown(window, { key: "Escape" });
    fireEvent.click(screen.getByRole("button", { name: "Басты бетке" }));
    expect(p.onClose).toHaveBeenCalledTimes(2);
  });
});
