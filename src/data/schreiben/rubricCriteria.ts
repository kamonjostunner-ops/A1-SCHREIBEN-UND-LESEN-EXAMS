import { PointScore3, CommDesignScore1 } from '../../types/schreibenExam';

export interface Teil2CriterionInfo {
  id: 'point1' | 'point2' | 'point3' | 'commDesign';
  titleDe: string;
  titleEn: string;
  subtitleDe: string;
  subtitleEn: string;
  maxPoints: number;
  levels: {
    score: number;
    labelDe: string;
    labelEn: string;
    descDe: string;
    descEn: string;
  }[];
}

export const A1_MAX_BASE_MARKS = 15; // Teil 1 (5) + Teil 2 (10)
export const A1_MAX_SCALED_POINTS = 25;
export const A1_PASS_BASE_MARKS = 9; // 9 / 15 = 15 / 25 (60%)
export const A1_PASS_SCALED_POINTS = 15;

export const teil1FormCriteria = {
  titleDe: 'Teil 1: Formular ausfüllen (max. 5 Rohpunkte)',
  titleEn: 'Part 1: Filling Out a Form (max. 5 base marks)',
  descriptionDe:
    'Für jedes der fünf nummerierten Felder (1–5) gibt es 1 Punkt, wenn die Information aus dem Text inhaltlich richtig und verständlich eingetragen wurde. Kleinere Rechtschreibfehler, die das Verständnis nicht stören, werden nicht abgezogen.',
  descriptionEn:
    'Each of the five numbered fields (1–5) awards 1 base mark when the information from the prompt is entered accurately and comprehensibly. Minor spelling slips that do not obscure meaning are accepted.',
  pointsPerField: 1,
  maxPoints: 5,
};

export const teil2Criteria: Teil2CriterionInfo[] = [
  {
    id: 'point1',
    titleDe: 'Inhaltspunkt 1 (Leitpunkt 1)',
    titleEn: 'Content Point 1 (Bullet 1)',
    subtitleDe: 'Vollständigkeit & kommunikative Verständlichkeit',
    subtitleEn: 'Completeness & communicative clarity',
    maxPoints: 3,
    levels: [
      {
        score: 3,
        labelDe: '3 Punkte (Voll erfüllt)',
        labelEn: '3 Marks (Fully fulfilled)',
        descDe: 'Aufgabe voll erfüllt und verständlich.',
        descEn: 'Prompt fully addressed and easily understood.',
      },
      {
        score: 1.5,
        labelDe: '1,5 Punkte (Teilweise erfüllt)',
        labelEn: '1.5 Marks (Partially fulfilled)',
        descDe: 'Aufgabe wegen sprachlicher oder inhaltlicher Mängel nur teilweise erfüllt.',
        descEn: 'Partially addressed due to language or content gaps.',
      },
      {
        score: 0,
        labelDe: '0 Punkte (Nicht erfüllt)',
        labelEn: '0 Marks (Not fulfilled)',
        descDe: 'Aufgabe nicht erfüllt oder völlig unverständlich.',
        descEn: 'Prompt missing or completely incomprehensible.',
      },
    ],
  },
  {
    id: 'point2',
    titleDe: 'Inhaltspunkt 2 (Leitpunkt 2)',
    titleEn: 'Content Point 2 (Bullet 2)',
    subtitleDe: 'Vollständigkeit & kommunikative Verständlichkeit',
    subtitleEn: 'Completeness & communicative clarity',
    maxPoints: 3,
    levels: [
      {
        score: 3,
        labelDe: '3 Punkte (Voll erfüllt)',
        labelEn: '3 Marks (Fully fulfilled)',
        descDe: 'Aufgabe voll erfüllt und verständlich.',
        descEn: 'Prompt fully addressed and easily understood.',
      },
      {
        score: 1.5,
        labelDe: '1,5 Punkte (Teilweise erfüllt)',
        labelEn: '1.5 Marks (Partially fulfilled)',
        descDe: 'Aufgabe wegen sprachlicher oder inhaltlicher Mängel nur teilweise erfüllt.',
        descEn: 'Partially addressed due to language or content gaps.',
      },
      {
        score: 0,
        labelDe: '0 Punkte (Nicht erfüllt)',
        labelEn: '0 Marks (Not fulfilled)',
        descDe: 'Aufgabe nicht erfüllt oder völlig unverständlich.',
        descEn: 'Prompt missing or completely incomprehensible.',
      },
    ],
  },
  {
    id: 'point3',
    titleDe: 'Inhaltspunkt 3 (Leitpunkt 3)',
    titleEn: 'Content Point 3 (Bullet 3)',
    subtitleDe: 'Vollständigkeit & kommunikative Verständlichkeit',
    subtitleEn: 'Completeness & communicative clarity',
    maxPoints: 3,
    levels: [
      {
        score: 3,
        labelDe: '3 Punkte (Voll erfüllt)',
        labelEn: '3 Marks (Fully fulfilled)',
        descDe: 'Aufgabe voll erfüllt und verständlich.',
        descEn: 'Prompt fully addressed and easily understood.',
      },
      {
        score: 1.5,
        labelDe: '1,5 Punkte (Teilweise erfüllt)',
        labelEn: '1.5 Marks (Partially fulfilled)',
        descDe: 'Aufgabe wegen sprachlicher oder inhaltlicher Mängel nur teilweise erfüllt.',
        descEn: 'Partially addressed due to language or content gaps.',
      },
      {
        score: 0,
        labelDe: '0 Punkte (Nicht erfüllt)',
        labelEn: '0 Marks (Not fulfilled)',
        descDe: 'Aufgabe nicht erfüllt oder völlig unverständlich.',
        descEn: 'Prompt missing or completely incomprehensible.',
      },
    ],
  },
  {
    id: 'commDesign',
    titleDe: 'Kommunikative Gestaltung (Anrede & Gruß)',
    titleEn: 'Communicative Design (Greeting & Sign-off)',
    subtitleDe: 'Textsortengerechte Anrede (du/Sie) und Grußformel',
    subtitleEn: 'Register-appropriate salutation and closing formula',
    maxPoints: 1,
    levels: [
      {
        score: 1,
        labelDe: '1 Punkt (Angemessen)',
        labelEn: '1 Mark (Appropriate)',
        descDe: 'Der Textsorte und dem Adressaten angemessene Anrede und Grußformel.',
        descEn: 'Greeting and sign-off fit the recipient and register.',
      },
      {
        score: 0.5,
        labelDe: '0,5 Punkte (Teilweise angemessen)',
        labelEn: '0.5 Marks (Partially appropriate)',
        descDe: 'Nur Anrede ODER nur Grußformel vorhanden bzw. Register unpassend.',
        descEn: 'Only greeting OR only sign-off present, or register mismatch.',
      },
      {
        score: 0,
        labelDe: '0 Punkte (Fehlt)',
        labelEn: '0 Marks (Missing)',
        descDe: 'Keine Anrede und keine Grußformel.',
        descEn: 'Neither greeting nor sign-off provided.',
      },
    ],
  },
];

