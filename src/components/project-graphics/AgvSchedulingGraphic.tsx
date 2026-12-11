import { useLanguage } from "@/lib/i18n";
import { AxisText, ChartShell } from "./ChartShell";
import { C, P } from "./chartTheme";

// Gantt chart of an AGV schedule: transport orders, charging stops and idle time per vehicle.
type Kind = "task" | "charge" | "idle";
type Block = { s: number; e: number; label?: string; kind: Kind };

const LEFT = 140;
const RIGHT = 700;
const toX = (t: number) => LEFT + (t / 100) * (RIGHT - LEFT);
const ROW_H = 54;
const ROW_GAP = 26;
const TOP = P.top + 30;

const vehicles: { name: string; color: string; blocks: Block[] }[] = [
  {
    name: "AGV 1",
    color: C.accent,
    blocks: [
      { s: 0, e: 22, label: "T1", kind: "task" },
      { s: 22, e: 30, kind: "charge" },
      { s: 30, e: 52, label: "T2", kind: "task" },
      { s: 52, e: 57, kind: "idle" },
      { s: 57, e: 76, label: "T3", kind: "task" },
      { s: 76, e: 100, label: "T4", kind: "task" },
    ],
  },
  {
    name: "AGV 2",
    color: "#7C74EC",
    blocks: [
      { s: 0, e: 11, kind: "idle" },
      { s: 11, e: 36, label: "T5", kind: "task" },
      { s: 36, e: 58, label: "T6", kind: "task" },
      { s: 58, e: 68, kind: "charge" },
      { s: 68, e: 100, label: "T7", kind: "task" },
    ],
  },
  {
    name: "AGV 3",
    color: C.ink,
    blocks: [
      { s: 0, e: 25, label: "T8", kind: "task" },
      { s: 25, e: 36, kind: "idle" },
      { s: 36, e: 56, label: "T9", kind: "task" },
      { s: 56, e: 66, kind: "charge" },
      { s: 66, e: 84, label: "T10", kind: "task" },
      { s: 84, e: 100, label: "T11", kind: "task" },
    ],
  },
];

const Bolt = ({ x, y }: { x: number; y: number }) => (
  <path d={`M${x + 1.5} ${y - 9} L${x - 5} ${y + 1.5} H${x} L${x - 1.5} ${y + 9} L${x + 5} ${y - 1.5} H${x} Z`} fill="#fff" />
);

const AgvSchedulingGraphic = () => {
  const { isEnglish } = useLanguage();
  const t = isEnglish
    ? {
        title: "AGV scheduling",
        subtitle: "Gantt chart · 3 vehicles · minimised makespan",
        x: "Time units",
        task: "Transport order",
        charge: "Charging",
        idle: "Idle",
        makespan: "Makespan",
      }
    : {
        title: "AGV-Einsatzplanung",
        subtitle: "Gantt-Diagramm · 3 Fahrzeuge · minimierter Makespan",
        x: "Zeiteinheiten",
        task: "Transportauftrag",
        charge: "Ladevorgang",
        idle: "Leerlauf",
        makespan: "Makespan",
      };

  const bottom = TOP + vehicles.length * ROW_H + (vehicles.length - 1) * ROW_GAP + 14;

  return (
    <ChartShell title={t.title} subtitle={t.subtitle} label={t.title}>
      <defs>
        <pattern id="agv-idle" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" fill="#F4F3EF" />
          <line x1="0" y1="0" x2="0" y2="6" stroke={C.faint} strokeWidth="1.4" />
        </pattern>
      </defs>

      {/* legend */}
      <g transform={`translate(${LEFT} ${P.top - 8})`} fontFamily={C.font} fontSize={12.5}>
        {vehicles.map((v, i) => (
          <rect key={v.name} x={i * 6} y={-9} width={5} height={12} rx={1.5} fill={v.color} />
        ))}
        <text x={20} y={1.5} fill={C.ink}>
          {t.task}
        </text>
        <rect x={150} y={-9} width={14} height={12} rx={3} fill={C.warm} />
        <text x={170} y={1.5} fill={C.ink}>
          {t.charge}
        </text>
        <rect x={280} y={-9} width={14} height={12} rx={3} fill="url(#agv-idle)" stroke={C.faint} />
        <text x={300} y={1.5} fill={C.ink}>
          {t.idle}
        </text>
      </g>

      {/* time grid */}
      {[0, 25, 50, 75, 100].map((v) => (
        <g key={v}>
          <line x1={toX(v)} x2={toX(v)} y1={TOP - 12} y2={bottom} stroke={C.grid} strokeDasharray="4 5" />
          <AxisText x={toX(v)} y={bottom + 22}>
            {v}
          </AxisText>
        </g>
      ))}
      <AxisText x={(LEFT + RIGHT) / 2} y={bottom + 48}>
        {t.x}
      </AxisText>

      {/* rows */}
      {vehicles.map((v, row) => {
        const y = TOP + row * (ROW_H + ROW_GAP);
        return (
          <g key={v.name}>
            <text x={LEFT - 18} y={y + ROW_H / 2 + 5} fill={C.ink} fontSize={14} fontWeight={650} fontFamily={C.font} textAnchor="end">
              {v.name}
            </text>
            {v.blocks.map((b, i) => {
              const x = toX(b.s) + 2;
              const w = toX(b.e) - toX(b.s) - 4;
              const fill = b.kind === "task" ? v.color : b.kind === "charge" ? C.warm : "url(#agv-idle)";
              return (
                <g key={i}>
                  <rect x={x} y={y} width={w} height={ROW_H} rx={8} fill={fill} stroke={b.kind === "idle" ? C.faint : "none"} />
                  {b.kind === "task" && b.label && (
                    <text x={x + w / 2} y={y + ROW_H / 2 + 5} fill="#fff" fontSize={13} fontWeight={650} fontFamily={C.font} textAnchor="middle">
                      {b.label}
                    </text>
                  )}
                  {b.kind === "charge" && <Bolt x={x + w / 2} y={y + ROW_H / 2} />}
                </g>
              );
            })}
          </g>
        );
      })}

      {/* makespan */}
      <line x1={toX(100)} x2={toX(100)} y1={TOP - 14} y2={bottom} stroke={C.ink} strokeWidth={1.5} strokeDasharray="2 4" />
      <text x={toX(100) + 8} y={TOP + 4} fill={C.ink} fontSize={12.5} fontWeight={650} fontFamily={C.font}>
        {t.makespan}
      </text>
    </ChartShell>
  );
};

export default AgvSchedulingGraphic;
