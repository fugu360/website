import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, MessageCircle, RotateCcw, Sparkles, X } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { portraitSrc } from "@/data/homeContent";

type Msg = { role: "user" | "assistant"; content: string };

const STORAGE_KEY = "portfolio-chat";
const MAX_TURNS = 8; // user questions per conversation; keeps requests small

const copy = {
  de: {
    open: "Frag mich",
    title: "Benjamin (KI)",
    subtitle: "KI, die in meinem Namen antwortet",
    welcome: "Hallo, ich bin Benjamin, bzw. eine KI, die mit meinen eigenen Angaben in meinem Namen antwortet. Frag mich zu Studium, Erfahrung, Projekten oder wann ich verfügbar bin.",
    placeholder: "Deine Frage …",
    send: "Senden",
    close: "Chat schliessen",
    reset: "Neues Gespräch",
    suggestions: ["Ab wann bist du verfügbar?", "Was machst du heute beruflich?", "Worum geht es in deiner Masterarbeit?", "Welche Programmiersprachen kannst du?"],
    note: "KI-Antworten können ungenau sein. Für Verbindliches schreib mir eine E-Mail.",
    limit: "Dieses Gespräch ist am Limit. Starte ein neues oder schreib mir direkt.",
    offline: "Der Chat ist gerade nicht erreichbar. Schreib mir gerne direkt.",
  },
  en: {
    open: "Ask me",
    title: "Benjamin (AI)",
    subtitle: "An AI answering in my name",
    welcome: "Hi, I'm Benjamin, or rather an AI answering in my name from my own notes. Ask me about my studies, experience, projects or when I'm available.",
    placeholder: "Your question …",
    send: "Send",
    close: "Close chat",
    reset: "New conversation",
    suggestions: ["When are you available?", "What do you do today?", "What is your master's thesis about?", "Which programming languages do you use?"],
    note: "AI answers can be inaccurate. For anything binding, email me.",
    limit: "This conversation has reached its limit. Start a new one or contact me directly.",
    offline: "The chat is not available right now. Feel free to contact me directly.",
  },
};

// Tiny, safe Markdown subset: paragraphs, "- " lists, **bold**, [text](url).
const inline = (text: string, keyBase: string): ReactNode[] => {
  const parts: ReactNode[] = [];
  const re = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const key = `${keyBase}-${i++}`;
    if (m[1]) parts.push(<strong key={key}>{m[1]}</strong>);
    else {
      const href = m[3];
      const cls = "font-medium text-accent underline underline-offset-2";
      if (href.startsWith("/")) parts.push(<Link key={key} to={href} className={cls}>{m[2]}</Link>);
      else if (/^(https?:|mailto:)/.test(href)) parts.push(<a key={key} href={href} target="_blank" rel="noreferrer" className={cls}>{m[2]}</a>);
      else parts.push(m[2]);
    }
    last = re.lastIndex;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
};

const Markdown = ({ text }: { text: string }) => {
  // Group lines into paragraphs and lists; a list may follow a sentence without a blank line.
  const groups: { list: boolean; lines: string[] }[] = [];
  for (const raw of text.trim().split("\n")) {
    const isItem = /^\s*[-*•] /.test(raw);
    if (!raw.trim()) {
      groups.push({ list: false, lines: [] });
      continue;
    }
    const last = groups[groups.length - 1];
    if (last && last.list === isItem && (isItem || last.lines.length)) last.lines.push(isItem ? raw.replace(/^\s*[-*•] /, "") : raw);
    else groups.push({ list: isItem, lines: [isItem ? raw.replace(/^\s*[-*•] /, "") : raw] });
  }
  return (
    <>
      {groups
        .filter((g) => g.lines.length)
        .map((g, b) =>
          g.list ? (
            <ul key={b} className="my-1.5 list-disc space-y-1 pl-4">
              {g.lines.map((l, i) => (
                <li key={i}>{inline(l, `${b}-${i}`)}</li>
              ))}
            </ul>
          ) : (
            <p key={b} className="my-1.5 first:mt-0 last:mb-0">
              {g.lines.map((l, i) => (
                <span key={i}>
                  {i > 0 && <br />}
                  {inline(l, `${b}-${i}`)}
                </span>
              ))}
            </p>
          ),
        )}
    </>
  );
};

