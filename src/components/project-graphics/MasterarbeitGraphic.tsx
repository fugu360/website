import { useLanguage } from "@/lib/i18n";
import { AxisText, ChartShell } from "./ChartShell";
import { C, P, linePath } from "./chartTheme";

// Schematic: objective value over solver time on a large instance (lower is better).
const RIGHT = 610;
const toX = (t: number) => P.left + (t / 60) * (RIGHT - P.left);
const toY = (v: number) => P.bottom - (v / 100) * (P.bottom - P.top);

const curve = (floor: number, tau: number, delay = 0) =>
  Array.from({ length: 241 }, (_, i) => {
    const t = i / 4;
    const v = t < delay ? 100 : floor + (100 - floor) * Math.exp(-(t - delay) / tau);
    return [toX(t), toY(v)] as [number, number];
  });

const milp = curve(76, 9, 0.5);
const cohort = curve(24, 3);
const multi = curve(14, 1.3);

const MasterarbeitGraphic = () => {
  const { isEnglish } = useLanguage();
  const t = isEnglish
    ? {
        title: "Solution quality over time",
        subtitle: "Large instance, schematic · lower is better",
        y: "Objective value (normalised)",
        x: "Solver time",
        milp: "MILP (exact)",
        cohort: "Adaptive Cohort",
        multi: "Multi-Strategy",
        gap: "Advantage of the matheuristics",
      }
    : {
        title: "Lösungsqualität über die Zeit",
        subtitle: "Grosse Instanz, schematisch · tiefer ist besser",
        y: "Zielfunktionswert (normiert)",
        x: "Rechenzeit",
        milp: "MILP (exakt)",
        cohort: "Adaptive Cohort",
        multi: "Multi-Strategy",
        gap: "Vorsprung der Matheuristiken",
      };

  const gapArea = `${linePath(milp)} L${multi
    .slice()
    .reverse()
    .map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(" L")} Z`;
  const end = (pts: [number, number][]) => pts[pts.length - 1];

  return (
    <ChartShell title={t.title} subtitle={t.subtitle} label={t.title}>
      {/* grid */}
      {[25, 50, 75, 100].map((v) => (
        <g key={v}>
          <line x1={P.left} x2={RIGHT} y1={toY(v)} y2={toY(v)} stroke={C.grid} strokeDasharray="4 5" />
          <AxisText x={P.left - 12} y={toY(v) + 4} anchor="end">
            {v}
          </AxisText>
        </g>
      ))}
      <line x1={P.left} x2={RIGHT} y1={P.bottom} y2={P.bottom} stroke={C.faint} />
      {[0, 15, 30, 45, 60].map((m) => (
        <AxisText key={m} x={toX(m)} y={P.bottom + 24}>
          {`${m} min`}
        </AxisText>
      ))}
      <AxisText x={(P.left + RIGHT) / 2} y={P.bottom + 52}>
        {t.x}
      </AxisText>
      <AxisText x={P.left - 50} y={(P.top + P.bottom) / 2} rotate>
        {t.y}
      </AxisText>

      {/* advantage area */}
      <path d={gapArea} fill={C.accentWash} />
      <text x={toX(33)} y={toY(47)} fill={C.accent} fontSize={13} fontWeight={600} fontFamily={C.font} textAnchor="middle">
        {t.gap}
      </text>

      {/* 4-minute marker */}
      <line x1={toX(4)} x2={toX(4)} y1={P.top - 6} y2={P.bottom} stroke={C.ink} strokeOpacity={0.5} strokeDasharray="2 4" />
      <text x={toX(4) + 6} y={P.top + 4} fill={C.ink} fontSize={12} fontWeight={600} fontFamily={C.font}>
        4 min
      </text>

      {/* lines */}
      <path d={linePath(milp)} fill="none" stroke={C.muted} strokeWidth={2.2} strokeDasharray="7 5" />
      <path d={linePath(cohort)} fill="none" stroke={C.accentSoft} strokeWidth={3} strokeLinecap="round" />
      <path d={linePath(multi)} fill="none" stroke={C.accent} strokeWidth={3.5} strokeLinecap="round" />

      {/* direct labels */}
      {[
        { pts: milp, label: t.milp, color: C.muted, dy: 0 },
        { pts: cohort, label: t.cohort, color: "#7C74EC", dy: -6 },
        { pts: multi, label: t.multi, color: C.accent, dy: 8 },
      ].map(({ pts, label, color, dy }) => (
        <g key={label}>
          <circle cx={end(pts)[0]} cy={end(pts)[1]} r={4} fill={color} />
          <text x={end(pts)[0] + 12} y={end(pts)[1] + 4 + dy} fill={color} fontSize={13.5} fontWeight={650} fontFamily={C.font}>
            {label}
          </text>
        </g>
      ))}
    </ChartShell>
  );
};

export default MasterarbeitGraphic;
