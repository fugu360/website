import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { ChevronDown, FileText } from "lucide-react";
import { homeContent, type PathKind } from "@/data/homeContent";
import { useLanguage } from "@/lib/i18n";
import { Container, SectionHead } from "./shared";

type Filter = "all" | PathKind;

const PathTimeline = () => {
  const { lang } = useLanguage();
  const t = homeContent[lang].path;
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<string | null>(`${t.entries[0].title}`);
  const entries = t.entries.filter((e) => filter === "all" || e.kind === filter);

  return (
    <section id="experience" className="scroll-mt-20 py-20 md:py-28">
      {/* legacy anchor for old links */}
      <span id="education" className="block scroll-mt-20" />
      <Container>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHead index="03" eyebrow={t.eyebrow} title={t.title} />
          <LayoutGroup>
            <div className="mb-12 inline-flex self-start rounded-full border border-border bg-card p-1 md:mb-16 md:self-auto" role="tablist">
              {(["all", "work", "edu"] as Filter[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  role="tab"
                  aria-selected={filter === f}
                  onClick={() => setFilter(f)}
                  className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors ${filter === f ? "text-background" : "text-muted-foreground hover:text-foreground"}`}
                >
                  {filter === f && <motion.span layoutId="path-filter" className="absolute inset-0 rounded-full bg-foreground" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
                  <span className="relative">{t.filters[f]}</span>
                </button>
              ))}
            </div>
          </LayoutGroup>
        </div>

        <motion.ul layout className="relative">
          <div aria-hidden className="absolute bottom-4 left-[7px] top-4 w-px bg-border md:left-[167px]" />
          <AnimatePresence initial={false}>
            {entries.map((e) => {
              const id = e.title;
              const isOpen = open === id;
              return (
                <motion.li
                  key={id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="relative grid gap-1 pb-3 pl-8 md:grid-cols-[150px_1fr] md:gap-10 md:pl-0"
                >
                  <span className="pt-5 text-sm tabular-nums text-muted-foreground md:text-right">{e.current ? <span className="font-semibold text-accent">{e.period}</span> : e.period}</span>
                  <span
                    aria-hidden
                    className={`absolute left-0 top-[1.55rem] h-[15px] w-[15px] rounded-full border-2 md:left-[160px] md:top-[1.45rem] ${
                      e.kind === "work" ? "border-accent bg-background" : "border-foreground bg-background"
                    } ${e.current ? "!bg-accent" : ""}`}
                  />
                  <div className={`rounded-2xl border transition-colors ${isOpen ? "border-border bg-card" : "border-transparent hover:bg-card/60"}`}>
                    <button type="button" onClick={() => setOpen(isOpen ? null : id)} aria-expanded={isOpen} className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left">
                      <div>
                        <p className="font-display text-xl leading-snug md:text-2xl">{e.title}</p>
                        <p className="mt-0.5 text-sm text-muted-foreground">{e.place}</p>
                      </div>
                      <ChevronDown size={18} className={`mt-1.5 shrink-0 text-muted-foreground transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 pb-5">
                            <ul className="space-y-1.5 text-sm text-muted-foreground">
                              {e.points.map((p) => (
                                <li key={p} className="flex gap-2.5">
                                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                                  {p}
                                </li>
                              ))}
                            </ul>
                            {e.doc && (
                              <a
                                href={encodeURI(e.doc.href)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-semibold transition-colors hover:border-accent hover:text-accent"
                              >
                                <FileText size={13} /> {e.doc.label}
                              </a>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </motion.ul>
      </Container>
    </section>
  );
};

export default PathTimeline;
