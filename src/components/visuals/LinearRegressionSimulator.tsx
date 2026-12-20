import { useMemo, useState } from 'react';
import type { MouseEvent } from 'react';
import { RotateCcw, Crosshair } from 'lucide-react';

type Pt = { x: number; y: number };

const INITIAL_POINTS: Pt[] = [
  { x: 1.5, y: 45 },
  { x: 2.5, y: 55 },
  { x: 3.5, y: 60 },
  { x: 4.5, y: 74 },
  { x: 5.5, y: 78 },
  { x: 6.5, y: 81 },
  { x: 7.5, y: 92 },
  { x: 8.5, y: 95 },
];

export function LinearRegressionSimulator() {
  const [points, setPoints] = useState<Pt[]>(INITIAL_POINTS);
  const [w, setW] = useState(5.0);
  const [b, setB] = useState(46);
  const [showSquares, setShowSquares] = useState(true);

  const W = 520;
  const H = 310;
  const padL = 46;
  const padB = 34;
  const padT = 20;
  const padR = 24;

  const toX = (x: number) => padL + (x / 10) * (W - padL - padR);
  const toY = (y: number) => H - padB - (y / 100) * (H - padT - padB);
  const fromX = (px: number) => Math.max(0.3, Math.min(9.7, ((px - padL) / (W - padL - padR)) * 10));
  const fromY = (py: number) => Math.max(5, Math.min(98, ((H - padB - py) / (H - padT - padB)) * 100));

  const ols = useMemo(() => {
    const n = points.length;
    if (n < 2) return { w: 0, b: 50, mse: 0 };
    const mx = points.reduce((s, p) => s + p.x, 0) / n;
    const my = points.reduce((s, p) => s + p.y, 0) / n;
    const num = points.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0);
    const den = points.reduce((s, p) => s + (p.x - mx) ** 2, 0) || 1;
    const bestW = num / den;
    const bestB = my - bestW * mx;
    const bestMse = points.reduce((s, p) => s + (p.y - (bestW * p.x + bestB)) ** 2, 0) / n;
    return { w: bestW, b: bestB, mse: bestMse };
  }, [points]);

  const mse = useMemo(() => {
    if (points.length === 0) return 0;
    return points.reduce((s, p) => s + (p.y - (w * p.x + b)) ** 2, 0) / points.length;
  }, [points, w, b]);

  const handleSvgClick = (e: MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const py = ((e.clientY - rect.top) / rect.height) * H;
    if (px < padL || px > W - padR || py < padT || py > H - padB) return;
    setPoints((prev) => [...prev, { x: Number(fromX(px).toFixed(2)), y: Math.round(fromY(py)) }]);
  };

  const snapBest = () => {
    setW(Number(ols.w.toFixed(2)));
    setB(Number(ols.b.toFixed(1)));
  };

  const closeToBest = mse <= ols.mse * 1.06 + 0.5;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs text-slate-600">
          <span>Click anywhere inside the chart to add a data point</span>
          <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showSquares}
              onChange={(e) => setShowSquares(e.target.checked)}
              className="accent-sky-600"
            />
            Show squared errors
          </label>
        </div>

        <svg
          viewBox={`0 0 ${W} ${H}`}
          onClick={handleSvgClick}
          className="w-full h-auto bg-slate-50/70 rounded-lg border border-slate-100 cursor-crosshair"
        >
          {/* Grid lines */}
          {[0, 25, 50, 75, 100].map((yv) => (
            <g key={`gy-${yv}`}>
              <line x1={padL} y1={toY(yv)} x2={W - padR} y2={toY(yv)} stroke="#E2E8F0" strokeWidth="1" />
              <text x={padL - 8} y={toY(yv) + 4} textAnchor="end" fontSize="10" fill="#64748B" fontFamily="IBM Plex Mono">
                {yv}
              </text>
            </g>
          ))}
          {[0, 2, 4, 6, 8, 10].map((xv) => (
            <g key={`gx-${xv}`}>
              <line x1={toX(xv)} y1={padT} x2={toX(xv)} y2={H - padB} stroke="#E2E8F0" strokeWidth="1" />
              <text x={toX(xv)} y={H - 12} textAnchor="middle" fontSize="10" fill="#64748B" fontFamily="IBM Plex Mono">
                {xv}h
              </text>
            </g>
          ))}

          {/* Residuals and optional error squares */}
          {points.map((p, i) => {
            const pred = w * p.x + b;
            const px = toX(p.x);
            const py = toY(p.y);
            const pyPred = toY(pred);
            const diffPx = Math.abs(py - pyPred);
            const sqSize = Math.min(diffPx, 75);
            const topY = Math.min(py, pyPred);
            return (
              <g key={i}>
                {showSquares && sqSize > 2 && (
                  <rect
                    x={px}
                    y={topY}
                    width={sqSize}
                    height={sqSize}
                    fill="rgba(220,38,38,0.08)"
                    stroke="rgba(220,38,38,0.28)"
                    strokeWidth="1"
                  />
                )}
                <line x1={px} y1={py} x2={px} y2={pyPred} stroke="#DC2626" strokeWidth="1.6" strokeDasharray="3 2" />
              </g>
            );
          })}

          {/* Regression Line */}
          <line
            x1={toX(0)}
            y1={toY(b)}
            x2={toX(10)}
            y2={toY(w * 10 + b)}
            stroke="#0284C7"
            strokeWidth="2.8"
          />

          {/* Data Points */}
          {points.map((p, i) => (
            <circle key={`pt-${i}`} cx={toX(p.x)} cy={toY(p.y)} r="5.5" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.5" />
          ))}

          <text x={W / 2} y={H - 1} textAnchor="middle" fontSize="10" fill="#475569">
            Hours studied (x)
          </text>
        </svg>
      </div>

      <div className="lg:col-span-4 space-y-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div className="p-3 bg-slate-50 rounded-lg font-mono text-sm text-center text-slate-900 tabular-nums">
            ŷ = <span className="text-sky-700 font-semibold">{w.toFixed(2)}</span>x +{' '}
            <span className="text-sky-700 font-semibold">{b.toFixed(1)}</span>
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium mb-2">
              <label htmlFor="lr-w">Slope (w)</label>
              <span className="font-mono text-sky-700 tabular-nums">{w.toFixed(2)}</span>
            </div>
            <input
              id="lr-w"
              type="range"
              min={-5}
              max={15}
              step={0.1}
              value={w}
              onChange={(e) => setW(Number(e.target.value))}
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium mb-2">
              <label htmlFor="lr-b">Intercept (b)</label>
              <span className="font-mono text-sky-700 tabular-nums">{b.toFixed(1)}</span>
            </div>
            <input
              id="lr-b"
              type="range"
              min={0}
              max={90}
              step={0.5}
              value={b}
              onChange={(e) => setB(Number(e.target.value))}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 tabular-nums">
            <div className={`p-3 rounded-lg border ${closeToBest ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50/70 border-red-200'}`}>
              <div className="text-[11px] text-slate-600">Your MSE</div>
              <div className={`text-lg font-mono font-semibold ${closeToBest ? 'text-emerald-700' : 'text-red-700'}`}>
                {mse.toFixed(1)}
              </div>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <div className="text-[11px] text-slate-600">Best Possible</div>
              <div className="text-lg font-mono font-semibold text-slate-900">{ols.mse.toFixed(1)}</div>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={snapBest}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors cursor-pointer"
            >
              <Crosshair className="w-3.5 h-3.5" /> Snap to Best Fit
            </button>
            <button
              type="button"
              onClick={() => {
                setPoints(INITIAL_POINTS);
                setW(5.0);
                setB(46);
              }}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
