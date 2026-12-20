import { useEffect, useMemo, useRef, useState } from 'react';
import type { MouseEvent, PointerEvent } from 'react';
import { Play, Pause, Shuffle, RotateCcw } from 'lucide-react';

interface Pt {
  x: number;
  y: number;
  cluster: number;
}

interface Centroid {
  x: number;
  y: number;
}

const COLORS = ['#0284C7', '#D97706', '#059669', '#DC2626', '#7C3AED'];

function makeBlobs(): Pt[] {
  return [
    { x: 2.0, y: 2.5, cluster: -1 }, { x: 2.5, y: 3.1, cluster: -1 },
    { x: 1.7, y: 3.4, cluster: -1 }, { x: 2.9, y: 2.0, cluster: -1 },
    { x: 2.3, y: 1.8, cluster: -1 }, { x: 3.2, y: 2.8, cluster: -1 },
    { x: 7.4, y: 2.6, cluster: -1 }, { x: 8.1, y: 3.2, cluster: -1 },
    { x: 7.2, y: 1.9, cluster: -1 }, { x: 8.4, y: 2.2, cluster: -1 },
    { x: 6.9, y: 3.3, cluster: -1 }, { x: 7.8, y: 3.7, cluster: -1 },
    { x: 4.8, y: 7.4, cluster: -1 }, { x: 5.5, y: 8.1, cluster: -1 },
    { x: 4.3, y: 8.0, cluster: -1 }, { x: 5.9, y: 7.2, cluster: -1 },
    { x: 5.0, y: 6.7, cluster: -1 }, { x: 4.1, y: 7.0, cluster: -1 },
  ];
}

function makeRings(): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    pts.push({ x: 5 + Math.cos(a) * 1.1, y: 5 + Math.sin(a) * 1.1, cluster: -1 });
  }
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    pts.push({ x: 5 + Math.cos(a) * 3.5, y: 5 + Math.sin(a) * 3.5, cluster: -1 });
  }
  return pts;
}

function initCentroids(k: number, seedOffset: number): Centroid[] {
  const presets: Centroid[] = [
    { x: 2.2 + (seedOffset % 3) * 0.7, y: 6.8 - (seedOffset % 2) * 0.8 },
    { x: 6.5 - (seedOffset % 3) * 0.5, y: 6.2 + (seedOffset % 2) * 0.6 },
    { x: 4.8 + (seedOffset % 2) * 1.2, y: 3.2 - (seedOffset % 3) * 0.4 },
    { x: 8.2, y: 7.2 },
    { x: 2.0, y: 2.0 },
  ];
  return presets.slice(0, k);
}

