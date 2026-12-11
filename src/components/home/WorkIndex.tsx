import { useState, type FC } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Globe } from "lucide-react";
import { Link } from "react-router-dom";
import { projects, type Project } from "@/data/projects";
import { homeContent } from "@/data/homeContent";
import { getLocalized, useLanguage } from "@/lib/i18n";
import DerivativesPricingGraphic from "@/components/project-graphics/DerivativesPricingGraphic";
import BachelorarbeitGraphic from "@/components/project-graphics/BachelorarbeitGraphic";
import AgvSchedulingGraphic from "@/components/project-graphics/AgvSchedulingGraphic";
import MasterarbeitGraphic from "@/components/project-graphics/MasterarbeitGraphic";
import { Container, SectionHead } from "./shared";

const graphics: Record<string, FC> = {
  "derivatives-pricing": DerivativesPricingGraphic,
  bachelorarbeit: BachelorarbeitGraphic,
  "agv-scheduling-dss": AgvSchedulingGraphic,
  masterarbeit: MasterarbeitGraphic,
};

const containImage: Record<string, boolean> = {
  "aktives-portfoliomanagement": true,
  "auswirkung-der-trump-wahl": true,
};

const Preview = ({ project, alt }: { project: Project; alt: string }) => {
  const Graphic = graphics[project.slug];
  if (project.previewImage) {
    const contain = containImage[project.slug];
    return (
      <div className="absolute inset-0 bg-white">
        <img
          src={project.previewImage}
          alt={alt}
          className={`h-full w-full ${contain ? "object-contain p-5" : "object-cover"}`}
          loading="lazy"
        />
      </div>
    );
  }
  if (Graphic) {
    return (
      <div className="absolute inset-0 bg-white">
        <Graphic />
      </div>
    );
  }
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-secondary">
      <Globe size={72} strokeWidth={1} className="text-accent/40" />
    </div>
  );
};

const WorkIndex = () => {
  const { lang, isEnglish } = useLanguage();
  const t = homeContent[lang].work;
  const [active, setActive] = useState(0);
  const basePath = isEnglish ? "/en" : "";
  const current = projects[active];

  return (
    <section id="projects" className="scroll-mt-20 bg-secondary/60 py-20 md:py-28">
      <Container>
        <SectionHead index="02" eyebrow={t.eyebrow} title={t.title} lead={t.lead} />

        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          <ol className="border-t border-foreground/10">
            {projects.map((project, i) => {
              const title = getLocalized(project.title, lang);
              const isActive = i === active;
              return (
                <li key={project.slug} className="border-b border-foreground/10">
                  <Link
                    to={`${basePath}/projects/${project.slug}`}
                    state={{ returnToProjects: true }}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    className="group block py-6 outline-none md:py-7"
                  >
                    {/* inline preview on small screens */}
                    <div className="relative mb-5 aspect-[16/9] overflow-hidden rounded-2xl border border-border lg:hidden">
                      <Preview project={project} alt={title} />
                    </div>

                    <div className="flex items-start gap-5">
                      <span className={`mt-2 w-7 shrink-0 text-xs tabular-nums transition-colors ${isActive ? "text-accent" : "text-muted-foreground"}`}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-4">
                          <h3
                            className={`font-display text-[1.6rem] leading-tight transition-all duration-300 md:text-[2rem] ${
                              isActive ? "text-foreground lg:translate-x-1" : "text-foreground lg:text-foreground/70"
                            } group-focus-visible:underline`}
                          >
                            {title}
                          </h3>
                          <span
                            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                              isActive ? "border-accent bg-accent text-white" : "border-foreground/15 text-foreground/60"
                            }`}
                          >
                            <ArrowUpRight size={18} className={`transition-transform duration-300 ${isActive ? "rotate-45" : ""}`} />
                          </span>
                        </div>
                        <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">{getLocalized(project.overview, lang)}</p>
                        <div className="mt-3 flex flex-wrap items-center gap-1.5">
                          {project.cardTech?.slice(0, 3).map((tech) => (
                            <span key={tech} className="rounded-full bg-card px-2.5 py-0.5 text-[11px] font-medium text-foreground/70 ring-1 ring-border">
                              {tech}
                            </span>
                          ))}
                          {project.grade && (
                            <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-[11px] font-semibold text-accent">
                              {t.grade} {project.grade}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ol>

          {/* sticky preview on large screens */}
          <div className="hidden lg:block">
            <div className="sticky top-28">
              <div className="relative aspect-[16/10] overflow-hidden rounded-[28px] border border-border bg-card shadow-[0_30px_80px_-40px_hsl(var(--foreground)/0.35)]">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={current.slug}
                    initial={{ opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0"
                  >
                    <Preview project={current} alt={getLocalized(current.title, lang)} />
                  </motion.div>
                </AnimatePresence>
              </div>
              <div className="mt-4 flex items-center justify-between text-sm">
                <span className="font-display text-lg">{getLocalized(current.title, lang)}</span>
                <Link
                  to={`${basePath}/projects/${current.slug}`}
                  state={{ returnToProjects: true }}
                  className="inline-flex items-center gap-1 font-semibold text-accent hover:underline"
                >
                  {t.open} <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default WorkIndex;
