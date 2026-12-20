import { useMemo, useState } from 'react';

interface WordStats {
  word: string;
  spamCount: number;
  hamCount: number;
  unseen?: boolean;
}

const TOTAL_SPAM_WORDS = 20;
const TOTAL_HAM_WORDS = 24;
const VOCAB_SIZE = 6;
const PRIOR_SPAM = 0.4;
const PRIOR_HAM = 0.6;

const WORDS: WordStats[] = [
  { word: 'free', spamCount: 8, hamCount: 1 },
  { word: 'win', spamCount: 6, hamCount: 1 },
  { word: 'urgent', spamCount: 5, hamCount: 2 },
  { word: 'meeting', spamCount: 1, hamCount: 9 },
  { word: 'invoice', spamCount: 1, hamCount: 7 },
  { word: 'crypto', spamCount: 0, hamCount: 2, unseen: true },
];

export function NaiveBayesSimulator() {
  const [selected, setSelected] = useState<string[]>(['free', 'meeting']);
  const [smoothing, setSmoothing] = useState(true);

  const toggleWord = (word: string) => {
    setSelected((prev) => (prev.includes(word) ? prev.filter((w) => w !== word) : [...prev, word]));
  };

  const calc = useMemo(() => {
    const activeWords = WORDS.filter((w) => selected.includes(w.word));
    let spamScore = PRIOR_SPAM;
    let hamScore = PRIOR_HAM;
    const rows = activeWords.map((w) => {
      const pSpam = smoothing
        ? (w.spamCount + 1) / (TOTAL_SPAM_WORDS + VOCAB_SIZE)
        : w.spamCount / TOTAL_SPAM_WORDS;
      const pHam = smoothing
        ? (w.hamCount + 1) / (TOTAL_HAM_WORDS + VOCAB_SIZE)
        : w.hamCount / TOTAL_HAM_WORDS;
      spamScore *= pSpam;
      hamScore *= pHam;
      return { ...w, pSpam, pHam };
    });

    const sum = spamScore + hamScore;
    const postSpam = sum === 0 ? 0 : spamScore / sum;
    const postHam = sum === 0 ? 0 : hamScore / sum;
    const wipedOut = activeWords.some((w) => !smoothing && w.spamCount === 0);

    return { rows, spamScore, hamScore, postSpam, postHam, wipedOut };
  }, [selected, smoothing]);

  const verdict =
    selected.length === 0
      ? 'Uses only Prior (no words selected)'
      : calc.postSpam > calc.postHam
      ? 'Predicted: Spam'
      : 'Predicted: Not Spam (Inbox)';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-sm font-semibold text-slate-900">Toggle words in incoming email</h3>
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={smoothing}
                onChange={(e) => setSmoothing(e.target.checked)}
                className="accent-sky-600"
              />
              Laplace smoothing (+1)
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            {WORDS.map((w) => {
              const on = selected.includes(w.word);
              return (
                <button
                  key={w.word}
                  type="button"
                  onClick={() => toggleWord(w.word)}
                  className={`px-3.5 py-2 text-xs font-mono rounded-lg border transition-colors cursor-pointer ${
                    on
                      ? 'bg-sky-600 border-sky-700 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  "{w.word}"{w.unseen ? ' (0 in spam!)' : ''}
                </button>
              );
            })}
          </div>
        </div>

        {/* Likelihood table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left tabular-nums">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-2 font-medium">Factor</th>
                <th className="py-2 px-2 font-medium">Spam</th>
                <th className="py-2 pl-2 font-medium">Not Spam</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              <tr className="bg-slate-50/70">
                <td className="py-2 pr-2 font-sans font-medium text-slate-700">Prior P(C)</td>
                <td className="py-2 px-2 text-red-700">{PRIOR_SPAM.toFixed(2)}</td>
                <td className="py-2 pl-2 text-emerald-700">{PRIOR_HAM.toFixed(2)}</td>
              </tr>
              {calc.rows.map((r) => (
                <tr key={r.word}>
                  <td className="py-2 pr-2 text-slate-800">P("{r.word}" | C)</td>
                  <td className={`py-2 px-2 ${r.pSpam === 0 ? 'text-red-600 font-bold' : 'text-red-700'}`}>
                    {r.pSpam.toFixed(3)}
                    {r.pSpam === 0 ? ' (ZERO!)' : ''}
                  </td>
                  <td className="py-2 pl-2 text-emerald-700">{r.pHam.toFixed(3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {calc.wipedOut && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900">
            <strong>Zero-frequency wipeout!</strong> Because "crypto" appeared 0 times in training spam, turning Laplace smoothing off multiplies the entire Spam score by 0—even if "free" and "win" are present.
          </div>
        )}
      </div>

      {/* Posterior Probability Panel */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
        <div
          className={`p-3 rounded-lg border text-sm font-semibold ${
            calc.postSpam > calc.postHam
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {verdict}
        </div>

        <div className="space-y-4 tabular-nums">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-red-700">Posterior P(Spam | words)</span>
              <span className="font-mono text-slate-900">{(calc.postSpam * 100).toFixed(1)}%</span>
            </div>
            <div className="h-4 bg-slate-100 rounded-md overflow-hidden">
              <div
                className="h-full bg-red-500 rounded-md transition-all duration-200"
                style={{ width: `${calc.postSpam * 100}%` }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-emerald-700">Posterior P(Not Spam | words)</span>
              <span className="font-mono text-slate-900">{(calc.postHam * 100).toFixed(1)}%</span>
            </div>
            <div className="h-4 bg-slate-100 rounded-md overflow-hidden">
              <div
                className="h-full bg-emerald-600 rounded-md transition-all duration-200"
                style={{ width: `${calc.postHam * 100}%` }}
              />
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed pt-3 border-t border-slate-100">
          Normalized by dividing each raw product by <span className="font-mono">(spamScore + hamScore)</span>.
          Try selecting <span className="font-mono">"free" + "win" + "crypto"</span> and toggling Laplace smoothing off to see the classic zero bug.
        </p>
      </div>
    </div>
  );
}
