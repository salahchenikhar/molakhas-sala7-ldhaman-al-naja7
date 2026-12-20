import { useState } from 'react';
import { Check, X } from 'lucide-react';

type Gate = 'AND' | 'OR' | 'XOR';

const TRUTH: Record<Gate, [number, number, number][]> = {
  AND: [
    [0, 0, 0],
    [0, 1, 0],
    [1, 0, 0],
    [1, 1, 1],
  ],
  OR: [
    [0, 0, 0],
    [0, 1, 1],
    [1, 0, 1],
    [1, 1, 1],
  ],
  XOR: [
    [0, 0, 0],
    [0, 1, 1],
    [1, 0, 1],
    [1, 1, 0],
  ],
};

export function PerceptronSimulator() {
  const [gate, setGate] = useState<Gate>('AND');
  const [x1, setX1] = useState(1);
  const [x2, setX2] = useState(1);
  const [w1, setW1] = useState(1.0);
  const [w2, setW2] = useState(1.0);
  const [b, setB] = useState(-1.5);

  const z = w1 * x1 + w2 * x2 + b;
  const out = z >= 0 ? 1 : 0;

  const selectGate = (next: Gate) => {
    setGate(next);
    if (next === 'AND') {
      setW1(1.0); setW2(1.0); setB(-1.5);
    } else if (next === 'OR') {
      setW1(1.0); setW2(1.0); setB(-0.5);
    } else {
      setW1(1.0); setW2(1.0); setB(-0.5);
    }
  };

  const rows = TRUTH[gate].map(([a, c, target]) => {
    const pred = w1 * a + w2 * c + b >= 0 ? 1 : 0;
    return { a, c, target, pred, ok: pred === target };
  });
  const correctCount = rows.filter((r) => r.ok).length;

  // 2D decision boundary canvas [-0.3 .. 1.3]
  const S = 220;
  const map = (v: number) => 28 + ((v + 0.3) / 1.6) * (S - 56);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1 p-1 bg-slate-100 rounded-lg text-xs">
            {(['AND', 'OR', 'XOR'] as Gate[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => selectGate(g)}
                className={`px-3 py-1.5 rounded-md font-medium cursor-pointer ${gate === g ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
              >
                {g}
              </button>
            ))}
          </div>
          <div className={`text-xs font-semibold font-mono tabular-nums ${correctCount === 4 ? 'text-emerald-700' : 'text-amber-700'}`}>
            Accuracy: {correctCount}/4 {gate === 'XOR' && correctCount < 4 ? '· Impossible with 1 line' : ''}
          </div>
        </div>

        {/* Live Neuron Signal Diagram */}
        <svg viewBox="0 0 460 155" className="w-full h-auto bg-slate-50/70 rounded-lg border border-slate-100">
          {/* Connections */}
          <line x1="78" y1="38" x2="215" y2="78" stroke={x1 === 1 ? '#0284C7' : '#CBD5E1'} strokeWidth={Math.max(1.5, Math.abs(w1) * 1.8)} />
          <line x1="78" y1="118" x2="215" y2="78" stroke={x2 === 1 ? '#0284C7' : '#CBD5E1'} strokeWidth={Math.max(1.5, Math.abs(w2) * 1.8)} />
          <line x1="215" y1="78" x2="325" y2="78" stroke={z >= 0 ? '#059669' : '#DC2626'} strokeWidth="2.4" />
          <line x1="365" y1="78" x2="412" y2="78" stroke={out === 1 ? '#059669' : '#64748B'} strokeWidth="2.4" />

          {/* Input x1 */}
          <circle cx="58" cy="38" r="21" fill={x1 === 1 ? '#0284C7' : '#FFFFFF'} stroke="#0284C7" strokeWidth="2" />
          <text x="58" y="42" textAnchor="middle" fontSize="12" fontFamily="IBM Plex Mono" fill={x1 === 1 ? '#fff' : '#0F172A'}>x₁={x1}</text>
          <text x="138" y="44" textAnchor="middle" fontSize="11" fontFamily="IBM Plex Mono" fill="#0369A1">w₁={w1.toFixed(1)}</text>

          {/* Input x2 */}
          <circle cx="58" cy="118" r="21" fill={x2 === 1 ? '#0284C7' : '#FFFFFF'} stroke="#0284C7" strokeWidth="2" />
          <text x="58" y="122" textAnchor="middle" fontSize="12" fontFamily="IBM Plex Mono" fill={x2 === 1 ? '#fff' : '#0F172A'}>x₂={x2}</text>
          <text x="138" y="114" textAnchor="middle" fontSize="11" fontFamily="IBM Plex Mono" fill="#0369A1">w₂={w2.toFixed(1)}</text>

          {/* Sum node */}
          <circle cx="215" cy="78" r="28" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
          <text x="215" y="74" textAnchor="middle" fontSize="10" fill="#64748B">Σ + b</text>
          <text x="215" y="89" textAnchor="middle" fontSize="12" fontFamily="IBM Plex Mono" fontWeight="600" fill="#0F172A">z={z.toFixed(1)}</text>
          <text x="215" y="126" textAnchor="middle" fontSize="11" fontFamily="IBM Plex Mono" fill="#475569">b={b.toFixed(1)}</text>

          {/* Step Activation */}
          <rect x="305" y="54" width="60" height="48" rx="8" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
          <path d="M 318 89 L 335 89 L 335 67 L 352 67" fill="none" stroke="#0284C7" strokeWidth="2.2" />
          <text x="335" y="116" textAnchor="middle" fontSize="10" fill="#475569">step(z)</text>

          {/* Output */}
          <circle cx="426" cy="78" r="20" fill={out === 1 ? '#059669' : '#E2E8F0'} stroke={out === 1 ? '#047857' : '#64748B'} strokeWidth="2" />
          <text x="426" y="83" textAnchor="middle" fontSize="14" fontFamily="IBM Plex Mono" fontWeight="700" fill={out === 1 ? '#fff' : '#0F172A'}>
            {out}
          </text>
        </svg>

        {/* Truth table + toggle */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          <table className="w-full text-xs tabular-nums">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-left">
                <th className="py-1.5">x₁, x₂</th>
                <th className="py-1.5">Target</th>
                <th className="py-1.5">Pred</th>
                <th className="py-1.5">Match</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {rows.map((r, i) => (
                <tr key={i} className={r.a === x1 && r.c === x2 ? 'bg-sky-50' : ''}>
                  <td className="py-1.5">({r.a}, {r.c})</td>
                  <td className="py-1.5">{r.target}</td>
                  <td className="py-1.5">{r.pred}</td>
                  <td className="py-1.5">
                    {r.ok ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <X className="w-3.5 h-3.5 text-red-600" />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex flex-col items-center">
            <svg viewBox={`0 0 ${S} ${S}`} className="w-48 h-48 bg-slate-50 rounded-lg border border-slate-200">
              {/* Shaded half-planes via grid */}
              {Array.from({ length: 16 }).map((_, r) =>
                Array.from({ length: 16 }).map((__, c) => {
                  const px = -0.3 + ((c + 0.5) / 16) * 1.6;
                  const py = 1.3 - ((r + 0.5) / 16) * 1.6;
                  const val = w1 * px + w2 * py + b >= 0;
                  return (
                    <rect
                      key={`${r}-${c}`}
                      x={28 + (c / 16) * (S - 56)}
                      y={28 + (r / 16) * (S - 56)}
                      width={(S - 56) / 16 + 0.5}
                      height={(S - 56) / 16 + 0.5}
                      fill={val ? 'rgba(5,150,105,0.16)' : 'rgba(100,116,139,0.08)'}
                    />
                  );
                })
              )}
              {rows.map((r, i) => (
                <circle
                  key={i}
                  cx={map(r.a)}
                  cy={S - map(r.c)}
                  r="8"
                  fill={r.target === 1 ? '#059669' : '#64748B'}
                  stroke={r.ok ? '#FFFFFF' : '#DC2626'}
                  strokeWidth={r.ok ? '2' : '3'}
                />
              ))}
            </svg>
            <span className="text-[10px] text-slate-500 mt-1">Green region outputs 1 · Red ring = misclassified</span>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
        <div>
          <div className="text-xs font-semibold text-slate-900 mb-2">Toggle Inputs</div>
          <div className="grid grid-cols-2 gap-2.5">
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
        </div>

        <div className="space-y-4 text-xs pt-3 border-t border-slate-100">
          <div>
            <div className="flex justify-between mb-1.5 font-medium">
              <label htmlFor="p-w1">Weight w₁</label>
              <span className="font-mono text-sky-700 tabular-nums">{w1.toFixed(1)}</span>
            </div>
            <input id="p-w1" type="range" min={-2} max={2} step={0.1} value={w1} onChange={(e) => setW1(Number(e.target.value))} />
          </div>
          <div>
            <div className="flex justify-between mb-1.5 font-medium">
              <label htmlFor="p-w2">Weight w₂</label>
              <span className="font-mono text-sky-700 tabular-nums">{w2.toFixed(1)}</span>
            </div>
            <input id="p-w2" type="range" min={-2} max={2} step={0.1} value={w2} onChange={(e) => setW2(Number(e.target.value))} />
          </div>
          <div>
            <div className="flex justify-between mb-1.5 font-medium">
              <label htmlFor="p-b">Bias (b)</label>
              <span className="font-mono text-sky-700 tabular-nums">{b.toFixed(1)}</span>
            </div>
            <input id="p-b" type="range" min={-2.5} max={2.5} step={0.1} value={b} onChange={(e) => setB(Number(e.target.value))} />
          </div>
        </div>

        {gate === 'XOR' && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 leading-relaxed">
            Try every slider combo—you can never get 4/4 on XOR with a single straight line! Lesson 11 stacks two neurons to solve it.
          </div>
        )}
      </div>
    </div>
  );
}
