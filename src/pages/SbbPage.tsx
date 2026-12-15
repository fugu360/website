import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, animate, motion, useInView, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  Check,
  ChefHat,
  Crown,
  FileText,
  Linkedin,
  Mail,
  Megaphone,
  RotateCcw,
  Snowflake,
  TrainFront,
} from "lucide-react";
import {
  sbbContent,
  sbbEmail,
  sbbLinkedin,
  sbbPortraitSrc,
  type SbbContent,
  type SbbLang,
} from "@/data/sbbContent";
import { setSeo } from "@/lib/seo";

// Clean Swiss-railway look: white space, one strong red, light headlines ending with a full stop.
const RED = "#EB0000";
// Darker SBB red for small text on white or light grey (WCAG AA contrast).
const RED_TEXT = "#C60018";
const NAVY = "#2D327D";
const INK = "#212121";
const GREY = "#666666";
const LINE = "#DCDCDC";
const PAPER = "#F6F6F6";
const fontStack = '"Helvetica Neue", Helvetica, Arial, "Segoe UI", sans-serif';

const container = "mx-auto max-w-[1180px] px-5 md:px-10";

const H2 = ({ children }: { children: string }) => (
  <h2 className="text-[2rem] md:text-[2.75rem] font-light leading-tight tracking-tight">{children}</h2>
);

// ─── Split-flap text (departure board) ──────────────────────────────────────

const FLAP_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

const SplitFlap = ({ text, startDelay = 0, className = "" }: { text: string; startDelay?: number; className?: string }) => {
  const reduceMotion = useReducedMotion();
  const [shown, setShown] = useState(reduceMotion ? text : text.replace(/\S/g, " "));

  useEffect(() => {
    if (reduceMotion) {
      setShown(text);
      return;
    }
    let frame = -Math.round(startDelay / 50);
    const id = window.setInterval(() => {
      frame += 1;
      let settled = true;
      const next = text
        .split("")
        .map((char, index) => {
          if (char === " " || frame > 8 + index * 1.4) return char;
          settled = false;
          return frame < 0 ? " " : FLAP_CHARS[Math.floor(Math.random() * FLAP_CHARS.length)];
        })
        .join("");
      setShown(next);
      if (settled) window.clearInterval(id);
    }, 50);
    return () => window.clearInterval(id);
  }, [text, startDelay, reduceMotion]);

  return (
    <span className={`inline-flex flex-wrap gap-[2px] ${className}`} aria-label={text}>
      {shown.split("").map((char, index) =>
        text[index] === " " ? (
          <span key={index} className="w-[0.45em]" aria-hidden="true" />
        ) : (
          <span
            key={index}
            aria-hidden="true"
            className="relative inline-flex w-[0.82em] justify-center rounded-[2px] bg-black/35 py-[0.12em] font-mono font-bold leading-none text-white"
          >
            {char}
            <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/40" />
          </span>
        ),
      )}
    </span>
  );
};

const DepartureBoard = ({ t }: { t: SbbContent }) => (
  <div className="w-full max-w-[480px] overflow-hidden rounded-lg shadow-2xl" style={{ backgroundColor: NAVY }}>
    <div className="flex items-center justify-between border-b border-white/15 px-5 py-3">
      <span className="text-sm font-bold uppercase tracking-wide text-white">{t.board.heading}</span>
      <span className="flex items-center gap-2 text-xs text-white/70">
        <span className="h-2 w-2 animate-pulse rounded-full bg-[#4ADE80]" aria-hidden="true" />
        Bern
      </span>
    </div>
    <div className="px-5 py-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="mb-1.5 text-[11px] uppercase tracking-wider text-white/55">{t.board.columns[0]}</p>
          <SplitFlap text={t.board.time} className="text-[14px] sm:text-[16px]" />
        </div>
        <div className="text-right">
          <p className="mb-1.5 text-[11px] uppercase tracking-wider text-white/55">{t.board.columns[2]}</p>
          <span className="inline-flex h-9 w-9 items-center justify-center rounded bg-white text-lg font-bold" style={{ color: NAVY }}>
            {t.board.track}
          </span>
        </div>
      </div>
      <p className="mb-1.5 mt-5 text-[11px] uppercase tracking-wider text-white/55">{t.board.columns[1]}</p>
      <SplitFlap text={t.board.destination} startDelay={300} className="text-[14px] sm:text-[18px]" />
    </div>
    <p className="border-t border-white/10 px-5 py-3 text-xs text-white/75">{t.board.via}</p>
  </div>
);

