import type { ReactNode } from "react";
import { C, H, P, W } from "./chartTheme";

export const ChartShell = ({ title, subtitle, children, label }: { title: string; subtitle: string; children: ReactNode; label: string }) => (
  <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" role="img" aria-label={label}>
    <rect width={W} height={H} fill={C.bg} />
    <text x={P.left - 30} y={46} fill={C.ink} fontSize={22} fontWeight={650} fontFamily={C.font} letterSpacing={-0.3}>
      {title}
    </text>
    <text x={P.left - 30} y={72} fill={C.muted} fontSize={14} fontFamily={C.font}>
      {subtitle}
    </text>
    {children}
  </svg>
);

export const AxisText = ({ x, y, children, anchor = "middle", rotate }: { x: number; y: number; children: ReactNode; anchor?: "start" | "middle" | "end"; rotate?: boolean }) => (
  <text
    x={x}
    y={y}
    fill={C.muted}
    fontSize={12.5}
    fontFamily={C.font}
    textAnchor={anchor}
    transform={rotate ? `rotate(-90 ${x} ${y})` : undefined}
  >
    {children}
  </text>
);
