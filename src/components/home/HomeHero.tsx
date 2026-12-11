import { motion } from "framer-motion";
import { ArrowDownRight } from "lucide-react";
import { homeContent } from "@/data/homeContent";
import { useLanguage } from "@/lib/i18n";
import RouteOptimizer from "./RouteOptimizer";
import { Container } from "./shared";

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
});

const HomeHero = () => {
  const { lang } = useLanguage();
  const t = homeContent[lang];

  return (
    <section className="relative overflow-hidden pb-20 pt-28 md:pb-28 md:pt-36">
      {/* soft colour wash */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 -top-40 h-[560px] w-[560px] rounded-full opacity-60 blur-3xl"
        style={{ background: "radial-gradient(circle, hsl(var(--accent) / 0.18), transparent 65%)" }}
      />
      <Container className="relative grid items-center gap-14 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <div className="min-w-0">
          <motion.p {...rise(0)} className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3.5 py-1.5 text-xs font-medium text-foreground backdrop-blur">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            {t.hero.status}
          </motion.p>

          <motion.p {...rise(0.08)} className="mt-8 text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">
            {t.hero.kicker}
          </motion.p>

          <motion.h1 {...rise(0.16)} className="mt-4 font-display text-[3.1rem] font-normal leading-[0.98] tracking-tight sm:text-[4.2rem] md:text-[5.2rem]">
            {t.hero.titleA}
            <br />
            <em className="font-normal italic text-accent">{t.hero.titleAccent}</em> {t.hero.titleB}
          </motion.h1>

          <motion.p {...rise(0.26)} className="mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground">
            {t.hero.lead}
          </motion.p>

          <motion.div {...rise(0.34)} className="mt-9 flex flex-wrap gap-3">
            <a
              href="#projects"
              className="group inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background transition-transform hover:-translate-y-0.5"
            >
              {t.hero.ctaWork}
              <ArrowDownRight size={16} className="transition-transform group-hover:rotate-[-45deg]" />
            </a>
            <a
              href="#contact"
              className="inline-flex items-center rounded-full border border-foreground/15 px-6 py-3 text-sm font-semibold transition-colors hover:border-foreground/40"
            >
              {t.hero.ctaContact}
            </a>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30, rotate: 1.5 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="min-w-0"
        >
          <RouteOptimizer labels={t.optimizer} lang={lang} />
        </motion.div>
      </Container>
    </section>
  );
};

export default HomeHero;
