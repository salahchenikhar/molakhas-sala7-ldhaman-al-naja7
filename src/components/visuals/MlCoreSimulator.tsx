import { useMemo, useState } from 'react';
import { RefreshCw, ArrowRight } from 'lucide-react';

type Point = { x: number; y: number };

function solveLinearSystem(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
    }
    [M[col], M[pivot]] = [M[pivot], M[col]];
    const diag = M[col][col] || 1e-8;
    for (let j = col; j <= n; j++) M[col][j] /= diag;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = M[r][col];
      for (let j = col; j <= n; j++) M[r][j] -= factor * M[col][j];
    }
  }
  return M.map((row) => row[n]);
}

function fitPolynomial(points: Point[], degree: number): number[] {
  const m = degree + 1;
  const A: number[][] = Array.from({ length: m }, () => Array(m).fill(0));
  const b: number[] = Array(m).fill(0);
  // Tiny ridge penalty so high degrees stay numerically stable
  const lambda = degree >= 6 ? 1e-5 : 1e-7;
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < m; j++) {
      let s = 0;
      for (const p of points) s += Math.pow(p.x, i + j);
      A[i][j] = s + (i === j && i > 0 ? lambda : 0);
    }
    let sy = 0;
    for (const p of points) sy += p.y * Math.pow(p.x, i);
    b[i] = sy;
  }
  return solveLinearSystem(A, b);
}

function evalPoly(coeffs: number[], x: number): number {
  let y = 0;
  for (let i = 0; i < coeffs.length; i++) y += coeffs[i] * Math.pow(x, i);
  return y;
}

function trueFn(x: number): number {
  return Math.sin(x * Math.PI * 0.92) * 0.72 + 0.1 * x;
}

function generateSample(seed: number, noise: number) {
  let s = seed;
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296 - 0.5;
  };
  const trainXs = [-0.92, -0.74, -0.52, -0.32, -0.08, 0.12, 0.34, 0.56, 0.78, 0.94];
  const testXs = [-0.83, -0.62, -0.41, -0.19, 0.02, 0.25, 0.45, 0.67, 0.87];
  const train: Point[] = trainXs.map((x) => ({ x, y: trueFn(x) + rand() * noise * 1.6 }));
  const test: Point[] = testXs.map((x) => ({ x, y: trueFn(x) + rand() * noise * 1.6 }));
  return { train, test };
}

