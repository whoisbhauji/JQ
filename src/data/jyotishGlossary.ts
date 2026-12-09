import { JyotishQuestion } from '../types/jyotish';

export interface GrahaInfo {
  id: string;
  indian: string;
  devanagari: string;
  english: string;
  shortForms: string[];
  aliases: string[];
  glyph: string;
  tattvaIndian: string;
  tattvaEnglish: string;
  exaltation: string;
  debilitation: string;
  ownSigns: string;
  karaka: string;
  specialAspects: string;
}

export interface RashiInfo {
  number: number;
  id: string;
  indian: string;
  devanagari: string;
  english: string;
  shortForms: string[];
  aliases: string[];
  symbolGlyph: string;
  symbolIndian: string;
  symbolEnglish: string;
  lordIndian: string;
  lordEnglish: string;
  lordShort: string;
  elementIndian: string;
  elementEnglish: string;
  modalityIndian: string;
  modalityEnglish: string;
}

export interface BhavaInfo {
  number: number;
  indian: string;
  english: string;
  significations: string;
  karaka: string;
}

export const NAVAGRAHAS: GrahaInfo[] = [
  {
    id: 'surya',
    indian: 'Surya',
    devanagari: 'सूर्य',
    english: 'Sun',
    shortForms: ['Sy', 'Su'],
    aliases: ['surya', 'soorya', 'ravi', 'aditya', 'bhanu', 'arka', 'sun', 'sy', 'su'],
    glyph: '☉',
    tattvaIndian: 'Agni',
    tattvaEnglish: 'Fire',
    exaltation: 'Mesha (Aries) 10°',
    debilitation: 'Tula (Libra) 10°',
    ownSigns: 'Simha (Leo)',
    karaka: 'Atma (Soul), Pitru (Father), Vitality, Authority',
    specialAspects: '7th house only',
  },
  {
    id: 'chandra',
    indian: 'Chandra',
    devanagari: 'चन्द्र',
    english: 'Moon',
    shortForms: ['Ch', 'Mo'],
    aliases: ['chandra', 'candra', 'soma', 'indu', 'shashi', 'moon', 'ch', 'mo'],
    glyph: '☽',
    tattvaIndian: 'Jala',
    tattvaEnglish: 'Water',
    exaltation: 'Vrishabha (Taurus) 3°',
    debilitation: 'Vrishchika (Scorpio) 3°',
    ownSigns: 'Karka (Cancer)',
    karaka: 'Manas (Mind), Matru (Mother), Emotions, Nourishment',
    specialAspects: '7th house only',
  },
  {
    id: 'mangala',
    indian: 'Mangala',
    devanagari: 'मङ्गल',
    english: 'Mars',
    shortForms: ['Ma', 'Ku'],
    aliases: ['mangala', 'mangal', 'kuja', 'angaraka', 'bhauma', 'mars', 'ma', 'ku'],
    glyph: '♂',
    tattvaIndian: 'Agni',
    tattvaEnglish: 'Fire',
    exaltation: 'Makara (Capricorn) 28°',
    debilitation: 'Karka (Cancer) 28°',
    ownSigns: 'Mesha (Aries), Vrishchika (Scorpio)',
    karaka: 'Parakrama (Courage), Bhratru (Siblings), Land, Energy',
    specialAspects: '4th, 7th, and 8th houses',
  },
  {
    id: 'budha',
    indian: 'Budha',
    devanagari: 'बुध',
    english: 'Mercury',
    shortForms: ['Bu', 'Me'],
    aliases: ['budha', 'budh', 'saumya', 'kumara', 'mercury', 'bu', 'me'],
    glyph: '☿',
    tattvaIndian: 'Prithvi',
    tattvaEnglish: 'Earth',
    exaltation: 'Kanya (Virgo) 15°',
    debilitation: 'Meena (Pisces) 15°',
    ownSigns: 'Mithuna (Gemini), Kanya (Virgo)',
    karaka: 'Buddhi (Intellect), Vak (Speech), Trade, Communication',
    specialAspects: '7th house only',
  },
  {
    id: 'guru',
    indian: 'Guru',
    devanagari: 'गुरु',
    english: 'Jupiter',
    shortForms: ['Gu', 'Ju', 'Br'],
    aliases: ['guru', 'brihaspati', 'brhaspati', 'jeeva', 'jiva', 'devaguru', 'jupiter', 'gu', 'ju', 'br'],
    glyph: '♃',
    tattvaIndian: 'Akasha',
    tattvaEnglish: 'Ether / Space',
    exaltation: 'Karka (Cancer) 5°',
    debilitation: 'Makara (Capricorn) 5°',
    ownSigns: 'Dhanu (Sagittarius), Meena (Pisces)',
    karaka: 'Jnana (Wisdom), Putra (Children), Dharma, Wealth',
    specialAspects: '5th, 7th, and 9th houses',
  },
  {
    id: 'shukra',
    indian: 'Shukra',
    devanagari: 'शुक्र',
    english: 'Venus',
    shortForms: ['Sk', 'Ve', 'Sh'],
    aliases: ['shukra', 'sukra', 'bhargava', 'kavi', 'daityaguru', 'venus', 'sk', 've'],
    glyph: '♀',
    tattvaIndian: 'Jala',
    tattvaEnglish: 'Water',
    exaltation: 'Meena (Pisces) 27°',
    debilitation: 'Kanya (Virgo) 27°',
    ownSigns: 'Vrishabha (Taurus), Tula (Libra)',
    karaka: 'Kalatra (Spouse), Arts, Beauty, Luxury, Vehicles',
    specialAspects: '7th house only',
  },
  {
    id: 'shani',
    indian: 'Shani',
    devanagari: 'शनि',
    english: 'Saturn',
    shortForms: ['Sa', 'Sn'],
    aliases: ['shani', 'sani', 'shanaischara', 'manda', 'sauri', 'saturn', 'sa', 'sn'],
    glyph: '♄',
    tattvaIndian: 'Vayu',
    tattvaEnglish: 'Air',
    exaltation: 'Tula (Libra) 20°',
    debilitation: 'Mesha (Aries) 20°',
    ownSigns: 'Makara (Capricorn), Kumbha (Aquarius)',
    karaka: 'Ayush (Longevity), Karma, Discipline, Service, Sorrow',
    specialAspects: '3rd, 7th, and 10th houses',
  },
  {
    id: 'rahu',
    indian: 'Rahu',
    devanagari: 'राहु',
    english: 'North Lunar Node',
    shortForms: ['Ra'],
    aliases: ['rahu', 'north node', 'north lunar node', 'dragons head', 'ascending node', 'ra'],
    glyph: '☊',
    tattvaIndian: 'Vayu',
    tattvaEnglish: 'Air (Smoky)',
    exaltation: 'Vrishabha (Taurus) / Mithuna (Gemini)',
    debilitation: 'Vrishchika (Scorpio) / Dhanu (Sagittarius)',
    ownSigns: 'Co-lord of Kumbha (Aquarius)',
    karaka: 'Obsession, Innovation, Foreign lands, Material ambition',
    specialAspects: '5th, 7th, and 9th houses (traditional view)',
  },
  {
    id: 'ketu',
    indian: 'Ketu',
    devanagari: 'केतु',
    english: 'South Lunar Node',
    shortForms: ['Ke'],
    aliases: ['ketu', 'south node', 'south lunar node', 'dragons tail', 'descending node', 'ke'],
    glyph: '☋',
    tattvaIndian: 'Agni',
    tattvaEnglish: 'Fire (Subtle)',
    exaltation: 'Vrishchika (Scorpio) / Dhanu (Sagittarius)',
    debilitation: 'Vrishabha (Taurus) / Mithuna (Gemini)',
    ownSigns: 'Co-lord of Vrishchika (Scorpio)',
    karaka: 'Moksha (Liberation), Detachment, Mysticism, Past-life skill',
    specialAspects: '5th, 7th, and 9th houses (traditional view)',
  },
];

