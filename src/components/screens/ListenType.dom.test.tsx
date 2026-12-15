// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

/* «Тыңда да жаз»: hear a sentence of a tale, type it, check word by word. */
const fx = vi.hoisted(() => ({ play: vi.fn() }));
vi.mock("../../utils/voice", () => ({ safePlayVoice: fx.play, stopVoice: vi.fn() }));

const { ListenTypeScreen } = await import("./WordsScreens");
const { listenItems } = await import("../../utils/listenType");

afterEach(() => { cleanup(); fx.play.mockReset(); });

const input = () => screen.getByRole("textbox") as HTMLInputElement;
const current = () => {
  fireEvent.click(screen.getAllByRole("button", { name: /Тыңдау|Listen$/ })[0]);
  const text = fx.play.mock.calls.at(-1)![0] as string;
  return listenItems("A1").find((i) => i.text === text)!;
};

describe("Listen & type", () => {
  it("plays the sentence, at normal and slow speed", () => {
    render(<ListenTypeScreen startLevel="A1" />);
    current();
    expect(fx.play.mock.calls.at(-1)![2]).toBe(1);
    fireEvent.click(screen.getByRole("button", { name: /Баяу|slowly/ }));
    expect(fx.play.mock.calls.at(-1)![2]).toBeLessThan(1);
  });

  it("accepts the sentence without caring about case or punctuation", () => {
    render(<ListenTypeScreen startLevel="A1" />);
    const item = current();
    fireEvent.change(input(), { target: { value: item.words.join(" ").toLowerCase() } });
    fireEvent.click(screen.getByRole("button", { name: /Тексеру|Check/ }));
    expect(screen.getByRole("status").textContent).toContain(item.text);
  });

  it("gives a letter as a hint and offers the answer only after two checks", () => {
    render(<ListenTypeScreen startLevel="A1" />);
    const item = current();
    fireEvent.click(screen.getByRole("button", { name: /Әріп|Letter/ }));
    expect(input().value).toBe(item.words[0][0]);
    const checkBtn = screen.getByRole("button", { name: /Тексеру|Check/ });
    fireEvent.click(checkBtn);
    expect(screen.queryByRole("button", { name: /Жауабын көрсет|Show the answer/ })).toBeNull();
    fireEvent.click(checkBtn);
    fireEvent.click(screen.getByRole("button", { name: /Жауабын көрсет|Show the answer/ }));
    expect(document.body.textContent).toContain(item.text);
  });
});
