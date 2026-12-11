import { useLanguage } from "@/lib/i18n";
import { AxisText, ChartShell } from "./ChartShell";
import { C, P, linePath, seeded } from "./chartTheme";

// Monte Carlo price paths under geometric Brownian motion, with the terminal distribution on the right.
const S0 = 100;
const K = 115;
const MU = 0.06;
const SIGMA = 0.24;
const STEPS = 50;
const PATHS = 48;
const RIGHT = 590;
const Y_MIN = 50;
const Y_MAX = 180;

const toX = (step: number) => P.left + (step / STEPS) * (RIGHT - P.left);
const toY = (s: number) => P.bottom - ((s - Y_MIN) / (Y_MAX - Y_MIN)) * (P.bottom - P.top);
const clampY = (s: number) => Math.min(Y_MAX, Math.max(Y_MIN, s));

const rand = seeded(7);
const normal = () => {
  const u = Math.max(rand(), 1e-9);
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};

const dt = 1 / STEPS;
const paths: number[][] = Array.from({ length: PATHS }, () => {
  const p = [S0];
  for (let i = 1; i <= STEPS; i++) {
    const prev = p[i - 1];
    p.push(prev * Math.exp((MU - 0.5 * SIGMA ** 2) * dt + SIGMA * Math.sqrt(dt) * normal()));
  }
  return p;
});
const expected = Array.from({ length: STEPS + 1 }, (_, i) => S0 * Math.exp(MU * i * dt));

// Histogram of terminal prices.
const BIN = 10;
const bins = Array.from({ length: (Y_MAX - Y_MIN) / BIN }, (_, i) => ({ lo: Y_MIN + i * BIN, n: 0 }));
paths.forEach((p) => {
  const s = clampY(p[STEPS]);
  const idx = Math.min(bins.length - 1, Math.floor((s - Y_MIN) / BIN));
  bins[idx].n += 1;
});
const maxN = Math.max(...bins.map((b) => b.n));
const inTheMoney = paths.filter((p) => p[STEPS] > K).length;

const DerivativesPricingGraphic = () => {
  const { isEnglish } = useLanguage();
  const t = isEnglish
    ? {
        title: "Monte Carlo simulation",
        subtitle: `Geometric Brownian motion · ${PATHS} paths · ${inTheMoney} end above strike K`,
        x: "Trading year",
        y: "Price S(t)",
        mean: "E[S(t)]",
        strike: "Strike K",
        dist: "Distribution at T",
      }
    : {
        title: "Monte-Carlo-Simulation",
        subtitle: `Geometrische Brownsche Bewegung · ${PATHS} Pfade · ${inTheMoney} enden über dem Strike K`,
        x: "Handelsjahr",
        y: "Kurs S(t)",
        mean: "E[S(t)]",
        strike: "Strike K",
        dist: "Verteilung bei T",
      };

  const histX = RIGHT + 18;
  const histW = 100;

  return (
    <ChartShell title={t.title} subtitle={t.subtitle} label={t.title}>
      <defs>
        <clipPath id="mc-plot">
          <rect x={P.left} y={P.top - 4} width={RIGHT - P.left} height={P.bottom - P.top + 8} />
        </clipPath>
      </defs>

      {/* grid */}
      {[60, 90, 120, 150, 180].map((v) => (
        <g key={v}>
          <line x1={P.left} x2={histX + histW} y1={toY(v)} y2={toY(v)} stroke={C.grid} strokeDasharray="4 5" />
          <AxisText x={P.left - 12} y={toY(v) + 4} anchor="end">
            {v}
          </AxisText>
        </g>
      ))}
      <line x1={P.left} x2={RIGHT} y1={P.bottom} y2={P.bottom} stroke={C.faint} />
      {["0", "¼", "½", "¾", "1"].map((label, i) => (
        <AxisText key={label} x={toX((i * STEPS) / 4)} y={P.bottom + 24}>
          {label}
        </AxisText>
      ))}
      <AxisText x={(P.left + RIGHT) / 2} y={P.bottom + 52}>
        {t.x}
      </AxisText>
      <AxisText x={P.left - 48} y={(P.top + P.bottom) / 2} rotate>
        {t.y}
      </AxisText>

      {/* simulated paths */}
      <g clipPath="url(#mc-plot)">
        {paths.map((p, i) => (
          <path
            key={i}
            d={linePath(p.map((s, j) => [toX(j), toY(s)]))}
            fill="none"
            stroke={p[STEPS] > K ? C.accent : C.faint}
            strokeOpacity={p[STEPS] > K ? 0.38 : 0.55}
            strokeWidth={1.2}
          />
        ))}
      </g>

      {/* strike */}
      <line x1={P.left} x2={histX + histW} y1={toY(K)} y2={toY(K)} stroke={C.warm} strokeWidth={2} strokeDasharray="8 5" />
      <rect x={P.left + 8} y={toY(K) - 24} width={70} height={19} rx={9.5} fill={C.warm} />
      <text x={P.left + 43} y={toY(K) - 10.5} fill="#fff" fontSize={11.5} fontWeight={650} fontFamily={C.font} textAnchor="middle">
        {t.strike}
      </text>

      {/* expected value */}
      <path d={linePath(expected.map((s, j) => [toX(j), toY(s)]))} fill="none" stroke={C.ink} strokeWidth={3} strokeLinecap="round" />
      <circle cx={toX(0)} cy={toY(S0)} r={5} fill={C.ink} />
      <text x={toX(STEPS) - 6} y={toY(expected[STEPS]) + 22} fill={C.ink} fontSize={13} fontWeight={650} fontFamily={C.font} textAnchor="end">
        {t.mean}
      </text>

      {/* terminal distribution */}
      <line x1={histX} x2={histX} y1={P.top} y2={P.bottom} stroke={C.faint} />
      {bins.map((b) => {
        const w = (b.n / maxN) * histW;
        const yTop = toY(b.lo + BIN);
        const h = toY(b.lo) - yTop - 2;
        return <rect key={b.lo} x={histX} y={yTop + 1} width={w} height={h} rx={2} fill={b.lo >= K ? C.accent : C.faint} fillOpacity={b.lo >= K ? 0.85 : 0.8} />;
      })}
      <AxisText x={histX + histW / 2} y={P.bottom + 24}>
        {t.dist}
      </AxisText>
    </ChartShell>
  );
};

export default DerivativesPricingGraphic;
