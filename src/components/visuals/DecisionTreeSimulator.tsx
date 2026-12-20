import { useMemo, useState } from 'react';
import { Check, X } from 'lucide-react';

interface Row {
  id: number;
  creditHigh: boolean;
  incomeHigh: boolean;
  hasDebt: boolean;
  approved: boolean;
}

const ROWS: Row[] = [
  { id: 1, creditHigh: true, incomeHigh: true, hasDebt: false, approved: true },
  { id: 2, creditHigh: true, incomeHigh: false, hasDebt: false, approved: true },
  { id: 3, creditHigh: true, incomeHigh: true, hasDebt: true, approved: true },
  { id: 4, creditHigh: true, incomeHigh: false, hasDebt: true, approved: false },
  { id: 5, creditHigh: true, incomeHigh: true, hasDebt: false, approved: true },
  { id: 6, creditHigh: false, incomeHigh: true, hasDebt: false, approved: true },
  { id: 7, creditHigh: false, incomeHigh: false, hasDebt: false, approved: false },
  { id: 8, creditHigh: false, incomeHigh: false, hasDebt: true, approved: false },
  { id: 9, creditHigh: false, incomeHigh: true, hasDebt: true, approved: false },
  { id: 10, creditHigh: false, incomeHigh: false, hasDebt: true, approved: false },
];

type SplitKey = 'creditHigh' | 'incomeHigh' | 'hasDebt';

const FEATURE_META: Record<SplitKey, { label: string; yesLabel: string; noLabel: string }> = {
  creditHigh: { label: 'Credit ≥ 680?', yesLabel: 'Yes (≥ 680)', noLabel: 'No (< 680)' },
  incomeHigh: { label: 'Income ≥ $50k?', yesLabel: 'Yes (≥ $50k)', noLabel: 'No (< $50k)' },
  hasDebt: { label: 'Has Debt?', yesLabel: 'Yes', noLabel: 'No' },
};

function entropy(rows: Row[]): number {
  if (rows.length === 0) return 0;
  const p = rows.filter((r) => r.approved).length / rows.length;
  const q = 1 - p;
  const term = (v: number) => (v === 0 ? 0 : -v * Math.log2(v));
  return term(p) + term(q);
}

function gini(rows: Row[]): number {
  if (rows.length === 0) return 0;
  const p = rows.filter((r) => r.approved).length / rows.length;
  return 1 - p * p - (1 - p) * (1 - p);
}