export const RASHIS: RashiInfo[] = [
  {
    number: 1,
    id: 'mesha',
    indian: 'Mesha',
    devanagari: 'मेष',
    english: 'Aries',
    shortForms: ['Ar', 'Ms'],
    aliases: ['mesha', 'mesh', 'aries', 'ram', 'ar'],
    symbolGlyph: '♈',
    symbolIndian: 'Mesha (Bheda)',
    symbolEnglish: 'Ram',
    lordIndian: 'Mangala',
    lordEnglish: 'Mars',
    lordShort: 'Ma',
    elementIndian: 'Agni',
    elementEnglish: 'Fire',
    modalityIndian: 'Chara',
    modalityEnglish: 'Movable',
  },
  {
    number: 2,
    id: 'vrishabha',
    indian: 'Vrishabha',
    devanagari: 'वृषभ',
    english: 'Taurus',
    shortForms: ['Ta', 'Vr'],
    aliases: ['vrishabha', 'vrishabh', 'vrish', 'rishabha', 'taurus', 'bull', 'ta'],
    symbolGlyph: '♉',
    symbolIndian: 'Vrishabha',
    symbolEnglish: 'Bull',
    lordIndian: 'Shukra',
    lordEnglish: 'Venus',
    lordShort: 'Sk',
    elementIndian: 'Prithvi',
    elementEnglish: 'Earth',
    modalityIndian: 'Sthira',
    modalityEnglish: 'Fixed',
  },
  {
    number: 3,
    id: 'mithuna',
    indian: 'Mithuna',
    devanagari: 'मिथुन',
    english: 'Gemini',
    shortForms: ['Ge', 'Mi'],
    aliases: ['mithuna', 'mithun', 'gemini', 'twins', 'couple', 'ge'],
    symbolGlyph: '♊',
    symbolIndian: 'Mithuna (Yugala)',
    symbolEnglish: 'Couple / Twins',
    lordIndian: 'Budha',
    lordEnglish: 'Mercury',
    lordShort: 'Bu',
    elementIndian: 'Vayu',
    elementEnglish: 'Air',
    modalityIndian: 'Dwiswabhava',
    modalityEnglish: 'Dual',
  },
  {
    number: 4,
    id: 'karka',
    indian: 'Karka',
    devanagari: 'कर्क',
    english: 'Cancer',
    shortForms: ['Cn', 'Ka'],
    aliases: ['karka', 'karkata', 'karkataka', 'kataka', 'cancer', 'crab', 'cn'],
    symbolGlyph: '♋',
    symbolIndian: 'Karkata',
    symbolEnglish: 'Crab',
    lordIndian: 'Chandra',
    lordEnglish: 'Moon',
    lordShort: 'Ch',
    elementIndian: 'Jala',
    elementEnglish: 'Water',
    modalityIndian: 'Chara',
    modalityEnglish: 'Movable',
  },
  {
    number: 5,
    id: 'simha',
    indian: 'Simha',
    devanagari: 'सिंह',
    english: 'Leo',
    shortForms: ['Le', 'Si'],
    aliases: ['simha', 'singha', 'simh', 'leo', 'lion', 'le'],
    symbolGlyph: '♌',
    symbolIndian: 'Simha',
    symbolEnglish: 'Lion',
    lordIndian: 'Surya',
    lordEnglish: 'Sun',
    lordShort: 'Sy',
    elementIndian: 'Agni',
    elementEnglish: 'Fire',
    modalityIndian: 'Sthira',
    modalityEnglish: 'Fixed',
  },
  {
    number: 6,
    id: 'kanya',
    indian: 'Kanya',
    devanagari: 'कन्या',
    english: 'Virgo',
    shortForms: ['Vi', 'Kn'],
    aliases: ['kanya', 'virgo', 'maiden', 'virgin', 'vi'],
    symbolGlyph: '♍',
    symbolIndian: 'Kanya',
    symbolEnglish: 'Maiden in a Boat',
    lordIndian: 'Budha',
    lordEnglish: 'Mercury',
    lordShort: 'Bu',
    elementIndian: 'Prithvi',
    elementEnglish: 'Earth',
    modalityIndian: 'Dwiswabhava',
    modalityEnglish: 'Dual',
  },
  {
    number: 7,
    id: 'tula',
    indian: 'Tula',
    devanagari: 'तुला',
    english: 'Libra',
    shortForms: ['Li', 'Tu'],
    aliases: ['tula', 'libra', 'scales', 'balance', 'li'],
    symbolGlyph: '♎',
    symbolIndian: 'Tula',
    symbolEnglish: 'Scales / Balance',
    lordIndian: 'Shukra',
    lordEnglish: 'Venus',
    lordShort: 'Sk',
    elementIndian: 'Vayu',
    elementEnglish: 'Air',
    modalityIndian: 'Chara',
    modalityEnglish: 'Movable',
  },
  {
    number: 8,
    id: 'vrishchika',
    indian: 'Vrishchika',
    devanagari: 'वृश्चिक',
    english: 'Scorpio',
    shortForms: ['Sc', 'Vc'],
    aliases: ['vrishchika', 'vrishchik', 'vrischika', 'scorpio', 'scorpion', 'sc'],
    symbolGlyph: '♏',
    symbolIndian: 'Vrishchika',
    symbolEnglish: 'Scorpion',
    lordIndian: 'Mangala',
    lordEnglish: 'Mars',
    lordShort: 'Ma',
    elementIndian: 'Jala',
    elementEnglish: 'Water',
    modalityIndian: 'Sthira',
    modalityEnglish: 'Fixed',
  },
  {
    number: 9,
    id: 'dhanu',
    indian: 'Dhanu',
    devanagari: 'धनु',
    english: 'Sagittarius',
    shortForms: ['Sg', 'Dh'],
    aliases: ['dhanu', 'dhanus', 'dhanush', 'sagittarius', 'bow', 'archer', 'sg'],
    symbolGlyph: '♐',
    symbolIndian: 'Dhanu',
    symbolEnglish: 'Bow & Arrow / Archer',
    lordIndian: 'Guru',
    lordEnglish: 'Jupiter',
    lordShort: 'Gu',
    elementIndian: 'Agni',
    elementEnglish: 'Fire',
    modalityIndian: 'Dwiswabhava',
    modalityEnglish: 'Dual',
  },
  {
    number: 10,
    id: 'makara',
    indian: 'Makara',
    devanagari: 'मकर',
    english: 'Capricorn',
    shortForms: ['Cp', 'Mk'],
    aliases: ['makara', 'makar', 'capricorn', 'sea-goat', 'crocodile', 'cp'],
    symbolGlyph: '♑',
    symbolIndian: 'Makara',
    symbolEnglish: 'Crocodile / Sea-Goat',
    lordIndian: 'Shani',
    lordEnglish: 'Saturn',
    lordShort: 'Sa',
    elementIndian: 'Prithvi',
    elementEnglish: 'Earth',
    modalityIndian: 'Chara',
    modalityEnglish: 'Movable',
  },
  {
    number: 11,
    id: 'kumbha',
    indian: 'Kumbha',
    devanagari: 'कुम्भ',
    english: 'Aquarius',
    shortForms: ['Aq', 'Km'],
    aliases: ['kumbha', 'kumbh', 'aquarius', 'water-bearer', 'pitcher', 'pot', 'aq'],
    symbolGlyph: '♒',
    symbolIndian: 'Kumbha',
    symbolEnglish: 'Water Pitcher / Pot',
    lordIndian: 'Shani',
    lordEnglish: 'Saturn',
    lordShort: 'Sa',
    elementIndian: 'Vayu',
    elementEnglish: 'Air',
    modalityIndian: 'Sthira',
    modalityEnglish: 'Fixed',
  },
  {
    number: 12,
    id: 'meena',
    indian: 'Meena',
    devanagari: 'मीन',
    english: 'Pisces',
    shortForms: ['Pi', 'Mn'],
    aliases: ['meena', 'mina', 'meen', 'pisces', 'two fish', 'fishes', 'pi'],
    symbolGlyph: '♓',
    symbolIndian: 'Meena (Matsya)',
    symbolEnglish: 'Pair of Fish',
    lordIndian: 'Guru',
    lordEnglish: 'Jupiter',
    lordShort: 'Gu',
    elementIndian: 'Jala',
    elementEnglish: 'Water',
    modalityIndian: 'Dwiswabhava',
    modalityEnglish: 'Dual',
  },
];

