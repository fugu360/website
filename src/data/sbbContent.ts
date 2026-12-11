// Content for the recruiter page /sbb (German) and /sbb/fr (French).
// Written for a recruiter who scans many applications: short lines, one idea per block.

export type SbbLang = "de" | "fr";

type Stat = { value: number; decimals?: number; prefix?: string; suffix?: string; label: string };
type Check = { label: string; evidence: string };
type Station = { short: string; area: string; text: string };
type Proof = { slug: string; title: string; badge: string; tag: string; relevance: string };
type Stop = { year: string; label: string; destination?: boolean };
type DocLink = { label: string; href: string };
type Hobby = { icon: "snow" | "chess" | "food"; title: string; text: string };

export type SbbContent = {
  meta: { title: string; description: string };
  nav: { portfolio: string; contact: string; switchLabel: string; switchAria: string };
  board: { heading: string; columns: [string, string, string]; time: string; destination: string; track: string; via: string };
  hero: { kicker: string; titleStart: string; titleAccent: string; lead: string; ctaPrimary: string; ctaSecondary: string };
  stats: { title: string; items: Stat[] };
  check: { title: string; lead: string; button: string; reset: string; done: string; items: Check[] };
  route: { title: string; lead: string; stationLabel: string; stations: Station[] };
  proof: { title: string; lead: string; flip: string; backLabel: string; more: string; items: Proof[] };
  personal: {
    title: string;
    tagline: string;
    portraitAlt: string;
    tapHint: string;
    hobbies: Hobby[];
    announcementLabel: string;
    announcement: string;
  };
  timeline: { title: string; stops: Stop[] };
  docs: { title: string; links: DocLink[] };
  contact: { title: string; text: string; mail: string; linkedin: string; portfolio: string };
  footer: { disclaimer: string };
};

export const sbbEmail = "oehrli.benjamin@gmail.com";
export const sbbLinkedin = "https://www.linkedin.com/in/benjamin-oehrli/";

// Portrait for the personal section. Put the file in public/assets/ and set the path here,
// e.g. "/assets/about me/portrait.jpg". While empty, a monogram is shown instead.
export const sbbPortraitSrc = "";