const ChatWidget = () => {
  const { pathname } = useLocation();
  const { lang } = useLanguage();
  const t = copy[lang];
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>(() => {
    try {
      return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "[]");
    } catch {
      return [];
    }
  });
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!busy) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  }, [messages, busy]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => () => abortRef.current?.abort(), []);

  if (pathname.startsWith("/sbb")) return null;

  const userTurns = messages.filter((m) => m.role === "user").length;
  const atLimit = userTurns >= MAX_TURNS;

  const ask = async (question: string) => {
    const q = question.trim();
    if (!q || busy || atLimit) return;
    const history: Msg[] = [...messages.filter((m) => m.content.trim()), { role: "user", content: q }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    const controller = new AbortController();
    abortRef.current = controller;

    const setAnswer = (content: string) =>
      setMessages((prev) => [...prev.slice(0, -1), { role: "assistant", content }]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang, messages: history }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => null);
        setAnswer(data?.message ?? t.offline);
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let text = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        text += decoder.decode(value, { stream: true });
        setAnswer(text);
      }
      if (!text.trim()) setAnswer(t.offline);
    } catch (err) {
      if ((err as Error).name !== "AbortError") setAnswer(t.offline);
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    ask(input);
  };

  const reset = () => {
    abortRef.current?.abort();
    setMessages([]);
    setBusy(false);
    inputRef.current?.focus();
  };

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.button
            key="launcher"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            onClick={() => setOpen(true)}
            className="group fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-foreground p-2 min-[380px]:pr-4 text-sm font-medium text-background shadow-lg ring-1 ring-white/20 transition-colors hover:bg-accent sm:bottom-8 sm:right-8"
            aria-label={t.open}
          >
            <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-accent text-white transition-colors group-hover:bg-white/20">
              <MessageCircle size={16} />
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-foreground group-hover:ring-accent" />
            </span>
            <span className="hidden min-[380px]:inline">{t.open}</span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.section
            key="panel"
            role="dialog"
            aria-label={t.title}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed inset-x-3 bottom-3 z-50 flex h-[min(620px,calc(100dvh-1.5rem))] flex-col overflow-hidden rounded-[24px] border border-border bg-background shadow-2xl sm:inset-x-auto sm:bottom-8 sm:right-8 sm:w-[400px]"
          >
            <header className="flex items-center gap-3 border-b border-border bg-card px-4 py-3">
              <img src={encodeURI(portraitSrc)} alt="" className="h-10 w-10 rounded-full object-cover object-top" />
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg leading-tight">{t.title}</p>
                <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                  <Sparkles size={12} className="shrink-0 text-accent" />
                  {t.subtitle}
                </p>
              </div>
              {messages.length > 0 && (
                <button onClick={reset} className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground" aria-label={t.reset} title={t.reset}>
                  <RotateCcw size={16} />
                </button>
              )}
              <button onClick={() => setOpen(false)} className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground" aria-label={t.close}>
                <X size={18} />
              </button>
            </header>

            <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4 text-[14.5px] leading-relaxed" aria-live="polite">
              <div className="max-w-[88%] rounded-2xl rounded-tl-md bg-card px-3.5 py-2.5 ring-1 ring-border">{t.welcome}</div>

              {messages.length === 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {t.suggestions.map((s) => (
                    <button
                      key={s}
                      onClick={() => ask(s)}
                      className="rounded-full border border-border bg-background px-3 py-1.5 text-left text-[13px] text-foreground/80 transition-colors hover:border-accent hover:text-accent"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}

              {messages.map((m, i) =>
                m.role === "user" ? (
                  <div key={i} className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tr-md bg-foreground px-3.5 py-2.5 text-background">
                    {m.content}
                  </div>
                ) : (
                  <div key={i} className="max-w-[88%] rounded-2xl rounded-tl-md bg-card px-3.5 py-2.5 ring-1 ring-border">
                    {m.content ? (
                      <Markdown text={m.content} />
                    ) : (
                      <span className="flex gap-1 py-1.5" aria-label="…">
                        {[0, 1, 2].map((d) => (
                          <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground/60" style={{ animationDelay: `${d * 0.15}s` }} />
                        ))}
                      </span>
                    )}
                  </div>
                ),
              )}

              {atLimit && !busy && <p className="text-center text-xs text-muted-foreground">{t.limit}</p>}
            </div>

            <form onSubmit={onSubmit} className="border-t border-border bg-card px-3 pb-2 pt-3">
              <div className="flex items-end gap-2 rounded-2xl border border-border bg-background px-3 py-2 focus-within:border-accent">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value.slice(0, 800))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      ask(input);
                    }
                  }}
                  rows={1}
                  placeholder={t.placeholder}
                  disabled={atLimit}
                  className="max-h-28 flex-1 resize-none bg-transparent py-1 text-[16px] outline-none placeholder:text-muted-foreground sm:text-[14.5px]"
                />
                <button
                  type="submit"
                  disabled={busy || atLimit || !input.trim()}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-white transition-opacity disabled:opacity-35"
                  aria-label={t.send}
                >
                  <ArrowUp size={16} />
                </button>
              </div>
              <p className="px-1 pt-2 text-center text-[11px] text-muted-foreground">{t.note}</p>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
};

export default ChatWidget;
