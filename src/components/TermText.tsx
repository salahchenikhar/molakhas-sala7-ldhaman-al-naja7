import { useState } from 'react';
import { GLOSSARY } from '../data/glossary';
import type { GlossaryEntry } from '../types/ml';

export function TermGlossaryStrip({ terms }: { terms: string[] }) {
  const [openTerm, setOpenTerm] = useState<string | null>(null);
  const entries = terms
    .map((t) => GLOSSARY[t])
    .filter((e): e is GlossaryEntry => Boolean(e));

  if (entries.length === 0) return null;

  return (
    <div className="space-y-2.5">
      <div className="text-xs font-medium text-slate-500">New terms in this lesson (tap to decode)</div>
      <div className="flex flex-wrap gap-2">
        {entries.map((entry) => {
          const active = openTerm === entry.term;
          return (
            <button
              key={entry.term}
              type="button"
              onClick={() => setOpenTerm(active ? null : entry.term)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                active
                  ? 'bg-sky-50 border-sky-400 text-sky-900'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              {entry.term}
            </button>
          );
        })}
      </div>
      {openTerm && GLOSSARY[openTerm] && (
        <div className="p-4 bg-white border border-sky-200 rounded-xl text-sm space-y-1.5">
          <div className="font-semibold text-slate-900">{GLOSSARY[openTerm].term}</div>
          <p className="text-slate-700 leading-relaxed">{GLOSSARY[openTerm].shortDef}</p>
          {GLOSSARY[openTerm].csAnalogy && (
            <p className="text-xs text-slate-500 font-mono pt-1">
              CS analogy: {GLOSSARY[openTerm].csAnalogy}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