export const BHAVAS: BhavaInfo[] = [
  { number: 1, indian: 'Tanu Bhava (Lagna)', english: '1st House · Self & Body', significations: 'Physical constitution, vitality, personality, beginnings', karaka: 'Surya (Sun)' },
  { number: 2, indian: 'Dhana Bhava', english: '2nd House · Wealth & Speech', significations: 'Accumulated wealth, family lineage, speech, food', karaka: 'Guru (Jupiter)' },
  { number: 3, indian: 'Sahaja Bhava', english: '3rd House · Courage & Siblings', significations: 'Effort, willpower, younger siblings, short journeys, hands', karaka: 'Mangala (Mars)' },
  { number: 4, indian: 'Sukha Bhava', english: '4th House · Home & Mother', significations: 'Mother, emotional peace, home, land, vehicles, primary education', karaka: 'Chandra (Moon), Budha (Mercury)' },
  { number: 5, indian: 'Putra Bhava', english: '5th House · Intelligence & Children', significations: 'Creativity, mantra, purva punya, children, discernment', karaka: 'Guru (Jupiter)' },
  { number: 6, indian: 'Ari / Ripu Bhava', english: '6th House · Service & Obstacles', significations: 'Health challenges, debts, adversaries, daily service, discipline', karaka: 'Mangala (Mars), Shani (Saturn)' },
  { number: 7, indian: 'Yuvati / Kalatra Bhava', english: '7th House · Partnership', significations: 'Spouse, marriage, business partnerships, public dealings', karaka: 'Shukra (Venus)' },
  { number: 8, indian: 'Randhra Bhava', english: '8th House · Transformation & Longevity', significations: 'Longevity, occult research, inheritance, deep transformation', karaka: 'Shani (Saturn)' },
  { number: 9, indian: 'Dharma / Bhagya Bhava', english: '9th House · Dharma & Fortune', significations: 'Guru, father, higher philosophy, long pilgrimage, grace', karaka: 'Guru (Jupiter), Surya (Sun)' },
  { number: 10, indian: 'Karma Bhava', english: '10th House · Vocation & Status', significations: 'Career, public reputation, righteous action, authority', karaka: 'Surya, Budha, Guru, Shani' },
  { number: 11, indian: 'Labha Bhava', english: '11th House · Gains & Aspirations', significations: 'Income, elder siblings, fulfillment of desires, social networks', karaka: 'Guru (Jupiter)' },
  { number: 12, indian: 'Vyaya Bhava', english: '12th House · Liberation & Retreat', significations: 'Expenditure, sleep, foreign residence, ashram, moksha', karaka: 'Shani (Saturn), Ketu' },
];

