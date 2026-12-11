import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import HomeHero from "@/components/home/HomeHero";
import NowBento from "@/components/home/NowBento";
import WorkIndex from "@/components/home/WorkIndex";
import PathTimeline from "@/components/home/PathTimeline";
import Offside from "@/components/home/Offside";
import ContactClose from "@/components/home/ContactClose";
import Footer from "@/components/Footer";
import { baseKeywords, setSeo } from "@/lib/seo";

const Index = () => {
  const location = useLocation();

  useEffect(() => {
    setSeo({
      title: "Benjamin Oehrli - Portfolio",
      description:
        "Portfolio von Benjamin Oehrli: MSc Financial Management (Uni Bern), Controlling und IT-Projektleitung bei igs Bern. Projekte in Finance, Operations Research und Python.",
      keywords: baseKeywords,
      canonical: "https://www.benjamin-oehrli.ch/",
      ogUrl: "https://www.benjamin-oehrli.ch/",
    });
  }, []);

  useEffect(() => {
    if (!location.hash) {
      return;
    }

    const targetId = location.hash.replace("#", "");
    const target = document.getElementById(targetId);
    if (!target) {
      return;
    }

    const preferAuto = Boolean((location.state as { noSmooth?: boolean } | null)?.noSmooth);
    if (!preferAuto) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    const html = document.documentElement;
    const body = document.body;
    const previousHtmlBehavior = html.style.scrollBehavior;
    const previousBodyBehavior = body.style.scrollBehavior;

    html.style.scrollBehavior = "auto";
    body.style.scrollBehavior = "auto";
    target.scrollIntoView({ behavior: "auto", block: "start" });

    const restoreId = window.setTimeout(() => {
      html.style.scrollBehavior = previousHtmlBehavior;
      body.style.scrollBehavior = previousBodyBehavior;
    }, 0);

    return () => {
      window.clearTimeout(restoreId);
      html.style.scrollBehavior = previousHtmlBehavior;
      body.style.scrollBehavior = previousBodyBehavior;
    };
  }, [location.hash, location.state]);

  return (
    <div id="top" className="min-h-screen bg-background">
      <Navbar />
      <main>
        <HomeHero />
        <NowBento />
        <WorkIndex />
        <PathTimeline />
        <Offside />
        <ContactClose />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
