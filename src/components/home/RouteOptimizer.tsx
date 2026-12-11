import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { animate, AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plus, RotateCcw, Shuffle } from "lucide-react";

type Pt = { x: number; y: number };

const W = 400;
const H = 300;
const PAD = 18;
const MAX_POINTS = 28;
const DEMO = 4; // point that shows off dragging until the visitor interacts

const START: Pt[] = [
  { x: 62, y: 70 },
  { x: 318, y: 238 },
  { x: 120, y: 214 },
  { x: 296, y: 64 },
  { x: 210, y: 150 },
  { x: 70, y: 150 },
  { x: 350, y: 150 },
  { x: 182, y: 48 },
  { x: 236, y: 252 },
  { x: 140, y: 112 },
  { x: 268, y: 186 },
];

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

const randomPoints = (n: number): Pt[] =>
  Array.from({ length: n }, () => ({
    x: PAD + Math.random() * (W - 2 * PAD),
    y: PAD + Math.random() * (H - 2 * PAD),
  }));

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
          setPoints((prev) => prev.map((pt, i) => (i === DEMO ? { x: base.x + 70 * k, y: base.y - 55 * k } : pt)));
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
    setLastAdded(points.length);
    setPoints([...points, p]);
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
    setPoints((prev) => prev.map((pt, i) => (i === dragging ? p : pt)));
  };

  const endDrag = () => setDragging(null);

  const fmt = (v: number) =>
    (v / 10).toLocaleString(lang === "de" ? "de-CH" : "en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  return (
    <div className="relative overflow-hidden rounded-[28px] border border-border bg-card shadow-[0_30px_80px_-40px_hsl(var(--foreground)/0.35)]">
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3 text-xs">
        <span className="truncate font-medium uppercase tracking-[0.18em] text-muted-foreground">{labels.label}</span>
        <span className="shrink-0 tabular-nums text-muted-foreground">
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
            stroke="hsl(var(--foreground) / 0.08)"
            strokeWidth={1}
            strokeDasharray="3 5"
          />
          {/* optimised route */}
          <motion.path
            key={version}
            d={d}
            fill="none"
            stroke="hsl(var(--accent))"
            strokeWidth={2.4}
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
                    fill="hsl(var(--accent) / 0.25)"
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
                  fill="hsl(var(--accent) / 0.14)"
                  stroke="hsl(var(--accent) / 0.35)"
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
                  fill={dragging === i ? "hsl(var(--accent))" : isStart ? "hsl(var(--foreground))" : "hsl(var(--card))"}
                  stroke={isStart && dragging !== i ? "hsl(var(--foreground))" : "hsl(var(--accent))"}
                  strokeWidth={2.2}
                  style={{ transition: "r 150ms" }}
                  pointerEvents="none"
                />
              </g>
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
                    stroke="hsl(var(--accent))"
                    strokeWidth={1.5}
                    initial={{ r: 7, opacity: 0.9 }}
                    animate={{ r: 22, opacity: 0 }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
                  />
                )}
                <g transform={`translate(${points[DEMO].x} ${points[DEMO].y - 30})`}>
                  <rect x={-44} y={-12} width={88} height={22} rx={11} fill="hsl(var(--foreground))" />
                  <path d="M-6 9 L0 15 L6 9 Z" fill="hsl(var(--foreground))" />
                  {/* four-way move arrows */}
                  <g transform="translate(-31 -1)" stroke="hsl(var(--background))" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" fill="none">
                    <path d="M0 -5 V5 M-5 0 H5 M-2 -3 L0 -5 L2 -3 M-2 3 L0 5 L2 3 M-3 -2 L-5 0 L-3 2 M3 -2 L5 0 L3 2" />
                  </g>
                  <text x={7} y={3.5} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="hsl(var(--background))" fontFamily="Inter Variable, sans-serif">
                    {labels.dragMe}
                  </text>
                </g>
              </motion.g>
            )}
          </AnimatePresence>
        </svg>
      </div>

      <div className="grid grid-cols-3 border-t border-border text-center">
        <div className="px-3 py-3">
          <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground sm:text-[11px]">{labels.naive}</p>
          <p className="mt-0.5 whitespace-nowrap font-display text-base tabular-nums sm:text-xl text-muted-foreground line-through decoration-1">{fmt(naive)} km</p>
        </div>
        <div className="border-x border-border px-3 py-3">
          <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground sm:text-[11px]">{labels.optimized}</p>
          <p className="mt-0.5 whitespace-nowrap font-display text-base tabular-nums sm:text-xl">{fmt(optimized)} km</p>
        </div>
        <div className="px-3 py-3">
          <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground sm:text-[11px]">{labels.saved}</p>
          <motion.p key={saved} initial={reduce ? false : { scale: 1.2 }} animate={{ scale: 1 }} className="mt-0.5 whitespace-nowrap font-display text-base tabular-nums sm:text-xl text-accent">
            −{saved}%
          </motion.p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3">
        <p className="max-w-[26rem] text-xs leading-relaxed text-muted-foreground">{labels.hint}</p>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => addPoint({ x: PAD + Math.random() * (W - 2 * PAD), y: PAD + Math.random() * (H - 2 * PAD) })}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-accent hover:text-accent"
            aria-label={labels.addPoint}
            title={labels.addPoint}
          >
            <Plus size={15} />
          </button>
          <button
            type="button"
            onClick={() => {
              setPoints(randomPoints(points.length));
              setLastAdded(null);
              setVersion((v) => v + 1);
            }}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-accent hover:text-accent"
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
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-accent hover:text-accent"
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
