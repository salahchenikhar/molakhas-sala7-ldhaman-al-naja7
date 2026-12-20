import { useMemo, useState } from 'react';
import { ArrowLeft, Check, X } from 'lucide-react';

type ActName = 'sigmoid' | 'relu' | 'tanh';

function activate(z: number, fn: ActName): number {
  if (fn === 'sigmoid') return 1 / (1 + Math.exp(-z));
  if (fn === 'relu') return Math.max(0, z);
  return Math.tanh(z);
}

const XOR_CASES: [number, number, number][] = [
  [0, 0, 0],
  [0, 1, 1],
  [1, 0, 1],
  [1, 1, 0],
];

export function MlpSimulator() {
  const [x1, setX1] = useState(0);
  const [x2, setX2] = useState(1);
  const [act, setAct] = useState<ActName>('sigmoid');
  const [showBackprop, setShowBackprop] = useState(false);

  // Tuned 2-2-1 weights solving XOR cleanly (OR + NAND -> AND)
  const [wH1, setWH1] = useState<[number, number, number]>([6.0, 6.0, -2.5]); // OR
  const [wH2, setWH2] = useState<[number, number, number]>([-6.0, -6.0, 9.0]); // NAND
  const [wOut, setWOut] = useState<[number, number, number]>([6.0, 6.0, -8.8]); // AND

  const forward = (a: number, b: number, fn: ActName) => {
    const h1 = activate(wH1[0] * a + wH1[1] * b + wH1[2], fn);
    const h2 = activate(wH2[0] * a + wH2[1] * b + wH2[2], fn);
    const y = activate(wOut[0] * h1 + wOut[1] * h2 + wOut[2], 'sigmoid');
    return { h1, h2, y };
  };

  const cur = forward(x1, x2, act);

  const loadPreset = (mode: 'solved' | 'weak') => {
    if (mode === 'solved') {
      setAct('sigmoid');
      setWH1([6.0, 6.0, -2.5]);
      setWH2([-6.0, -6.0, 9.0]);
      setWOut([6.0, 6.0, -8.8]);
    } else {
      setWH1([2.0, -1.0, -0.5]);
      setWH2([1.0, 1.5, -1.0]);
      setWOut([1.5, 1.0, -1.2]);
    }
  };

  const rows = XOR_CASES.map(([a, b, target]) => {
    const res = forward(a, b, act);
    const pred = res.y >= 0.5 ? 1 : 0;
    return { a, b, target, prob: res.y, pred, ok: pred === target };
  });
  const acc = rows.filter((r) => r.ok).length;

  const S = 180;
  const cells = useMemo(() => {
    const out: { x: number; y: number; sz: number; v: number }[] = [];
    const n = 16;
    const sz = S / n;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const px = -0.2 + ((c + 0.5) / n) * 1.4;
        const py = 1.2 - ((r + 0.5) / n) * 1.4;
        out.push({ x: c * sz, y: r * sz, sz: sz + 0.5, v: forward(px, py, act).y });
      }
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wH1, wH2, wOut, act]);

  const edgeColor = (w: number) => (w >= 0 ? '#0284C7' : '#D97706');
  const edgeWidth = (w: number) => Math.max(1.2, Math.min(4.2, Math.abs(w) * 0.45));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1 p-1 bg-slate-100 rounded-lg text-xs">
            {(['sigmoid', 'relu', 'tanh'] as ActName[]).map((fn) => (
              <button
                key={fn}
                type="button"
                onClick={() => setAct(fn)}
                className={`px-2.5 py-1.5 rounded-md font-medium capitalize cursor-pointer ${
                  act === fn ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                {fn === 'relu' ? 'ReLU' : fn}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowBackprop((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
              showBackprop
                ? 'bg-red-50 border-red-400 text-red-800'
                : 'border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {showBackprop ? 'Hide Backprop Flow' : 'Animate Backprop Flow'}
          </button>
        </div>

        {/* 2-2-1 Neural Network Diagram */}
        <svg viewBox="0 0 500 220" className="w-full h-auto bg-slate-50/70 rounded-xl border border-slate-100">
          {/* Forward edges */}
          {[
            { x1: 80, y1: 66, x2: 245, y2: 66, w: wH1[0] },
            { x1: 80, y1: 156, x2: 245, y2: 66, w: wH1[1] },
            { x1: 80, y1: 66, x2: 245, y2: 156, w: wH2[0] },
            { x1: 80, y1: 156, x2: 245, y2: 156, w: wH2[1] },
            { x1: 245, y1: 66, x2: 410, y2: 111, w: wOut[0] },
            { x1: 245, y1: 156, x2: 410, y2: 111, w: wOut[1] },
          ].map((e, i) => (
            <g key={i}>
              <line
                x1={e.x1}
                y1={e.y1}
                x2={e.x2}
                y2={e.y2}
                stroke={showBackprop ? '#DC2626' : edgeColor(e.w)}
                strokeWidth={edgeWidth(e.w)}
                strokeDasharray={showBackprop ? '6 6' : 'none'}
                className={showBackprop ? 'animate-flow' : ''}
              />
            </g>
          ))}

          {/* Layer labels */}
          <text x="80" y="24" textAnchor="middle" fontSize="11" fill="#64748B" fontWeight="500">Input Layer</text>
          <text x="245" y="24" textAnchor="middle" fontSize="11" fill="#64748B" fontWeight="500">Hidden ({act === 'relu' ? 'ReLU' : act})</text>
          <text x="410" y="24" textAnchor="middle" fontSize="11" fill="#64748B" fontWeight="500">Output (XOR)</text>

          {/* Input nodes */}
          <g>
            <circle cx="80" cy="66" r="24" fill={x1 ? '#0284C7' : '#FFFFFF'} stroke="#0284C7" strokeWidth="2.2" />
            <text x="80" y="70" textAnchor="middle" fontSize="12" fontFamily="IBM Plex Mono" fill={x1 ? '#fff' : '#0F172A'}>x₁={x1}</text>
            <circle cx="80" cy="156" r="24" fill={x2 ? '#0284C7' : '#FFFFFF'} stroke="#0284C7" strokeWidth="2.2" />
            <text x="80" y="160" textAnchor="middle" fontSize="12" fontFamily="IBM Plex Mono" fill={x2 ? '#fff' : '#0F172A'}>x₂={x2}</text>
          </g>

          {/* Hidden nodes */}
          <g>
            <circle cx="245" cy="66" r="26" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
            <text x="245" y="62" textAnchor="middle" fontSize="9.5" fill="#64748B">h₁ (OR)</text>
            <text x="245" y="77" textAnchor="middle" fontSize="12" fontFamily="IBM Plex Mono" fontWeight="600" fill="#0F172A">{cur.h1.toFixed(2)}</text>

            <circle cx="245" cy="156" r="26" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
            <text x="245" y="152" textAnchor="middle" fontSize="9.5" fill="#64748B">h₂ (NAND)</text>
            <text x="245" y="167" textAnchor="middle" fontSize="12" fontFamily="IBM Plex Mono" fontWeight="600" fill="#0F172A">{cur.h2.toFixed(2)}</text>
          </g>

          {/* Output node */}
          <g>
            <circle
              cx="410"
              cy="111"
              r="29"
              fill={cur.y >= 0.5 ? '#059669' : '#E2E8F0'}
              stroke={cur.y >= 0.5 ? '#047857' : '#64748B'}
              strokeWidth="2.2"
            />
            <text x="410" y="108" textAnchor="middle" fontSize="10" fill={cur.y >= 0.5 ? '#ECFDF5' : '#475569'}>ŷ prob</text>
            <text x="410" y="123" textAnchor="middle" fontSize="13" fontFamily="IBM Plex Mono" fontWeight="700" fill={cur.y >= 0.5 ? '#FFFFFF' : '#0F172A'}>
              {cur.y.toFixed(2)}
            </text>
          </g>

          {showBackprop && (
            <text x="250" y="206" textAnchor="middle" fontSize="11" fill="#DC2626" fontWeight="500">
              ← Backpropagation sends error gradients backward (chain rule) to nudge every weight
            </text>
          )}
        </svg>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => loadPreset('solved')}
              className="px-3 py-1.5 rounded-md border border-emerald-300 bg-emerald-50 text-emerald-800 font-medium cursor-pointer"
            >
              Load Solved XOR
            </button>
            <button
              type="button"
              onClick={() => loadPreset('weak')}
              className="px-3 py-1.5 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium cursor-pointer"
            >
              Load Untrained
            </button>
          </div>
          <span className={`font-mono font-semibold tabular-nums ${acc === 4 ? 'text-emerald-700' : 'text-amber-700'}`}>
            XOR Accuracy: {acc}/4
          </span>
        </div>
      </div>

      {/* Right Column: Controls + XOR Decision Heatmap */}
      <div className="lg:col-span-4 space-y-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setX1((v) => (v ? 0 : 1))}
              className={`py-2 rounded-lg border text-xs font-mono font-medium cursor-pointer ${x1 ? 'bg-sky-600 text-white border-sky-700' : 'bg-slate-50 text-slate-700 border-slate-200'}`}
            >
              x₁ = {x1}
            </button>
            <button
              type="button"
              onClick={() => setX2((v) => (v ? 0 : 1))}
              className={`py-2 rounded-lg border text-xs font-mono font-medium cursor-pointer ${x2 ? 'bg-sky-600 text-white border-sky-700' : 'bg-slate-50 text-slate-700 border-slate-200'}`}
            >
              x₂ = {x2}
            </button>
          </div>

          <div className="flex flex-col items-center">
            <svg viewBox={`0 0 ${S} ${S}`} className="w-44 h-44 rounded-lg border border-slate-200">
              {cells.map((c, i) => (
                <rect
                  key={i}
                  x={c.x}
                  y={c.y}
                  width={c.sz}
                  height={c.sz}
                  fill={`rgba(5, 150, 105, ${Math.min(0.85, c.v * 0.78)})`}
                />
              ))}
              {rows.map((r, i) => {
                const cx = ((r.a + 0.2) / 1.4) * S;
                const cy = S - ((r.b + 0.2) / 1.4) * S;
                return (
                  <circle
                    key={i}
                    cx={cx}
                    cy={cy}
                    r="8"
                    fill={r.target === 1 ? '#059669' : '#0F172A'}
                    stroke={r.ok ? '#FFFFFF' : '#DC2626'}
                    strokeWidth={r.ok ? '2' : '3'}
                  />
                );
              })}
            </svg>
            <span className="text-[10px] text-slate-500 mt-1.5">Nonlinear XOR decision surface</span>
          </div>

          <table className="w-full text-[11px] font-mono tabular-nums">
            <tbody className="divide-y divide-slate-100">
              {rows.map((r, i) => (
                <tr key={i} className={r.a === x1 && r.b === x2 ? 'bg-sky-50' : ''}>
                  <td className="py-1">({r.a},{r.b}) → target {r.target}</td>
                  <td className="py-1 text-right">{r.prob.toFixed(2)}</td>
                  <td className="py-1 pl-2">
                    {r.ok ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <X className="w-3.5 h-3.5 text-red-600" />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="pt-2 border-t border-slate-100 text-xs">
            <div className="flex justify-between mb-1">
              <label htmlFor="mlp-wout">Output Bias (b_out)</label>
              <span className="font-mono text-sky-700 tabular-nums">{wOut[2].toFixed(1)}</span>
            </div>
            <input
              id="mlp-wout"
              type="range"
              min={-12}
              max={0}
              step={0.2}
              value={wOut[2]}
              onChange={(e) => setWOut([wOut[0], wOut[1], Number(e.target.value)])}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
