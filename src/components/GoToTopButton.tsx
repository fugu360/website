import { useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";
import { useLocation } from "react-router-dom";

const GoToTopButton = () => {
  const [isVisible, setIsVisible] = useState(false);
  const { pathname } = useLocation();
  const isSbb = pathname.startsWith("/sbb");

  const toggleVisibility = () => {
    setIsVisible(window.scrollY > 300);
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    window.addEventListener("scroll", toggleVisibility);
    return () => {
      window.removeEventListener("scroll", toggleVisibility);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <button
      onClick={scrollToTop}
      className={`fixed right-6 z-40 sm:right-8 ${isSbb ? "bottom-8" : "bottom-[5.25rem] sm:bottom-24"} p-3 rounded-full text-white shadow-lg transition-all duration-300 hover:scale-110 ${
        isSbb
          ? "bg-[#EB0000] hover:bg-[#C60018]"
          : "bg-foreground ring-1 ring-white/25 hover:bg-accent"
      }`}
      aria-label="Scroll to top"
    >
      <ArrowUp size={20} strokeWidth={2} />
    </button>
  );
};

export default GoToTopButton;
