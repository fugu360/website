import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { animate, AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plus, RotateCcw, Shuffle } from "lucide-react";

type Pt = { x: number; y: number; name?: string };

const W = 400;
const H = 300;
const PAD = 18;
const MAX_POINTS = 28;
const DEMO = 10; // Luzern: shows off dragging until the visitor interacts

// Swiss towns at their approximate map positions (equal scale, ~0.98 km per unit).
const CITIES: Required<Pt>[] = [
  { name: "Bern", x: 158, y: 137 },
  { name: "Basel", x: 169, y: 68 },
  { name: "Zürich", x: 242, y: 88 },
  { name: "St. Gallen", x: 307, y: 83 },
  { name: "Luzern", x: 225, y: 125 },
  { name: "Chur", x: 319, y: 147 },
  { name: "Lugano", x: 274, y: 243 },
  { name: "Sion", x: 151, y: 217 },
  { name: "Lausanne", x: 95, y: 185 },
  { name: "Genf", x: 57, y: 221 },
  { name: "Biel", x: 142, y: 115 },
  { name: "Thun", x: 172, y: 158 },
  { name: "Fribourg", x: 136, y: 153 },
  { name: "Neuchâtel", x: 118, y: 132 },
  { name: "Winterthur", x: 257, y: 74 },
  { name: "Schaffhausen", x: 250, y: 52 },
  { name: "Aarau", x: 204, y: 87 },
  { name: "Zug", x: 241, y: 112 },
  { name: "Olten", x: 193, y: 91 },
  { name: "Solothurn", x: 165, y: 107 },
  { name: "Interlaken", x: 190, y: 166 },
  { name: "Locarno", x: 262, y: 225 },
  { name: "Montreux", x: 116, y: 195 },
  { name: "Davos", x: 343, y: 153 },
  { name: "Brig", x: 200, y: 208 },
  { name: "Yverdon", x: 95, y: 156 },
  { name: "Schwyz", x: 251, y: 128 },
  { name: "Glarus", x: 283, y: 126 },
  { name: "Bellinzona", x: 280, y: 222 },
  // Smaller towns: new stops are named after the nearest of these not yet on the trip.
  { name: "Frauenfeld", x: 270, y: 68 },
  { name: "Wil", x: 281, y: 79 },
  { name: "Rapperswil", x: 264, y: 106 },
  { name: "Baden", x: 224, y: 78 },
  { name: "Liestal", x: 180, y: 77 },
  { name: "Delémont", x: 150, y: 90 },
  { name: "Porrentruy", x: 129, y: 84 },
  { name: "La Chaux-de-Fonds", x: 110, y: 120 },
  { name: "Burgdorf", x: 172, y: 124 },
  { name: "Langenthal", x: 185, y: 107 },
  { name: "Sursee", x: 209, y: 112 },
  { name: "Engelberg", x: 232, y: 151 },
  { name: "Altdorf", x: 250, y: 145 },
  { name: "Andermatt", x: 247, y: 172 },
  { name: "Airolo", x: 248, y: 184 },
  { name: "Disentis", x: 266, y: 165 },
  { name: "Ilanz", x: 294, y: 157 },
  { name: "Thusis", x: 312, y: 165 },
  { name: "St. Moritz", x: 343, y: 188 },
  { name: "Scuol", x: 378, y: 154 },
  { name: "Poschiavo", x: 360, y: 207 },
  { name: "Buchs", x: 315, y: 112 },
  { name: "Appenzell", x: 309, y: 94 },
  { name: "Rorschach", x: 316, y: 77 },
  { name: "Kreuzlingen", x: 291, y: 58 },
  { name: "Arosa", x: 330, y: 156 },
  { name: "Zermatt", x: 181, y: 242 },
  { name: "Sierre", x: 165, y: 211 },
  { name: "Martigny", x: 129, y: 232 },
  { name: "Monthey", x: 119, y: 215 },
  { name: "Gstaad", x: 146, y: 190 },
  { name: "Bulle", x: 128, y: 174 },
  { name: "Payerne", x: 119, y: 151 },
  { name: "Morges", x: 85, y: 186 },
  { name: "Nyon", x: 65, y: 201 },
  { name: "Vallorbe", x: 76, y: 164 },
  { name: "Frutigen", x: 174, y: 178 },
  { name: "Meiringen", x: 215, y: 162 },
  { name: "Sarnen", x: 220, y: 143 },
  { name: "Einsiedeln", x: 258, y: 117 },
  { name: "Uster", x: 256, y: 92 },
  { name: "Lenzburg", x: 214, y: 87 },
  { name: "Mendrisio", x: 276, y: 259 },
  { name: "Biasca", x: 276, y: 204 },
  { name: "Faido", x: 262, y: 190 },
  { name: "Moutier", x: 152, y: 100 },
  { name: "Murten", x: 133, y: 139 },
  { name: "Verbier", x: 141, y: 233 },
  { name: "Grindelwald", x: 204, y: 174 },
  { name: "Zernez", x: 362, y: 165 },
];