export function MlCoreSimulator() {
  const [tab, setTab] = useState<'overfit' | 'paradigm'>('overfit');
  const [degree, setDegree] = useState(3);
  const [noise, setNoise] = useState(0.32);
  const [seed, setSeed] = useState(42);

  const { train, test } = useMemo(() => generateSample(seed, noise), [seed, noise]);
  const coeffs = useMemo(() => fitPolynomial(train, degree), [train, degree]);

  const trainMse = useMemo(
    () => train.reduce((s, p) => s + Math.pow(p.y - evalPoly(coeffs, p.x), 2), 0) / train.length,
    [train, coeffs]
  );
  const testMse = useMemo(
    () => test.reduce((s, p) => s + Math.pow(p.y - evalPoly(coeffs, p.x), 2), 0) / test.length,
    [test, coeffs]
  );

  const W = 520;
  const H = 290;
  const pad = 34;
  const sx = (x: number) => pad + ((x + 1) / 2) * (W - pad * 2);
  const sy = (y: number) => H / 2 - y * ((H - pad * 2) / 2.6);

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 100; i++) {
      const x = -1 + (i / 100) * 2;
      const y = Math.max(-1.6, Math.min(1.6, evalPoly(coeffs, x)));
      pts.push(`${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [coeffs]);

  const truePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 80; i++) {
      const x = -1 + (i / 80) * 2;
      pts.push(`${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(trueFn(x)).toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  const verdict =
    degree <= 1
      ? { label: 'Underfitting', color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200', note: 'Too rigid—misses the curve on both train and test sets.' }
      : degree >= 7 || (degree >= 6 && testMse > trainMse * 3)
      ? { label: 'Overfitting', color: 'text-red-700', bg: 'bg-red-50 border-red-200', note: 'Chases training noise—tiny train error, worse test error!' }
      : { label: 'Balanced Fit', color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200', note: 'Captures the real pattern and generalizes well to test data.' };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setTab('overfit')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
            tab === 'overfit' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Overfitting Playground
        </button>
        <button
          type="button"
          onClick={() => setTab('paradigm')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
            tab === 'paradigm' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Traditional Code vs. ML
        </button>
      </div>

      {tab === 'paradigm' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">Classical Programming</h3>
            <div className="flex items-center gap-2 text-xs font-mono flex-wrap">
              <span className="px-3 py-2 bg-slate-100 rounded-lg text-slate-800">Data</span>
              <span>+</span>
              <span className="px-3 py-2 bg-slate-100 rounded-lg text-slate-800">Hand-coded Rules</span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
              <span className="px-3 py-2 bg-sky-50 border border-sky-200 rounded-lg text-sky-900">Answers</span>
            </div>
            <pre className="text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-slate-700 overflow-x-auto">
{`if ("free" in email and "win" in email):
    return "spam"
else:
    return "inbox"`}
            </pre>
            <p className="text-xs text-slate-600">Great when rules are exact (sorting, SQL joins, tax brackets). Breaks when patterns are fuzzy.</p>
          </div>

          <div className="bg-white border border-sky-200 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">Machine Learning</h3>
            <div className="flex items-center gap-2 text-xs font-mono flex-wrap">
              <span className="px-3 py-2 bg-sky-50 border border-sky-200 rounded-lg text-sky-900">Data (x)</span>
              <span>+</span>
              <span className="px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-900">Answers (y)</span>
              <ArrowRight className="w-4 h-4 text-sky-500" />
              <span className="px-3 py-2 bg-slate-900 text-white rounded-lg">Learned Model</span>
            </div>
            <pre className="text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-slate-700 overflow-x-auto">
{`model.fit(train_emails, train_labels)
pred = model.predict(unseen_email)`}
            </pre>
            <p className="text-xs text-slate-600">Learns patterns automatically from labeled examples, then generalizes to unseen inputs.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs text-slate-600">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-600 inline-block" /> Train points
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rotate-45 bg-amber-500 inline-block" /> Unseen test points
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-4 h-0.5 border-t border-dashed border-slate-400 inline-block" /> True pattern
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSeed((s) => s + 17)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> New Sample
              </button>
            </div>

            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto bg-slate-50/70 rounded-lg border border-slate-100">
              <line x1={pad} y1={H / 2} x2={W - pad} y2={H / 2} stroke="#CBD5E1" strokeWidth="1" />
              <line x1={W / 2} y1={pad / 2} x2={W / 2} y2={H - pad / 2} stroke="#CBD5E1" strokeWidth="1" />
              <path d={truePath} fill="none" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="5 4" />
              <path d={curvePath} fill="none" stroke="#0284C7" strokeWidth="2.6" />
              {train.map((p, i) => (
                <circle key={`tr-${i}`} cx={sx(p.x)} cy={sy(p.y)} r="5" fill="#0284C7" stroke="#fff" strokeWidth="1.5" />
              ))}
              {test.map((p, i) => (
                <rect
                  key={`te-${i}`}
                  x={sx(p.x) - 4}
                  y={sy(p.y) - 4}
                  width="8"
                  height="8"
                  fill="#F59E0B"
                  stroke="#fff"
                  strokeWidth="1.2"
                  transform={`rotate(45 ${sx(p.x)} ${sy(p.y)})`}
                />
              ))}
            </svg>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
              <div>
                <div className="flex justify-between text-xs font-medium mb-2">
                  <label htmlFor="ml-deg">Model Complexity (degree)</label>
                  <span className="font-mono text-sky-700 tabular-nums">{degree}</span>
                </div>
                <input
                  id="ml-deg"
                  type="range"
                  min={1}
                  max={8}
                  step={1}
                  value={degree}
                  onChange={(e) => setDegree(Number(e.target.value))}
                />
                <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                  <span>1 (line)</span>
                  <span>3 (smooth)</span>
                  <span>8 (wiggly)</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium mb-2">
                  <label htmlFor="ml-noise">Data Noise</label>
                  <span className="font-mono text-slate-700 tabular-nums">{noise.toFixed(2)}</span>
                </div>
                <input
                  id="ml-noise"
                  type="range"
                  min={0.05}
                  max={0.7}
                  step={0.05}
                  value={noise}
                  onChange={(e) => setNoise(Number(e.target.value))}
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 tabular-nums">
                <div className="p-3 bg-sky-50/70 rounded-lg">
                  <div className="text-[11px] text-slate-600">Train Error</div>
                  <div className="text-lg font-mono font-semibold text-sky-900">{trainMse.toFixed(3)}</div>
                </div>
                <div className="p-3 bg-amber-50/80 rounded-lg">
                  <div className="text-[11px] text-slate-600">Test Error</div>
                  <div className="text-lg font-mono font-semibold text-amber-900">{testMse.toFixed(3)}</div>
                </div>
              </div>
            </div>

            <div className={`border rounded-xl p-4 text-xs ${verdict.bg}`}>
              <div className={`font-semibold text-sm mb-1 ${verdict.color}`}>{verdict.label}</div>
              <p className="text-slate-700 leading-relaxed">{verdict.note}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
