import { ScoreConversionRow } from '../../types/lesenExam';

/**
 * Official Start Deutsch 1 (Goethe-Zertifikat A1 / telc Deutsch A1)
 * 15 base marks (1 mark per item) scaled to 25 exam points.
 * Formula: Math.round((raw / 15) * 25 * 10) / 10
 * Pass mark: >= 9 base marks (>= 15 / 25 points = 60%)
 */
export const OFFICIAL_A1_CONVERSION_TABLE: ScoreConversionRow[] = Array.from(
  { length: 16 },
  (_, idx) => {
    const raw = 15 - idx;
    const scaled = Math.round((raw / 15) * 25 * 10) / 10;
    const percent = Math.round((raw / 15) * 100);
    return { raw, scaled, percent };
  }
);

export function convertRawToScaledScore(rawScore: number): number {
  const bounded = Math.max(0, Math.min(15, Math.round(rawScore)));
  const found = OFFICIAL_A1_CONVERSION_TABLE.find((r) => r.raw === bounded);
  return found ? found.scaled : 0;
}

export function convertRawToPercent(rawScore: number): number {
  const bounded = Math.max(0, Math.min(15, Math.round(rawScore)));
  return Math.round((bounded / 15) * 100);
}

export function isPassingScore(rawScore: number): boolean {
  return rawScore >= 9; // 9 / 15 raw marks = 15 / 25 points (60%)
}

export function getGradeDescriptor(
  scaledPoints: number,
  lang: 'de' | 'en' = 'de'
): { label: string; passed: boolean; color: string } {
  if (scaledPoints >= 22.5) {
    return {
      label: lang === 'de' ? 'Sehr gut (22,5 – 25 Punkte)' : 'Very Good (22.5 – 25 pts)',
      passed: true,
      color: 'emerald',
    };
  }
  if (scaledPoints >= 20) {
    return {
      label: lang === 'de' ? 'Gut (20 – 22 Punkte)' : 'Good (20 – 22 pts)',
      passed: true,
      color: 'teal',
    };
  }
  if (scaledPoints >= 17.5) {
    return {
      label: lang === 'de' ? 'Befriedigend (17,5 – 19,5 Punkte)' : 'Satisfactory (17.5 – 19.5 pts)',
      passed: true,
      color: 'blue',
    };
  }
  if (scaledPoints >= 15) {
    return {
      label: lang === 'de' ? 'Ausreichend (15 – 17 Punkte)' : 'Sufficient (15 – 17 pts)',
      passed: true,
      color: 'amber',
    };
  }
  return {
    label: lang === 'de' ? 'Nicht bestanden (< 15 Punkte)' : 'Not Passed (< 15 pts)',
    passed: false,
    color: 'rose',
  };
}