// Towns just across the border, so a click near the edge of the field still gets a nearby name.
// Only used for naming clicked stops; random trips and the plus button stay in Switzerland.
const NEIGHBOURS: Required<Pt>[] = [
  { name: "Mulhouse", x: 149, y: 47 },
  { name: "Freiburg", x: 188, y: 18 },
  { name: "Titisee", x: 217, y: 28 },
  { name: "Tuttlingen", x: 264, y: 20 },
  { name: "Singen", x: 266, y: 46 },
  { name: "Waldshut", x: 217, y: 61 },
  { name: "Friedrichshafen", x: 315, y: 57 },
  { name: "Ravensburg", x: 325, y: 43 },
  { name: "Memmingen", x: 369, y: 20 },
  { name: "Kempten", x: 379, y: 49 },
  { name: "Lindau", x: 331, y: 70 },
  { name: "Feldkirch", x: 324, y: 104 },
  { name: "Bludenz", x: 341, y: 114 },
  { name: "St. Anton", x: 376, y: 117 },
  { name: "Livigno", x: 366, y: 183 },
  { name: "Tirano", x: 368, y: 220 },
  { name: "Sondrio", x: 345, y: 225 },
  { name: "Chiavenna", x: 309, y: 208 },
  { name: "Lecco", x: 308, y: 260 },
  { name: "Bergamo", x: 330, y: 278 },
  { name: "Varese", x: 264, y: 264 },
  { name: "Verbania", x: 243, y: 253 },
  { name: "Domodossola", x: 223, y: 231 },
  { name: "Aosta", x: 148, y: 274 },
  { name: "Courmayeur", x: 121, y: 267 },
  { name: "Chamonix", x: 113, y: 253 },
  { name: "Albertville", x: 77, y: 280 },
  { name: "Annecy", x: 56, y: 255 },
  { name: "Thonon", x: 83, y: 202 },
  { name: "Saint-Claude", x: 36, y: 200 },
  { name: "Pontarlier", x: 74, y: 142 },
  { name: "Champagnole", x: 40, y: 160 },
  { name: "Besançon", x: 48, y: 104 },
  { name: "Vesoul", x: 58, y: 61 },
  { name: "Montbéliard", x: 108, y: 74 },
  { name: "Belfort", x: 113, y: 59 },
  { name: "Gex", x: 51, y: 206 },
  { name: "Lure", x: 85, y: 54 },
  { name: "Luxeuil", x: 76, y: 39 },
  { name: "Jussey", x: 39, y: 38 },
  { name: "Remiremont", x: 92, y: 28 },
  { name: "Breno", x: 379, y: 249 },
  { name: "Lovere", x: 360, y: 265 },
  { name: "Aix-les-Bains", x: 39, y: 279 },
  { name: "Varallo", x: 221, y: 265 },
  { name: "Oyonnax", x: 20, y: 215 },
];

const byName = (name: string) => CITIES.find((c) => c.name === name)!;
// Deliberately zig-zag order, so "no plan" (visiting in this order) is clearly worse.
const START: Pt[] = ["Bern", "Lugano", "Basel", "Genf", "St. Gallen", "Sion", "Zürich", "Lausanne", "Chur", "Biel", "Luzern"].map(byName);
const KM_PER_UNIT = 0.98;

const EN_NAMES: Record<string, string> = { Zürich: "Zurich", Luzern: "Lucerne", Genf: "Geneva" };

const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

const tourLength = (pts: Pt[], order: number[]) => {
  if (order.length < 2) return 0;
  let sum = 0;
  for (let i = 0; i < order.length; i++) sum += dist(pts[order[i]], pts[order[(i + 1) % order.length]]);
  return sum;
};