// ─── Count-up number ────────────────────────────────────────────────────────

const CountUp = ({ value, decimals = 0, prefix = "", suffix = "" }: { value: number; decimals?: number; prefix?: string; suffix?: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [current, setCurrent] = useState(0);

  // Own observer per number: framer's shared useInView left some counters at 0 on mobile.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let controls: ReturnType<typeof animate> | undefined;
    let fallback: number | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        controls = animate(0, value, { duration: 1.3, ease: "easeOut", onUpdate: setCurrent });
        // If animation frames are throttled (background tab, power saving), still land on the real number.
        fallback = window.setTimeout(() => {
          controls?.stop();
          setCurrent(value);
        }, 1500);
      },
      { threshold: 0.5 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      controls?.stop();
      window.clearTimeout(fallback);
      setCurrent(value);
    };
  }, [value]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {current.toFixed(decimals)}
      {suffix}
    </span>
  );
};

// ─── Requirement check ──────────────────────────────────────────────────────

const RequirementCheck = ({ t }: { t: SbbContent }) => {
  const [checked, setChecked] = useState<boolean[]>(() => t.check.items.map(() => false));
  const [running, setRunning] = useState(false);
  const count = checked.filter(Boolean).length;
  const allDone = count === checked.length;

  const runCheck = () => {
    if (allDone) {
      setChecked(t.check.items.map(() => false));
      return;
    }
    setRunning(true);
    t.check.items.forEach((_, index) => {
      window.setTimeout(() => {
        setChecked((prev) => prev.map((value, i) => (i === index ? true : value)));
        if (index === t.check.items.length - 1) setRunning(false);
      }, 250 + index * 320);
    });
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-5">
        <button
          type="button"
          onClick={runCheck}
          disabled={running}
          className="inline-flex items-center gap-2 rounded-sm px-6 py-3 font-bold text-white transition-transform hover:scale-[1.03] disabled:opacity-70"
          style={{ backgroundColor: RED }}
        >
          {allDone ? <RotateCcw size={18} /> : <Check size={18} strokeWidth={3} />}
          {allDone ? t.check.reset : t.check.button}
        </button>
        <div className="flex min-w-[200px] flex-1 items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full" style={{ backgroundColor: LINE }}>
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: RED }}
              animate={{ width: `${(count / checked.length) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <span className="w-10 text-right font-bold tabular-nums">
            {count}/{checked.length}
          </span>
        </div>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {t.check.items.map((item, index) => {
          const isChecked = checked[index];
          return (
            <li key={item.label}>
              <button
                type="button"
                aria-pressed={isChecked}
                onClick={() => setChecked((prev) => prev.map((value, i) => (i === index ? !value : value)))}
                className="flex h-full w-full items-start gap-3 rounded-md border-2 bg-white p-4 text-left transition-colors"
                style={{ borderColor: isChecked ? RED : LINE }}
              >
                <motion.span
                  className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2"
                  animate={{
                    backgroundColor: isChecked ? RED : "#ffffff",
                    borderColor: isChecked ? RED : LINE,
                    scale: isChecked ? [1, 1.25, 1] : 1,
                  }}
                  transition={{ duration: 0.3 }}
                >
                  {isChecked && <Check size={15} strokeWidth={3} className="text-white" />}
                </motion.span>
                <span>
                  <span className="block font-bold leading-snug">{item.label}</span>
                  <AnimatePresence initial={false}>
                    {isChecked && (
                      <motion.span
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="block overflow-hidden text-sm"
                        style={{ color: GREY }}
                      >
                        <span className="block pt-1">{item.evidence}</span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <AnimatePresence>
        {allDone && (
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-6 text-2xl font-light"
            style={{ color: RED }}
          >
            {t.check.done}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
};

// ─── Route through the rotations ────────────────────────────────────────────

const RouteMap = ({ t }: { t: SbbContent }) => {
  const [active, setActive] = useState(0);
  const stations = t.route.stations;
  const position = (index: number) => (index / (stations.length - 1)) * 100;
  const station = stations[active];

  return (
    <div>
      <div className="relative mx-4 md:mx-10 mt-16 mb-20 sm:mb-14">
        <div className="h-2 rounded-full" style={{ backgroundColor: LINE }} />
        <motion.div
          className="absolute left-0 top-0 h-2 rounded-full"
          style={{ backgroundColor: RED }}
          animate={{ width: `${position(active)}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
        <motion.div
          className="absolute -top-12 -translate-x-1/2"
          animate={{ left: `${position(active)}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
          aria-hidden="true"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full text-white shadow-lg" style={{ backgroundColor: RED }}>
            <TrainFront size={22} />
          </span>
        </motion.div>
        {stations.map((item, index) => (
          <button
            key={item.short}
            type="button"
            onClick={() => setActive(index)}
            aria-pressed={active === index}
            className="group absolute top-1 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
            style={{ left: `${position(index)}%` }}
          >
            <span
              className="h-6 w-6 rounded-full border-4 bg-white transition-transform group-hover:scale-125"
              style={{ borderColor: index <= active ? RED : "#BDBDBD" }}
            />
            <span
              className={`absolute whitespace-nowrap text-xs sm:text-sm font-bold transition-colors ${index % 2 ? "top-[3.4rem] sm:top-8" : "top-8"} ${
                index === 0 ? "left-0" : index === stations.length - 1 ? "right-0" : "left-1/2 -translate-x-1/2"
              }`}
              style={{ color: active === index ? RED_TEXT : INK }}
            >
              {item.short}
            </span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="grid gap-2 rounded-md bg-white p-6 md:grid-cols-[180px_1fr] md:items-center md:gap-8 shadow-[0_2px_12px_rgba(0,0,0,0.06)]"
        >
          <p className="text-sm" style={{ color: GREY }}>
            {active + 1}. {t.route.stationLabel}
          </p>
          <div>
            <p className="text-xl font-bold">{station.area}</p>
            <p className="mt-1 text-[17px]">{station.text}</p>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

// ─── Flip cards ─────────────────────────────────────────────────────────────

const ProofCard = ({ item, t }: { item: SbbContent["proof"]["items"][number]; t: SbbContent }) => {
  const [flipped, setFlipped] = useState(false);
  const face = "absolute inset-0 flex flex-col rounded-md p-6 [backface-visibility:hidden]";

  return (
    <li className="h-64 [perspective:1200px]">
      <div
        className="relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d]"
        style={{ transform: flipped ? "rotateY(180deg)" : "none" }}
      >
        {/* Front */}
        <button
          type="button"
          onClick={() => setFlipped(true)}
          className={`${face} border-2 bg-white text-left transition-colors hover:border-[#EB0000]`}
          style={{ borderColor: LINE }}
          aria-label={`${item.title}: ${t.proof.flip}`}
          tabIndex={flipped ? -1 : 0}
        >
          <span className="self-start rounded-sm px-2 py-1 text-xs font-bold text-white" style={{ backgroundColor: INK }}>
            {item.badge}
          </span>
          <span className="mt-4 text-2xl font-light leading-tight">{item.title}</span>
          <span className="mt-2 text-[15px]" style={{ color: GREY }}>{item.tag}</span>
          <span className="mt-auto inline-flex items-center gap-2 text-sm font-bold" style={{ color: RED_TEXT }}>
            <RotateCcw size={15} />
            {t.proof.flip}
          </span>
        </button>

        {/* Back */}
        <div className={`${face} text-white [transform:rotateY(180deg)]`} style={{ backgroundColor: RED }}>
          <p className="text-xs font-bold uppercase tracking-wider text-white">{t.proof.backLabel}</p>
          <p className="mt-3 text-xl font-light leading-snug">{item.relevance}</p>
          <div className="mt-auto flex items-center justify-between gap-3">
            <Link
              to={`/projects/${item.slug}`}
              tabIndex={flipped ? 0 : -1}
              className="inline-flex items-center gap-2 rounded-sm bg-white px-3 py-2 text-sm font-bold"
              style={{ color: RED }}
            >
              {t.proof.more}
              <ArrowRight size={15} />
            </Link>
            <button
              type="button"
              onClick={() => setFlipped(false)}
              tabIndex={flipped ? 0 : -1}
              className="rounded-full p-2 hover:bg-white/15"
              aria-label={t.proof.flip}
            >
              <RotateCcw size={18} />
            </button>
          </div>
        </div>
      </div>
    </li>
  );
};

// ─── Personal section ───────────────────────────────────────────────────────

const hobbyIcons = { snow: Snowflake, chess: Crown, food: ChefHat };
const hobbyTilt = [-3, 2, -1.5];

const Portrait = ({ alt }: { alt: string }) => (
  <div className="relative mx-auto w-full max-w-[300px]">
    <div className="absolute -inset-3 rotate-3 rounded-lg" style={{ backgroundColor: RED }} aria-hidden="true" />
    <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-white shadow-xl">
      {sbbPortraitSrc ? (
        <img src={encodeURI(sbbPortraitSrc)} alt={alt} className="h-full w-full object-cover" loading="lazy" />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center" style={{ backgroundColor: NAVY }} role="img" aria-label={alt}>
          <span className="text-7xl font-light tracking-tight text-white">BO</span>
          <span className="mt-3 h-1 w-10" style={{ backgroundColor: RED }} />
        </div>
      )}
    </div>
  </div>
);

const HobbyCard = ({ hobby, index, hint }: { hobby: SbbContent["personal"]["hobbies"][number]; index: number; hint: string }) => {
  const [open, setOpen] = useState(false);
  const Icon = hobbyIcons[hobby.icon];
  return (
    <motion.li
      initial={false}
      animate={{ rotate: hobbyTilt[index % hobbyTilt.length] }}
      whileHover={{ rotate: 0, y: -6 }}
      transition={{ type: "spring", stiffness: 200, damping: 18 }}
    >
      <button
        type="button"
        onClick={() => setOpen(true)}
        onMouseEnter={() => setOpen(true)}
        aria-expanded={open}
        className="flex h-full w-full flex-col rounded-md bg-white p-5 text-left shadow-[0_4px_18px_rgba(0,0,0,0.08)]"
      >
        <span className="flex items-center justify-between">
          <span className="flex h-12 w-12 items-center justify-center rounded-full" style={{ backgroundColor: open ? RED : PAPER }}>
            <Icon size={24} style={{ color: open ? "#fff" : RED }} />
          </span>
          {!open && <span className="text-xs font-bold uppercase tracking-wider" style={{ color: GREY }}>{hint}</span>}
        </span>
        <span className="mt-4 text-xl font-bold">{hobby.title}</span>
        <AnimatePresence initial={false}>
          {open && (
            <motion.span
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="block overflow-hidden"
            >
              <span className="block pt-2 leading-snug">{hobby.text}</span>
            </motion.span>
          )}
        </AnimatePresence>
      </button>
    </motion.li>
  );
};

const Announcement = ({ label, text }: { label: string; text: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const reduceMotion = useReducedMotion();
  const [length, setLength] = useState(reduceMotion ? text.length : 0);

  useEffect(() => {
    if (!inView || reduceMotion) {
      if (reduceMotion) setLength(text.length);
      return;
    }
    setLength(0);
    const id = window.setInterval(() => {
      setLength((value) => {
        if (value >= text.length) {
          window.clearInterval(id);
          return value;
        }
        return value + 1;
      });
    }, 28);
    return () => window.clearInterval(id);
  }, [inView, reduceMotion, text]);

  const typing = length < text.length;

  return (
    <div ref={ref} className="flex items-start gap-4 rounded-md p-5 text-white md:p-6" style={{ backgroundColor: NAVY }}>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10">
        <Megaphone size={22} className={typing ? "animate-pulse" : ""} />
      </span>
      <p className="text-lg leading-snug md:text-xl" aria-label={text}>
        <span className="mr-2 text-xs font-bold uppercase tracking-widest text-white/60">{label}</span>
        <span aria-hidden="true">
          {text.slice(0, length)}
          <span className={`ml-0.5 inline-block h-5 w-0.5 translate-y-0.5 bg-white ${typing ? "animate-pulse" : "opacity-0"}`} />
        </span>
      </p>
    </div>
  );
};

// ─── Horizontal timeline ────────────────────────────────────────────────────

const Timeline = ({ t }: { t: SbbContent }) => (
  <div className="-mx-5 overflow-x-auto px-5 pb-2">
    <ol className="relative flex min-w-[640px] justify-between pt-2">
      <span className="absolute left-3 right-3 top-[18px] h-1.5" style={{ backgroundColor: RED }} aria-hidden="true" />
      {t.timeline.stops.map((stop, index) => (
        <li
          key={stop.year}
          className="relative flex w-28 flex-col items-center text-center"
        >
          <span
            className={`relative z-10 rounded-full border-4 ${stop.destination ? "h-9 w-9 -mt-1" : "h-7 w-7"}`}
            style={{ borderColor: RED, backgroundColor: stop.destination ? RED : "#fff" }}
          />
          <span className="mt-3 font-bold tabular-nums" style={{ color: stop.destination ? RED_TEXT : INK }}>
            {stop.year}
          </span>
          <span className={`mt-1 text-sm leading-snug ${stop.destination ? "font-bold" : ""}`} style={{ color: stop.destination ? RED_TEXT : GREY }}>
            {stop.label}
          </span>
        </li>
      ))}
    </ol>
  </div>
);

// ─── Page ───────────────────────────────────────────────────────────────────

const SbbPage = () => {
  const location = useLocation();
  const lang: SbbLang = location.pathname.startsWith("/sbb/fr") ? "fr" : "de";
  const t = sbbContent[lang];
  const switchTo = lang === "de" ? "/sbb/fr" : "/sbb";

  useEffect(() => {
    setSeo({
      title: t.meta.title,
      description: t.meta.description,
      canonical: `https://www.benjamin-oehrli.ch${lang === "de" ? "/sbb" : "/sbb/fr"}`,
      lang,
      // Recruiter-specific page: reachable via link, but kept out of search results.
      robots: "noindex,follow",
    });
  }, [lang, t.meta.description, t.meta.title]);

  return (
    <div className="min-h-screen bg-white antialiased [&_:focus-visible]:outline-[#EB0000]" style={{ fontFamily: fontStack, color: INK }} lang={lang}>
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-white/95 backdrop-blur" style={{ borderColor: LINE }}>
        <div className={`${container} flex h-16 items-center justify-between gap-4`}>
          <Link to={lang === "de" ? "/sbb" : "/sbb/fr"} className="flex items-center gap-3">
            <span className="block h-7 w-1.5" style={{ backgroundColor: RED }} aria-hidden="true" />
            <span className="whitespace-nowrap text-base font-bold tracking-tight min-[360px]:text-lg">Benjamin Oehrli</span>
          </Link>
          <nav className="flex items-center gap-2 text-sm min-[360px]:gap-4 md:gap-7">
            <Link to="/" className="hidden transition-colors hover:text-[#EB0000] sm:inline">
              {t.nav.portfolio}
            </Link>
            <Link to={switchTo} aria-label={t.nav.switchAria} className="inline-flex h-11 min-w-11 items-center justify-center font-bold transition-colors hover:text-[#EB0000]">
              {t.nav.switchLabel}
            </Link>
            <a href="#kontakt" className="inline-flex h-11 items-center rounded-sm px-3 font-bold text-white min-[360px]:px-4" style={{ backgroundColor: RED }}>
              {t.nav.contact}
            </a>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden" style={{ backgroundColor: PAPER }}>
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1328 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <g fill="none" strokeLinecap="round">
            <path d="M-20 520 C 300 520, 420 380, 700 380 S 1060 300, 1360 300" stroke={LINE} strokeWidth="10" />
            <path d="M-20 470 C 260 470, 380 300, 640 300 S 980 160, 1360 140" stroke={RED} strokeWidth="10" opacity="0.9" />
            <path
              d="M-20 470 C 260 470, 380 300, 640 300 S 980 160, 1360 140"
              stroke="#fff"
              strokeWidth="2"
              strokeDasharray="2 18"
              className="motion-safe:animate-[sbb-dash_2s_linear_infinite]"
            />
          </g>
        </svg>
        {/* Keeps the headline readable where the rail lines cross */}
        <div
          className="absolute inset-0 hidden lg:block"
          style={{ background: `linear-gradient(90deg, ${PAPER} 0%, ${PAPER} 42%, rgba(246,246,246,0) 62%)` }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 lg:hidden"
          style={{ background: `linear-gradient(180deg, ${PAPER} 0%, ${PAPER} 55%, rgba(246,246,246,0.4) 100%)` }}
          aria-hidden="true"
        />
        <div className={`${container} relative grid items-center gap-12 py-16 md:py-24 lg:grid-cols-[1.1fr_1fr]`}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="mb-5 flex items-center gap-4">
              {/* On small screens the large portrait would fall below the fold, so the face shows here. */}
              {sbbPortraitSrc && (
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-[3px] lg:hidden" style={{ borderColor: RED }}>
                  {/* The portrait at 1.7x, shifted so the face (31% / 23% of the photo) sits in the middle of the circle */}
                  <img
                    src={encodeURI(sbbPortraitSrc)}
                    alt={t.personal.portraitAlt}
                    className="absolute max-w-none"
                    style={{ width: "170%", left: "-2%", top: "-8%" }}
                  />
                </div>
              )}
              <p className="text-sm font-bold uppercase tracking-widest" style={{ color: RED }}>
                {t.hero.kicker}
              </p>
            </div>
            <h1 className="text-[3rem] font-light leading-[1.02] tracking-tight sm:text-[4.25rem] lg:text-[5rem]">
              {t.hero.titleStart}
              <br />
              <span className="font-bold" style={{ color: RED }}>
                {t.hero.titleAccent}
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed md:text-xl">{t.hero.lead}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#kurz"
                className="inline-flex items-center gap-2 rounded-sm px-6 py-3 font-bold text-white transition-transform hover:scale-[1.03]"
                style={{ backgroundColor: RED }}
              >
                <ArrowDown size={18} />
                {t.hero.ctaPrimary}
              </a>
              <a
                href="#kontakt"
                className="inline-flex items-center gap-2 rounded-sm border-2 bg-white px-6 py-3 font-bold transition-colors hover:border-[#EB0000] hover:text-[#EB0000]"
                style={{ borderColor: INK }}
              >
                {t.hero.ctaSecondary}
              </a>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="flex justify-center lg:justify-end"
          >
            {sbbPortraitSrc ? (
              // Portrait with the departure board pinned over its lower edge, like a platform sign.
              <div className="relative w-full max-w-[480px] lg:pb-28">
                <div className="relative ml-auto hidden w-[74%] lg:block">
                  <div className="absolute -inset-3 rotate-3 rounded-lg" style={{ backgroundColor: RED }} aria-hidden="true" />
                  <img
                    src={encodeURI(sbbPortraitSrc)}
                    alt={t.personal.portraitAlt}
                    className="relative aspect-[4/5] w-full rounded-lg object-cover object-top shadow-xl"
                  />
                </div>
                <div className="lg:absolute lg:bottom-0 lg:left-0 lg:w-[86%]">
                  <DepartureBoard t={t} />
                </div>
              </div>
            ) : (
              <DepartureBoard t={t} />
            )}
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section id="kurz" className="scroll-mt-16 py-20">
        <div className={container}>
          <H2>{t.stats.title}</H2>
          <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {t.stats.items.map((stat) => (
              <li key={stat.label} className="border-t-4 pt-4" style={{ borderColor: RED }}>
                <p className="text-5xl font-light md:text-6xl" style={{ color: RED }}>
                  <CountUp value={stat.value} decimals={stat.decimals} prefix={stat.prefix} suffix={stat.suffix} />
                </p>
                <p className="mt-2 leading-snug">{stat.label}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Requirement check */}
      <section className="py-20" style={{ backgroundColor: PAPER }}>
        <div className={container}>
          <H2>{t.check.title}</H2>
          <p className="mb-8 mt-2 text-lg" style={{ color: GREY }}>{t.check.lead}</p>
          <RequirementCheck key={lang} t={t} />
        </div>
      </section>

      {/* Route */}
      <section className="py-20">
        <div className={container}>
          <H2>{t.route.title}</H2>
          <p className="mt-2 text-lg" style={{ color: GREY }}>{t.route.lead}</p>
          <div className="mt-6 rounded-lg p-4 md:p-8" style={{ backgroundColor: PAPER }}>
            <RouteMap key={lang} t={t} />
          </div>
        </div>
      </section>

      {/* Proof */}
      <section className="py-20" style={{ backgroundColor: PAPER }}>
        <div className={container}>
          <H2>{t.proof.title}</H2>
          <p className="mb-8 mt-2 text-lg" style={{ color: GREY }}>{t.proof.lead}</p>
          <ul key={lang} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {t.proof.items.map((item) => (
              <ProofCard key={item.slug} item={item} t={t} />
            ))}
          </ul>
        </div>
      </section>

      {/* Personal */}
      <section className="overflow-hidden py-20">
        <div className={`${container} grid items-center gap-14 lg:grid-cols-[300px_1fr] lg:gap-20`}>
          <Portrait alt={t.personal.portraitAlt} />
          <div>
            <H2>{t.personal.title}</H2>
            <p className="mt-2 text-xl font-light" style={{ color: RED }}>{t.personal.tagline}</p>
            <ul key={lang} className="mt-8 grid gap-5 sm:grid-cols-3">
              {t.personal.hobbies.map((hobby, index) => (
                <HobbyCard key={hobby.title} hobby={hobby} index={index} hint={t.personal.tapHint} />
              ))}
            </ul>
            <div className="mt-8">
              <Announcement key={lang} label={t.personal.announcementLabel} text={t.personal.announcement} />
            </div>
          </div>
        </div>
      </section>

      {/* Timeline + documents */}
      <section className="py-20" style={{ backgroundColor: PAPER }}>
        <div className={container}>
          <H2>{t.timeline.title}</H2>
          <div className="mt-10">
            <Timeline t={t} />
          </div>
          <div className="mt-14 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
            <p className="mb-3 font-bold sm:mb-0 sm:mr-2">{t.docs.title}</p>
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-3">
              {t.docs.links.map((link) => (
                <a
                  key={link.href}
                  href={encodeURI(link.href)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-w-0 items-center gap-2 rounded-xl border bg-white px-3 py-2.5 text-sm font-bold transition-colors hover:border-[#EB0000] hover:text-[#EB0000] sm:inline-flex sm:rounded-full sm:px-4 sm:py-2"
                  style={{ borderColor: LINE }}
                >
                  <FileText size={15} className="shrink-0" style={{ color: RED }} />
                  <span className="leading-tight">{link.label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="kontakt" className="scroll-mt-16 py-20 text-white" style={{ backgroundColor: RED }}>
        <div className={`${container} grid items-center gap-8 lg:grid-cols-[1fr_auto]`}>
          <div>
            <h2 className="text-[2.5rem] font-light leading-tight md:text-[3.5rem]">{t.contact.title}</h2>
            <p className="mt-2 text-lg text-white">{t.contact.text}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={`mailto:${sbbEmail}`}
              className="inline-flex items-center gap-2 rounded-sm bg-white px-6 py-3 font-bold transition-transform hover:scale-[1.03]"
              style={{ color: RED }}
            >
              <Mail size={18} />
              {t.contact.mail}
            </a>
            <a
              href={sbbLinkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-sm border-2 border-white px-6 py-3 font-bold hover:bg-white/10"
            >
              <Linkedin size={18} />
              {t.contact.linkedin}
            </a>
            <Link to="/" className="inline-flex items-center gap-2 rounded-sm border-2 border-white px-6 py-3 font-bold hover:bg-white/10">
              <ArrowRight size={18} />
              {t.contact.portfolio}
            </Link>
          </div>
        </div>
      </section>

      <footer style={{ backgroundColor: INK }} className="text-white/70">
        <div className={`${container} flex flex-col gap-2 py-6 text-sm sm:flex-row sm:justify-between`}>
          <span>© {new Date().getFullYear()} Benjamin Oehrli · {sbbEmail}</span>
          <span>{t.footer.disclaimer}</span>
        </div>
      </footer>
    </div>
  );
};

export default SbbPage;
