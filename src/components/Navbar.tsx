import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { useLanguage } from "@/lib/i18n";
import { homeContent } from "@/data/homeContent";

const Navbar = () => {
  const location = useLocation();
  const { lang, isEnglish } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  const isHome = location.pathname === "/" || location.pathname === "/en";
  const homePath = isEnglish ? "/en" : "/";
  const navLinks = homeContent[lang].nav;
  const getHref = (href: string) => (isHome ? href : `${homePath}${href}`);

  const pathWithoutLang = isEnglish ? location.pathname.replace(/^\/en/, "") : location.pathname;
  const dePath = pathWithoutLang === "" ? "/" : pathWithoutLang;
  const enPath = isEnglish ? location.pathname : `/en${location.pathname === "/" ? "" : location.pathname}`;
  const switchTo = `${isEnglish ? dePath : enPath}${location.hash}`;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      if (window.scrollY < 200) setActive(null);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the section currently in view.
  useEffect(() => {
    if (!isHome) return;
    const ids = navLinks.map((l) => l.href.slice(1));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [isHome, navLinks]);

  const solid = scrolled || mobileOpen || !isHome;
  const switchLabel = isEnglish ? "Auf Deutsch wechseln" : "Switch to English";

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${solid ? "bg-background/85 backdrop-blur-md" : "bg-transparent"}`}>
      <a href="#main" className="sr-only rounded-full bg-foreground px-4 py-2 text-sm text-background focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-[60]">
        {lang === "en" ? "Skip to content" : "Zum Inhalt springen"}
      </a>
      <nav className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-4 px-5 md:px-10">
        <Link to={homePath} className="flex items-center gap-2.5 whitespace-nowrap font-display text-[18px] font-bold tracking-tight">
          <span className="h-3 w-3 rounded-full" style={{ background: "hsl(var(--route))" }} aria-hidden />
          Benjamin Oehrli
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {navLinks.map((item) => {
            const isActive = isHome && active === item.href.slice(1);
            return (
              <li key={item.href}>
                <a
                  href={getHref(item.href)}
                  aria-current={isActive ? "true" : undefined}
                  className={`inline-flex h-10 items-center rounded-full px-3.5 text-[15px] font-medium transition-colors ${
                    isActive ? "bg-foreground text-background" : "hover:bg-foreground/[0.07]"
                  }`}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
          <li className="ml-2">
            <Link to={switchTo} aria-label={switchLabel} className="inline-flex h-10 items-center rounded-full border-2 border-foreground px-3.5 text-[14px] font-bold transition-colors hover:bg-foreground hover:text-background">
              {isEnglish ? "DE" : "EN"}
            </Link>
          </li>
        </ul>

        <div className="flex items-center gap-1 md:hidden">
          <Link to={switchTo} aria-label={switchLabel} className="inline-flex h-11 min-w-11 items-center justify-center rounded-full px-2 text-[15px] font-bold">
            {isEnglish ? "DE" : "EN"}
          </Link>
          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-foreground text-background"
            aria-label={lang === "en" ? "Menu" : "Menü"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="mx-3 rounded-[24px] bg-card p-2 shadow-[0_24px_50px_-28px_hsl(var(--foreground)/0.5)] ring-1 ring-border md:hidden"
          >
            <ul className="flex flex-col">
              {navLinks.map((item, i) => (
                <motion.li key={item.href} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.03 * i }}>
                  <a href={getHref(item.href)} onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-2xl px-4 py-3 font-display text-[1.5rem] font-bold transition-colors hover:bg-secondary">
                    <span className="h-2.5 w-2.5 rounded-full border-2 border-foreground/40" aria-hidden />
                    {item.label}
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
