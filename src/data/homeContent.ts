import type { Language } from "@/lib/i18n";

export const contactEmail = "oehrli.benjamin@gmail.com";
export const linkedinUrl = "https://www.linkedin.com/in/benjamin-oehrli/";
export const githubUrl = "https://github.com/fugu360";

export const portraitSrc = "/assets/about me/WhatsApp Image 2026-02-10 at 19.20.22.jpeg";

export type PathKind = "work" | "edu";

export type PathEntry = {
  kind: PathKind;
  period: string;
  title: string;
  place: string;
  current?: boolean;
  points: string[];
  doc?: { label: string; href: string };
};

type HomeContent = {
  nav: { label: string; href: string }[];
  hero: {
    status: string;
    kicker: string;
    titleA: string;
    titleAccent: string;
    titleB: string;
    lead: string;
    ctaWork: string;
    ctaContact: string;
  };
  optimizer: {
    hint: string;
    stops: string;
    naive: string;
    optimized: string;
    saved: string;
    shuffle: string;
    reset: string;
    addPoint: string;
    stop: string;
    dragMe: string;
    label: string;
  };
  now: {
    eyebrow: string;
    title: string;
    todayLabel: string;
    todayRole: string;
    todayPlace: string;
    studyLabel: string;
    study: string;
    studyMeta: string;
    langLabel: string;
    languages: { name: string; level: string; hello: string }[];
    toolsLabel: string;
    tools: { name: string; level: number }[];
    baseLabel: string;
    base: string;
    about: string;
    portraitAlt: string;
  };
  work: {
    eyebrow: string;
    title: string;
    lead: string;
    open: string;
    grade: string;
  };
  path: {
    eyebrow: string;
    title: string;
    filters: { all: string; work: string; edu: string };
    current: string;
    entries: PathEntry[];
  };
  offside: {
    eyebrow: string;
    title: string;
    items: { title: string; text: string; image: string; position?: string }[];
  };
  contact: {
    eyebrow: string;
    title: string;
    lead: string;
    copy: string;
    copied: string;
    location: string;
  };
};

const hobbyImages = {
  food: "/assets/about me/WhatsApp Image 2026-02-10 at 19.20.22 (1).jpeg",
  board: "/assets/about me/WhatsApp Image 2026-02-10 at 19.21.06.jpeg",
  chess: "/assets/about me/WhatsApp Image 2026-02-10 at 19.22.02.jpeg",
};

