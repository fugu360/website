// Shared look for the hand-built project charts, matched to the site palette (forest ink, route orange, green).
export const C = {
  bg: "#FFFFFF",
  ink: "#13261F",
  accent: "#E2491B",
  accentSoft: "#F5A98F",
  accentWash: "#FDE8E0",
  warm: "#D99A1A",
  second: "#2F6B57",
  muted: "#4E5D57",
  faint: "#B9BCC4",
  grid: "#E4E9E5",
  font: "'Archivo Variable', Arial, sans-serif",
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
