import { ExamModel } from '../../types/lesenExam';

export interface ValidationIssue {
  type: 'error' | 'warning' | 'info';
  teil: number;
  message: string;
}

export interface ValidationReport {
  isValid: boolean;
  totalItems: number;
  errorCount: number;
  warningCount: number;
  issues: ValidationIssue[];
}

function countWords(str: string): number {
  if (!str) return 0;
  return str.trim().split(/\s+/).filter(Boolean).length;
}

export function validateExam(exam: ExamModel): ValidationReport {
  const issues: ValidationIssue[] = [];

  // 1. Teil 1: Two short emails/notes + Beispiel + 5 items (1-5) Richtig/Falsch
  const t1Count = exam.teil1?.items?.length || 0;
  if (t1Count !== 5) {
    issues.push({
      type: 'error',
      teil: 1,
      message: `Teil 1 muss genau 5 Aufgaben (1–5) haben (aktuell: ${t1Count}).`,
    });
  }
  if (!exam.teil1?.message1?.body || !exam.teil1?.message2?.body) {
    issues.push({
      type: 'error',
      teil: 1,
      message: 'Teil 1 benötigt zwei kurze E-Mails oder Nachrichten (Text 1 & Text 2).',
    });
  }
  if (!exam.teil1?.beispiel?.statement) {
    issues.push({
      type: 'error',
      teil: 1,
      message: 'Teil 1 fehlt das Beispiel (0).',
    });
  }
  const t1Words = countWords(exam.teil1?.message1?.body || '') + countWords(exam.teil1?.message2?.body || '');
  if (t1Words < 60 || t1Words > 240) {
    issues.push({
      type: 'warning',
      teil: 1,
      message: `Gesamtwortzahl in Teil 1 (${t1Words} Wörter) weicht vom A1-Richtbereich (80–180 Wörter für beide Texte) ab.`,
    });
  }

  // 2. Teil 2: 5 everyday situations (6-10) + Beispiel, each matching Option A or Option B
  const t2Count = exam.teil2?.situations?.length || 0;
  if (t2Count !== 5) {
    issues.push({
      type: 'error',
      teil: 2,
      message: `Teil 2 muss genau 5 Situationen (6–10) haben (aktuell: ${t2Count}).`,
    });
  }
  if (!exam.teil2?.beispiel?.situation || !exam.teil2?.beispiel?.optionA?.body || !exam.teil2?.beispiel?.optionB?.body) {
    issues.push({
      type: 'error',
      teil: 2,
      message: 'Teil 2 fehlt das vollständige Beispiel (0) mit Option A und B.',
    });
  }
  (exam.teil2?.situations || []).forEach((s) => {
    if (!s.optionA?.body || !s.optionB?.body) {
      issues.push({
        type: 'error',
        teil: 2,
        message: `Aufgabe ${s.number}: Sowohl Option A als auch Option B müssen Text enthalten.`,
      });
    }
    if (s.correctAnswer !== 'a' && s.correctAnswer !== 'b') {
      issues.push({
        type: 'error',
        teil: 2,
        message: `Aufgabe ${s.number}: Lösung muss "a" oder "b" sein.`,
      });
    }
  });

  // 3. Teil 3: 5 public signs/notices (11-15) + Beispiel -> Richtig/Falsch
  const t3Count = exam.teil3?.items?.length || 0;
  if (t3Count !== 5) {
    issues.push({
      type: 'error',
      teil: 3,
      message: `Teil 3 muss genau 5 Schilder/Hinweise (11–15) haben (aktuell: ${t3Count}).`,
    });
  }
  if (!exam.teil3?.beispiel?.signBody || !exam.teil3?.beispiel?.statement) {
    issues.push({
      type: 'error',
      teil: 3,
      message: 'Teil 3 fehlt das vollständige Beispiel (0).',
    });
  }
  (exam.teil3?.items || []).forEach((it) => {
    if (!it.signBody || !it.statement) {
      issues.push({
        type: 'error',
        teil: 3,
        message: `Aufgabe ${it.number}: Schildtext oder Aussage fehlt.`,
      });
    }
  });

  const totalItems = t1Count + t2Count + t3Count;
  if (totalItems !== 15) {
    issues.push({
      type: 'error',
      teil: 0,
      message: `Gesamtanzahl Aufgaben muss exakt 15 betragen (aktuell: ${totalItems}).`,
    });
  }

  const errorCount = issues.filter((i) => i.type === 'error').length;
  const warningCount = issues.filter((i) => i.type === 'warning').length;

  return {
    isValid: errorCount === 0,
    totalItems,
    errorCount,
    warningCount,
    issues,
  };
}