export const homeContent: Record<Language, HomeContent> = {
  de: {
    nav: [
      { label: "Profil", href: "#about" },
      { label: "Projekte", href: "#projects" },
      { label: "Werdegang", href: "#experience" },
      { label: "Abseits", href: "#offside" },
      { label: "Kontakt", href: "#contact" },
    ],
    hero: {
      status: "Offen für neue Aufgaben ab Herbst 2027",
      kicker: "Benjamin Oehrli · Finance × Operations Research",
      titleA: "Komplexe Probleme,",
      titleAccent: "klare",
      titleB: "Entscheide.",
      lead: "Ich studiere Financial Management an der Universität Bern und arbeite bei igs Bern in Controlling und IT-Projektleitung. Meine Stärke: Finanzen, Daten und Optimierung zu Lösungen verbinden, die im Alltag funktionieren.",
      ctaWork: "Projekte ansehen",
      ctaContact: "Kontakt",
    },
    optimizer: {
      hint: "Eine Rundreise ab Bern. Zieh eine Stadt an einen neuen Ort oder klick ins leere Feld für einen weiteren Stopp. Die Route passt sich live an.",
      stops: "Stopps",
      naive: "Ohne Plan",
      optimized: "Optimiert",
      saved: "kürzer",
      shuffle: "Andere Städte",
      reset: "Zurücksetzen",
      addPoint: "Stopp hinzufügen",
      stop: "Stopp",
      dragMe: "Zieh mich",
      label: "Rundreise Schweiz · live optimiert",
    },
    now: {
      eyebrow: "Profil",
      title: "Kurz und knapp.",
      todayLabel: "Heute",
      todayRole: "Rechnungswesen, Controlling & IT-Projektleitung",
      todayPlace: "igs Bern",
      studyLabel: "Studium",
      study: "MSc Financial Management",
      studyMeta: "Universität Bern · Abschluss Februar 2027",
      langLabel: "Sprachen",
      languages: [
        { name: "Deutsch", level: "Muttersprache", hello: "Grüezi" },
        { name: "Französisch", level: "B2", hello: "Bonjour" },
        { name: "Englisch", level: "B2", hello: "Hello" },
        { name: "Niederländisch", level: "Hörverständnis", hello: "Hallo" },
      ],
      toolsLabel: "Werkzeugkasten",
      tools: [
        { name: "Excel", level: 5 },
        { name: "Python", level: 4 },
        { name: "R", level: 4 },
        { name: "VBA", level: 3 },
        { name: "SAP", level: 3 },
        { name: "Git", level: 3 },
      ],
      baseLabel: "Basis",
      base: "Bern",
      about:
        "Ich mag Probleme, bei denen viele Dinge gleichzeitig stimmen müssen: ein Budget, ein Zeitplan, eine Optimierung. Ausgleich finde ich beim Sport, am Schachbrett und beim Kochen mit Freunden.",
      portraitAlt: "Benjamin Oehrli",
    },
    work: {
      eyebrow: "Projekte",
      title: "Ausgewählte Arbeiten.",
      lead: "Fahre über ein Projekt für eine Vorschau, klick für alle Details.",
      open: "Ansehen",
      grade: "Note",
    },
    path: {
      eyebrow: "Werdegang",
      title: "Der Weg bis hier.",
      filters: { all: "Alles", work: "Arbeit", edu: "Ausbildung" },
      current: "Aktuell",
      entries: [
        {
          kind: "work",
          period: "Aktuell",
          current: true,
          title: "Rechnungswesen/Controlling & IT-Projektleitung",
          place: "igs Bern",
          points: ["Mitarbeit in Rechnungswesen und Controlling", "Leitung von IT-Projekten"],
        },
        {
          kind: "edu",
          period: "2024 – 2027",
          title: "MSc Financial Management",
          place: "Universität Bern",
          points: ["Schwerpunkt Financial Management", "Masterarbeit zur Optimierung von Spitalaufnahmen (Note 5.5)"],
          doc: { label: "Studienblatt", href: "/assets/Zeugnisse/2026-12-11_15.03.58_Studienblatt.pdf" },
        },
        {
          kind: "work",
          period: "2025",
          title: "Zivildienst",
          place: "igs Bern",
          points: [
            "Prozess- und Organisationssupport (QMS, Datenstruktur, Prozessdarstellungen)",
            "Administrative Projektunterstützung (Protokolle, Versand, Statistiken, Rechnungswesen)",
          ],
          doc: { label: "Arbeitszeugnis", href: "/assets/Zeugnisse/Arbeitszeugnis igs.pdf" },
        },
        {
          kind: "work",
          period: "Seit 2023",
          title: "Hilfsassistent",
          place: "Universität Bern",
          points: [
            "Planen, budgetieren und überwachen finanzieller Ressourcen",
            "Erheben und analysieren von periodischen Reportings und finanziellen Trendrechnungen",
            "Mitverantwortung für Führung und Weiterentwicklung des internen Kontrollsystems",
            "Analysieren und optimieren von Geschäftsprozessen",
          ],
          doc: { label: "Zwischenzeugnis", href: "/assets/Zeugnisse/Zwischenzeugnis IWI.pdf" },
        },
        {
          kind: "edu",
          period: "2020 – 2024",
          title: "BSc Business Administration & Data Science",
          place: "Universität Bern",
          points: ["Wirtschaftswissenschaftliche Fakultät", "Bachelorarbeit zu fairer Gruppenbildung (Note 5.5)"],
          doc: { label: "Bachelordiplom", href: "/assets/Zeugnisse/Bachelordiplom.pdf" },
        },
        {
          kind: "work",
          period: "2021",
          title: "Kassierer",
          place: "Migros Brügg",
          points: ["Kundenservice und Kassenabwicklung", "Sorgfalt im Umgang mit Geld und Abrechnungen"],
          doc: { label: "Arbeitszeugnis", href: "/assets/Zeugnisse/Arbeitsuzegnis Migros.pdf" },
        },
        {
          kind: "edu",
          period: "2016 – 2020",
          title: "Gymnasium, Schwerpunkt Wirtschaft & Recht",
          place: "Gymnasium Biel-Seeland",
          points: ["Zweisprachiges Umfeld in Biel/Bienne"],
        },
      ],
    },
    offside: {
      eyebrow: "Abseits",
      title: "Wenn der Laptop zu ist.",
      items: [
        { title: "Gutes Essen", text: "Kochen, probieren, teilen: am liebsten mit Freunden am Tisch.", image: hobbyImages.food, position: "50% 30%" },
        { title: "Aufs Brett", text: "Im Winter auf Schnee, im Sommer auf dem Wasser.", image: hobbyImages.board, position: "55% 60%" },
        { title: "Schach", text: "Ein paar Züge vorausdenken, auf dem Brett wie im Modell.", image: hobbyImages.chess, position: "50% 50%" },
      ],
    },
    contact: {
      eyebrow: "Kontakt",
      title: "Lass uns sprechen.",
      lead: "Ob Stelle, Projekt oder einfach ein Kaffee: Ich freue mich über deine Nachricht.",
      copy: "Klicken zum Kopieren",
      copied: "Kopiert!",
      location: "Bern",
    },
  },
  en: {
    nav: [
      { label: "Profile", href: "#about" },
      { label: "Projects", href: "#projects" },
      { label: "Path", href: "#experience" },
      { label: "Offside", href: "#offside" },
      { label: "Contact", href: "#contact" },
    ],
    hero: {
      status: "Open to new roles from autumn 2027",
      kicker: "Benjamin Oehrli · Finance × Operations Research",
      titleA: "Complex problems,",
      titleAccent: "clear",
      titleB: "decisions.",
      lead: "I study Financial Management at the University of Bern and work at igs Bern in controlling and IT project management. My strength: combining finance, data and optimisation into solutions that work in practice.",
      ctaWork: "See projects",
      ctaContact: "Contact",
    },
    optimizer: {
      hint: "A round trip from Bern. Drag a town somewhere new or click an empty spot to add another stop. The route adapts live.",
      stops: "Stops",
      naive: "No plan",
      optimized: "Optimised",
      saved: "shorter",
      shuffle: "Other towns",
      reset: "Reset",
      addPoint: "Add stop",
      stop: "Stop",
      dragMe: "Drag me",
      label: "Swiss round trip · optimised live",
    },
    now: {
      eyebrow: "Profile",
      title: "In a nutshell.",
      todayLabel: "Today",
      todayRole: "Accounting, controlling & IT project management",
      todayPlace: "igs Bern",
      studyLabel: "Studies",
      study: "MSc Financial Management",
      studyMeta: "University of Bern · graduating February 2027",
      langLabel: "Languages",
      languages: [
        { name: "German", level: "Native", hello: "Grüezi" },
        { name: "French", level: "B2", hello: "Bonjour" },
        { name: "English", level: "B2", hello: "Hello" },
        { name: "Dutch", level: "Comprehension", hello: "Hallo" },
      ],
      toolsLabel: "Toolkit",
      tools: [
        { name: "Excel", level: 5 },
        { name: "Python", level: 4 },
        { name: "R", level: 4 },
        { name: "VBA", level: 3 },
        { name: "SAP", level: 3 },
        { name: "Git", level: 3 },
      ],
      baseLabel: "Based in",
      base: "Bern",
      about:
        "I like problems where many things have to fit at once: a budget, a schedule, an optimisation. I recharge through sport, at the chessboard and cooking with friends.",
      portraitAlt: "Benjamin Oehrli",
    },
    work: {
      eyebrow: "Projects",
      title: "Selected work.",
      lead: "Hover a project for a preview, click for the full story.",
      open: "View",
      grade: "Grade",
    },
    path: {
      eyebrow: "Path",
      title: "How I got here.",
      filters: { all: "All", work: "Work", edu: "Education" },
      current: "Current",
      entries: [
        {
          kind: "work",
          period: "Current",
          current: true,
          title: "Accounting/Controlling & IT Project Lead",
          place: "igs Bern",
          points: ["Accounting and controlling", "Leading IT projects"],
        },
        {
          kind: "edu",
          period: "2024 – 2027",
          title: "MSc Financial Management",
          place: "University of Bern",
          points: ["Focus on financial management", "Master's thesis on optimising hospital admissions (grade 5.5)"],
          doc: { label: "Transcript", href: "/assets/Zeugnisse/2026-03-01_12.43.47_Studienblatt_English.pdf" },
        },
        {
          kind: "work",
          period: "2025",
          title: "Civilian Service",
          place: "igs Bern",
          points: [
            "Process and organisational support (QMS, data structure, process mapping)",
            "Administrative project support (minutes, dispatch, statistics, accounting)",
          ],
          doc: { label: "Reference", href: "/assets/Zeugnisse/Arbeitszeugnis_IGS_English.pdf" },
        },
        {
          kind: "work",
          period: "Since 2023",
          title: "Teaching Assistant",
          place: "University of Bern",
          points: [
            "Planning, budgeting and monitoring of financial resources",
            "Collecting and analysing periodic reporting and financial trend forecasts",
            "Co-responsibility for managing and developing the internal control system",
            "Analysing and optimising business processes",
          ],
          doc: { label: "Interim reference", href: "/assets/Zeugnisse/Zwischenzeugnis IWI.pdf" },
        },
        {
          kind: "edu",
          period: "2020 – 2024",
          title: "BSc Business Administration & Data Science",
          place: "University of Bern",
          points: ["School of Business, Economics and Social Sciences", "Bachelor's thesis on fair group formation (grade 5.5)"],
          doc: { label: "Bachelor diploma", href: "/assets/Zeugnisse/Bachelordiplom.pdf" },
        },
        {
          kind: "work",
          period: "2021",
          title: "Cashier",
          place: "Migros Brügg",
          points: ["Customer service and checkout operations", "Careful handling of cash and reconciliations"],
          doc: { label: "Reference", href: "/assets/Zeugnisse/Arbeitszeugnis_Migros_English.pdf" },
        },
        {
          kind: "edu",
          period: "2016 – 2020",
          title: "High school, Economics & Law",
          place: "Gymnasium Biel-Seeland",
          points: ["Bilingual environment in Biel/Bienne"],
        },
      ],
    },
    offside: {
      eyebrow: "Offside",
      title: "When the laptop is closed.",
      items: [
        { title: "Good food", text: "Cooking, tasting, sharing: ideally with friends around the table.", image: hobbyImages.food, position: "50% 30%" },
        { title: "On board", text: "On snow in winter, on water in summer.", image: hobbyImages.board, position: "55% 60%" },
        { title: "Chess", text: "Thinking a few moves ahead, on the board as in a model.", image: hobbyImages.chess, position: "50% 50%" },
      ],
    },
    contact: {
      eyebrow: "Contact",
      title: "Let's talk.",
      lead: "A role, a project or just a coffee: I look forward to hearing from you.",
      copy: "Click to copy",
      copied: "Copied!",
      location: "Bern",
    },
  },
};