/** Build lookup map from any Sanskrit/English/short-form token to a canonical concept key */
const ALIAS_TO_CANONICAL = new Map<string, string>();
for (const g of NAVAGRAHAS) {
  for (const alias of g.aliases) {
    ALIAS_TO_CANONICAL.set(alias.toLowerCase(), g.id);
  }
}
for (const r of RASHIS) {
  for (const alias of r.aliases) {
    ALIAS_TO_CANONICAL.set(alias.toLowerCase(), r.id);
  }
}

// Common extra Jyotish synonyms
const EXTRA_SYNONYMS: Record<string, string> = {
  agni: 'fire',
  fire: 'fire',
  prithvi: 'earth',
  prithivi: 'earth',
  earth: 'earth',
  vayu: 'air',
  air: 'air',
  jala: 'water',
  water: 'water',
  akasha: 'ether',
  ether: 'ether',
  space: 'ether',
  chara: 'movable',
  cardinal: 'movable',
  movable: 'movable',
  sthira: 'fixed',
  fixed: 'fixed',
  dwiswabhava: 'dual',
  dvisvabhava: 'dual',
  mutable: 'dual',
  dual: 'dual',
  uccha: 'exalted',
  exalted: 'exalted',
  exaltation: 'exalted',
  neecha: 'debilitated',
  debilitated: 'debilitated',
  debilitation: 'debilitated',
  lagna: 'ascendant',
  ascendant: 'ascendant',
  '1st house': '1st',
  'first house': '1st',
  tanu: '1st',
  kendra: 'kendra',
  angular: 'kendra',
  trikona: 'trikona',
  trine: 'trikona',
  dusthana: 'dusthana',
  upachaya: 'upachaya',
};

for (const [k, v] of Object.entries(EXTRA_SYNONYMS)) {
  ALIAS_TO_CANONICAL.set(k, v);
}

