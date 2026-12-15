import { useLanguage } from "@/lib/i18n";
import { ChartShell } from "./ChartShell";
import { C } from "./chartTheme";

// How this website is served, drawn as a small transit map: the orange line is a page visit,
// the green line branches off at the Raspberry Pi for the AI chat.
type Station = { x: number; y: number; name: string; sub: string; hub?: boolean };

const LINE_Y = 232;
const CHAT_Y = 372;

const Stop = ({ s, color }: { s: Station; color: string }) => (
  <g>
    {s.hub ? (
      <rect x={s.x - 15} y={s.y - 11} width={30} height={22} rx={11} fill="#fff" stroke={C.ink} strokeWidth={3} />
    ) : (
      <circle cx={s.x} cy={s.y} r={9} fill="#fff" stroke={color} strokeWidth={4} />
    )}
    {!s.hub && (
      <>
        <text x={s.x} y={s.y + 38} fill={C.ink} fontSize={16} fontWeight={650} fontFamily={C.font} textAnchor="middle">
          {s.name}
        </text>
        <text x={s.x} y={s.y + 57} fill={C.muted} fontSize={12.5} fontFamily={C.font} textAnchor="middle">
          {s.sub}
        </text>
      </>
    )}
  </g>
);

const PortfolioWebsiteGraphic = () => {
  const { isEnglish } = useLanguage();
  const t = isEnglish
    ? {
        title: "Portfolio website",
        subtitle: "How a visit travels · self-hosted on a Raspberry Pi",
        web: "Website",
        chat: "AI chat",
        visitor: ["Visitor", "Browser"],
        pi: ["Raspberry Pi", "Apache · HTTPS"],
        app: ["React app", "Vite · TypeScript"],
        pages: ["Projects", "Pages & PDFs"],
        server: ["Chat server", "Node · /api/chat"],
        api: ["Claude API", "Answers as Benjamin"],
      }
    : {
        title: "Portfolio-Website",
        subtitle: "Der Weg eines Besuchs · selbst gehostet auf einem Raspberry Pi",
        web: "Website",
        chat: "KI-Chat",
        visitor: ["Besucher", "Browser"],
        pi: ["Raspberry Pi", "Apache · HTTPS"],
        app: ["React-App", "Vite · TypeScript"],
        pages: ["Projekte", "Seiten & PDFs"],
        server: ["Chat-Server", "Node · /api/chat"],
        api: ["Claude API", "antwortet als Benjamin"],
      };

  const visitor: Station = { x: 110, y: LINE_Y, name: t.visitor[0], sub: t.visitor[1] };
  const pi: Station = { x: 300, y: LINE_Y, name: t.pi[0], sub: t.pi[1], hub: true };
  const app: Station = { x: 500, y: LINE_Y, name: t.app[0], sub: t.app[1] };
  const pages: Station = { x: 690, y: LINE_Y, name: t.pages[0], sub: t.pages[1] };
  const server: Station = { x: 470, y: CHAT_Y, name: t.server[0], sub: t.server[1] };
  const api: Station = { x: 670, y: CHAT_Y, name: t.api[0], sub: t.api[1] };

  const chatPath = `M${pi.x} ${pi.y} C ${pi.x + 10} ${CHAT_Y - 40}, ${pi.x + 40} ${CHAT_Y}, ${pi.x + 110} ${CHAT_Y} L ${api.x} ${CHAT_Y}`;

  return (
    <ChartShell title={t.title} subtitle={t.subtitle} label={`${t.title}: ${t.subtitle}`}>
      {/* legend */}
      <g fontFamily={C.font} fontSize={12.5}>
        <rect x={44} y={104} width={26} height={7} rx={3.5} fill={C.accent} />
        <text x={78} y={111.5} fill={C.ink}>
          {t.web}
        </text>
        <rect x={150} y={104} width={26} height={7} rx={3.5} fill={C.second} />
        <text x={184} y={111.5} fill={C.ink}>
          {t.chat}
        </text>
      </g>

      {/* lines */}
      <path d={chatPath} fill="none" stroke={C.second} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      <line x1={visitor.x} y1={LINE_Y} x2={pages.x} y2={LINE_Y} stroke={C.accent} strokeWidth={9} strokeLinecap="round" />
      <line x1={visitor.x} y1={LINE_Y} x2={pages.x} y2={LINE_Y} stroke="#fff" strokeWidth={1.6} strokeDasharray="2 14" strokeLinecap="round" />

      {/* stations */}
      <Stop s={visitor} color={C.accent} />
      <Stop s={app} color={C.accent} />
      <Stop s={pages} color={C.accent} />
      <Stop s={server} color={C.second} />
      <Stop s={api} color={C.second} />
      <Stop s={pi} color={C.ink} />
      {/* the hub's labels sit above the line, where nothing else is */}
      <text x={pi.x} y={pi.y - 46} fill={C.ink} fontSize={16} fontWeight={650} fontFamily={C.font} textAnchor="middle">
        {t.pi[0]}
      </text>
      <text x={pi.x} y={pi.y - 27} fill={C.muted} fontSize={12.5} fontFamily={C.font} textAnchor="middle">
        {t.pi[1]}
      </text>
    </ChartShell>
  );
};

export default PortfolioWebsiteGraphic;
