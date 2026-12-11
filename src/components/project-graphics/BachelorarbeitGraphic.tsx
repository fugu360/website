import { useLanguage } from "@/lib/i18n";
import { AxisText, ChartShell } from "./ChartShell";
import { C, P, seeded, smoothPath } from "./chartTheme";

// Pareto frontier between similarity of group performance (x) and diversity (y), both "higher is better".
const RIGHT = 700;
const toX = (v: number) => P.left + v * (RIGHT - P.left);
const toY = (v: number) => P.bottom - v * (P.bottom - P.top);

// Frontier: concave trade-off curve.
const frontier = Array.from({ length: 9 }, (_, i) => {
  const x = 0.08 + i * 0.105;
  const y = Math.sqrt(Math.max(0, 1 - x ** 2.2)) * 0.92;
  return [x, y] as [number, number];
});

// Dominated solutions: random points below the frontier.
const rand = seeded(42);
const dominated: [number, number][] = [];
while (dominated.length < 46) {
  const x = 0.05 + rand() * 0.84;
  const yMax = Math.sqrt(Math.max(0, 1 - x ** 2.2)) * 0.92;
  const y = rand() * yMax * 0.9;
  const inLabel = x > 0.27 && x < 0.66 && y > 0.6;
  if (yMax - y > 0.05 && !inLabel) dominated.push([x, y]);
}

const BachelorarbeitGraphic = () => {
  const { isEnglish } = useLanguage();
  const t = isEnglish
    ? {
        title: "Pareto frontier",
        subtitle: "Diversity vs. similar performance of the groups (MILP)",
        x: "Similar performance between groups →",
        y: "Diversity →",
        frontier: "Pareto frontier",
        dominated: "Dominated solutions",
        note: "Every blue point is a fair compromise",
      }
    : {
        title: "Pareto-Grenze",
        subtitle: "Diversität vs. ähnliche Leistung der Gruppen (MILP)",
        x: "Ähnliche Leistung zwischen Gruppen →",
        y: "Diversität →",
        frontier: "Pareto-Grenze",
        dominated: "Dominierte Lösungen",
        note: "Jeder blaue Punkt ist ein fairer Kompromiss",
      };

  const pts = frontier.map(([x, y]) => [toX(x), toY(y)] as [number, number]);
  const curve = smoothPath(pts, 0.6);
  const area = `${curve} L${toX(frontier[frontier.length - 1][0]).toFixed(1)} ${P.bottom} L${P.left} ${P.bottom} L${P.left} ${pts[0][1].toFixed(1)} Z`;

  return (
    <ChartShell title={t.title} subtitle={t.subtitle} label={t.title}>
      {/* grid */}
      {[0.25, 0.5, 0.75, 1].map((v) => (
        <line key={v} x1={P.left} x2={RIGHT} y1={toY(v)} y2={toY(v)} stroke={C.grid} strokeDasharray="4 5" />
      ))}
      <line x1={P.left} x2={RIGHT} y1={P.bottom} y2={P.bottom} stroke={C.faint} />
      <line x1={P.left} x2={P.left} y1={P.top} y2={P.bottom} stroke={C.faint} />
      <AxisText x={(P.left + RIGHT) / 2} y={P.bottom + 32}>
        {t.x}
      </AxisText>
      <AxisText x={P.left - 22} y={(P.top + P.bottom) / 2} rotate>
        {t.y}
      </AxisText>

      {/* feasible region below the frontier */}
      <path d={area} fill={C.accentWash} fillOpacity={0.7} />

      {dominated.map(([x, y], i) => (
        <circle key={i} cx={toX(x)} cy={toY(y)} r={4.5} fill={C.faint} fillOpacity={0.75} />
      ))}

      <path d={curve} fill="none" stroke={C.accent} strokeWidth={3} strokeLinecap="round" />
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={6.5} fill={C.accent} stroke="#fff" strokeWidth={2} />
      ))}

      {/* direct labels */}
      <text x={toX(0.3)} y={toY(0.74)} fill={C.accent} fontSize={14} fontWeight={650} fontFamily={C.font}>
        {t.frontier}
      </text>
      <text x={toX(0.3)} y={toY(0.74) + 18} fill={C.muted} fontSize={12} fontFamily={C.font}>
        {t.note}
      </text>

      {/* legend */}
      <g transform={`translate(${RIGHT - 170} ${P.top + 6})`}>
        <circle cx={6} cy={0} r={6} fill={C.accent} stroke="#fff" strokeWidth={2} />
        <text x={18} y={4.5} fill={C.ink} fontSize={12.5} fontFamily={C.font}>
          {t.frontier}
        </text>
        <circle cx={6} cy={22} r={4.5} fill={C.faint} />
        <text x={18} y={26.5} fill={C.ink} fontSize={12.5} fontFamily={C.font}>
          {t.dominated}
        </text>
      </g>
    </ChartShell>
  );
};

export default BachelorarbeitGraphic;
