import { motion } from "framer-motion";
import type { ReactNode } from "react";

export const Container = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`mx-auto w-full max-w-[1200px] px-5 md:px-8 ${className}`}>{children}</div>
);

export const SectionHead = ({ eyebrow, title, lead, index }: { eyebrow: string; title: string; lead?: string; index: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-80px" }}
    transition={{ duration: 0.6 }}
    className="mb-12 md:mb-16"
  >
    <p className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
      <span className="tabular-nums text-accent">{index}</span>
      <span className="h-px w-8 bg-border" />
      {eyebrow}
    </p>
    <h2 className="mt-4 font-display text-[2.4rem] font-normal leading-[1.05] tracking-tight md:text-[3.6rem]">{title}</h2>
    {lead && <p className="mt-4 max-w-xl text-base text-muted-foreground md:text-lg">{lead}</p>}
  </motion.div>
);
