import { useMemo, useRef, useState } from 'react';
import type { MouseEvent, PointerEvent } from 'react';
import { RotateCcw } from 'lucide-react';

interface TrainPt {
  x: number;
  y: number;
  cls: 'A' | 'B';
}

const INITIAL_PTS: TrainPt[] = [
  { x: 1.8, y: 2.2, cls: 'A' },
  { x: 2.4, y: 3.1, cls: 'A' },
  { x: 3.1, y: 1.9, cls: 'A' },
  { x: 3.8, y: 2.8, cls: 'A' },
  { x: 2.2, y: 4.5, cls: 'A' },
  { x: 4.4, y: 3.9, cls: 'A' },
  { x: 5.8, y: 6.2, cls: 'B' },
  { x: 6.5, y: 5.4, cls: 'B' },
  { x: 7.4, y: 6.8, cls: 'B' },
  { x: 6.2, y: 7.8, cls: 'B' },
  { x: 8.1, y: 5.6, cls: 'B' },
  { x: 5.1, y: 5.0, cls: 'B' },
  { x: 4.8, y: 6.9, cls: 'A' }, // slight noisy outlier
];

export function KnnSimulator() {
  const [points, setPoints] = useState<TrainPt[]>(INITIAL_PTS);
  const [query, setQuery] = useState({ x: 4.7, y: 4.7 });
  const [k, setK] = useState(3);
  const [metric, setMetric] = useState<'euclidean' | 'manhattan'>('euclidean');
  const [addClass, setAddClass] = useState<'A' | 'B'>('A');
  const [dragging, setDragging] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  const W = 480;
  const H = 310;
  const pad = 26;
  const sx = (x: number) => pad + (x / 10) * (W - pad * 2);
  const sy = (y: number) => H - pad - (y / 10) * (H - pad * 2);
  const fx = (px: number) => Math.max(0.3, Math.min(9.7, ((px - pad) / (W - pad * 2)) * 10));
  const fy = (py: number) => Math.max(0.3, Math.min(9.7, ((H - pad - py) / (H - pad * 2)) * 10));

  const dist = (a: { x: number; y: number }, b: { x: number; y: number }) =>
    metric === 'euclidean'
      ? Math.hypot(a.x - b.x, a.y - b.y)
      : Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

  const effectiveK = Math.min(k, points.length);

  const neighbors = useMemo(() => {
    return [...points]
      .map((p) => ({ ...p, d: dist(p, query) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, effectiveK);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points, query, effectiveK, metric]);

  const votesA = neighbors.filter((n) => n.cls === 'A').length;
  const votesB = neighbors.filter((n) => n.cls === 'B').length;
  const isTie = votesA === votesB;
  const pred = votesA >= votesB ? 'A' : 'B';
  const maxDist = neighbors.length > 0 ? neighbors[neighbors.length - 1].d : 1;

  // Coarse shaded decision regions (fast and crisp)
  const regionCells = useMemo(() => {
    const cols = 24;
    const rows = 16;
    const cells: { x: number; y: number; w: number; h: number; cls: 'A' | 'B' }[] = [];
    const cw = (W - pad * 2) / cols;
    const ch = (H - pad * 2) / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = ((c + 0.5) / cols) * 10;
        const cy = (1 - (r + 0.5) / rows) * 10;
        const near = points
          .map((p) => ({ cls: p.cls, d: dist(p, { x: cx, y: cy }) }))
          .sort((a, b) => a.d - b.d)
          .slice(0, effectiveK);
        const aCnt = near.filter((n) => n.cls === 'A').length;
        cells.push({
          x: pad + c * cw,
          y: pad + r * ch,
          w: cw + 0.5,
          h: ch + 0.5,
          cls: aCnt >= near.length - aCnt ? 'A' : 'B',
        });
      }
    }
    return cells;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points, effectiveK, metric]);

  const getCoords = (clientX: number, clientY: number) => {
    const rect = svgRef.current!.getBoundingClientRect();
    return {
      x: Number(fx(((clientX - rect.left) / rect.width) * W).toFixed(2)),
      y: Number(fy(((clientY - rect.top) / rect.height) * H).toFixed(2)),
    };
  };

  const handlePointerMove = (e: PointerEvent<SVGSVGElement>) => {
    if (!dragging || !svgRef.current) return;
    setQuery(getCoords(e.clientX, e.clientY));
  };

  const handleSvgClick = (e: MouseEvent<SVGSVGElement>) => {
    if (dragging) return;
    const c = getCoords(e.clientX, e.clientY);
    if (Math.hypot(c.x - query.x, c.y - query.y) < 0.6) return;
    setPoints((prev) => [...prev, { ...c, cls: addClass }]);
  };

  const rx = (maxDist / 10) * (W - pad * 2);
  const ry = (maxDist / 10) * (H - pad * 2);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs text-slate-600">
          <span>Drag the white target star, or click empty space to add a point</span>
          <div className="flex items-center gap-1.5">
            <span>Add class:</span>
            <button
              type="button"
              onClick={() => setAddClass('A')}
              className={`px-2.5 py-1 rounded border text-xs font-medium cursor-pointer ${
                addClass === 'A' ? 'bg-sky-50 border-sky-500 text-sky-800' : 'border-slate-200 text-slate-600'
              }`}
            >
              ● Blue (A)
            </button>
            <button
              type="button"
              onClick={() => setAddClass('B')}
              className={`px-2.5 py-1 rounded border text-xs font-medium cursor-pointer ${
                addClass === 'B' ? 'bg-amber-50 border-amber-500 text-amber-800' : 'border-slate-200 text-slate-600'
              }`}
            >
              ▲ Amber (B)
            </button>
          </div>
        </div>

        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          onClick={handleSvgClick}
          onPointerMove={handlePointerMove}
          onPointerUp={() => setDragging(false)}
          onPointerLeave={() => setDragging(false)}
          className="w-full h-auto rounded-lg border border-slate-200 touch-none cursor-crosshair select-none"
        >
          {/* Decision regions */}
          {regionCells.map((cell, i) => (
            <rect
              key={i}
              x={cell.x}
              y={cell.y}
              width={cell.w}
              height={cell.h}
              fill={cell.cls === 'A' ? 'rgba(2,132,199,0.11)' : 'rgba(217,119,6,0.12)'}
            />
          ))}

          {/* Radius envelope for Euclidean */}
          {metric === 'euclidean' ? (
            <ellipse
              cx={sx(query.x)}
              cy={sy(query.y)}
              rx={rx}
              ry={ry}
              fill="rgba(15,23,42,0.03)"
              stroke="#475569"
              strokeWidth="1.2"
              strokeDasharray="4 3"
            />
          ) : (
            <polygon
              points={`${sx(query.x)},${sy(query.y) - ry} ${sx(query.x) + rx},${sy(query.y)} ${sx(query.x)},${sy(query.y) + ry} ${sx(query.x) - rx},${sy(query.y)}`}
              fill="rgba(15,23,42,0.03)"
              stroke="#475569"
              strokeWidth="1.2"
              strokeDasharray="4 3"
            />
          )}

          {/* Lines to K nearest neighbors */}
          {neighbors.map((n, i) => (
            <line
              key={`nl-${i}`}
              x1={sx(query.x)}
              y1={sy(query.y)}
              x2={sx(n.x)}
              y2={sy(n.y)}
              stroke={n.cls === 'A' ? '#0284C7' : '#D97706'}
              strokeWidth="1.6"
            />
          ))}

          {/* Training Points */}
          {points.map((p, i) =>
            p.cls === 'A' ? (
              <circle
                key={`p-${i}`}
                cx={sx(p.x)}
                cy={sy(p.y)}
                r="6"
                fill="#0284C7"
                stroke="#fff"
                strokeWidth="1.6"
              />
            ) : (
              <polygon
                key={`p-${i}`}
                points={`${sx(p.x)},${sy(p.y) - 7} ${sx(p.x) + 6.5},${sy(p.y) + 5} ${sx(p.x) - 6.5},${sy(p.y) + 5}`}
                fill="#D97706"
                stroke="#fff"
                strokeWidth="1.5"
              />
            )
          )}

          {/* Draggable Query Point */}
          <g
            transform={`translate(${sx(query.x)}, ${sy(query.y)})`}
            onPointerDown={(e) => {
              e.stopPropagation();
              setDragging(true);
            }}
            className="cursor-grab active:cursor-grabbing"
          >
            <circle r="11" fill="#0F172A" stroke="#FFFFFF" strokeWidth="2.5" />
            <text y="4" textAnchor="middle" fontSize="11" fill="#FFFFFF" fontWeight="700">
              ?
            </text>
          </g>
        </svg>
      </div>

      <div className="lg:col-span-4 space-y-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div
            className={`p-3 rounded-lg border text-sm font-semibold ${
              isTie
                ? 'bg-slate-100 border-slate-300 text-slate-800'
                : pred === 'A'
                ? 'bg-sky-50 border-sky-200 text-sky-900'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            {isTie ? 'Vote Tie! Pick an odd K' : `Prediction: Class ${pred} (${pred === 'A' ? 'Blue ●' : 'Amber ▲'})`}
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium mb-2">
              <label htmlFor="knn-k">Neighbors (K)</label>
              <span className="font-mono text-sky-700 tabular-nums">{effectiveK}</span>
            </div>
            <input
              id="knn-k"
              type="range"
              min={1}
              max={11}
              step={1}
              value={k}
              onChange={(e) => setK(Number(e.target.value))}
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
              <span>1 (local/noisy)</span>
              <span>5 (balanced)</span>
              <span>11 (smooth)</span>
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-700 mb-2">Distance Metric</div>
            <div className="flex gap-1 p-1 bg-slate-100 rounded-lg text-xs">
              <button
                type="button"
                onClick={() => setMetric('euclidean')}
                className={`flex-1 py-1.5 rounded-md font-medium cursor-pointer ${metric === 'euclidean' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
              >
                Euclidean
              </button>
              <button
                type="button"
                onClick={() => setMetric('manhattan')}
                className={`flex-1 py-1.5 rounded-md font-medium cursor-pointer ${metric === 'manhattan' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
              >
                Manhattan
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-xs tabular-nums">
            <div className="p-2.5 bg-sky-50 rounded-lg">
              <div className="text-sky-700">● Blue votes</div>
              <div className="text-lg font-mono font-semibold text-sky-900">{votesA}</div>
            </div>
            <div className="p-2.5 bg-amber-50 rounded-lg">
              <div className="text-amber-700">▲ Amber votes</div>
              <div className="text-lg font-mono font-semibold text-amber-900">{votesB}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setPoints(INITIAL_PTS);
              setQuery({ x: 4.7, y: 4.7 });
              setK(3);
            }}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Points
          </button>
        </div>
      </div>
    </div>
  );
}