export function calculateA1SchreibenRaw(
  teil1CorrectCount: number,
  point1: PointScore3,
  point2: PointScore3,
  point3: PointScore3,
  commDesign: CommDesignScore1
): number {
  const t1 = Math.max(0, Math.min(5, teil1CorrectCount));
  const t2 = point1 + point2 + point3 + commDesign;
  // Official Start Deutsch 1 rule: if all 3 content points are 0, commDesign is also 0
  const adjustedT2 = point1 === 0 && point2 === 0 && point3 === 0 ? 0 : t2;
  return Math.round((t1 + adjustedT2) * 10) / 10;
}

export function scaleA1BaseTo25Points(rawMarks: number): number {
  const clamped = Math.max(0, Math.min(15, rawMarks));
  return Math.round((clamped / 15) * 25 * 10) / 10;
}

export function getGradeLabel(scaledScoreOutOf25: number, lang: 'de' | 'en'): { label: string; passed: boolean; color: string } {
  if (scaledScoreOutOf25 >= 22.5) {
    return {
      label: lang === 'de' ? 'Sehr gut (22,5 – 25 Punkte)' : 'Very Good (22.5 – 25 pts)',
      passed: true,
      color: 'emerald',
    };
  }
  if (scaledScoreOutOf25 >= 20) {
    return {
      label: lang === 'de' ? 'Gut (20 – 22 Punkte)' : 'Good (20 – 22 pts)',
      passed: true,
      color: 'teal',
    };
  }
  if (scaledScoreOutOf25 >= 17.5) {
    return {
      label: lang === 'de' ? 'Befriedigend (17,5 – 19,5 Punkte)' : 'Satisfactory (17.5 – 19.5 pts)',
      passed: true,
      color: 'blue',
    };
  }
  if (scaledScoreOutOf25 >= 15) {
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
