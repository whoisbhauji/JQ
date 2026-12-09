import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, Award } from 'lucide-react';
import { DragMatchPair } from '../types/jyotish';
import { NAVAGRAHAS, RASHIS } from '../data/jyotishGlossary';
import { DragMatchQuestion } from './DragMatchQuestion';

type MatchDeckId = 'rashis-1-6' | 'rashis-7-12' | 'rashi-lords' | 'graha-exaltation';

interface MatchDeckConfig {
  id: MatchDeckId;
  title: string;
  subtitle: string;
  pairs: DragMatchPair[];
  note: string;
}

export const RashiMatchStudio: React.FC = () => {
  const decks: MatchDeckConfig[] = useMemo(() => {
    const firstSix: DragMatchPair[] = RASHIS.slice(0, 6).map((r) => ({
      id: r.id,
      leftIndian: r.indian,
      leftEnglish: r.english,
      leftHint: `${r.devanagari} · ${r.elementIndian} (${r.elementEnglish})`,
      rightLabel: r.symbolEnglish,
      rightSublabel: `${r.symbolIndian} · ${r.modalityIndian}`,
      symbolKey: r.id,
    }));

    const lastSix: DragMatchPair[] = RASHIS.slice(6, 12).map((r) => ({
      id: r.id,
      leftIndian: r.indian,
      leftEnglish: r.english,
      leftHint: `${r.devanagari} · ${r.elementIndian} (${r.elementEnglish})`,
      rightLabel: r.symbolEnglish,
      rightSublabel: `${r.symbolIndian} · ${r.modalityIndian}`,
      symbolKey: r.id,
    }));

    const rashiLords: DragMatchPair[] = [
      RASHIS[0], // Mesha -> Mangala
      RASHIS[1], // Vrishabha -> Shukra
      RASHIS[2], // Mithuna -> Budha
      RASHIS[3], // Karka -> Chandra
      RASHIS[4], // Simha -> Surya
      RASHIS[8], // Dhanu -> Guru
      RASHIS[9], // Makara -> Shani
    ].map((r) => ({
      id: r.id,
      leftIndian: r.indian,
      leftEnglish: r.english,
      leftHint: `${r.symbolEnglish} · ${r.elementIndian} (${r.elementEnglish})`,
      rightLabel: `${r.lordIndian} (${r.lordEnglish})`,
      rightSublabel: `Doc short form: ${r.lordShort}`,
      symbolKey: r.id,
    }));

    const exaltations: DragMatchPair[] = NAVAGRAHAS.slice(0, 7).map((g) => ({
      id: g.id,
      leftIndian: g.indian,
      leftEnglish: g.english,
      leftHint: `Short form: ${g.shortForms.join(' / ')} · ${g.tattvaIndian} (${g.tattvaEnglish})`,
      rightLabel: g.exaltation,
      rightSublabel: `Debilitated: ${g.debilitation}`,
    }));

    return [
      {
        id: 'rashis-1-6',
        title: 'Rashis 1–6 & Symbols',
        subtitle: 'Mesha (Aries) through Kanya (Virgo)',
        pairs: firstSix,
        note: 'The first six Rashis trace the personal arc of Kalapurusha from Mesha (head/initiative) to Kanya (discernment/service).',
      },
      {
        id: 'rashis-7-12',
        title: 'Rashis 7–12 & Symbols',
        subtitle: 'Tula (Libra) through Meena (Pisces)',
        pairs: lastSix,
        note: 'The latter six Rashis represent worldly partnership, transformation, dharma, karma, community gains, and final liberation (Meena).',
      },
      {
        id: 'rashi-lords',
        title: 'Rashis & Planetary Lords',
        subtitle: 'Match signs with their ruling Graha (with doc short forms)',
        pairs: rashiLords,
        note: 'Knowing Rashi Adhipati (sign lordship) instantly reveals which Graha disposes any planet placed in a house.',
      },
      {
        id: 'graha-exaltation',
        title: 'Grahas & Exaltation (Uccha)',
        subtitle: 'Pair the 7 visible Grahas with their exaltation sign and peak degree',
        pairs: exaltations,
        note: 'Exaltation (Uccha) indicates where a Graha expresses its highest strength and clarity; debilitation (Neecha) lies exactly 180° opposite.',
      },
    ];
  }, []);

  const [activeDeckId, setActiveDeckId] = useState<MatchDeckId>('rashis-1-6');
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);

  const activeDeck = decks.find((d) => d.id === activeDeckId) || decks[0];

  const handleSwitchDeck = (id: MatchDeckId) => {
    setActiveDeckId(id);
    setMapping({});
    setChecked(false);
  };

  const correctMatches = useMemo(() => {
    return activeDeck.pairs.filter((p) => mapping[p.id] === p.id).length;
  }, [activeDeck, mapping]);

  const allPlaced = Object.keys(mapping).length >= activeDeck.pairs.length;

  return (
    <div className="space-y-6">
      {/* Deck Selector */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <p className="text-xs font-semibold text-[#EAB354]">Interactive Drag & Drop Studio</p>
          <h2 className="text-2xl font-semibold text-[#F4EFE6] mt-1">
            Rashis, Symbols & Graha Correspondences
          </h2>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#11182B] border border-white/10 overflow-x-auto max-w-full">
          {decks.map((deck) => (
            <button
              key={deck.id}
              type="button"
              onClick={() => handleSwitchDeck(deck.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeDeckId === deck.id
                  ? 'bg-[#D99B38] text-[#090D1A]'
                  : 'text-[#A9B4CC] hover:text-[#F4EFE6]'
              }`}
            >
              {deck.title}
            </button>
          ))}
        </div>
      </div>

      {/* Main Match Canvas */}
      <section className="rounded-2xl bg-[#11182B]/95 border border-white/10 p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap pb-4 border-b border-white/10">
          <div>
            <h3 className="text-lg font-semibold text-[#F4EFE6]">{activeDeck.title}</h3>
            <p className="text-sm text-[#A9B4CC] mt-0.5">{activeDeck.subtitle}</p>
          </div>
          <div className="text-xs font-mono tabular-nums text-[#94A3B8]">
            {Object.keys(mapping).length} / {activeDeck.pairs.length} placed
          </div>
        </div>

        <DragMatchQuestion
          pairs={activeDeck.pairs}
          mapping={mapping}
          onChangeMapping={(next) => {
            setMapping(next);
            if (checked) setChecked(false);
          }}
          isLocked={checked}
          showResults={checked}
        />

        {/* Footer Action & Score */}
        <div className="pt-5 border-t border-white/10 flex items-center justify-between gap-4 flex-wrap">
          {checked ? (
            <div className="flex items-center gap-3">
              {correctMatches === activeDeck.pairs.length ? (
                <Award className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-[#EAB354] shrink-0" />
              )}
              <div>
                <div className="text-sm font-semibold text-[#F4EFE6] font-mono tabular-nums">
                  {correctMatches} of {activeDeck.pairs.length} Matched Correctly
                </div>
                <p className="text-xs text-[#A9B4CC] mt-0.5">{activeDeck.note}</p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#94A3B8] max-w-xl">{activeDeck.note}</p>
          )}

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMapping({});
                setChecked(false);
              }}
              className="px-4 py-2.5 text-sm font-medium rounded-xl bg-[#0B1020] border border-white/12 text-[#C7D0E4] hover:text-[#F4EFE6] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
            {!checked && (
              <button
                type="button"
                disabled={!allPlaced}
                onClick={() => setChecked(true)}
                className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#D99B38] text-[#090D1A] hover:bg-[#EAB354] disabled:opacity-45 transition-colors cursor-pointer"
              >
                Check Matches
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