export function DecisionTreeSimulator() {
  const [splitKey, setSplitKey] = useState<SplitKey>('creditHigh');
  const [selectedBranch, setSelectedBranch] = useState<'all' | 'yes' | 'no'>('all');

  const parentH = useMemo(() => entropy(ROWS), []);

  const stats = useMemo(() => {
    return (Object.keys(FEATURE_META) as SplitKey[]).map((key) => {
      const yes = ROWS.filter((r) => r[key]);
      const no = ROWS.filter((r) => !r[key]);
      const weightedH = (yes.length / ROWS.length) * entropy(yes) + (no.length / ROWS.length) * entropy(no);
      const ig = parentH - weightedH;
      return { key, yes, no, hYes: entropy(yes), hNo: entropy(no), gYes: gini(yes), gNo: gini(no), ig };
    });
  }, [parentH]);

  const active = stats.find((s) => s.key === splitKey)!;
  const bestIg = Math.max(...stats.map((s) => s.ig));

  const visibleRows =
    selectedBranch === 'all' ? ROWS : selectedBranch === 'yes' ? active.yes : active.no;

  const branchSummary = (subset: Row[]) => {
    const yesCount = subset.filter((r) => r.approved).length;
    const noCount = subset.length - yesCount;
    const predict = yesCount >= noCount ? 'Approve' : 'Reject';
    return { yesCount, noCount, predict };
  };

  const yesSum = branchSummary(active.yes);
  const noSum = branchSummary(active.no);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-medium text-slate-600">Pick root split feature:</div>
          <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg">
            {(Object.keys(FEATURE_META) as SplitKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setSplitKey(key);
                  setSelectedBranch('all');
                }}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  splitKey === key ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {FEATURE_META[key].label}
              </button>
            ))}
          </div>
        </div>

        {/* Clickable Tree Diagram */}
        <div className="py-4 px-2 bg-slate-50/70 rounded-xl border border-slate-100 flex flex-col items-center">
          <button
            type="button"
            onClick={() => setSelectedBranch('all')}
            className={`px-5 py-3 rounded-xl border text-center transition-colors cursor-pointer ${
              selectedBranch === 'all'
                ? 'bg-sky-600 border-sky-700 text-white'
                : 'bg-white border-slate-300 text-slate-900 hover:border-sky-400'
            }`}
          >
            <div className="text-sm font-semibold">{FEATURE_META[splitKey].label}</div>
            <div className={`text-[11px] font-mono tabular-nums mt-0.5 ${selectedBranch === 'all' ? 'text-sky-100' : 'text-slate-500'}`}>
              10 rows (5 Approve, 5 Reject) · H={parentH.toFixed(2)}
            </div>
          </button>

          <svg viewBox="0 0 320 44" className="w-64 h-11">
            <line x1="160" y1="0" x2="72" y2="44" stroke={selectedBranch === 'yes' ? '#0284C7' : '#CBD5E1'} strokeWidth="2.2" />
            <line x1="160" y1="0" x2="248" y2="44" stroke={selectedBranch === 'no' ? '#0284C7' : '#CBD5E1'} strokeWidth="2.2" />
            <text x="96" y="20" fontSize="11" fill="#0F172A" fontWeight="500">Yes</text>
            <text x="208" y="20" fontSize="11" fill="#0F172A" fontWeight="500">No</text>
          </svg>

          <div className="grid grid-cols-2 gap-4 w-full max-w-md">
            <button
              type="button"
              onClick={() => setSelectedBranch('yes')}
              className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                selectedBranch === 'yes'
                  ? 'bg-sky-50 border-sky-500 ring-1 ring-sky-200'
                  : 'bg-white border-slate-200 hover:border-sky-300'
              }`}
            >
              <div className="text-xs text-slate-500">{FEATURE_META[splitKey].yesLabel}</div>
              <div className={`text-sm font-semibold mt-0.5 ${yesSum.predict === 'Approve' ? 'text-emerald-700' : 'text-red-700'}`}>
                Predict: {yesSum.predict}
              </div>
              <div className="text-[11px] font-mono text-slate-600 tabular-nums mt-1">
                {yesSum.yesCount}✓ / {yesSum.noCount}✗ · H={active.hYes.toFixed(2)} · G={active.gYes.toFixed(2)}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSelectedBranch('no')}
              className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                selectedBranch === 'no'
                  ? 'bg-sky-50 border-sky-500 ring-1 ring-sky-200'
                  : 'bg-white border-slate-200 hover:border-sky-300'
              }`}
            >
              <div className="text-xs text-slate-500">{FEATURE_META[splitKey].noLabel}</div>
              <div className={`text-sm font-semibold mt-0.5 ${noSum.predict === 'Approve' ? 'text-emerald-700' : 'text-red-700'}`}>
                Predict: {noSum.predict}
              </div>
              <div className="text-[11px] font-mono text-slate-600 tabular-nums mt-1">
                {noSum.yesCount}✓ / {noSum.noCount}✗ · H={active.hNo.toFixed(2)} · G={active.gNo.toFixed(2)}
              </div>
            </button>
          </div>
        </div>

        {/* Information Gain Comparison */}
        <div className="space-y-2.5">
          <div className="text-xs font-semibold text-slate-900">Information Gain Comparison (Higher = Cleaner Split)</div>
          {stats.map((s) => {
            const isBest = Math.abs(s.ig - bestIg) < 1e-6;
            const pct = Math.max(4, (s.ig / 1.0) * 100);
            return (
              <div key={s.key} className="space-y-1">
                <div className="flex justify-between text-xs tabular-nums">
                  <span className={`font-medium ${s.key === splitKey ? 'text-sky-700' : 'text-slate-700'}`}>
                    {FEATURE_META[s.key].label} {isBest ? '· Best split' : ''}
                  </span>
                  <span className="font-mono text-slate-900">IG = {s.ig.toFixed(3)}</span>
                </div>
                <div className="h-2.5 bg-slate-100 rounded-md overflow-hidden">
                  <div
                    className="h-full rounded-md transition-all duration-200"
                    style={{ width: `${pct}%`, backgroundColor: isBest ? '#059669' : '#0284C7' }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filtered Sample Rows */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-slate-900">
            Rows in {selectedBranch === 'all' ? 'Root' : `${selectedBranch.toUpperCase()} branch`} ({visibleRows.length})
          </h3>
          {selectedBranch !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedBranch('all')}
              className="text-xs text-sky-700 hover:underline cursor-pointer"
            >
              Show all
            </button>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left tabular-nums">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-2 font-medium">#</th>
                <th className="py-2 px-2 font-medium">Credit≥680</th>
                <th className="py-2 px-2 font-medium">Inc≥50k</th>
                <th className="py-2 px-2 font-medium">Debt</th>
                <th className="py-2 pl-2 font-medium">Label</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleRows.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="py-2 pr-2 font-mono text-slate-500">{row.id}</td>
                  <td className="py-2 px-2">{row.creditHigh ? 'Yes' : 'No'}</td>
                  <td className="py-2 px-2">{row.incomeHigh ? 'Yes' : 'No'}</td>
                  <td className="py-2 px-2">{row.hasDebt ? 'Yes' : 'No'}</td>
                  <td className="py-2 pl-2">
                    {row.approved ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                        <Check className="w-3.5 h-3.5" /> Approve
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-red-700 font-medium">
                        <X className="w-3.5 h-3.5" /> Reject
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
