import React, { useState, useRef, useEffect } from "react";
import ShoqanFace from "./ShoqanFace";
import { Send } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useLang } from "../lang";
import { CloseButton } from "./UIHelpers";
import { useEscape } from "../utils/useEscape";
import { useDialogFocus } from "../utils/useDialogFocus";
import { apiUrl } from "../lib/api";
import { SHOQAN_DAILY_CHAT_LIMIT } from "../research/params";
import { track } from "../utils/events";

/** What another screen may pass when it opens the chat. */
export type ShoqanOpenDetail = string | { draft: string; hintStep?: number; level?: string };

export const ShoqanChat = ({ hidden = false, lowered = false }: { hidden?: boolean; lowered?: boolean }) => {
  const kk = useLang() === "kk";
  const tr = (kkText: string, enText: string) => (kk ? kkText : enText);
  const [open, setOpen] = useState(false);
  useEscape(open, () => setOpen(false));
  const chatRef = useDialogFocus<HTMLDivElement>(open);
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; content: string }[]>(() => [
    { role: "assistant", content: kk
      ? "Сәлем! Мен Шоқанмын 👋 Ағылшын тілі, қазақ тілі немесе Ertegi English туралы сұра."
      : "Sälem! I'm Shoqan 👋 Ask me about English, Kazakh, or how to use Ertegi English." },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const BUBBLE_SIZE = 64;
  const clampPos = (x: number, y: number) => {
    const margin = 8;
    const maxX = window.innerWidth - BUBBLE_SIZE - margin;
    const maxY = window.innerHeight - BUBBLE_SIZE - margin;
    return { x: Math.min(Math.max(margin, x), maxX), y: Math.min(Math.max(margin, y), maxY) };
  };
  // Desktop only: the bubble can be dragged, and where it was left is kept.
  // A position saved on a wider window is pulled back inside this one.
  const [pos, setPos] = useState(() => {
    const fallback = { x: window.innerWidth - BUBBLE_SIZE - 24, y: window.innerHeight - BUBBLE_SIZE - 24 };
    try {
      const saved: unknown = JSON.parse(localStorage.getItem("shoqan_bubble_pos") || "null");
      if (saved && typeof saved === "object" && Number.isFinite((saved as { x: number }).x) && Number.isFinite((saved as { y: number }).y)) {
        return clampPos((saved as { x: number }).x, (saved as { y: number }).y);
      }
    } catch { /* storage blocked */ }
    return clampPos(fallback.x, fallback.y);
  });
  const dragRef = useRef({ dragging: false, moved: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  // On a phone the bubble sits in a fixed spot above the tab bar and steps
  // aside while the page scrolls down, so it never covers what is being read;
  // scrolling up brings it back.
  const [phone, setPhone] = useState(() => window.matchMedia("(max-width: 767px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const onChange = () => setPhone(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  const [tucked, setTucked] = useState(false);
  useEffect(() => {
    if (!phone) return;
    const last = new WeakMap<Element, number>();
    const onScroll = (e: Event) => {
      const el = e.target instanceof Element ? e.target : document.scrollingElement;
      if (!el) return;
      const y = el.scrollTop;
      const prev = last.get(el) ?? y;
      last.set(el, y);
      if (y > prev + 6 && y > 80) setTucked(true);
      else if (y < prev - 6 || y <= 80) setTucked(false);
    };
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => document.removeEventListener("scroll", onScroll, { capture: true });
  }, [phone]);

  // For the learning events: where the chat was opened from, and the question
  // another screen prepared (only whether it was sent as is, never its text).
  const openedFrom = useRef<"bubble" | "prompt" | "event">("bubble");
  const draftRef = useRef("");
  useEffect(() => {
    if (!open) return;
    track("shoqan_open", { result: { from: openedFrom.current } });
    openedFrom.current = "bubble";
  }, [open]);

  // Help from the quiz: the ladder step and the text's level, sent with every
  // message until the chat is closed (docs §3.8, I2).
  const helpRef = useRef<{ hintStep?: number; level?: string }>({});
  useEffect(() => { if (!open) helpRef.current = {}; }, [open]);

  // Other screens open the chat with a "shoqan:open" event, optionally with a
  // draft question, or with { draft, hintStep, level } from the quiz.
  useEffect(() => {
    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent<ShoqanOpenDetail | undefined>).detail;
      const draft = typeof detail === "string" ? detail : detail?.draft;
      helpRef.current = typeof detail === "object" && detail ? { hintStep: detail.hintStep, level: detail.level } : {};
      if (draft) setInput(draft);
      openedFrom.current = draft ? "prompt" : "event";
      draftRef.current = draft ? draft.trim() : "";
      setOpen(true);
    };
    window.addEventListener("shoqan:open", onOpen);
    return () => window.removeEventListener("shoqan:open", onOpen);
  }, []);

  useEffect(() => {
    const onResize = () => setPos((p: { x: number; y: number }) => clampPos(p.x, p.y));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    dragRef.current = { dragging: true, moved: false, startX: e.clientX, startY: e.clientY, origX: pos.x, origY: pos.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragRef.current.dragging) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragRef.current.moved = true;
    setPos(clampPos(dragRef.current.origX + dx, dragRef.current.origY + dy));
  };

  const handlePointerUp = () => {
    if (!dragRef.current.dragging) return;
    dragRef.current.dragging = false;
    if (dragRef.current.moved) {
      try {
        localStorage.setItem("shoqan_bubble_pos", JSON.stringify(pos));
      } catch {}
    } else {
      setOpen(true);
    }
  };

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || sending) return;

    const nextMessages = [...messages, { role: "user" as const, content: text }];
    // Only the fact and the length: what the learner wrote is never logged.
    track("shoqan_message", {
      result: {
        chars: text.length, words: (text.match(/[\p{L}']+/gu) ?? []).length,
        turn: nextMessages.filter((m) => m.role === "user").length, prepared: !!draftRef.current && text === draftRef.current,
        // Step of the help ladder asked from the quiz; 0 — not quiz help.
        hint_step: helpRef.current.hintStep ?? 0,
      },
    });
    draftRef.current = "";
    setMessages(nextMessages);
    setInput("");
    setChatError(null);
    setSending(true);

    let status = 0;
    try {
      const { data: { session: s } } = await supabase.auth.getSession();
      const res = await fetch(apiUrl("/api/shoqan"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${s?.access_token ?? ""}`,
        },
        // The server reads only the last 16 messages.
        body: JSON.stringify({ messages: nextMessages.slice(-16), kind: "chat", hint_step: helpRef.current.hintStep, level: helpRef.current.level }),
        // The server gives up within 60 s; past this the chat stops waiting.
        signal: AbortSignal.timeout(65000),
      });
      status = res.status;
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Request failed");
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    } catch (err) {
      if (err instanceof DOMException && err.name === "TimeoutError") status = 504;
      console.warn("[shoqan]", status, err);
      // Say what went wrong where the learner can act on it; the code in
      // brackets lets a screenshot show the exact server answer.
      setChatError(
        status === 429 ? tr(`Бүгінгі ${SHOQAN_DAILY_CHAT_LIMIT} сұрақ бітті. Ертең қайта сұра.`, `That's today's ${SHOQAN_DAILY_CHAT_LIMIT} questions. Ask again tomorrow.`)
        : status === 401 ? tr("Кіру уақыты бітті. Профильден шығып, қайта кір.", "Your sign-in has expired. Sign out and sign in again.")
        : tr(`Шоқан қазір жауап бере алмады. Біраздан соң қайта байқап көр.${status ? ` (${status})` : ""}`, `Shoqan couldn't respond just now — try again in a moment.${status ? ` (${status})` : ""}`),
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <button
        {...(phone
          ? { onClick: () => setOpen(true) }
          : {
              onPointerDown: handlePointerDown,
              onPointerMove: handlePointerMove,
              onPointerUp: handlePointerUp,
              onPointerCancel: handlePointerUp,
              // Keyboard (Enter/Space) clicks have detail 0; pointer taps are handled on pointer-up.
              onClick: (e: React.MouseEvent) => { if (e.detail === 0) setOpen(true); },
            })}
        onFocus={() => setTucked(false)}
        aria-label={tr("Шоқаннан сұра", "Ask Shoqan")}
        aria-hidden={hidden || undefined}
        tabIndex={hidden ? -1 : undefined}
        style={phone
          ? { right: "calc(env(safe-area-inset-right) + 12px)", bottom: `calc(max(env(safe-area-inset-bottom), 8px) + ${lowered ? 12 : 74}px)` }
          : { left: pos.x, top: pos.y }}
        // Below the dialogs (z-60 and up), above the tab bar (z-30).
        className={`fixed z-[55] rounded-full overflow-hidden border-[3px] border-card ring-2 ring-sun shadow-[0_10px_24px_-8px_rgb(var(--shadow-rgb)/0.45)] transition-transform duration-200 ${
          phone ? "w-14 h-14" : "w-16 h-16 touch-none cursor-grab active:cursor-grabbing"
        } ${open || hidden || (phone && tucked) ? "scale-0 pointer-events-none" : "scale-100"}`}
        title={phone ? undefined : tr("Шоқаннан сұра: жылжыту үшін сүйре, ашу үшін бас", "Ask Shoqan — drag to move, tap to open")}
      >
        <div className="w-full h-full pointer-events-none"><ShoqanFace /></div>
      </button>

      {open && (
        <div className="fixed inset-0 z-[75] bg-ink/35 backdrop-blur-[2px] flex items-end sm:items-center justify-center" role="dialog" aria-modal="true" aria-label={tr("Шоқанмен сөйлесу", "Chat with Shoqan")} onClick={() => setOpen(false)}>
          <div ref={chatRef} onClick={(e) => e.stopPropagation()} className="outline-none w-full max-w-[480px] mb-0 max-h-[85dvh] h-[75dvh] bg-sand flex flex-col rounded-t-[28px] sm:rounded-[28px] overflow-hidden shadow-2xl animate-sheet-up sm:animate-pop-in">
            <div className="flex items-center justify-between px-4 py-3 bg-card border-b border-line">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full overflow-hidden ring-2 ring-sun shrink-0">
                  <ShoqanFace label={tr("Шоқан", "Shoqan")} />
                </div>
                <div>
                  <p className="font-display text-[17px] font-black text-ink leading-tight">{tr("Шоқан", "Shoqan")}</p>
                  <p className="text-xs text-ink-2">{tr("Ағылшын және қазақ тілі көмекшісі", "English & Kazakh helper")}</p>
                  {/* Required for products where minors talk to Claude: say it is an AI. Kazakh text is a draft for the owner to check. */}
                  <p className="text-xs text-ink-2" data-testid="shoqan-ai-notice">{tr("Мен — жасанды интеллект, адам емес. Жеке деректеріңді жазба.", "I'm an AI, not a person. Don't share personal details.")}</p>
                </div>
              </div>
              <CloseButton onClick={() => setOpen(false)} />
            </div>

            <div ref={scrollRef} role="log" aria-live="polite" aria-relevant="additions" className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[80%] px-3.5 py-2.5 text-[15px] leading-relaxed rounded-[20px] ${
                      m.role === "user"
                        ? "bg-sky-deep text-white rounded-br-md"
                        : "bg-card text-ink border border-line rounded-bl-md"
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))}
              {sending && (
                <div className="flex justify-start">
                  <div className="bg-card border border-line px-3.5 py-2.5 rounded-[20px] text-sm text-ink-2 italic">
                    {tr("Шоқан ойланып жатыр...", "Shoqan is thinking...")}
                  </div>
                </div>
              )}
              {chatError && <p role="alert" className="text-sm text-rose-ink text-center">{chatError}</p>}
            </div>

            <div className="p-3 bg-card border-t border-line flex items-center gap-2 pb-[max(env(safe-area-inset-bottom),12px)]">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSend();
                }}
                aria-label={tr("Шоқанға сұрақ", "Message Shoqan")}
                placeholder={tr("Ағылшын, қазақ тілі немесе қосымша туралы сұра...", "Ask about English, Kazakh, or the app...")}
                className="field !min-h-[44px] !rounded-full"
              />
              <button
                onClick={handleSend}
                disabled={sending || !input.trim()}
                aria-label={tr("Жіберу", "Send")}
                className="w-11 h-11 shrink-0 rounded-full bg-sky-deep disabled:bg-sand-3 disabled:text-ink-3 text-white flex items-center justify-center"
              >
                <Send size={15} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
