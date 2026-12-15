import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, Check, Copy, FileText, Github, Linkedin } from "lucide-react";
import { Link } from "react-router-dom";
import { contactEmail, githubUrl, homeContent, linkedinUrl, portraitSrc } from "@/data/homeContent";
import { projects } from "@/data/projects";
import { getLocalized, useLanguage } from "@/lib/i18n";
import RouteOptimizer from "@/components/home/RouteOptimizer";
import { Preview } from "@/components/home/ProjectPreview";

/*
  Home page: "Die Route".
  One line runs through the whole page like an optimised route. It draws itself as you scroll,
  a small train rides at its tip, and every section is a station that lights up when the line reaches it.
  Palette: cool map paper, deep forest ink, one signal orange for the route.
*/

const ORANGE = "hsl(var(--route))";
const ease = [0.22, 1, 0.36, 1] as const;

/* ---------------------------------------------------------------- the route line */

type Pt = { x: number; y: number };

const useRoute = (root: React.RefObject<HTMLDivElement>) => {
  const [stations, setStations] = useState<Pt[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });

  const measure = useCallback(() => {
    const el = root.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    const pts = Array.from(el.querySelectorAll<HTMLElement>("[data-station]")).map((s) => {
      const r = s.getBoundingClientRect();
      return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 };
    });
    setStations(pts);
    setSize({ w: box.width, h: el.scrollHeight });
  }, [root]);

  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (root.current) ro.observe(root.current);
    window.addEventListener("load", measure);
    document.fonts?.ready.then(measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("load", measure);
    };
  }, [measure, root]);

  // A gentle S between each pair of stations, swinging out into the gutter.
  const d = stations.reduce((acc, p, i) => {
    if (i === 0) return `M${p.x} ${p.y}`;
    const a = stations[i - 1];
    const dy = p.y - a.y;
    const swing = i % 2 ? 34 : -22;
    return `${acc} C${a.x + swing} ${a.y + dy * 0.35} ${p.x - swing} ${p.y - dy * 0.35} ${p.x} ${p.y}`;
  }, "");

  return { stations, size, d };
};

const RouteLine = ({ root }: { root: React.RefObject<HTMLDivElement> }) => {
  const { stations, size, d } = useRoute(root);
  const pathRef = useRef<SVGPathElement>(null);
  const trainRef = useRef<SVGGElement>(null);
  const [reached, setReached] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    const path = pathRef.current;
    if (!path || !d) return;
    const total = path.getTotalLength();
    // lookup: path length for a given page y
    const steps = 400;
    const table: { l: number; y: number; x: number }[] = [];
    for (let i = 0; i <= steps; i++) {
      const l = (total * i) / steps;
      const p = path.getPointAtLength(l);
      table.push({ l, y: p.y, x: p.x });
    }
    path.style.strokeDasharray = `${total}`;

    let frame = 0;
    const update = () => {
      frame = 0;
      const top = root.current ? root.current.getBoundingClientRect().top + window.scrollY : 0;
      const tipY = reduce ? Infinity : window.scrollY + window.innerHeight * 0.62 - top;
      let hit = table[0];
      for (const row of table) {
        if (row.y <= tipY) hit = row;
        else break;
      }
      const l = tipY === Infinity ? total : hit.l;
      path.style.strokeDashoffset = `${total - l}`;
      const p = path.getPointAtLength(l);
      trainRef.current?.setAttribute("transform", `translate(${p.x} ${p.y})`);
      setReached(stations.filter((s) => s.y <= p.y + 2).length);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [d, stations, reduce, root]);

  if (!d) return null;
  return (
    <svg aria-hidden className="pointer-events-none absolute left-0 top-0 z-0" width={size.w} height={size.h}>
      {/* the planned route, dashed */}
      <path d={d} fill="none" stroke="hsl(var(--foreground) / 0.18)" strokeWidth={2} strokeDasharray="2 7" strokeLinecap="round" />
      {/* the travelled route */}
      <path ref={pathRef} d={d} fill="none" stroke={ORANGE} strokeWidth={4} strokeLinecap="round" />
      {stations.map((s, i) => {
        const on = i < reached;
        return (
          <g key={i} transform={`translate(${s.x} ${s.y})`}>
            {on && !reduce && (
              <circle r={10} fill="none" stroke={ORANGE} strokeWidth={2}>
                <animate attributeName="r" from="10" to="26" dur="1.2s" begin="0s" repeatCount="1" fill="freeze" />
                <animate attributeName="opacity" from="0.9" to="0" dur="1.2s" begin="0s" repeatCount="1" fill="freeze" />
              </circle>
            )}
            <circle r={on ? 10 : 8} fill={on ? ORANGE : "hsl(var(--background))"} stroke={on ? ORANGE : "hsl(var(--foreground) / 0.35)"} strokeWidth={3} style={{ transition: "all 300ms" }} />
            {on && <circle r={3.5} fill="hsl(var(--background))" />}
          </g>
        );
      })}
      <g ref={trainRef}>
        <rect x={-9} y={-14} width={18} height={28} rx={6} fill="hsl(var(--foreground))" />
        <rect x={-5.5} y={-9} width={11} height={7} rx={1.5} fill="hsl(var(--background))" />
        <circle cx={-4} cy={8} r={1.6} fill={ORANGE} />
        <circle cx={4} cy={8} r={1.6} fill={ORANGE} />
      </g>
    </svg>
  );
};

