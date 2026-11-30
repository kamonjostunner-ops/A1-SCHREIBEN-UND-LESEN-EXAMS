/**
 * CEFR A1 Vocabulary & Sentence Length Linter for Goethe-Zertifikat A1 (Start Deutsch 1) / telc Deutsch A1
 */

export interface SentenceAnalysis {
  text: string;
  wordCount: number;
  level: 'ok' | 'warning' | 'alert'; // A1 target: ok <= 10, warning 11-15, alert > 15
}

export interface FlaggedWord {
  word: string;
  category: 'connector' | 'academic' | 'advanced_lexis';
  reason: string;
  a1Alternative?: string;
}

export interface A1LintReport {
  totalWords: number;
  sentenceCount: number;
  avgWordsPerSentence: number;
  longSentencesCount: number;
  alertSentencesCount: number;
  sentences: SentenceAnalysis[];
  flaggedWords: FlaggedWord[];
  targetWordRange: [number, number];
  wordCountStatus: 'optimal' | 'too_short' | 'too_long';
  a1ComplianceScore: number; // 0 - 100
  estimatedLevel: 'A1 (Standard)' | 'A2+' | 'B1+' | 'B2/C1';
}

// Vocabulary & connectors above CEFR A1 that should be simplified for authentic Start Deutsch 1 / A1 tasks
export const ABOVE_A1_WORDS: Record<
  string,
  { category: 'connector' | 'academic' | 'advanced_lexis'; reason: string; a1Alternative?: string }
> = {
  obwohl: { category: 'connector', reason: 'B1 Subjunktion (zu komplex für A1)', a1Alternative: 'aber' },
  trotzdem: { category: 'connector', reason: 'B1 Adverb', a1Alternative: 'aber' },
  deshalb: { category: 'connector', reason: 'A2/B1 Adverb', a1Alternative: 'darum / denn' },
  beziehungsweise: { category: 'connector', reason: 'B2 Konnektor', a1Alternative: 'oder' },
  folglich: { category: 'connector', reason: 'B2 Konnektor', a1Alternative: 'dann / also' },
  insofern: { category: 'connector', reason: 'B2 Konnektor', a1Alternative: 'darum' },
  nichtsdestotrotz: { category: 'connector', reason: 'B2/C1 Konnektor', a1Alternative: 'aber' },
  allerdings: { category: 'connector', reason: 'B1 Adverb', a1Alternative: 'aber' },
  außerdem: { category: 'connector', reason: 'A2 Konnektor', a1Alternative: 'und / auch' },
  währenddessen: { category: 'connector', reason: 'B1/B2 Adverb', a1Alternative: 'dann / jetzt' },
  voraussetzung: { category: 'advanced_lexis', reason: 'B1+ Nomen', a1Alternative: 'Regel / Bedingung' },
  ermöglichen: { category: 'advanced_lexis', reason: 'B1/B2 Verb', a1Alternative: 'können / machen' },
  beantragen: { category: 'advanced_lexis', reason: 'B1 Verb', a1Alternative: 'bitten / fragen' },
  berücksichtigen: { category: 'academic', reason: 'B1/B2 Verb', a1Alternative: 'denken an / beachten' },
  stattfinden: { category: 'advanced_lexis', reason: 'A2/B1 Verb', a1Alternative: 'sein / gibt es' },
  teilnehmen: { category: 'advanced_lexis', reason: 'A2/B1 Verb', a1Alternative: 'mitmachen / kommen' },
  vereinbaren: { category: 'advanced_lexis', reason: 'B1 Verb', a1Alternative: 'ausmachen / planen' },
  unterstützen: { category: 'advanced_lexis', reason: 'B1 Verb', a1Alternative: 'helfen' },
  entscheiden: { category: 'advanced_lexis', reason: 'B1 Verb', a1Alternative: 'wählen' },
  empfehlen: { category: 'advanced_lexis', reason: 'A2/B1 Verb', a1Alternative: 'gut finden / sagen' },
  verfügen: { category: 'academic', reason: 'B2 Verb', a1Alternative: 'haben' },
  implizieren: { category: 'academic', reason: 'B2/C1 Fremdwort', a1Alternative: 'heißen / bedeuten' },
  differenzieren: { category: 'academic', reason: 'B2/C1 Verb', a1Alternative: 'sehen' },
  obligatorisch: { category: 'academic', reason: 'B2 Fremdwort', a1Alternative: 'müssen / Pflicht' },
  unverzüglich: { category: 'academic', reason: 'B2/C1 Adverb', a1Alternative: 'sofort / gleich' },
  gelegentlich: { category: 'advanced_lexis', reason: 'B1 Adverb', a1Alternative: 'manchmal' },
  grundsätzlich: { category: 'academic', reason: 'B1/B2 Adverb', a1Alternative: 'immer / normal' },
  anscheinend: { category: 'advanced_lexis', reason: 'B1/B2 Adverb', a1Alternative: 'vielleicht / ich glaube' },
};

