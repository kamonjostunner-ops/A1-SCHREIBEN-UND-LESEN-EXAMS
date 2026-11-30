export type Language = 'de' | 'en';
export type LanguageMode = 'de' | 'en_ui' | 'en_full';

export type Theme = 'goethe' | 'emerald' | 'slate' | 'sepia';

export type FontSize = 'sm' | 'base' | 'lg' | 'xl';
export type LineSpacing = 'compact' | 'normal' | 'relaxed' | 'loose';
export type TextAlignment = 'left' | 'justify';
export type FontFamily = 'sans' | 'serif' | 'mono';

export type AppView =
  | 'exam'
  | 'questions'
  | 'answersheet'
  | 'rubric'
  | 'answers'
  | 'practice'
  | 'settings'
  | 'download'
  | 'calculator'
  | 'analytics';

export interface CandidateDetails {
  lastName: string;
  firstName: string;
  birthDate: string;
  ptnNumber: string;
  institution: string;
  city: string;
  examDate: string;
  signature: string;
}

export interface Teil1FormField {
  number: number; // 1 to 5
  label: string;
  hint?: string;
}

export interface Teil1FormTask {
  title: string;
  timeMinutes: number; // ~8
  maxBaseMarks: number; // 5
  formTitle: string;
  formSubtitle?: string;
  scenario: string;
  exampleField: {
    label: string;
    value: string;
  };
  fields: Teil1FormField[]; // 5 numbered fields (1-5)
  promptNotes: string;
}

export interface Teil2LetterTask {
  title: string;
  timeMinutes: number; // ~12
  maxBaseMarks: number; // 10
  wordCountTarget: number; // 30
  recipient: string;
  register: 'informell' | 'formell';
  scenario: string;
  bullets: [string, string, string];
  promptNotes: string;
}

export interface WritingTaskSet {
  teil1: Teil1FormTask;
  teil2: Teil2LetterTask;
}

export interface ModelAnswerTeil1 {
  formValues: Record<number, string>; // keys 1..5
  keyPhrases: string[];
  examinerNotes: {
    de: string;
    en: string;
  };
}

export interface ModelAnswerTeil2 {
  subjectOrHeader?: string;
  text: string;
  wordCount: number;
  keyPhrases: string[];
  examinerNotes: {
    de: string;
    en: string;
  };
}

export interface ModelAnswerSet {
  teil1: ModelAnswerTeil1;
  teil2: ModelAnswerTeil2;
}

export interface ExamSet {
  id: number;
  code: string; // e.g. 'A1-EXAM-01'
  title: {
    de: string;
    en: string;
  };
  themeCategory: {
    de: string;
    en: string;
  };
  overview: {
    de: string;
    en: string;
  };
  tasks: WritingTaskSet;
  modelAnswers: ModelAnswerSet;
}

export type PointScore3 = 3 | 1.5 | 0;
export type CommDesignScore1 = 1 | 0.5 | 0;
export type ScoreBand = 'A' | 'B' | 'C';

export interface Teil1FormScore {
  field1: boolean;
  field2: boolean;
  field3: boolean;
  field4: boolean;
  field5: boolean;
  comment: string;
}

export interface Teil2LetterScore {
  point1: PointScore3;
  point2: PointScore3;
  point3: PointScore3;
  commDesign: CommDesignScore1;
  comment: string;
}

export interface OverallAssessment {
  candidate: CandidateDetails;
  teil1: Teil1FormScore;
  teil2: Teil2LetterScore;
  evaluatorName: string;
  evaluatorNumber: string;
  evaluationDate: string;
}

export interface ReadabilitySettings {
  fontSize: FontSize;
  lineSpacing: LineSpacing;
  textAlign: TextAlignment;
  fontFamily: FontFamily;
  showRuledLines: boolean;
  showWordCounter: boolean;
}

export interface CandidateAnswers {
  teil1Form: Record<number, string>; // fields 1..5
  teil2Text: string;
}

export type AnswerSheetMode = 'blank' | 'interactive' | 'model';