export function KMeansSimulator() {
  const [k, setK] = useState(3);
  const [preset, setPreset] = useState<'blobs' | 'rings'>('blobs');
  const [seed, setSeed] = useState(0);
  const [points, setPoints] = useState<Pt[]>(makeBlobs);
  const [centroids, setCentroids] = useState<Centroid[]>(() => initCentroids(3, 0));
  const [phase, setPhase] = useState<'assign' | 'update'>('assign');
  const [iters, setIters] = useState(0);
  const [auto, setAuto] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const W = 480;
  const H = 310;
  const pad = 26;
  const sx = (x: number) => pad + (x / 10) * (W - pad * 2);
  const sy = (y: number) => H - pad - (y / 10) * (H - pad * 2);
  const fx = (px: number) => Math.max(0.3, Math.min(9.7, ((px - pad) / (W - pad * 2)) * 10));
  const fy = (py: number) => Math.max(0.3, Math.min(9.7, ((H - pad - py) / (H - pad * 2)) * 10));

  const wcss = useMemo(() => {
    return points.reduce((sum, p) => {
      if (p.cluster < 0 || !centroids[p.cluster]) return sum;
      const c = centroids[p.cluster];
      return sum + (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
    }, 0);
  }, [points, centroids]);

  const assignStep = () => {
    setPoints((prev) =>
      prev.map((p) => {
        let best = 0;
        let bestD = Infinity;
        centroids.forEach((c, ci) => {
          const d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
          if (d < bestD) {
            bestD = d;
            best = ci;
          }
        });
        return { ...p, cluster: best };
      })
    );
    setPhase('update');
  };

  const updateStep = () => {
    let moved = false;
    const next = centroids.map((c, ci) => {
      const members = points.filter((p) => p.cluster === ci);
      if (members.length === 0) return c;
      const mx = members.reduce((s, p) => s + p.x, 0) / members.length;
      const my = members.reduce((s, p) => s + p.y, 0) / members.length;
      if (Math.hypot(mx - c.x, my - c.y) > 0.02) moved = true;
      return { x: mx, y: my };
    });
    setCentroids(next);
    setIters((n) => n + 1);
    setPhase('assign');
    if (!moved) setAuto(false);
  };

  useEffect(() => {
    if (!auto) return;
    if (iters >= 12) {
      setAuto(false);
      return;
    }
    const t = window.setTimeout(() => {
      if (phase === 'assign') assignStep();
      else updateStep();
    }, 520);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, phase, iters, points, centroids]);

  const loadPreset = (nextPreset: 'blobs' | 'rings', nextK = k) => {
    setAuto(false);
    setPreset(nextPreset);
    setK(nextK);
    setPoints(nextPreset === 'blobs' ? makeBlobs() : makeRings());
    setCentroids(initCentroids(nextK, seed));
    setPhase('assign');
    setIters(0);
  };

  const rerandomize = () => {
    setAuto(false);
    const nextSeed = seed + 1;
    setSeed(nextSeed);
    setCentroids(initCentroids(k, nextSeed));
    setPoints((prev) => prev.map((p) => ({ ...p, cluster: -1 })));
    setPhase('assign');
    setIters(0);
  };

  const getCoords = (clientX: number, clientY: number) => {
    const rect = svgRef.current!.getBoundingClientRect();
    return {
      x: fx(((clientX - rect.left) / rect.width) * W),
      y: fy(((clientY - rect.top) / rect.height) * H),
    };
  };

  const handleMove = (e: PointerEvent<SVGSVGElement>) => {
    if (dragIdx === null || !svgRef.current) return;
    const c = getCoords(e.clientX, e.clientY);
    setPoints((prev) => prev.map((p, i) => (i === dragIdx ? { ...p, x: c.x, y: c.y } : p)));
  };

  const handleClick = (e: MouseEvent<SVGSVGElement>) => {
    if (dragIdx !== null) return;
    const c = getCoords(e.clientX, e.clientY);
    setPoints((prev) => [...prev, { ...c, cluster: -1 }]);
    setPhase('assign');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs text-slate-600">
          <span>Drag any dot or click empty space to add points</span>
          <div className="flex gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => loadPreset('blobs')}
              className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${preset === 'blobs' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
            >
              3 Blobs
            </button>
            <button
              type="button"
              onClick={() => loadPreset('rings', 2)}
              className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${preset === 'rings' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
            >
              Tricky Rings
            </button>
          </div>
        </div>

        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          onClick={handleClick}
          onPointerMove={handleMove}
          onPointerUp={() => setDragIdx(null)}
          onPointerLeave={() => setDragIdx(null)}
          className="w-full h-auto bg-slate-50/70 rounded-lg border border-slate-200 touch-none cursor-crosshair select-none"
        >
          {/* Assignment lines */}
          {points.map((p, i) => {
            if (p.cluster < 0 || !centroids[p.cluster]) return null;
            const c = centroids[p.cluster];
            return (
              <line
                key={`ln-${i}`}
                x1={sx(p.x)}
                y1={sy(p.y)}
                x2={sx(c.x)}
                y2={sy(c.y)}
                stroke={COLORS[p.cluster % COLORS.length]}
                strokeOpacity="0.28"
                strokeWidth="1.2"
              />
            );
          })}

          {/* Points */}
          {points.map((p, i) => (
            <circle
              key={`pt-${i}`}
              cx={sx(p.x)}
              cy={sy(p.y)}
              r="6"
              fill={p.cluster >= 0 ? COLORS[p.cluster % COLORS.length] : '#64748B'}
              stroke="#FFFFFF"
              strokeWidth="1.5"
              onPointerDown={(e) => {
                e.stopPropagation();
                setDragIdx(i);
              }}
              className="cursor-grab active:cursor-grabbing"
            />
          ))}

          {/* Centroids (large hollow cross squares) */}
          {centroids.map((c, ci) => (
            <g key={`c-${ci}`} transform={`translate(${sx(c.x)}, ${sy(c.y)})`}>
              <rect
                x="-9"
                y="-9"
                width="18"
                height="18"
                rx="4"
                fill={COLORS[ci % COLORS.length]}
                stroke="#0F172A"
                strokeWidth="2"
              />
              <line x1="-4" y1="0" x2="4" y2="0" stroke="#fff" strokeWidth="2" />
              <line x1="0" y1="-4" x2="0" y2="4" stroke="#fff" strokeWidth="2" />
            </g>
          ))}
        </svg>

        <div className="flex flex-wrap items-center justify-center gap-2 mt-4 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={assignStep}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
              phase === 'assign'
                ? 'bg-sky-600 border-sky-700 text-white'
                : 'border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            1. Assign Points
          </button>
          <button
            type="button"
            onClick={updateStep}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
              phase === 'update'
                ? 'bg-sky-600 border-sky-700 text-white'
                : 'border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            2. Move Centroids
          </button>
          <button
            type="button"
            onClick={() => setAuto((v) => !v)}
            className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-medium border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            {auto ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {auto ? 'Pause' : 'Auto-Run'}
          </button>
        </div>
      </div>

      <div className="lg:col-span-4 space-y-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div>
            <div className="flex justify-between text-xs font-medium mb-2">
              <label htmlFor="km-k">Clusters (K)</label>
              <span className="font-mono text-sky-700 tabular-nums">{k}</span>
            </div>
            <input
              id="km-k"
              type="range"
              min={2}
              max={5}
              step={1}
              value={k}
              onChange={(e) => loadPreset(preset, Number(e.target.value))}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs tabular-nums">
            <div className="p-3 bg-slate-50 rounded-lg">
              <div className="text-[11px] text-slate-500">WCSS (Inertia)</div>
              <div className="text-lg font-mono font-semibold text-slate-900">
                {points.some((p) => p.cluster >= 0) ? wcss.toFixed(1) : '—'}
              </div>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <div className="text-[11px] text-slate-500">Iterations</div>
              <div className="text-lg font-mono font-semibold text-slate-900">{iters}</div>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={rerandomize}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" /> New Starts
            </button>
            <button
              type="button"
              onClick={() => loadPreset(preset)}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>

          {preset === 'rings' && (
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3 leading-relaxed">
              Notice K-means slices the concentric rings in half! It can only build straight-sided Voronoi regions around spherical centroids.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
