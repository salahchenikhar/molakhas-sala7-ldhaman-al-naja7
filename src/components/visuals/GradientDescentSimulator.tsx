import { useEffect, useMemo, useState } from 'react';
import { Play, Pause, StepForward, RotateCcw } from 'lucide-react';

// Smooth quadratic bowl centered at true slope w* = 2.5
const DATA = [
  { x: 1, y: 2.3 },
  { x: 2, y: 5.2 },
  { x: 3, y: 7.4 },
  { x: 4, y: 10.1 },
];

function computeLoss(w: number) {
  return DATA.reduce((s, p) => s + (w * p.x - p.y) ** 2, 0) / DATA.length;
}

function computeGrad(w: number) {
  return (2 / DATA.length) * DATA.reduce((s, p) => s + (w * p.x - p.y) * p.x, 0);
}

export function GradientDescentSimulator() {
  const [lr, setLr] = useState(0.08);
  const [startW, setStartW] = useState(-1.5);
  const [history, setHistory] = useState<number[]>([-1.5]);
  const [playing, setPlaying] = useState(false);

  const w = history[history.length - 1];
  const loss = computeLoss(w);
  const grad = computeGrad(w);

  const stepOnce = () => {
    setHistory((prev) => {
      const cur = prev[prev.length - 1];
      const g = computeGrad(cur);
      const next = cur - lr * g;
      // Clamp visual explosion while keeping divergence clear
      if (!Number.isFinite(next) || Math.abs(next) > 20) {
        setPlaying(false);
        return prev;
      }
      return [...prev.slice(-24), Number(next.toFixed(4))];
    });
  };

  useEffect(() => {
    if (!playing) return;
    if (Math.abs(grad) < 0.05 || history.length >= 25 || Math.abs(w) > 8) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(stepOnce, 450);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, history, lr, grad, w]);

  const reset = (newStart = startW) => {
    setPlaying(false);
    setStartW(newStart);
    setHistory([newStart]);
  };

  // Bowl plot mapping
  const W1 = 360;
  const H1 = 240;
  const pad = 32;
  const minW = -2.5;
  const maxW = 7.5;
  const maxLoss = 200;
  const sx = (val: number) => pad + ((val - minW) / (maxW - minW)) * (W1 - pad * 2);
  const sy = (l: number) => H1 - pad - (Math.min(l, maxLoss) / maxLoss) * (H1 - pad * 2);

  const bowlPath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 80; i++) {
      const xv = minW + (i / 80) * (maxW - minW);
      pts.push(`${i === 0 ? 'M' : 'L'} ${sx(xv).toFixed(1)} ${sy(computeLoss(xv)).toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  // Linked line plot mapping
  const W2 = 260;
  const H2 = 240;
  const lx = (x: number) => 30 + (x / 5) * (W2 - 48);
  const ly = (y: number) => H2 - 30 - ((y + 5) / 22) * (H2 - 50);

  const status =
    Math.abs(grad) < 0.1
      ? { label: 'Converged', color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200' }
      : Math.abs(w) > 6.5 || (history.length >= 3 && computeLoss(w) > computeLoss(history[history.length - 2]) * 1.05)
      ? { label: 'Overshooting / Diverging', color: 'text-red-700', bg: 'bg-red-50 border-red-200' }
      : { label: 'Descending', color: 'text-sky-700', bg: 'bg-sky-50 border-sky-200' };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Dual Linked Plots */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="md:col-span-3">
              <div className="text-xs font-medium text-slate-600 mb-2">Loss Bowl: L(w) = MSE</div>
              <svg viewBox={`0 0 ${W1} ${H1}`} className="w-full h-auto bg-slate-50/70 rounded-lg border border-slate-100">
                <line x1={pad} y1={H1 - pad} x2={W1 - pad} y2={H1 - pad} stroke="#CBD5E1" strokeWidth="1" />
                <path d={bowlPath} fill="none" stroke="#334155" strokeWidth="2" />
                {/* Minimum marker */}
                <circle cx={sx(2.5)} cy={sy(computeLoss(2.5))} r="4" fill="#059669" />
                <text x={sx(2.5)} y={sy(computeLoss(2.5)) + 16} textAnchor="middle" fontSize="9" fill="#059669" fontFamily="IBM Plex Mono">
                  min (w≈2.5)
                </text>
                {/* Trail */}
                {history.map((hw, i) => {
                  const nextW = history[i + 1];
                  const hl = computeLoss(hw);
                  return (
                    <g key={i}>
                      {nextW !== undefined && (
                        <line
                          x1={sx(Math.max(minW, Math.min(maxW, hw)))}
                          y1={sy(hl)}
                          x2={sx(Math.max(minW, Math.min(maxW, nextW)))}
                          y2={sy(computeLoss(nextW))}
                          stroke="#0284C7"
                          strokeWidth="1.5"
                          strokeOpacity="0.6"
                        />
                      )}
                      {i < history.length - 1 && (
                        <circle cx={sx(Math.max(minW, Math.min(maxW, hw)))} cy={sy(hl)} r="3" fill="#0284C7" fillOpacity="0.45" />
                      )}
                    </g>
                  );
                })}
                {/* Current ball */}
                <circle
                  cx={sx(Math.max(minW, Math.min(maxW, w)))}
                  cy={sy(loss)}
                  r="7"
                  fill={status.label.includes('Diverging') ? '#DC2626' : '#0284C7'}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                <text x={W1 / 2} y={H1 - 8} textAnchor="middle" fontSize="10" fill="#475569">
                  Weight (w)
                </text>
              </svg>
            </div>

            <div className="md:col-span-2">
              <div className="text-xs font-medium text-slate-600 mb-2">Live Line: ŷ = w·x</div>
              <svg viewBox={`0 0 ${W2} ${H2}`} className="w-full h-auto bg-slate-50/70 rounded-lg border border-slate-100">
                <line x1="30" y1={ly(0)} x2={W2 - 18} y2={ly(0)} stroke="#CBD5E1" strokeWidth="1" />
                <line x1="30" y1="20" x2="30" y2={H2 - 30} stroke="#CBD5E1" strokeWidth="1" />
                <line
                  x1={lx(0)}
                  y1={ly(0)}
                  x2={lx(5)}
                  y2={ly(Math.max(-5, Math.min(18, w * 5)))}
                  stroke="#0284C7"
                  strokeWidth="2.5"
                />
                {DATA.map((p, i) => (
                  <circle key={i} cx={lx(p.x)} cy={ly(p.y)} r="5" fill="#0F172A" stroke="#fff" strokeWidth="1.5" />
                ))}
                <text x={W2 / 2} y={H2 - 8} textAnchor="middle" fontSize="10" fill="#475569">
                  Input (x)
                </text>
              </svg>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-sky-600 text-white rounded-lg hover:bg-sky-700 cursor-pointer"
            >
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {playing ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              onClick={stepOnce}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              <StepForward className="w-4 h-4" /> Step
            </button>
            <button
              type="button"
              onClick={() => reset()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> Reset
            </button>
          </div>
        </div>

        {/* Control Deck */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className={`px-3 py-2 border rounded-lg text-xs font-semibold ${status.bg} ${status.color}`}>
              {status.label}
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium mb-1.5">
                <label htmlFor="gd-lr">Learning Rate (α)</label>
                <span className="font-mono text-sky-700 tabular-nums">{lr.toFixed(3)}</span>
              </div>
              <input
                id="gd-lr"
                type="range"
                min={0.01}
                max={0.16}
                step={0.005}
                value={lr}
                onChange={(e) => setLr(Number(e.target.value))}
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>0.01 (slow)</span>
                <span>0.08 (nice)</span>
                <span>0.16 (overshoot!)</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium mb-1.5">
                <label htmlFor="gd-start">Start Weight (w₀)</label>
                <span className="font-mono tabular-nums">{startW.toFixed(1)}</span>
              </div>
              <input
                id="gd-start"
                type="range"
                min={-2}
                max={7}
                step={0.5}
                value={startW}
                onChange={(e) => reset(Number(e.target.value))}
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-100 text-xs tabular-nums">
              <div className="p-2.5 bg-slate-50 rounded-lg">
                <div className="text-[10px] text-slate-500">Current w</div>
                <div className="font-mono font-semibold text-sm text-slate-900">{w.toFixed(3)}</div>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-lg">
                <div className="text-[10px] text-slate-500">Loss (MSE)</div>
                <div className="font-mono font-semibold text-sm text-slate-900">{loss.toFixed(2)}</div>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-lg">
                <div className="text-[10px] text-slate-500">Slope (∂L/∂w)</div>
                <div className="font-mono font-semibold text-sm text-slate-900">{grad.toFixed(2)}</div>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-lg">
                <div className="text-[10px] text-slate-500">Step #</div>
                <div className="font-mono font-semibold text-sm text-slate-900">{history.length - 1}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
