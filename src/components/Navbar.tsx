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
    const onScroll = () => setScrolled(window.scrollY > 24);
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

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6 md:pt-4">
      <nav
        className={`mx-auto flex h-14 max-w-[1200px] items-center justify-between rounded-full px-3 pl-5 transition-all duration-300 ${
          scrolled || mobileOpen ? "border border-border bg-background/80 shadow-[0_10px_40px_-20px_hsl(var(--foreground)/0.3)] backdrop-blur-xl" : "border border-transparent"
        }`}
      >
        <Link to={homePath} className="flex items-center gap-2 font-display text-lg" aria-label="Benjamin Oehrli">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-foreground text-[13px] font-semibold not-italic text-background">BO</span>
          <span className="hidden sm:inline">Benjamin Oehrli</span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {navLinks.map((item) => {
            const isActive = isHome && active === item.href.slice(1);
            return (
              <li key={item.href}>
                <a href={getHref(item.href)} className={`relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                  {isActive && <motion.span layoutId="nav-active" className="absolute inset-0 rounded-full bg-secondary" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  <span className="relative">{item.label}</span>
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-1">
          <Link
            to={switchTo}
            className="rounded-full px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
            aria-label={isEnglish ? "Auf Deutsch wechseln" : "Switch to English"}
          >
            {isEnglish ? "DE" : "EN"}
          </Link>
          <button onClick={() => setMobileOpen((o) => !o)} className="rounded-full p-2 text-foreground md:hidden" aria-label={lang === "en" ? "Menu" : "Menü"} aria-expanded={mobileOpen}>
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
            className="mx-auto mt-2 max-w-[1200px] rounded-3xl border border-border bg-background/95 p-3 shadow-lg backdrop-blur-xl md:hidden"
          >
            <ul className="flex flex-col">
              {navLinks.map((item) => (
                <li key={item.href}>
                  <a href={getHref(item.href)} onClick={() => setMobileOpen(false)} className="block rounded-2xl px-4 py-3 font-display text-xl transition-colors hover:bg-secondary">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
