// Shared look for the hand-built project charts, matched to the site palette.
export const C = {
  bg: "#FFFFFF",
  ink: "#16181D",
  accent: "#5146E6",
  accentSoft: "#A9A3F2",
  accentWash: "#EEEDFD",
  warm: "#E08A2E",
  muted: "#6B6F7B",
  faint: "#B9BCC4",
  grid: "#ECEAE4",
  font: "'Inter Variable', Inter, system-ui, sans-serif",
};

export const W = 800;
export const H = 500;

// Plot area shared by all charts.
export const P = { left: 74, right: 720, top: 112, bottom: 418 };

type Pt = [number, number];

// Smooth curve through points (Catmull-Rom converted to cubic Béziers).
export const smoothPath = (pts: Pt[], tension = 0.5) => {
  if (pts.length < 2) return "";
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const t = tension / 3;
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) * t, p1[1] + (p2[1] - p0[1]) * t];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) * t, p2[1] - (p3[1] - p1[1]) * t];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
};

export const linePath = (pts: Pt[]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");

// Small deterministic random generator so simulated data looks the same on every load.
export const seeded = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
