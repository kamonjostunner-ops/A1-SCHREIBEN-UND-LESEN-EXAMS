export type TeilType = 1 | 2 | 3;

export interface Teil1Item {
  id: string;
  number: number; // 1 to 5
  statement: string;
  correctAnswer: 'Richtig' | 'Falsch';
  userAnswer?: 'Richtig' | 'Falsch';
  textReference?: string;
  justification?: string;
}

export interface Teil1Message {
  label: string; // e.g. "Nachricht 1" / "E-Mail 1"
  sender: string;
  recipient: string;
  subject: string;
  greeting: string;
  body: string;
  signoff: string;
}

export interface Teil2Option {
  title: string;
  headerOrUrl: string;
  body: string;
  contactOrNote?: string;
}

export interface Teil2Situation {
  id: string;
  number: number; // 6 to 10
  situation: string;
  optionA: Teil2Option;
  optionB: Teil2Option;
  correctAnswer: 'a' | 'b';
  userAnswer?: 'a' | 'b';
  textReference?: string;
  justification?: string;
}

export interface Teil3SignItem {
  id: string;
  number: number; // 11 to 15
  locationLabel: string; // e.g. "Supermarkt", "Bahnhof", "Arztpraxis"
  signTitle: string;
  signBody: string;
  statement: string;
  correctAnswer: 'Richtig' | 'Falsch';
  userAnswer?: 'Richtig' | 'Falsch';
  textReference?: string;
  justification?: string;
}

export interface SpaceLineConfig {
  showNoteLines: boolean;
  linesCount: number;
  lineStyle: 'dotted' | 'dashed' | 'solid';
  lineSpacingMm: number;
  noteLabel: string;
  showItemDividers: boolean;
  itemSpacingRem: number;
  textLineHeight: number;
  includeInTeil1: boolean;
  includeInTeil2: boolean;
  includeInTeil3: boolean;
  watermarkText?: string;
  showLineNumbers?: boolean;
  lineNumbersInterval?: number;
  layoutStandard?: 'goethe' | 'telc';
  answerSheetStyle?: 'bubbles' | 'checkboxes';
  passMarkPoints?: number; // standard pass mark (9 out of 15 raw marks = 15 / 25 points)
}

export const DEFAULT_SPACE_LINE_CONFIG: SpaceLineConfig = {
  showNoteLines: false,
  linesCount: 0,
  lineStyle: 'dotted',
  lineSpacingMm: 8,
  noteLabel: '',
  showItemDividers: true,
  itemSpacingRem: 1.0,
  textLineHeight: 1.45,
  includeInTeil1: false,
  includeInTeil2: false,
  includeInTeil3: false,
  watermarkText: '',
  passMarkPoints: 9,
};

export interface ExamStyleConfig {
  fontFamily: 'Source Sans 3' | 'Open Sans' | 'Merriweather' | 'Arial' | 'Georgia';
  baseFontSizePt: number; // 9 - 14
  lineHeight: number; // 1.2 - 2.0
  headerBarColor: string;
  headerTextColor: string;
  accentColor: string;
  marginPreset: 'normal' | 'narrow' | 'wide';
  spaceLines?: SpaceLineConfig;
}

export interface ExamModel {
  id: string;
  examNumber: number; // 1 to 10
  title: string;
  theme: string;
  status: 'Draft' | 'Ready' | 'Exported';
  updatedAt: string;
  styleConfig: ExamStyleConfig;
  candidateInfo: {
    institution: string;
    city: string;
    examType: 'Erwachsene' | 'Jugendliche';
    centerCode: string;
    proctorName?: string;
    testDate?: string;
    roomNumber?: string;
    proctorNotes?: string;
  };
  // Teil 1 (Items 1-5): Two short emails/notes -> Richtig/Falsch
  teil1: {
    workTimeMinutes: number; // 8
    instruction: string;
    contextDescription: string;
    message1: Teil1Message;
    message2: Teil1Message;
    beispiel: {
      statement: string;
      answer: 'Richtig' | 'Falsch';
    };
    items: Teil1Item[]; // 1-5
  };
  // Teil 2 (Items 6-10): 5 everyday situations matching Option A vs Option B
  teil2: {
    workTimeMinutes: number; // 9
    instruction: string;
    contextDescription: string;
    beispiel: {
      situation: string;
      optionA: Teil2Option;
      optionB: Teil2Option;
      answer: 'a' | 'b';
    };
    situations: Teil2Situation[]; // 6-10
  };
  // Teil 3 (Items 11-15): 5 public signs/notices -> Richtig/Falsch
  teil3: {
    workTimeMinutes: number; // 8
    instruction: string;
    contextDescription: string;
    beispiel: {
      locationLabel: string;
      signTitle: string;
      signBody: string;
      statement: string;
      answer: 'Richtig' | 'Falsch';
    };
    items: Teil3SignItem[]; // 11-15
  };
}

export interface ScoreConversionRow {
  raw: number; // 0 to 15
  scaled: number; // 0 to 25
  percent: number; // 0 to 100
}

export type PreviewUiAlternative =
  | 'official-booklet'
  | 'split-screen'
  | 'digital-exam'
  | 'accessible-reader';