export const sbbContent: Record<SbbLang, SbbContent> = {
  de: {
    meta: {
      title: "Benjamin Oehrli – Bewerbung Trainee Programm SBB 2027",
      description:
        "Bewerbungsseite von Benjamin Oehrli für das Trainee Programm der SBB: MSc Financial Management, Optimierung, Finanzen und Daten.",
    },
    nav: { portfolio: "Portfolio", contact: "Kontakt", switchLabel: "FR", switchAria: "Passer au français" },
    board: {
      heading: "Abfahrt",
      columns: ["Zeit", "Nach", "Gleis"],
      time: "01.09.27",
      destination: "TRAINEE PROGRAMM SBB",
      track: "1",
      via: "via Universität Bern · Optimierung · Finanzen · Daten",
    },
    hero: {
      kicker: "Bewerbung Trainee Programm 2027",
      titleStart: "Nächster Halt:",
      titleAccent: "SBB",
      lead: "Benjamin Oehrli, MSc Financial Management. Ich mache aus komplexen Planungsproblemen gute Entscheide.",
      ctaPrimary: "In 30 Sekunden",
      ctaSecondary: "Kontakt",
    },
    stats: {
      title: "In 30 Sekunden.",
      items: [
        { value: 3, suffix: "+", label: "Jahre Berufserfahrung in Finanzen, Controlling und IT" },
        { value: 2, label: "Rollen heute bei igs Bern: Controlling und IT-Projektleitung, parallel zum Master" },
        { value: 3, label: "Sprachen: Deutsch, Französisch B2, Englisch B2" },
        { value: 6, suffix: "/6", label: "Anforderungen ans Trainee-Programm erfüllt" },
      ],
    },
    check: {
      title: "Passt das?",
      lead: "Ihre Anforderungen an Trainees. Einmal prüfen, bitte.",
      button: "Prüfen",
      reset: "Nochmals",
      done: "6 von 6 erfüllt. Gute Fahrt.",
      items: [
        { label: "Master bis Programmstart", evidence: "MSc Financial Management, Uni Bern, Februar 2027" },
        { label: "Abschluss < 24 Monate", evidence: "Februar 2027 → Start September 2027" },
        { label: "Deutsch ≥ B2", evidence: "Muttersprache" },
        { label: "2. Landessprache ≥ B2", evidence: "Französisch B2, Gymnasium in Biel/Bienne" },
        { label: "Faszination Mobilität", evidence: "Masterarbeit und Projekte zur Einsatzplanung" },
        { label: "Neue Teams, neue Aufgaben", evidence: "Controlling, IT-Projekte, Uni, Zivildienst, Detailhandel" },
      ],
    },
    route: {
      title: "Meine Route durch die SBB.",
      lead: "Vier Förderstellen. Wählen Sie eine Station.",
      stationLabel: "Förderstelle",
      stations: [
        { short: "Finanzen", area: "Finanzen und Controlling", text: "Planung und Reporting – Erfahrung aus Budget und IKS bringe ich mit." },
        { short: "Infrastruktur", area: "Kapazitäts- und Fahrplanplanung", text: "Optimierungsmodelle dort, wo Trassen und Baustellen zusammenpassen müssen." },
        { short: "Personenverkehr", area: "Rollmaterial und Daten", text: "Fahrzeugeinsatz datenbasiert planen – gerne auch in der Romandie." },
        { short: "Projekt", area: "Eigenes Trainee-Projekt", text: "Eine Effizienzfrage mit einem quantitativen Modell beantworten." },
      ],
    },
    proof: {
      title: "Beweisstücke.",
      lead: "Karte antippen: Was hat das mit der SBB zu tun?",
      flip: "Umdrehen",
      backLabel: "Bezug zur SBB",
      more: "Projekt ansehen",
      items: [
        {
          slug: "masterarbeit",
          title: "Masterarbeit",
          badge: "Note 5.5",
          tag: "Patient:innen optimal auf Spitalzimmer verteilen.",
          relevance: "Gleiche Logik wie beim Rollmaterial-Einsatz: knappe Kapazität, harte Regeln.",
        },
        {
          slug: "agv-scheduling-dss",
          title: "AGV-Einsatzplanung",
          badge: "Note 6.0",
          tag: "Fahrerlose Fahrzeuge mit Batterie- und Zeitlimits einplanen.",
          relevance: "Fahrzeuge unter Energie- und Zeitrestriktionen einsetzen.",
        },
        {
          slug: "bachelorarbeit",
          title: "Bachelorarbeit",
          badge: "Note 5.5",
          tag: "Faire Gruppen mit Pareto-optimalen Kompromissen.",
          relevance: "Zielkonflikte sichtbar machen: Kosten, Pünktlichkeit, Kundschaft.",
        },
        {
          slug: "aktives-portfoliomanagement",
          title: "ESG-Portfolio",
          badge: "Note 5.5",
          tag: "Weniger Risiko als der SMI – mit ESG-Vorgaben.",
          relevance: "Finanzielle Steuerung mit Nachhaltigkeitszielen verbinden.",
        },
      ],
    },
    personal: {
      title: "Abseits der Schiene.",
      tagline: "Analytisch im Kopf, gesellig am Tisch.",
      portraitAlt: "Porträt von Benjamin Oehrli",
      tapHint: "Antippen",
      hobbies: [
        { icon: "snow", title: "Snowboarden", text: "Mein Ausgleich im Winter: Berge, frische Luft und ein bisschen Tempo." },
        { icon: "chess", title: "Schach", text: "Ein paar Züge vorausdenken – auf dem Brett wie im Optimierungsmodell." },
        { icon: "food", title: "Kochen", text: "Gutes Essen schmeckt am besten, wenn man es mit Freunden teilt." },
      ],
      announcementLabel: "Durchsage",
      announcement:
        "Schach, Snowboard und Kochen haben mehr gemeinsam, als man denkt: gut planen – und im richtigen Moment improvisieren.",
    },
    timeline: {
      title: "Mein Fahrplan.",
      stops: [
        { year: "2016", label: "Gymnasium Biel-Seeland" },
        { year: "2020", label: "BSc BWL & Data Science" },
        { year: "2023", label: "Hilfsassistent Finanzen" },
        { year: "2024", label: "MSc Financial Management" },
        { year: "2025", label: "Zivildienst IGS" },
        { year: "Heute", label: "igs Bern: Controlling & IT-Projekte" },
        { year: "2027", label: "Trainee SBB", destination: true },
      ],
    },
    docs: {
      title: "Unterlagen.",
      links: [
        { label: "Studienblatt", href: "/assets/Zeugnisse/2026-12-11_15.03.58_Studienblatt.pdf" },
        { label: "Bachelordiplom", href: "/assets/Zeugnisse/Bachelordiplom.pdf" },
        { label: "Zeugnis Uni Bern", href: "/assets/Zeugnisse/Zwischenzeugnis IWI.pdf" },
        { label: "Zeugnis IGS", href: "/assets/Zeugnisse/Arbeitszeugnis igs.pdf" },
      ],
    },
    contact: {
      title: "Einsteigen, bitte.",
      text: "Ich freue mich auf das Kennenlernen am Trainee Day.",
      mail: "E-Mail schreiben",
      linkedin: "LinkedIn",
      portfolio: "Ganzes Portfolio",
    },
    footer: {
      disclaimer: "Persönliche Bewerbungsseite. Keine offizielle Seite der SBB.",
    },
  },

  fr: {
    meta: {
      title: "Benjamin Oehrli – Candidature Programme Trainee CFF 2027",
      description:
        "Page de candidature de Benjamin Oehrli pour le programme trainee des CFF : MSc Financial Management, optimisation, finance et données.",
    },
    nav: { portfolio: "Portfolio", contact: "Contact", switchLabel: "DE", switchAria: "Auf Deutsch wechseln" },
    board: {
      heading: "Départ",
      columns: ["Heure", "Vers", "Voie"],
      time: "01.09.27",
      destination: "PROGRAMME TRAINEE CFF",
      track: "1",
      via: "via Université de Berne · Optimisation · Finance · Données",
    },
    hero: {
      kicker: "Candidature programme trainee 2027",
      titleStart: "Prochain arrêt :",
      titleAccent: "CFF",
      lead: "Benjamin Oehrli, MSc Financial Management. Je transforme des problèmes de planification complexes en bonnes décisions.",
      ctaPrimary: "En 30 secondes",
      ctaSecondary: "Contact",
    },
    stats: {
      title: "En 30 secondes.",
      items: [
        { value: 3, suffix: "+", label: "années d'expérience en finance, controlling et informatique" },
        { value: 2, label: "rôles actuels chez igs Bern : controlling et gestion de projets IT, en parallèle du master" },
        { value: 3, label: "langues : allemand, français B2, anglais B2" },
        { value: 6, suffix: "/6", label: "exigences du programme trainee remplies" },
      ],
    },
    check: {
      title: "Ça colle ?",
      lead: "Vos exigences envers les trainees. Vérifions.",
      button: "Vérifier",
      reset: "Recommencer",
      done: "6 sur 6 remplies. Bon voyage.",
      items: [
        { label: "Master avant le début", evidence: "MSc Financial Management, Uni Berne, février 2027" },
        { label: "Diplôme < 24 mois", evidence: "février 2027 → début septembre 2027" },
        { label: "Allemand ≥ B2", evidence: "Langue maternelle" },
        { label: "2e langue nationale ≥ B2", evidence: "Français B2, gymnase à Biel/Bienne" },
        { label: "Passion pour la mobilité", evidence: "Mémoire et projets en planification des ressources" },
        { label: "Nouvelles équipes, nouveaux défis", evidence: "Controlling, projets IT, université, service civil, commerce de détail" },
      ],
    },
    route: {
      title: "Mon itinéraire aux CFF.",
      lead: "Quatre affectations. Choisissez une gare.",
      stationLabel: "Affectation",
      stations: [
        { short: "Finance", area: "Finance et controlling", text: "Planification et reporting – j'apporte mon expérience en budget et contrôle interne." },
        { short: "Infrastructure", area: "Capacités et horaire", text: "Des modèles d'optimisation là où sillons et chantiers doivent s'accorder." },
        { short: "Voyageurs", area: "Matériel roulant et données", text: "Planifier l'engagement des véhicules grâce aux données – volontiers en Romandie." },
        { short: "Projet", area: "Projet trainee personnel", text: "Répondre à une question d'efficacité avec un modèle quantitatif." },
      ],
    },
    proof: {
      title: "Pièces à conviction.",
      lead: "Touchez une carte : quel lien avec les CFF ?",
      flip: "Retourner",
      backLabel: "Lien avec les CFF",
      more: "Voir le projet",
      items: [
        {
          slug: "masterarbeit",
          title: "Mémoire de master",
          badge: "Note 5.5",
          tag: "Répartir de façon optimale les patient·e·s dans les chambres d'hôpital.",
          relevance: "Même logique que l'engagement du matériel roulant : capacité limitée, règles strictes.",
        },
        {
          slug: "agv-scheduling-dss",
          title: "Planification d'AGV",
          badge: "Note 6.0",
          tag: "Planifier des véhicules autonomes avec limites de batterie et de temps.",
          relevance: "Engager des véhicules sous contraintes d'énergie et de temps.",
        },
        {
          slug: "bachelorarbeit",
          title: "Travail de bachelor",
          badge: "Note 5.5",
          tag: "Des groupes équitables grâce à des compromis Pareto-optimaux.",
          relevance: "Rendre les arbitrages visibles : coûts, ponctualité, clientèle.",
        },
        {
          slug: "aktives-portfoliomanagement",
          title: "Portefeuille ESG",
          badge: "Note 5.5",
          tag: "Moins de risque que le SMI – avec critères ESG.",
          relevance: "Allier pilotage financier et objectifs de durabilité.",
        },
      ],
    },
    personal: {
      title: "Hors des rails.",
      tagline: "Analytique dans la tête, convivial à table.",
      portraitAlt: "Portrait de Benjamin Oehrli",
      tapHint: "Toucher",
      hobbies: [
        { icon: "snow", title: "Snowboard", text: "Mon équilibre en hiver : la montagne, l'air frais et un peu de vitesse." },
        { icon: "chess", title: "Échecs", text: "Penser quelques coups à l'avance – sur l'échiquier comme dans un modèle d'optimisation." },
        { icon: "food", title: "Cuisine", text: "Un bon repas a meilleur goût quand on le partage entre amis." },
      ],
      announcementLabel: "Annonce",
      announcement:
        "Échecs, snowboard et cuisine ont plus en commun qu'on ne le pense : bien planifier – et improviser au bon moment.",
    },
    timeline: {
      title: "Mon horaire.",
      stops: [
        { year: "2016", label: "Gymnase Biel-Seeland" },
        { year: "2020", label: "BSc gestion & data science" },
        { year: "2023", label: "Assistant finance" },
        { year: "2024", label: "MSc Financial Management" },
        { year: "2025", label: "Service civil IGS" },
        { year: "Auj.", label: "igs Bern : controlling & projets IT" },
        { year: "2027", label: "Trainee CFF", destination: true },
      ],
    },
    docs: {
      title: "Documents.",
      links: [
        { label: "Relevé de notes", href: "/assets/Zeugnisse/2026-03-01_12.43.47_Studienblatt_English.pdf" },
        { label: "Diplôme de bachelor", href: "/assets/Zeugnisse/Bachelordiplom.pdf" },
        { label: "Certificat Uni Berne", href: "/assets/Zeugnisse/Zwischenzeugnis IWI.pdf" },
        { label: "Certificat IGS", href: "/assets/Zeugnisse/Arbeitszeugnis_IGS_English.pdf" },
      ],
    },
    contact: {
      title: "En voiture, s'il vous plaît.",
      text: "Je me réjouis de faire votre connaissance lors du Trainee Day.",
      mail: "Écrire un e-mail",
      linkedin: "LinkedIn",
      portfolio: "Portfolio complet",
    },
    footer: {
      disclaimer: "Page de candidature personnelle. Il ne s'agit pas d'une page officielle des CFF.",
    },
  },
};
