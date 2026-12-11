import { motion } from "framer-motion";
import { homeContent } from "@/data/homeContent";
import { useLanguage } from "@/lib/i18n";
import { Container, SectionHead } from "./shared";

const tilts = [-2.5, 1.5, -1];

const Offside = () => {
  const { lang } = useLanguage();
  const t = homeContent[lang].offside;

  return (
    <section id="offside" className="scroll-mt-20 overflow-hidden bg-secondary/60 py-20 md:py-28">
      <Container>
        <SectionHead index="04" eyebrow={t.eyebrow} title={t.title} />
        <div className="grid gap-8 sm:grid-cols-3 sm:gap-6">
          {t.items.map((item, i) => (
            <motion.figure
              key={item.title}
              initial={{ opacity: 0, y: 40, rotate: 0 }}
              whileInView={{ opacity: 1, y: 0, rotate: tilts[i] }}
              whileHover={{ rotate: 0, y: -8, scale: 1.02 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ type: "spring", stiffness: 160, damping: 18, delay: i * 0.05 }}
              className="rounded-[22px] bg-card p-3 pb-5 shadow-[0_24px_60px_-30px_hsl(var(--foreground)/0.35)]"
            >
              <div className="aspect-[4/5] overflow-hidden rounded-[16px]">
                <img src={encodeURI(item.image)} alt={item.title} className="h-full w-full object-cover" style={{ objectPosition: item.position }} loading="lazy" />
              </div>
              <figcaption className="px-2 pt-4">
                <p className="font-display text-2xl">{item.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </Container>
    </section>
  );
};

export default Offside;