/**
 * Standard Reading Text Word Targets for Zertifikat A1
 */
export const TEIL_WORD_TARGETS: Record<string, [number, number]> = {
  teil1_msg1: [35, 85],
  teil1_msg2: [35, 85],
  teil2_option: [18, 55],
  teil3_sign: [12, 45],
};

export function splitGermanSentences(text: string): string[] {
  if (!text.trim()) return [];

  const protectedText = text
    .replace(/z\.B\./gi, 'z__B__')
    .replace(/ca\./gi, 'c__a__')
    .replace(/Nr\./gi, 'N__r__')
    .replace(/Dr\./gi, 'D__r__')
    .replace(/Tel\./gi, 'T__e__l__')
    .replace(/Str\./gi, 'S__t__r__')
    .replace(/(\d+)\./g, '$1__DOT__');

  const rawSentences = protectedText.split(/(?<=[.!?])\s+/);

  return rawSentences
    .map((s) =>
      s
        .replace(/z__B__/g, 'z.B.')
        .replace(/c__a__/g, 'ca.')
        .replace(/N__r__/g, 'Nr.')
        .replace(/D__r__/g, 'Dr.')
        .replace(/T__e__l__/g, 'Tel.')
        .replace(/S__t__r__/g, 'Str.')
        .replace(/(\d+)__DOT__/g, '$1.')
        .trim()
    )
    .filter((s) => s.length > 0);
}

/**
 * Analyzes a German text against CEFR A1 criteria
 */
export function lintGermanText(
  text: string,
  targetType: keyof typeof TEIL_WORD_TARGETS = 'teil1_msg1'
): A1LintReport {
  const words = text
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0);
  const totalWords = words.length;

  const rawSentences = splitGermanSentences(text);
  const sentenceAnalyses: SentenceAnalysis[] = rawSentences.map((sent) => {
    const sentWords = sent.split(/\s+/).filter((w) => w.length > 0).length;
    let level: 'ok' | 'warning' | 'alert' = 'ok';
    if (sentWords > 15) {
      level = 'alert';
    } else if (sentWords > 10) {
      level = 'warning';
    }
    return {
      text: sent,
      wordCount: sentWords,
      level,
    };
  });

  const longSentences = sentenceAnalyses.filter((s) => s.level === 'warning');
  const alertSentences = sentenceAnalyses.filter((s) => s.level === 'alert');

  const flaggedWordsMap = new Map<string, FlaggedWord>();
  for (const rawWord of words) {
    const cleanWord = rawWord.toLowerCase().replace(/[^a-zäöüß]/g, '');
    if (ABOVE_A1_WORDS[cleanWord] && !flaggedWordsMap.has(cleanWord)) {
      const match = ABOVE_A1_WORDS[cleanWord];
      flaggedWordsMap.set(cleanWord, {
        word: rawWord.replace(/[^a-zA-ZäöüÄÖÜß]/g, ''),
        category: match.category,
        reason: match.reason,
        a1Alternative: match.a1Alternative,
      });
    }
  }

  const flaggedWords = Array.from(flaggedWordsMap.values());
  const targetWordRange = TEIL_WORD_TARGETS[targetType] || [35, 85];

  let wordCountStatus: 'optimal' | 'too_short' | 'too_long' = 'optimal';
  if (totalWords < targetWordRange[0]) {
    wordCountStatus = 'too_short';
  } else if (totalWords > targetWordRange[1]) {
    wordCountStatus = 'too_long';
  }

  const avgWordsPerSentence =
    sentenceAnalyses.length > 0
      ? Math.round((totalWords / sentenceAnalyses.length) * 10) / 10
      : 0;

  let score = 100;
  score -= alertSentences.length * 10;
  score -= longSentences.length * 4;
  score -= flaggedWords.length * 8;
  if (wordCountStatus !== 'optimal') {
    score -= 8;
  }
  score = Math.max(20, Math.min(100, score));

  let estimatedLevel: 'A1 (Standard)' | 'A2+' | 'B1+' | 'B2/C1' = 'A1 (Standard)';
  if (flaggedWords.some((f) => f.reason.includes('B2') || f.reason.includes('C1'))) {
    estimatedLevel = 'B2/C1';
  } else if (flaggedWords.length >= 2 || avgWordsPerSentence > 14) {
    estimatedLevel = 'B1+';
  } else if (flaggedWords.length === 1 || avgWordsPerSentence > 10.5) {
    estimatedLevel = 'A2+';
  }

  return {
    totalWords,
    sentenceCount: sentenceAnalyses.length,
    avgWordsPerSentence,
    longSentencesCount: longSentences.length,
    alertSentencesCount: alertSentences.length,
    sentences: sentenceAnalyses,
    flaggedWords,
    targetWordRange,
    wordCountStatus,
    a1ComplianceScore: score,
    estimatedLevel,
  };
}
