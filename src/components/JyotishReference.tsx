import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { BHAVAS, NAVAGRAHAS, RASHIS } from '../data/jyotishGlossary';
import { RashiSymbolSvg } from './RashiSymbolSvg';

export const JyotishReference: React.FC = () => {
  const [section, setSection] = useState<'grahas' | 'rashis' | 'bhavas'>('grahas');
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();

  const filteredGrahas = NAVAGRAHAS.filter(
    (g) =>
      !q ||
      g.indian.toLowerCase().includes(q) ||
      g.english.toLowerCase().includes(q) ||
      g.shortForms.some((s) => s.toLowerCase().includes(q)) ||
      g.karaka.toLowerCase().includes(q)
  );

  const filteredRashis = RASHIS.filter(
    (r) =>
      !q ||
      r.indian.toLowerCase().includes(q) ||
      r.english.toLowerCase().includes(q) ||
      r.symbolEnglish.toLowerCase().includes(q) ||
      r.lordIndian.toLowerCase().includes(q) ||
      r.lordEnglish.toLowerCase().includes(q)
  );

  const filteredBhavas = BHAVAS.filter(
    (b) =>
      !q ||
      b.indian.toLowerCase().includes(q) ||
      b.english.toLowerCase().includes(q) ||
      b.significations.toLowerCase().includes(q) ||
      String(b.number) === q
  );

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <p className="text-xs font-semibold text-[#EAB354]">Bilingual Reference Compendium</p>
          <h2 className="text-2xl font-semibold text-[#F4EFE6] mt-1">
            Navagrahas, Rashis & Bhavas
          </h2>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#11182B] border border-white/10">
            {(
              [
                ['grahas', 'Navagrahas (9)'],
                ['rashis', 'Rashis (12)'],
                ['bhavas', 'Bhavas (12)'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSection(id)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  section === id
                    ? 'bg-[#D99B38] text-[#090D1A]'
                    : 'text-[#A9B4CC] hover:text-[#F4EFE6]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative w-60">
            <Search className="w-4 h-4 text-[#7C8AA5] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter Indian, English, Sy..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#11182B] border border-white/12 text-[#F4EFE6] placeholder:text-[#64748B] focus:outline-none focus:border-[#EAB354]"
            />
          </div>
        </div>
      </div>

      {section === 'grahas' && (
        <div className="rounded-2xl bg-[#11182B]/95 border border-white/10 overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-white/10 text-xs text-[#8D9AB5]">
                <th className="py-3.5 px-5 font-semibold">Indian · English</th>
                <th className="py-3.5 px-4 font-semibold">Doc Short</th>
                <th className="py-3.5 px-4 font-semibold">Own Sign(s)</th>
                <th className="py-3.5 px-4 font-semibold">Exaltation (Uccha)</th>
                <th className="py-3.5 px-4 font-semibold">Special Aspects</th>
                <th className="py-3.5 px-5 font-semibold">Primary Karaka</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8 text-sm">
              {filteredGrahas.map((g) => (
                <tr key={g.id} className="hover:bg-white/[0.025] transition-colors">
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-3">
                      <span className="text-lg text-[#EAB354] font-serif w-6 text-center">
                        {g.glyph}
                      </span>
                      <div>
                        <div className="font-semibold text-[#F4EFE6]">
                          {g.indian}{' '}
                          <span className="text-xs font-normal text-[#8D9AB5]">{g.devanagari}</span>
                        </div>
                        <div className="text-xs text-[#A9B4CC]">{g.english}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 font-mono text-xs text-[#EAB354] font-semibold">
                    {g.shortForms.join(', ')}
                  </td>
                  <td className="py-4 px-4 text-xs text-[#D7DFEE]">{g.ownSigns}</td>
                  <td className="py-4 px-4 text-xs text-[#D7DFEE] font-mono tabular-nums">
                    {g.exaltation}
                  </td>
                  <td className="py-4 px-4 text-xs text-[#A9B4CC]">{g.specialAspects}</td>
                  <td className="py-4 px-5 text-xs text-[#CBD5E1]">{g.karaka}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {section === 'rashis' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredRashis.map((r) => (
            <article
              key={r.id}
              className="rounded-2xl bg-[#11182B]/95 border border-white/10 p-5 flex items-start gap-4"
            >
              <div className="w-12 h-12 rounded-xl bg-[#090D1A] border border-[#EAB354]/25 flex items-center justify-center text-[#EAB354] shrink-0">
                <RashiSymbolSvg symbolKey={r.id} className="w-7 h-7" />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="text-xs font-mono text-[#8D9AB5] tabular-nums">
                  {String(r.number).padStart(2, '0')} · {r.elementIndian} ({r.elementEnglish})
                </div>
                <h3 className="text-base font-semibold text-[#F4EFE6]">
                  {r.indian} <span className="text-[#EAB354] font-normal">({r.english})</span>
                </h3>
                <p className="text-xs text-[#A9B4CC]">
                  Symbol: <span className="text-[#F4EFE6]">{r.symbolEnglish}</span>
                </p>
                <p className="text-xs text-[#A9B4CC]">
                  Lord: <span className="text-[#F4EFE6]">{r.lordIndian} ({r.lordEnglish})</span> ·{' '}
                  <span className="font-mono text-[#EAB354]">{r.lordShort}</span>
                </p>
              </div>
            </article>
          ))}
        </div>
      )}

      {section === 'bhavas' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredBhavas.map((b) => (
            <article
              key={b.number}
              className="rounded-2xl bg-[#11182B]/95 border border-white/10 p-5 flex items-start gap-4"
            >
              <div className="w-10 h-10 rounded-xl bg-[#090D1A] border border-white/12 flex items-center justify-center text-sm font-mono font-semibold text-[#EAB354] shrink-0 tabular-nums">
                {b.number}
              </div>
              <div className="min-w-0 space-y-1">
                <h3 className="text-base font-semibold text-[#F4EFE6]">
                  {b.indian}
                </h3>
                <div className="text-xs text-[#EAB354]">{b.english}</div>
                <p className="text-xs text-[#CBD5E1] leading-relaxed pt-1">
                  {b.significations}
                </p>
                <p className="text-xs text-[#8D9AB5]">Karaka: {b.karaka}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
