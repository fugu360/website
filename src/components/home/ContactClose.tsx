import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Github, Linkedin, MapPin } from "lucide-react";
import { contactEmail, githubUrl, homeContent, linkedinUrl } from "@/data/homeContent";
import { useLanguage } from "@/lib/i18n";
import { Container } from "./shared";

const ContactClose = () => {
  const { lang } = useLanguage();
  const t = homeContent[lang].contact;
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${contactEmail}`;
    }
  };

  return (
    <section id="contact" className="scroll-mt-20 bg-foreground py-24 text-background md:py-32">
      <Container>
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.7 }}>
          <p className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.2em] text-background/60">
            <span className="tabular-nums text-accent">05</span>
            <span className="h-px w-8 bg-background/20" />
            {t.eyebrow}
          </p>
          <h2 className="mt-5 font-display text-[3.2rem] font-normal leading-[0.98] tracking-tight md:text-[6rem]">{t.title}</h2>
          <p className="mt-6 max-w-xl text-lg text-background/70">{t.lead}</p>

          <button
            type="button"
            onClick={copy}
            className="group mt-12 flex w-full max-w-full items-center justify-between gap-4 border-b border-background/20 pb-5 text-left transition-colors hover:border-accent"
            aria-label={`${contactEmail} – ${t.copy}`}
          >
            <span className="min-w-0 break-all font-display text-[1.6rem] transition-colors group-hover:text-accent sm:text-[2.4rem] md:text-[3.2rem]">{contactEmail}</span>
            <span className="relative inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-background text-foreground transition-transform group-hover:scale-110">
              <AnimatePresence mode="wait" initial={false}>
                {copied ? (
                  <motion.span key="ok" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                    <Check size={20} />
                  </motion.span>
                ) : (
                  <motion.span key="copy" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                    <Copy size={18} />
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
          </button>
          <p aria-live="polite" className="mt-3 h-5 text-sm text-background/60">
            {copied ? t.copied : t.copy}
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <a href={linkedinUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-background/20 px-5 py-2.5 text-sm font-semibold transition-colors hover:border-background/60">
              <Linkedin size={16} /> LinkedIn
            </a>
            <a href={githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-background/20 px-5 py-2.5 text-sm font-semibold transition-colors hover:border-background/60">
              <Github size={16} /> GitHub
            </a>
            <span className="ml-1 inline-flex items-center gap-1.5 text-sm text-background/60">
              <MapPin size={15} /> {t.location}
            </span>
          </div>
        </motion.div>
      </Container>
    </section>
  );
};

export default ContactClose;