export function normalizeJyotishToken(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[()[\]{}.,;:!?/\\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitMultiAnswer(raw: string): string[] {
  return raw
    .split(/[,&+/]|\band\b/i)
    .map((part) => normalizeJyotishToken(part))
    .filter(Boolean);
}

function toCanonicalConcept(token: string): string {
  const norm = normalizeJyotishToken(token);
  if (ALIAS_TO_CANONICAL.has(norm)) {
    return ALIAS_TO_CANONICAL.get(norm)!;
  }
  return norm;
}

/**
 * Evaluates a user's typed answer against a question's accepted answers.
 * Seamlessly accepts Graha abbreviations (Sy, Ch, Ma, Bu, Gu, Sk, Sa, Ra, Ke),
 * Sanskrit/Indian names (Surya, Mesha), English names (Sun, Aries), and multi-part lists.
 */
export function evaluateBilingualAnswer(
  userInput: string,
  acceptedAnswers: string[],
  canonicalIndian: string,
  canonicalEnglish: string
): boolean {
  const cleanedInput = normalizeJyotishToken(userInput);
  if (!cleanedInput) return false;

  const allTargets = [
    ...acceptedAnswers,
    canonicalIndian,
    canonicalEnglish,
  ].filter(Boolean);

  // Direct normalized match or canonical single-concept match
  const userCanonical = toCanonicalConcept(cleanedInput);
  for (const target of allTargets) {
    const normTarget = normalizeJyotishToken(target);
    if (!normTarget) continue;
    if (cleanedInput === normTarget) return true;
    if (userCanonical === toCanonicalConcept(normTarget)) return true;
  }

  // Multi-entity answer match (e.g. "Ma, Gu" vs "Mangala and Guru" vs "Mars, Jupiter")
  const userParts = splitMultiAnswer(userInput).map(toCanonicalConcept);
  if (userParts.length > 0) {
    const userSet = new Set(userParts);
    for (const target of allTargets) {
      const targetParts = splitMultiAnswer(target).map(toCanonicalConcept);
      if (targetParts.length > 0 && targetParts.length === userSet.size) {
        const targetSet = new Set(targetParts);
        const allMatch = [...targetSet].every((t) => userSet.has(t));
        if (allMatch) return true;
      }
    }
  }

  // Fuzzy inclusion for longer descriptive phrases (avoid false positives on tiny strings)
  if (cleanedInput.length >= 4) {
    for (const target of allTargets) {
      const normTarget = normalizeJyotishToken(target);
      if (normTarget.length >= 4 && (normTarget === cleanedInput || normTarget.includes(cleanedInput) && cleanedInput.length >= normTarget.length * 0.72)) {
        return true;
      }
    }
  }

  return false;
}

/** Expand standalone short forms like "Sy" into "Surya (Sun)" for human display */
export function expandShortFormLabel(raw: string): string {
  const tokens = raw.split(/(\s+|,|\/|&|\+)/);
  return tokens
    .map((t) => {
      const clean = t.trim().toLowerCase();
      const graha = NAVAGRAHAS.find((g) => g.shortForms.some((s) => s.toLowerCase() === clean));
      if (graha) return `${graha.indian} (${graha.english})`;
      return t;
    })
    .join('');
}

/** Curated foundational Jyotish class deck so the user can start studying right away before linking their Google Doc */
export const SAMPLE_JYOTISH_QUESTIONS: JyotishQuestion[] = [
  {
    id: 'sample-1',
    source: 'sample',
    category: 'Grahas (Planets)',
    style: 'mcq',
    prompt: 'Which Graha (Planet) is the Naisargika Atmakaraka (natural significator of the Soul) and rules Simha Rashi (Leo)?',
    originalDocAnswer: 'Sy',
    choices: [
      { id: 'a', indian: 'Surya', english: 'Sun', shortForm: 'Sy' },
      { id: 'b', indian: 'Chandra', english: 'Moon', shortForm: 'Ch' },
      { id: 'c', indian: 'Guru', english: 'Jupiter', shortForm: 'Gu' },
      { id: 'd', indian: 'Mangala', english: 'Mars', shortForm: 'Ma' },
    ],
    correctChoiceId: 'a',
    canonicalAnswerIndian: 'Surya',
    canonicalAnswerEnglish: 'Sun',
    acceptedAnswers: ['Sy', 'Su', 'Surya', 'Ravi', 'Aditya', 'Sun'],
    additionalInfo:
      'In Brihat Parashara Hora Shastra, Surya (Sun) represents Atma (the soul), father (Pitru), royal authority, vitality, and bones. Surya is exalted (Uccha) in Mesha (Aries) at 10° and debilitated (Neecha) in Tula (Libra) at 10°. It casts a single full aspect (Drishti) onto the 7th house from itself.',
    studyTip: 'Doc shorthand "Sy" always maps to Surya (Sun) — king of the planetary cabinet.',
  },
  {
    id: 'sample-2',
    source: 'sample',
    category: 'Dignities & Aspects',
    style: 'mcq',
    prompt: 'Which Graha (Planet) casts special full aspects (Vishesha Drishti) on the 5th and 9th Bhavas (Houses) in addition to the 7th?',
    originalDocAnswer: 'Gu',
    choices: [
      { id: 'a', indian: 'Shani', english: 'Saturn', shortForm: 'Sa' },
      { id: 'b', indian: 'Guru', english: 'Jupiter', shortForm: 'Gu' },
      { id: 'c', indian: 'Mangala', english: 'Mars', shortForm: 'Ma' },
      { id: 'd', indian: 'Shukra', english: 'Venus', shortForm: 'Sk' },
    ],
    correctChoiceId: 'b',
    canonicalAnswerIndian: 'Guru',
    canonicalAnswerEnglish: 'Jupiter',
    acceptedAnswers: ['Gu', 'Ju', 'Br', 'Guru', 'Brihaspati', 'Jupiter'],
    additionalInfo:
      'Every Graha aspects the 7th house from its placement. In addition, three outer Grahas have Vishesha Drishti (special aspects): Mangala (Mars) aspects 4th & 8th, Guru (Jupiter) aspects 5th & 9th (the dharma trines), and Shani (Saturn) aspects 3rd & 10th (effort and karma). Guru’s glance is traditionally considered protective and expansive.',
    studyTip: 'Remember: 3-10 Shani (effort/karma), 4-8 Mangala (protection/defense), 5-9 Guru (wisdom/dharma).',
  },
  {
    id: 'sample-3',
    source: 'sample',
    category: 'Rashis (Signs)',
    style: 'drag-match',
    prompt: 'Match each Rashi (Zodiac Sign) with its traditional Vedic symbol and emblem.',
    canonicalAnswerIndian: 'Mesha–Ram, Vrishabha–Bull, Karka–Crab, Tula–Scales',
    canonicalAnswerEnglish: 'Aries–Ram, Taurus–Bull, Cancer–Crab, Libra–Scales',
    acceptedAnswers: ['Mesha', 'Vrishabha', 'Karka', 'Tula'],
    matchPairs: [
      { id: 'mesha', leftIndian: 'Mesha', leftEnglish: 'Aries', leftHint: '1st Rashi · Agni (Fire)', rightLabel: 'Ram', rightSublabel: 'Mesha · Pioneering & bold', symbolKey: 'mesha' },
      { id: 'vrishabha', leftIndian: 'Vrishabha', leftEnglish: 'Taurus', leftHint: '2nd Rashi · Prithvi (Earth)', rightLabel: 'Bull', rightSublabel: 'Vrishabha · Steadfast & fertile', symbolKey: 'vrishabha' },
      { id: 'karka', leftIndian: 'Karka', leftEnglish: 'Cancer', leftHint: '4th Rashi · Jala (Water)', rightLabel: 'Crab', rightSublabel: 'Karkata · Protective & nurturing', symbolKey: 'karka' },
      { id: 'tula', leftIndian: 'Tula', leftEnglish: 'Libra', leftHint: '7th Rashi · Vayu (Air)', rightLabel: 'Scales', rightSublabel: 'Tula · Balance & trade', symbolKey: 'tula' },
    ],
    additionalInfo:
      'In Jyotish, Rashi symbols (Pratika) reveal psychological temperament and physical inclinations. Notice how Chara (movable) signs like Mesha (Ram), Karka (Crab), and Tula (Merchant holding Scales) express dynamic initiative, whereas Sthira (fixed) signs like Vrishabha (Bull) cultivate endurance and stability.',
    studyTip: 'Sanskrit Rashi names literally name their emblems: Mesha = Ram, Vrishabha = Bull, Karka = Crab, Tula = Scales.',
  },
  {
    id: 'sample-4',
    source: 'sample',
    category: 'Dignities & Aspects',
    style: 'mcq',
    prompt: 'In which Rashi (Sign) does Chandra (Moon) reach its Uccha (Exaltation) at 3°?',
    originalDocAnswer: 'Vrishabha (Taurus)',
    choices: [
      { id: 'a', indian: 'Karka', english: 'Cancer', shortForm: 'Cn' },
      { id: 'b', indian: 'Vrishabha', english: 'Taurus', shortForm: 'Ta' },
      { id: 'c', indian: 'Meena', english: 'Pisces', shortForm: 'Pi' },
      { id: 'd', indian: 'Vrishchika', english: 'Scorpio', shortForm: 'Sc' },
    ],
    correctChoiceId: 'b',
    canonicalAnswerIndian: 'Vrishabha',
    canonicalAnswerEnglish: 'Taurus',
    acceptedAnswers: ['Vrishabha', 'Vrishabh', 'Taurus', 'Ta'],
    additionalInfo:
      'Chandra (Moon) owns Karka (Cancer) as its Swakshetra, yet achieves peak Uccha (Exaltation) at 3° Vrishabha (Taurus) in Krittika Nakshatra, and Moolatrikona from 4°–30° Vrishabha. The earthy stability of Shukra’s fixed sign steadies the naturally fluctuating Manas (mind). Opposite at 3° Vrishchika (Scorpio), Chandra is Neecha (debilitated).',
    studyTip: 'Exaltation and debilitation are always exactly 180° (7 signs) apart: Vrishabha (2) ↔ Vrishchika (8).',
  },
  {
    id: 'sample-5',
    source: 'sample',
    category: 'Grahas (Planets)',
    style: 'mcq',
    prompt: 'Which Graha (Planet) rules both Vrishabha (Taurus) and Tula (Libra), and serves as Kalatrakaraka (significator of spouse and arts)?',
    originalDocAnswer: 'Sk',
    choices: [
      { id: 'a', indian: 'Budha', english: 'Mercury', shortForm: 'Bu' },
      { id: 'b', indian: 'Shukra', english: 'Venus', shortForm: 'Sk' },
      { id: 'c', indian: 'Chandra', english: 'Moon', shortForm: 'Ch' },
      { id: 'd', indian: 'Guru', english: 'Jupiter', shortForm: 'Gu' },
    ],
    correctChoiceId: 'b',
    canonicalAnswerIndian: 'Shukra',
    canonicalAnswerEnglish: 'Venus',
    acceptedAnswers: ['Sk', 'Shukra', 'Sukra', 'Venus', 'Ve'],
    additionalInfo:
      'Shukra (Venus), known as Daityaguru (preceptor of the Asuras) and Kavi (the poet), governs refinement, harmony, music, vehicles, and marital happiness. Shukra is exalted in Meena (Pisces) at 27° and debilitated in Kanya (Virgo) at 27°.',
    studyTip: 'In class notes, "Sk" denotes Shukra (Venus), avoiding confusion with "Sa" for Shani (Saturn).',
  },
  {
    id: 'sample-6',
    source: 'sample',
    category: 'Dignities & Aspects',
    style: 'mcq',
    prompt: 'Which Graha (Planet) is exalted (Uccha) in Makara (Capricorn) at 28° and aspects the 4th, 7th, and 8th Bhavas?',
    originalDocAnswer: 'Ma',
    choices: [
      { id: 'a', indian: 'Shani', english: 'Saturn', shortForm: 'Sa' },
      { id: 'b', indian: 'Mangala', english: 'Mars', shortForm: 'Ma' },
      { id: 'c', indian: 'Surya', english: 'Sun', shortForm: 'Sy' },
      { id: 'd', indian: 'Budha', english: 'Mercury', shortForm: 'Bu' },
    ],
    correctChoiceId: 'b',
    canonicalAnswerIndian: 'Mangala',
    canonicalAnswerEnglish: 'Mars',
    acceptedAnswers: ['Ma', 'Ku', 'Mangala', 'Mangal', 'Kuja', 'Mars'],
    additionalInfo:
      'Mangala (Mars / Kuja) channels fiery courage into disciplined, strategic execution inside Shani’s earthy sign Makara (Capricorn), reaching deep exaltation at 28°. Conversely, Mangala is debilitated in Karka (Cancer) at 28° where watery emotion softens martial resolve.',
    studyTip: 'Mangala is also called Kuja ("born of Earth") and Bhumi-putra — hence its Karakatwa over land and real estate.',
  },
  {
    id: 'sample-7',
    source: 'sample',
    category: 'Rashis (Signs)',
    style: 'drag-match',
    prompt: 'Drag each Rashi (Zodiac Sign) to its ruling Graha (Planetary Lord) shown in both Sanskrit and English.',
    canonicalAnswerIndian: 'Dhanu–Guru, Kumbha–Shani, Kanya–Budha, Vrishchika–Mangala',
    canonicalAnswerEnglish: 'Sagittarius–Jupiter, Aquarius–Saturn, Virgo–Mercury, Scorpio–Mars',
    acceptedAnswers: ['Guru', 'Shani', 'Budha', 'Mangala'],
    matchPairs: [
      { id: 'dhanu', leftIndian: 'Dhanu', leftEnglish: 'Sagittarius', leftHint: '9th Rashi · Bow & Arrow', rightLabel: 'Guru (Jupiter)', rightSublabel: 'Short form: Gu · Akasha (Ether)', symbolKey: 'dhanu' },
      { id: 'kumbha', leftIndian: 'Kumbha', leftEnglish: 'Aquarius', leftHint: '11th Rashi · Water Pitcher', rightLabel: 'Shani (Saturn)', rightSublabel: 'Short form: Sa · Vayu (Air)', symbolKey: 'kumbha' },
      { id: 'kanya', leftIndian: 'Kanya', leftEnglish: 'Virgo', leftHint: '6th Rashi · Maiden', rightLabel: 'Budha (Mercury)', rightSublabel: 'Short form: Bu · Prithvi (Earth)', symbolKey: 'kanya' },
      { id: 'vrishchika', leftIndian: 'Vrishchika', leftEnglish: 'Scorpio', leftHint: '8th Rashi · Scorpion', rightLabel: 'Mangala (Mars)', rightSublabel: 'Short form: Ma · Jala (Water)', symbolKey: 'vrishchika' },
    ],
    additionalInfo:
      'Classical Parashari Jyotish assigns rulership of the 12 Rashis symmetrically outward from the luminaries: Simha (Surya) and Karka (Chandra) each hold one sign, while Budha, Shukra, Mangala, Guru, and Shani each rule two signs in orbital order.',
    studyTip: 'Outer modern planets (Uranus, Neptune, Pluto) are not assigned Rashi lordships in traditional Vedic Jyotish.',
  },
  {
    id: 'sample-8',
    source: 'sample',
    category: 'Bhavas (Houses)',
    style: 'mcq',
    prompt: 'Which set of Bhavas (Houses) forms the auspicious Trikona (Trine) houses of Dharma, Purva Punya, and Grace?',
    originalDocAnswer: '1, 5, 9',
    choices: [
      { id: 'a', indian: '1, 4, 7, 10 (Kendra)', english: 'Angular Houses' },
      { id: 'b', indian: '1, 5, 9 (Trikona)', english: 'Trine Houses' },
      { id: 'c', indian: '6, 8, 12 (Dusthana)', english: 'Challenging Houses' },
      { id: 'd', indian: '3, 6, 10, 11 (Upachaya)', english: 'Growth Houses' },
    ],
    correctChoiceId: 'b',
    canonicalAnswerIndian: '1, 5, 9 (Trikona)',
    canonicalAnswerEnglish: '1st, 5th, and 9th Houses (Trines)',
    acceptedAnswers: ['1, 5, 9', '1 5 9', 'Trikona', 'Trine', '1st 5th 9th'],
    additionalInfo:
      'The Trikona houses (1st Tanu/Lagna, 5th Putra, 9th Dharma) are called Lakshmi Sthanas — abodes of fortune and spiritual merit. The 1st house (Lagna) is uniquely both a Kendra (Vishnu Sthana) and a Trikona (Lakshmi Sthana). When lords of Kendra and Trikona combine, they create Raja Yoga.',
    studyTip: 'Kendra = Pillars of action (1, 4, 7, 10); Trikona = Pillars of fortune & dharma (1, 5, 9).',
  },
  {
    id: 'sample-9',
    source: 'sample',
    category: 'Grahas (Planets)',
    style: 'mcq',
    prompt: 'Which Graha (Planet) is exalted (Uccha) in its own sign Kanya (Virgo) at 15°?',
    originalDocAnswer: 'Bu',
    choices: [
      { id: 'a', indian: 'Budha', english: 'Mercury', shortForm: 'Bu' },
      { id: 'b', indian: 'Shukra', english: 'Venus', shortForm: 'Sk' },
      { id: 'c', indian: 'Shani', english: 'Saturn', shortForm: 'Sa' },
      { id: 'd', indian: 'Ketu', english: 'South Node', shortForm: 'Ke' },
    ],
    correctChoiceId: 'a',
    canonicalAnswerIndian: 'Budha',
    canonicalAnswerEnglish: 'Mercury',
    acceptedAnswers: ['Bu', 'Me', 'Budha', 'Budh', 'Mercury'],
    additionalInfo:
      'Budha (Mercury) is the only Graha whose Uccha (Exaltation), Moolatrikona, and Swakshetra (Own Sign) all occur within the same Rashi — Kanya (Virgo): 0°–15° is Exaltation (peak at 15°), 15°–20° is Moolatrikona, and 20°–30° is Swakshetra. Analytical discernment thrives in Kanya.',
    studyTip: 'Budha in Kanya: 0–15° Uccha, 15–20° Moolatrikona, 20–30° Swakshetra.',
  },
  {
    id: 'sample-10',
    source: 'sample',
    category: 'Grahas (Planets)',
    style: 'mcq',
    prompt: 'Which Chhaya Graha (Shadow Planet) is the Mokshakaraka (significator of spiritual liberation and detachment)?',
    originalDocAnswer: 'Ke',
    choices: [
      { id: 'a', indian: 'Rahu', english: 'North Lunar Node', shortForm: 'Ra' },
      { id: 'b', indian: 'Ketu', english: 'South Lunar Node', shortForm: 'Ke' },
      { id: 'c', indian: 'Shani', english: 'Saturn', shortForm: 'Sa' },
      { id: 'd', indian: 'Guru', english: 'Jupiter', shortForm: 'Gu' },
    ],
    correctChoiceId: 'b',
    canonicalAnswerIndian: 'Ketu',
    canonicalAnswerEnglish: 'South Lunar Node',
    acceptedAnswers: ['Ke', 'Ketu', 'South Node', 'South Lunar Node'],
    additionalInfo:
      'Rahu and Ketu are the astronomical lunar nodes (Chhaya Grahas — shadow planets) that move predominantly in retrograde (Vakri) motion. While Rahu expands worldly desire, curiosity, and innovation, Ketu turns awareness inward toward Moksha (liberation), subtle intuition, and mastery carried from past lives.',
    studyTip: 'Rahu = Head (worldly hunger/expansion); Ketu = Tail (inward surrender/Moksha).',
  },
  {
    id: 'sample-11',
    source: 'sample',
    category: 'Dignities & Aspects',
    style: 'mcq',
    prompt: 'In which Rashi (Sign) is Shani (Saturn) exalted (Uccha) at 20°?',
    originalDocAnswer: 'Tula (Libra)',
    choices: [
      { id: 'a', indian: 'Makara', english: 'Capricorn', shortForm: 'Cp' },
      { id: 'b', indian: 'Kumbha', english: 'Aquarius', shortForm: 'Aq' },
      { id: 'c', indian: 'Tula', english: 'Libra', shortForm: 'Li' },
      { id: 'd', indian: 'Mesha', english: 'Aries', shortForm: 'Ar' },
    ],
    correctChoiceId: 'c',
    canonicalAnswerIndian: 'Tula',
    canonicalAnswerEnglish: 'Libra',
    acceptedAnswers: ['Tula', 'Libra', 'Li'],
    additionalInfo:
      'Shani (Saturn) represents Dharma’s impartial scales of Karma and justice. In Shukra’s airy sign Tula (Libra — the Balance), Shani attains Uccha (Exaltation) at 20°, expressing fairness, patience, and mature diplomacy. In Mesha (Aries) at 20°, hasty impulse debilitates Shani.',
    studyTip: 'Think of Shani as the Judge: exalted in the Scales (Tula / Libra) and debilitated in the impulsive Ram (Mesha / Aries).',
  },
  {
    id: 'sample-12',
    source: 'sample',
    category: 'Nakshatras (Lunar Mansions)',
    style: 'mcq',
    prompt: 'How many Nakshatras (Lunar Mansions) divide the 360° sidereal zodiac (Bhachakra), and what is the span of each Nakshatra?',
    originalDocAnswer: '27 Nakshatras, 13°20\' each',
    choices: [
      { id: 'a', indian: '27 Nakshatras', english: '13°20′ each (4 Padas of 3°20′)' },
      { id: 'b', indian: '12 Nakshatras', english: '30°00′ each (matching Rashis)' },
      { id: 'c', indian: '24 Nakshatras', english: '15°00′ each (2 Padas of 7°30′)' },
      { id: 'd', indian: '36 Nakshatras', english: '10°00′ each (Decans / Drekkana)' },
    ],
    correctChoiceId: 'a',
    canonicalAnswerIndian: '27 Nakshatras (13°20′)',
    canonicalAnswerEnglish: '27 Lunar Mansions of 13°20′ each',
    acceptedAnswers: ['27', '27 Nakshatras', '13°20', '13 degrees 20 minutes'],
    additionalInfo:
      'The 360° sidereal ecliptic is divided into 27 Nakshatras of 13°20′ each, reflecting the Moon’s ~27.3-day sidereal orbit. Each Nakshatra contains 4 Padas (quarters) of 3°20′, making 108 Padas in total — matching the 108 Navamsha (D-9) divisions of the zodiac and the 108 beads of a traditional Japa mala.',
    studyTip: '27 Nakshatras × 4 Padas = 108 Padas = 12 Rashis × 9 Navamshas.',
  },
];