// Nearest neighbour construction, then 2-opt until no improving move is left.
const solve = (pts: Pt[]): number[] => {
  const n = pts.length;
  if (n < 3) return pts.map((_, i) => i);
  const left = new Set(pts.map((_, i) => i));
  const order = [0];
  left.delete(0);
  while (left.size) {
    const last = pts[order[order.length - 1]];
    let best = -1;
    let bestD = Infinity;
    left.forEach((i) => {
      const d = dist(last, pts[i]);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    order.push(best);
    left.delete(best);
  }
  let improved = true;
  let guard = 0;
  while (improved && guard < 200) {
    improved = false;
    guard++;
    for (let i = 0; i < n - 1; i++) {
      for (let k = i + 2; k < n; k++) {
        const a = pts[order[i]];
        const b = pts[order[i + 1]];
        const c = pts[order[k]];
        const d = pts[order[(k + 1) % n]];
        if (dist(a, c) + dist(b, d) < dist(a, b) + dist(c, d) - 1e-9) {
          const seg = order.slice(i + 1, k + 1).reverse();
          order.splice(i + 1, seg.length, ...seg);
          improved = true;
        }
      }
    }
  }
  return order;
};

// A random round trip: Bern plus a random selection of other towns at their real positions.
const randomTrip = (): Pt[] => {
  const others = CITIES.slice(1).sort(() => Math.random() - 0.5);
  return [CITIES[0], ...others.slice(0, 8 + Math.floor(Math.random() * 6))];
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

type Labels = {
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

const RouteOptimizer = ({ labels, lang }: { labels: Labels; lang: "de" | "en" }) => {
  const reduce = useReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  const [points, setPoints] = useState<Pt[]>(START);
  const [dragging, setDragging] = useState<number | null>(null);
  const [version, setVersion] = useState(0);
  const [lastAdded, setLastAdded] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [touched, setTouched] = useState(false);
  const demoRef = useRef<ReturnType<typeof animate> | null>(null);

  // Once, shortly after load: move the demo point back and forth so the route visibly reacts.
  useEffect(() => {
    if (reduce || touched) return;
    const timer = window.setTimeout(() => {
      const base = START[DEMO];
      demoRef.current = animate(0, 1, {
        duration: 2.4,
        ease: "easeInOut",
        onUpdate: (t) => {
          const k = Math.sin(t * Math.PI);
          setPoints((prev) => prev.map((pt, i) => (i === DEMO ? { ...base, x: base.x + 45 * k, y: base.y - 35 * k } : pt)));
        },
      });
    }, 1600);
    return () => {
      window.clearTimeout(timer);
      demoRef.current?.stop();
    };
  }, [reduce, touched]);

  const markTouched = () => {
    if (touched) return;
    demoRef.current?.stop();
    setTouched(true);
  };

  const order = useMemo(() => solve(points), [points]);
  const naive = useMemo(() => tourLength(points, points.map((_, i) => i)), [points]);
  const optimized = useMemo(() => tourLength(points, order), [points, order]);
  const saved = naive > 0 ? Math.max(0, Math.round((1 - optimized / naive) * 100)) : 0;

  const d = useMemo(() => {
    if (order.length < 2) return "";
    return order.map((i, idx) => `${idx ? "L" : "M"}${points[i].x.toFixed(1)} ${points[i].y.toFixed(1)}`).join(" ") + " Z";
  }, [order, points]);

  const toSvg = useCallback((e: { clientX: number; clientY: number }): Pt | null => {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    return { x: clamp(p.x, PAD, W - PAD), y: clamp(p.y, PAD, H - PAD) };
  }, []);

  const addPoint = (p: Pt) => {
    markTouched();
    if (points.length >= MAX_POINTS) return;
    // The stop stays where it was placed and is named after the nearest town not yet on the trip.
    const used = new Set(points.map((pt) => pt.name));
    let name = `${labels.stop} ${points.length + 1}`; // only if every town is already on the trip
    let best = Infinity;
    [...CITIES, ...NEIGHBOURS].forEach((c) => {
      const d = dist(c, p);
      if (!used.has(c.name) && d < best) {
        best = d;
        name = c.name;
      }
    });
    setLastAdded(points.length);
    setPoints([...points, { x: p.x, y: p.y, name }]);
    setVersion((v) => v + 1);
  };

  const onBackgroundDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (dragging !== null) return;
    const p = toSvg(e);
    if (p) addPoint(p);
  };

  const onPointDown = (i: number) => (e: ReactPointerEvent<SVGCircleElement>) => {
    e.stopPropagation();
    (e.target as Element).setPointerCapture?.(e.pointerId);
    markTouched();
    setDragging(i);
  };

  const onMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (dragging === null) return;
    const p = toSvg(e);
    if (!p) return;
    setPoints((prev) => prev.map((pt, i) => (i === dragging ? { ...pt, x: p.x, y: p.y } : pt)));
  };

  const endDrag = () => setDragging(null);

  const fmt = (v: number) =>
    (v * KM_PER_UNIT).toLocaleString(lang === "de" ? "de-CH" : "en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  return (
    <div className="relative overflow-hidden rounded-[24px] bg-card shadow-[0_30px_70px_-40px_hsl(var(--foreground)/0.45)] ring-1 ring-border">
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3 text-[13px]">
        <span className="min-w-0 font-semibold leading-snug">{labels.label}</span>
        <span className="shrink-0 tabular-nums">
          {labels.stops}: <span className="font-semibold text-foreground">{points.length}</span>
        </span>
      </div>

      <div className="relative bg-dot-grid">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className={`block h-auto w-full touch-none select-none ${dragging !== null ? "cursor-grabbing" : "cursor-copy"}`}
          onPointerDown={onBackgroundDown}
          onPointerMove={onMove}
          onPointerUp={endDrag}
          onPointerLeave={endDrag}
          role="img"
          aria-label={labels.label}
        >
          {/* naive route, faint */}
          <path
            d={points.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" ") + " Z"}
            fill="none"
            stroke="hsl(var(--foreground) / 0.32)"
            strokeWidth={1.5}
            strokeDasharray="4 4"
            strokeLinejoin="round"
          />
          {/* optimised route */}
          <motion.path
            key={version}
            d={d}
            fill="none"
            stroke="hsl(var(--route))"
            strokeWidth={3}
            strokeLinejoin="round"
            strokeLinecap="round"
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.1, ease: "easeInOut" }}
          />
          {!reduce && d && (
            <circle r={4.5} fill="hsl(var(--foreground))">
              <animateMotion dur={`${Math.max(6, points.length * 0.7)}s`} repeatCount="indefinite" path={d} />
            </circle>
          )}
          {points.map((p, i) => {
            const active = dragging === i || (dragging === null && hovered === i);
            const isStart = i === 0;
            return (
              <g key={i}>
                {i === lastAdded && !reduce && (
                  <motion.circle
                    key={`pulse-${version}`}
                    cx={p.x}
                    cy={p.y}
                    fill="hsl(var(--route) / 0.35)"
                    initial={{ r: 4, opacity: 1 }}
                    animate={{ r: 18, opacity: 0 }}
                    transition={{ duration: 0.8 }}
                  />
                )}
                {/* halo while hovering or dragging */}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={dragging === i ? 17 : 13}
                  fill="hsl(var(--route) / 0.18)"
                  stroke="hsl(var(--route) / 0.6)"
                  strokeDasharray={dragging === i ? "none" : "2 3"}
                  opacity={active ? 1 : 0}
                  style={{ transition: "opacity 150ms, r 150ms" }}
                  pointerEvents="none"
                />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={16}
                  fill="transparent"
                  className={dragging === i ? "cursor-grabbing" : "cursor-grab"}
                  onPointerDown={onPointDown(i)}
                  onPointerEnter={() => setHovered(i)}
                  onPointerLeave={() => setHovered((h) => (h === i ? null : h))}
                />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={active ? 8 : isStart ? 7 : 5}
                  fill={dragging === i ? "hsl(var(--route))" : isStart ? "hsl(var(--foreground))" : "hsl(var(--card))"}
                  stroke="hsl(var(--foreground))"
                  strokeWidth={2.2}
                  style={{ transition: "r 150ms" }}
                  pointerEvents="none"
                />
              </g>
            );
          })}

          {/* town names */}
          {points.map((p, i) => {
            const name = p.name ? (lang === "en" ? EN_NAMES[p.name] ?? p.name : p.name) : "";
            if (!name) return null;
            const left = p.x > W - 70;
            const active = dragging === i || (dragging === null && hovered === i);
            return (
              <text
                key={`label-${i}`}
                x={p.x + (left ? -10 : 10)}
                y={p.y + 3.5}
                textAnchor={left ? "end" : "start"}
                fontSize={i === 0 ? 11 : 10}
                fontWeight={i === 0 || active ? 650 : 500}
                fill="hsl(var(--foreground))"
                stroke="hsl(var(--card))"
                strokeWidth={3}
                paintOrder="stroke"
                fontFamily="Archivo Variable, Arial, sans-serif"
                pointerEvents="none"
                className="select-none"
              >
                {name}
              </text>
            );
          })}

          {/* "drag me" hint on one point until the visitor interacts */}
          <AnimatePresence>
            {!touched && points[DEMO] && (
              <motion.g
                key="hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                pointerEvents="none"
              >
                {!reduce && (
                  <motion.circle
                    cx={points[DEMO].x}
                    cy={points[DEMO].y}
                    fill="none"
                    stroke="hsl(var(--foreground))"
                    strokeWidth={1.5}
                    initial={{ r: 7, opacity: 0.9 }}
                    animate={{ r: 22, opacity: 0 }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
                  />
                )}
                <g transform={`translate(${points[DEMO].x} ${points[DEMO].y + 32})`}>
                  <rect x={-44} y={-12} width={88} height={22} rx={11} fill="hsl(var(--foreground))" />
                  <path d="M-6 -11 L0 -17 L6 -11 Z" fill="hsl(var(--foreground))" />
                  {/* four-way move arrows */}
                  <g transform="translate(-31 -1)" stroke="hsl(var(--background))" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" fill="none">
                    <path d="M0 -5 V5 M-5 0 H5 M-2 -3 L0 -5 L2 -3 M-2 3 L0 5 L2 3 M-3 -2 L-5 0 L-3 2 M3 -2 L5 0 L3 2" />
                  </g>
                  <text x={7} y={3.5} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="hsl(var(--background))" fontFamily="Archivo Variable, Arial, sans-serif">
                    {labels.dragMe}
                  </text>
                </g>
              </motion.g>
            )}
          </AnimatePresence>
        </svg>
      </div>

      <div className="grid grid-cols-3 border-t border-border">
        <div className="px-3 py-3">
          <p className="text-[12px] text-muted-foreground">{labels.naive}</p>
          <p className="mt-0.5 whitespace-nowrap font-display text-lg font-bold tabular-nums sm:text-2xl text-muted-foreground line-through decoration-2">{fmt(naive)} km</p>
        </div>
        <div className="border-x border-border px-3 py-3">
          <p className="text-[12px] text-muted-foreground">{labels.optimized}</p>
          <p className="mt-0.5 whitespace-nowrap font-display text-lg font-bold tabular-nums sm:text-2xl">{fmt(optimized)} km</p>
        </div>
        <div className="px-3 py-3">
          <p className="text-[12px] text-muted-foreground">{labels.saved}</p>
          <motion.p key={saved} initial={reduce ? false : { scale: 1.2 }} animate={{ scale: 1 }} className="mt-0.5 whitespace-nowrap font-display inline-block rounded-md bg-accent px-1.5 text-lg font-bold tabular-nums text-white sm:text-2xl">
            −{saved}%
          </motion.p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3">
        <p className="max-w-[28rem] text-[13px] leading-relaxed text-muted-foreground">{labels.hint}</p>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => {
              // Add a random town that is not on the trip yet, at its real position.
              const used = new Set(points.map((pt) => pt.name));
              const free = CITIES.filter((c) => !used.has(c.name));
              addPoint(free.length ? free[Math.floor(Math.random() * free.length)] : { x: PAD + Math.random() * (W - 2 * PAD), y: PAD + Math.random() * (H - 2 * PAD) });
            }}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-foreground hover:bg-foreground hover:text-background"
            aria-label={labels.addPoint}
            title={labels.addPoint}
          >
            <Plus size={15} />
          </button>
          <button
            type="button"
            onClick={() => {
              setPoints(randomTrip());
              setLastAdded(null);
              setVersion((v) => v + 1);
            }}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-foreground hover:bg-foreground hover:text-background"
            aria-label={labels.shuffle}
            title={labels.shuffle}
          >
            <Shuffle size={15} />
          </button>
          <button
            type="button"
            onClick={() => {
              setPoints(START);
              setLastAdded(null);
              setVersion((v) => v + 1);
            }}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-foreground hover:bg-foreground hover:text-background"
            aria-label={labels.reset}
            title={labels.reset}
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default RouteOptimizer;