/* ---------------------------------------------------------------- building blocks */

// Each section is a station: a dot in the left gutter (measured by the route), its name and the content.
const Station = ({ id, name, time, children }: { id: string; name: string; time: string; children: ReactNode }) => (
  <section id={id} className="relative scroll-mt-10 py-20 md:py-28">
    <div className="relative mb-10 md:mb-14">
      <span data-station className="absolute -left-[2.35rem] top-1/2 h-5 w-5 -translate-y-1/2 md:-left-[4.6rem]" />
      <motion.div
        initial={{ opacity: 0, x: -24 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: "-20% 0px" }}
        transition={{ duration: 0.6, ease }}
        className="flex flex-wrap items-baseline gap-x-4"
      >
        <h2 className="font-display text-[2.6rem] font-bold leading-none tracking-[-0.03em] md:text-[4rem]">
          {name}
        </h2>
        <span className="text-[15px] tabular-nums text-muted-foreground">{time}</span>
      </motion.div>
    </div>
    {children}
  </section>
);

const Reveal = ({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 28 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-10% 0px" }}
    transition={{ duration: 0.7, delay, ease }}
    className={className}
  >
    {children}
  </motion.div>
);

// The hero name: letters drop in one by one, like a departure board settling.
const SplitName = ({ text }: { text: string }) => (
  <span aria-label={text} className="block">
    {text.split(" ").map((word, w) => (
      <span key={w} className="block overflow-hidden whitespace-nowrap pb-[0.06em]" aria-hidden>
        {word.split("").map((ch, i) => (
          <motion.span
            key={i}
            className="inline-block"
            initial={{ y: "110%" }}
            animate={{ y: 0 }}
            transition={{ duration: 0.8, delay: 0.15 + w * 0.18 + i * 0.035, ease }}
          >
            {ch}
          </motion.span>
        ))}
      </span>
    ))}
  </span>
);

const Photo = ({ src, position, alt }: { src: string; position: string; alt: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  return (
    <div ref={ref} className="relative aspect-[4/5] overflow-hidden rounded-[20px] bg-muted">
      <motion.img style={{ y, objectPosition: position }} src={encodeURI(src)} alt={alt} className="absolute inset-[-10%] h-[120%] w-[120%] max-w-none object-cover" loading="lazy" />
    </div>
  );
};

/* ---------------------------------------------------------------- page */

const RouteHome = () => {
  const { lang, isEnglish } = useLanguage();
  const t = homeContent[lang];
  const root = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const basePath = isEnglish ? "/en" : "";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${contactEmail}`;
    }
  };

  return (
    <>
      <main id="main" className="mx-auto max-w-[1240px] px-5 md:px-10">
        <div ref={root} className="relative pl-12 md:pl-28">
          <RouteLine root={root} />

          <div className="relative z-10">
            {/* hero = first station */}
            <section className="grid min-h-[100svh] grid-cols-[minmax(0,1fr)] items-center gap-12 pb-16 pt-28 lg:grid-cols-[1fr_1.05fr]">
              <div className="relative min-w-0">
                <span data-station className="absolute -left-[2.35rem] top-[4.2rem] h-5 w-5 md:-left-[4.6rem] md:top-[6.5rem]" />
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="inline-flex items-center gap-2 rounded-full bg-foreground px-3.5 py-1.5 text-[13px] font-medium text-background"
                >
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75" style={{ background: ORANGE }} />
                    <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: ORANGE }} />
                  </span>
                  {t.hero.status}
                </motion.p>
                <h1 className="font-display mt-6 text-[clamp(3.2rem,6.8vw,6.6rem)] font-extrabold leading-[0.88] tracking-[-0.045em]">
                  <SplitName text="Benjamin Oehrli" />
                </h1>
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.8, ease }}>
                  <p className="font-display mt-6 text-[1.6rem] font-semibold leading-tight tracking-[-0.02em] md:text-[2rem]">
                    {t.hero.title}
                  </p>
                  <p className="mt-4 max-w-[34rem] text-[17px] leading-relaxed text-muted-foreground">{t.hero.lead}</p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <a href="#projects" className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 text-[15px] font-semibold text-white transition-transform hover:-translate-y-0.5 active:translate-y-0">
                      {t.hero.ctaWork}
                    </a>
                    <a href="#contact" className="inline-flex h-12 items-center rounded-full border-2 border-foreground px-6 text-[15px] font-semibold transition-colors hover:bg-foreground hover:text-background">
                      {t.hero.ctaContact}
                    </a>
                  </div>
                </motion.div>
              </div>
              <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, delay: 0.5, ease }} className="min-w-0 [&>div]:rounded-[24px]">
                <RouteOptimizer labels={t.optimizer} lang={lang} />
              </motion.div>
            </section>

            <Station id="about" name={t.now.eyebrow} time={isEnglish ? "Who I am" : "Wer ich bin"}>
              <div className="grid grid-cols-[minmax(0,1fr)] gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                <motion.div
                  initial={{ clipPath: "inset(100% 0 0 0 round 24px)" }}
                  whileInView={{ clipPath: "inset(0% 0 0 0 round 24px)" }}
                  viewport={{ once: true, margin: "-15% 0px" }}
                  transition={{ duration: 1.1, ease }}
                  className="aspect-[4/5] overflow-hidden"
                >
                  <img src={encodeURI(portraitSrc)} alt={t.now.portraitAlt} className="h-full w-full object-cover" style={{ objectPosition: "35% 18%" }} loading="lazy" />
                </motion.div>
                <div className="min-w-0">
                  <Reveal>
                    <p className="font-display text-[1.6rem] font-medium leading-[1.25] tracking-[-0.015em] md:text-[2.1rem]">
                      {t.now.about}
                    </p>
                  </Reveal>
                  <div className="mt-10 grid gap-3 sm:grid-cols-2">
                    {[
                      { k: t.now.todayLabel, v: t.now.todayRole, s: t.now.todayPlace },
                      { k: t.now.studyLabel, v: t.now.study, s: t.now.studyMeta },
                    ].map((f, i) => (
                      <Reveal key={f.k} delay={0.1 * i} className="rounded-[20px] bg-card p-5 ring-1 ring-border">
                        <p className="text-[13px] font-semibold text-accent">
                          {f.k}
                        </p>
                        <p className="mt-2 text-[17px] font-semibold leading-snug">{f.v}</p>
                        <p className="mt-1 text-[14px] text-muted-foreground">{f.s}</p>
                      </Reveal>
                    ))}
                  </div>
                  <Reveal delay={0.2} className="mt-8">
                    <div className="flex flex-wrap gap-2">
                      {t.now.languages.map((l) => (
                        <span key={l.name} className="rounded-full border border-foreground/20 px-3.5 py-1.5 text-[14px]">
                          <span className="font-semibold">{l.name}</span> <span className="text-muted-foreground">{l.level}</span>
                        </span>
                      ))}
                    </div>
                    <div className="mt-6 space-y-2.5">
                      {t.now.tools.map((tool, i) => (
                        <div key={tool.name} className="grid grid-cols-[5rem_minmax(0,1fr)] items-center gap-4 text-[14px]">
                          <span className="font-semibold">{tool.name}</span>
                          <div className="h-2 overflow-hidden rounded-full bg-muted">
                            <motion.div
                              className="h-full rounded-full bg-foreground"
                              initial={{ width: 0 }}
                              whileInView={{ width: `${tool.level * 20}%` }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.9, delay: 0.1 + i * 0.08, ease }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </Reveal>
                </div>
              </div>
            </Station>

            <Station id="projects" name={t.work.eyebrow} time={`${projects.length} ${isEnglish ? "stops" : "Halte"}`}>
              <div className="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-2">
                {projects.map((p, i) => (
                  <motion.div
                    key={p.slug}
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-8% 0px" }}
                    transition={{ duration: 0.7, delay: (i % 2) * 0.12, ease }}
                  >
                    <Link
                      to={`${basePath}/projects/${p.slug}`}
                      className="group block h-full overflow-hidden rounded-[24px] bg-card ring-1 ring-border transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-28px_hsl(var(--foreground)/0.45)]"
                    >
                      <div className="relative aspect-[16/9] overflow-hidden border-b border-border bg-white">
                        <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-[1.03]">
                          <Preview project={p} alt="" />
                        </div>
                      </div>
                      <div className="p-6">
                        <div className="flex items-start justify-between gap-4">
                          <h3 className="font-display text-[1.5rem] font-bold leading-tight tracking-[-0.02em]">
                            {getLocalized(p.title, lang)}
                          </h3>
                          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted transition-colors group-hover:bg-accent group-hover:text-white">
                            <ArrowUpRight size={18} className="transition-transform duration-300 group-hover:rotate-45" />
                          </span>
                        </div>
                        <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{getLocalized(p.overview, lang)}</p>
                        <div className="mt-4 flex flex-wrap gap-2 text-[13px] font-semibold">
                          {p.cardTech?.slice(0, 3).map((x) => (
                            <span key={x} className="rounded-full bg-muted px-2.5 py-1">
                              {x}
                            </span>
                          ))}
                          {p.grade && (
                            <span className="rounded-full bg-accent px-2.5 py-1 text-white">
                              {t.work.grade} {p.grade}
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </Station>

            <Station id="experience" name={t.path.eyebrow} time="2016 – 2027">
              <ol className="space-y-3">
                {t.path.entries.map((e, i) => (
                  <motion.li
                    key={e.title}
                    initial={{ opacity: 0, x: 30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-10% 0px" }}
                    transition={{ duration: 0.6, delay: 0.05 * (i % 3), ease }}
                    className="grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-2 rounded-[20px] bg-card p-6 ring-1 ring-border md:grid-cols-[9rem_minmax(0,1fr)]"
                  >
                    <p className="text-[15px] font-semibold tabular-nums" style={e.current ? { color: "hsl(var(--accent))" } : undefined}>
                      {e.period}
                    </p>
                    <div className="min-w-0">
                      <h3 className="font-display hyphens-auto text-[1.35rem] font-bold leading-snug tracking-[-0.015em] [overflow-wrap:anywhere]">
                        {e.title}
                      </h3>
                      <p className="text-[15px] text-muted-foreground">{e.place}</p>
                      <ul className="mt-3 space-y-1 text-[15px] leading-relaxed">
                        {e.points.map((pt) => (
                          <li key={pt} className="flex gap-3">
                            <span className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: ORANGE }} />
                            {pt}
                          </li>
                        ))}
                      </ul>
                      {e.doc && (
                        <a href={encodeURI(e.doc.href)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold underline decoration-2 underline-offset-4">
                          <FileText size={16} /> {e.doc.label}
                        </a>
                      )}
                    </div>
                  </motion.li>
                ))}
              </ol>
            </Station>

            <Station id="offside" name={t.offside.eyebrow} time={isEnglish ? "Off the clock" : "Feierabend"}>
              <div className="grid grid-cols-[minmax(0,1fr)] gap-6 sm:grid-cols-3">
                {t.offside.items.map((item, i) => (
                  <Reveal key={item.title} delay={i * 0.12}>
                    <Photo src={item.image} position={item.position} alt="" />
                    <h3 className="font-display mt-4 text-[1.5rem] font-bold tracking-[-0.02em]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{item.text}</p>
                  </Reveal>
                ))}
              </div>
            </Station>

            <Station id="contact" name={isEnglish ? "Last stop: contact" : "Endstation: Kontakt"} time={t.contact.location}>
              <Reveal>
                <p className="max-w-[36rem] text-[17px] leading-relaxed text-muted-foreground">{t.contact.lead}</p>
                <button
                  type="button"
                  onClick={copy}
                  className="group mt-8 flex w-full items-center justify-between gap-4 rounded-[28px] bg-foreground p-6 text-left text-background transition-transform hover:-translate-y-0.5 md:p-10"
                  aria-label={`${contactEmail}: ${t.contact.copy}`}
                >
                  <span className="font-display min-w-0 break-all text-[1.7rem] font-bold tracking-[-0.02em] sm:text-[2.6rem] lg:text-[3.6rem]">
                    {contactEmail}
                  </span>
                  <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-accent text-white transition-transform group-hover:scale-110">
                    {copied ? <Check size={22} /> : <Copy size={20} />}
                  </span>
                </button>
                <p aria-live="polite" className="mt-3 text-[15px] text-muted-foreground">
                  {copied ? t.contact.copied : t.contact.copy}
                </p>
                <div className="mt-6 flex gap-3">
                  <a href={linkedinUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full border-2 border-foreground px-5 font-semibold transition-colors hover:bg-foreground hover:text-background">
                    <Linkedin size={17} /> LinkedIn
                  </a>
                  <a href={githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full border-2 border-foreground px-5 font-semibold transition-colors hover:bg-foreground hover:text-background">
                    <Github size={17} /> GitHub
                  </a>
                </div>
              </Reveal>
            </Station>
          </div>
        </div>
      </main>
    </>
  );
};

export default RouteHome;
