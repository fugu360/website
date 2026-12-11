import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Briefcase, GraduationCap, Languages, MapPin, Wrench } from "lucide-react";
import { homeContent, portraitSrc } from "@/data/homeContent";
import { useLanguage } from "@/lib/i18n";
import { Container, SectionHead } from "./shared";

const tileBase = "rounded-[24px] border border-border p-6 md:p-7";
const tile = `${tileBase} bg-card`;

const appear = (i: number) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.55, delay: i * 0.06 },
});

const Label = ({ icon: Icon, children }: { icon: typeof Briefcase; children: string }) => (
  <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
    <Icon size={14} className="text-accent" />
    {children}
  </p>
);

const LanguageTile = ({ label, languages }: { label: string; languages: { name: string; level: string; hello: string }[] }) => {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reduce || paused) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % languages.length), 2200);
    return () => window.clearInterval(id);
  }, [reduce, paused, languages.length]);

  return (
    <div className={`${tile} flex h-full flex-col`} onMouseLeave={() => setPaused(false)}>
      <Label icon={Languages}>{label}</Label>
      <div className="relative mt-5 h-14 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.p
            key={active}
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -30, opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="font-display text-[2.6rem] italic leading-none"
          >
            {languages[active].hello}
          </motion.p>
        </AnimatePresence>
      </div>
      <ul className="mt-auto space-y-1 pt-4">
        {languages.map((l, i) => (
          <li key={l.name}>
            <button
              type="button"
              onMouseEnter={() => {
                setPaused(true);
                setActive(i);
              }}
              onFocus={() => {
                setPaused(true);
                setActive(i);
              }}
              className={`flex w-full items-center justify-between rounded-lg px-2 py-1 text-sm transition-colors ${
                active === i ? "bg-secondary text-foreground" : "text-muted-foreground"
              }`}
            >
              <span>{l.name}</span>
              <span className="text-xs">{l.level}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

const NowBento = () => {
  const { lang } = useLanguage();
  const t = homeContent[lang].now;
  const [tool, setTool] = useState<string | null>(null);

  return (
    <section id="about" className="scroll-mt-20 py-20 md:py-28">
      <Container>
        <SectionHead index="01" eyebrow={t.eyebrow} title={t.title} />

        <div className="grid auto-rows-auto gap-4 md:grid-cols-6 lg:grid-cols-12">
          {/* Portrait */}
          <motion.div {...appear(0)} className="group relative aspect-[4/5] overflow-hidden md:aspect-auto md:min-h-[380px] rounded-[24px] border border-border bg-foreground md:col-span-3 md:row-span-2 lg:col-span-4">
            <img
              src={encodeURI(portraitSrc)}
              alt={t.portraitAlt}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 [transform:scale(1.7)] group-hover:[transform:scale(1.78)]"
              style={{ objectPosition: "53% 50%", transformOrigin: "56% 20%" }}
              loading="lazy"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-6 pt-20">
              <p className="font-display text-2xl text-white">Benjamin Oehrli</p>
              <p className="flex items-center gap-1.5 text-sm text-white/75">
                <MapPin size={13} /> {t.base}
              </p>
            </div>
          </motion.div>

          {/* Today */}
          <motion.div {...appear(1)} className={`${tile} md:col-span-3 lg:col-span-5`}>
            <Label icon={Briefcase}>{t.todayLabel}</Label>
            <p className="mt-5 font-display text-[1.9rem] leading-tight">{t.todayRole}</p>
            <p className="mt-2 text-muted-foreground">{t.todayPlace}</p>
          </motion.div>

          {/* Languages */}
          <motion.div {...appear(2)} className="md:col-span-3 md:row-span-2 lg:col-span-3">
            <LanguageTile label={t.langLabel} languages={t.languages} />
          </motion.div>

          {/* Study */}
          <motion.div {...appear(3)} className={`${tileBase} bg-accent text-accent-foreground md:col-span-3 lg:col-span-5`} style={{ borderColor: "transparent" }}>
            <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-white/75">
              <GraduationCap size={14} />
              {t.studyLabel}
            </p>
            <p className="mt-5 font-display text-[1.9rem] leading-tight">{t.study}</p>
            <p className="mt-2 text-white/80">{t.studyMeta}</p>
          </motion.div>

          {/* About text */}
          <motion.div {...appear(4)} className={`${tile} md:col-span-6 lg:col-span-7`}>
            <p className="font-display text-xl leading-relaxed md:text-[1.55rem] md:leading-[1.45]">{t.about}</p>
          </motion.div>

          {/* Tools */}
          <motion.div {...appear(5)} className={`${tile} md:col-span-6 lg:col-span-5`}>
            <Label icon={Wrench}>{t.toolsLabel}</Label>
            <div className="mt-5 flex flex-wrap gap-2">
              {t.tools.map((s) => (
                <button
                  key={s.name}
                  type="button"
                  onMouseEnter={() => setTool(s.name)}
                  onMouseLeave={() => setTool(null)}
                  onFocus={() => setTool(s.name)}
                  onBlur={() => setTool(null)}
                  className="group/tool relative inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium transition-colors hover:border-accent"
                >
                  {s.name}
                  <span className="flex gap-0.5" aria-label={`${s.level}/5`}>
                    {Array.from({ length: 5 }, (_, i) => (
                      <motion.span
                        key={i}
                        className="h-1.5 w-1.5 rounded-full"
                        animate={{
                          backgroundColor:
                            tool === s.name && i < s.level ? "hsl(var(--accent))" : i < s.level ? "hsl(var(--foreground) / 0.35)" : "hsl(var(--foreground) / 0.1)",
                          scale: tool === s.name && i < s.level ? 1.25 : 1,
                        }}
                        transition={{ delay: tool === s.name ? i * 0.04 : 0 }}
                      />
                    ))}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </Container>
    </section>
  );
};

export default NowBento;
