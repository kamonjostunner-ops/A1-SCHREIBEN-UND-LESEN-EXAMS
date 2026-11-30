import JSZip from 'jszip';
import { ExamModel } from '../../types/lesenExam';
import {
  exportExamToDocx,
  exportBlankAnswerSheetToDocx,
  exportAnswerKeyToDocx,
} from './docxExport';
import {
  generateLesenCandidatePdfBlob,
  generateLesenBlankAnswerSheetPdfBlob,
  generateLesenSolutionsPdfBlob,
  generateLesenCompendiumPdfBlob,
} from './nativePdfExport';
import { downloadBlob } from './pdfExport';
import { OFFICIAL_A1_CONVERSION_TABLE } from './scoreConversion';

export type LesenBatchExportType =
  | 'complete-all'
  | 'candidate-pdfs-only'
  | 'answer-sheets-only'
  | 'solutions-pdfs-only'
  | 'docx-only'
  | 'compendium-only';

export function generateExamSummaryText(exam: ExamModel): string {
  const numStr = String(exam.examNumber).padStart(2, '0');
  const lines: string[] = [];

  lines.push('================================================================================');
  lines.push(`GOETHE-ZERTIFIKAT A1 (START DEUTSCH 1) / TELC A1 · MODELLSATZ ${numStr}`);
  lines.push('MODUL LESEN (25 MINUTEN • 3 TEILE • 15 AUFGABEN • 25 ERGEBNISPUNKTE)');
  lines.push('Nachname, Vorname: __________________________   Institution / Ort: ________________________');
  lines.push('================================================================================\n');

  // TEIL 1
  lines.push('--- TEIL 1: KURZE E-MAILS / NACHRICHTEN (Aufgaben 1–5 | 5 Rohpunkte | ca. 8 Min.) ---');
  lines.push(`Anweisung: ${exam.teil1.instruction}\n`);
  lines.push(`[${exam.teil1.message1.label}] Von: ${exam.teil1.message1.sender} | Betreff: ${exam.teil1.message1.subject}`);
  lines.push(exam.teil1.message1.greeting);
  lines.push(exam.teil1.message1.body);
  lines.push(`${exam.teil1.message1.signoff}\n`);

  lines.push(`[${exam.teil1.message2.label}] Von: ${exam.teil1.message2.sender} | Betreff: ${exam.teil1.message2.subject}`);
  lines.push(exam.teil1.message2.greeting);
  lines.push(exam.teil1.message2.body);
  lines.push(`${exam.teil1.message2.signoff}\n`);

  lines.push('Aufgaben (Richtig / Falsch):');
  lines.push(`[0] Beispiel: ${exam.teil1.beispiel.statement} --> ${exam.teil1.beispiel.answer}`);
  exam.teil1.items.forEach((item) => {
    lines.push(`[${item.number}] ${item.statement} --> Lösung: ${item.correctAnswer}`);
  });
  lines.push('\n');

  // TEIL 2
  lines.push('--- TEIL 2: ALLTAGSSITUATIONEN & ANZEIGEN (Aufgaben 6–10 | 5 Rohpunkte | ca. 9 Min.) ---');
  lines.push(`Anweisung: ${exam.teil2.instruction}\n`);
  lines.push(`[0] Beispiel: ${exam.teil2.beispiel.situation}`);
  lines.push(`    a) ${exam.teil2.beispiel.optionA.title} (${exam.teil2.beispiel.optionA.headerOrUrl}): ${exam.teil2.beispiel.optionA.body}`);
  lines.push(`    b) ${exam.teil2.beispiel.optionB.title} (${exam.teil2.beispiel.optionB.headerOrUrl}): ${exam.teil2.beispiel.optionB.body}`);
  lines.push(`    --> Lösung: ${exam.teil2.beispiel.answer}\n`);

  exam.teil2.situations.forEach((sit) => {
    lines.push(`[${sit.number}] ${sit.situation}`);
    lines.push(`    a) ${sit.optionA.title} (${sit.optionA.headerOrUrl}): ${sit.optionA.body}`);
    lines.push(`    b) ${sit.optionB.title} (${sit.optionB.headerOrUrl}): ${sit.optionB.body}`);
    lines.push(`    --> Richtige Lösung: ${sit.correctAnswer}\n`);
  });

  // TEIL 3
  lines.push('--- TEIL 3: ÖFFENTLICHE SCHILDER & HINWEISE (Aufgaben 11–15 | 5 Rohpunkte | ca. 8 Min.) ---');
  lines.push(`Anweisung: ${exam.teil3.instruction}\n`);
  lines.push(`[0] Beispiel [${exam.teil3.beispiel.locationLabel}] ${exam.teil3.beispiel.signTitle}: "${exam.teil3.beispiel.signBody.replace(/\n/g, ' ')}"`);
  lines.push(`    Aussage: ${exam.teil3.beispiel.statement} --> Lösung: ${exam.teil3.beispiel.answer}\n`);
  exam.teil3.items.forEach((it) => {
    lines.push(`[${it.number}] [${it.locationLabel}] ${it.signTitle}: "${it.signBody.replace(/\n/g, ' ')}"`);
    lines.push(`    Aussage: ${it.statement} --> Lösung: ${it.correctAnswer}\n`);
  });

  // OFFIZIELLER LÖSUNGSSCHLÜSSEL
  lines.push('================================================================================');
  lines.push('OFFIZIELLER GESAMTLÖSUNGSSCHLÜSSEL (1–15)');
  lines.push('================================================================================');
  lines.push('Teil 1 (1–5):');
  exam.teil1.items.forEach((it) => lines.push(`  Aufgabe ${it.number}: ${it.correctAnswer}`));
  lines.push('Teil 2 (6–10):');
  exam.teil2.situations.forEach((it) => lines.push(`  Aufgabe ${it.number}: ${it.correctAnswer}`));
  lines.push('Teil 3 (11–15):');
  exam.teil3.items.forEach((it) => lines.push(`  Aufgabe ${it.number}: ${it.correctAnswer}`));

  lines.push('\n================================================================================');
  lines.push('OFFIZIELLE NOTENUMRECHNUNGSTABELLE (15 Rohpunkte -> 25 Ergebnispunkte)');
  lines.push('Passmarke: mind. 60 % (mind. 9 / 15 Rohpunkte = 15,0 / 25 Ergebnispunkte)');
  lines.push('================================================================================');
  OFFICIAL_A1_CONVERSION_TABLE.forEach((row) => {
    lines.push(
      `  ${String(row.raw).padStart(2, ' ')} Rohpunkte = ${String(row.scaled).padStart(4, ' ')} / 25 Punkten (${row.percent}%) ${row.raw >= 9 ? '[BESTANDEN]' : '[NICHT BESTANDEN]'}`
    );
  });

  return lines.join('\n');
}

export function generateExamMarkdown(exam: ExamModel): string {
  const numStr = String(exam.examNumber).padStart(2, '0');
  const md: string[] = [];

  md.push(`# Goethe-Zertifikat A1 / telc A1 · Modul Lesen · Modellsatz ${numStr}`);
  md.push(`**Nachname, Vorname:** ________________________  |  **Institution / Ort:** ________________________  `);
  md.push(`**Arbeitszeit:** 25 Minuten · **Umfang:** 3 Teile, 15 Aufgaben (max. 25 Punkte)\n`);
  md.push('---\n');

  md.push(`## Teil 1 (Aufgaben 1–5 · ca. ${exam.teil1.workTimeMinutes} Min.)`);
  md.push(`> *${exam.teil1.instruction}*\n`);
  md.push(`### ${exam.teil1.message1.label} — ${exam.teil1.message1.subject}`);
  md.push(`**${exam.teil1.message1.greeting}** ${exam.teil1.message1.body} *(${exam.teil1.message1.sender})*\n`);
  md.push(`### ${exam.teil1.message2.label} — ${exam.teil1.message2.subject}`);
  md.push(`**${exam.teil1.message2.greeting}** ${exam.teil1.message2.body} *(${exam.teil1.message2.sender})*\n`);
  md.push('| Nr. | Aussage | Lösung |');
  md.push('|---:|---|---|');
  md.push(`| 0 (Bsp.) | ${exam.teil1.beispiel.statement} | **${exam.teil1.beispiel.answer}** |`);
  exam.teil1.items.forEach((it) => {
    md.push(`| ${it.number} | ${it.statement} | **${it.correctAnswer}** |`);
  });

  md.push(`\n---\n\n## Teil 2 (Aufgaben 6–10 · ca. ${exam.teil2.workTimeMinutes} Min.)`);
  md.push(`> *${exam.teil2.instruction}*\n`);
  md.push(`- **0 (Beispiel):** ${exam.teil2.beispiel.situation} -> **${exam.teil2.beispiel.answer}**`);
  exam.teil2.situations.forEach((sit) => {
    md.push(`- **${sit.number}. ${sit.situation}**`);
    md.push(`  - a) **${sit.optionA.title}** (*${sit.optionA.headerOrUrl}*): ${sit.optionA.body}`);
    md.push(`  - b) **${sit.optionB.title}** (*${sit.optionB.headerOrUrl}*): ${sit.optionB.body}`);
    md.push(`  - *Lösung: **${sit.correctAnswer}***`);
  });

  md.push(`\n---\n\n## Teil 3 (Aufgaben 11–15 · ca. ${exam.teil3.workTimeMinutes} Min.)`);
  md.push(`> *${exam.teil3.instruction}*\n`);
  md.push('| Nr. | Schild / Hinweis | Aussage | Lösung |');
  md.push('|---:|---|---|---|');
  md.push(
    `| 0 (Bsp.) | **${exam.teil3.beispiel.signTitle}**: ${exam.teil3.beispiel.signBody.replace(/\n/g, ' ')} | ${exam.teil3.beispiel.statement} | **${exam.teil3.beispiel.answer}** |`
  );
  exam.teil3.items.forEach((it) => {
    md.push(
      `| ${it.number} | **${it.signTitle}** (${it.locationLabel}): ${it.signBody.replace(/\n/g, ' ')} | ${it.statement} | **${it.correctAnswer}** |`
    );
  });

  return md.join('\n');
}

function buildMasterSolutionsText(exams: ExamModel[]): string {
  const lines: string[] = [
    '================================================================================',
    `GOETHE-ZERTIFIKAT A1 · MODUL LESEN · GESAMTLÖSUNGSSCHLÜSSEL (${exams.length} SÄTZE)`,
    '================================================================================\n',
  ];

  exams.forEach((exam) => {
    const num = String(exam.examNumber).padStart(2, '0');
    lines.push(`SATZ ${num}: ${exam.title} (${exam.theme})`);
    lines.push('  Teil 1 (1–5):   ' + exam.teil1.items.map((i) => `${i.number}=${i.correctAnswer}`).join(' | '));
    lines.push('  Teil 2 (6–10):  ' + exam.teil2.situations.map((i) => `${i.number}=${i.correctAnswer}`).join(' | '));
    lines.push('  Teil 3 (11–15): ' + exam.teil3.items.map((i) => `${i.number}=${i.correctAnswer}`).join(' | '));
    lines.push('--------------------------------------------------------------------------------');
  });

  return lines.join('\n');
}

export async function exportSingleExamZip(
  exam: ExamModel,
  candidatePdfBlob?: Blob | null,
  solutionsPdfBlob?: Blob | null,
  onProgress?: (percent: number, statusText: string) => void
): Promise<Blob> {
  const numStr = String(exam.examNumber).padStart(2, '0');
  const zip = new JSZip();

  onProgress?.(10, `Erstelle A1 Kandidatenheft Satz ${numStr} (PDF)...`);
  const candPdf = candidatePdfBlob || generateLesenCandidatePdfBlob(exam);
  zip.file(`a1_lesen_satz_${numStr}_kandidatenheft.pdf`, candPdf);

  onProgress?.(25, `Erstelle Blanko-Antwortbogen Satz ${numStr} (PDF)...`);
  const blankPdf = generateLesenBlankAnswerSheetPdfBlob(exam);
  zip.file(`a1_lesen_satz_${numStr}_antwortbogen_blanko.pdf`, blankPdf);

  onProgress?.(40, `Erstelle Lösungsbogen Satz ${numStr} (PDF)...`);
  const solPdf = solutionsPdfBlob || generateLesenSolutionsPdfBlob(exam);
  zip.file(`a1_lesen_satz_${numStr}_loesungen.pdf`, solPdf);

  onProgress?.(55, `Erstelle Word-Dokumente (.docx) für Satz ${numStr}...`);
  const examDocxBlob = await exportExamToDocx(exam);
  zip.file(`a1_lesen_satz_${numStr}_kandidatenheft.docx`, examDocxBlob);

  const blankDocxBlob = await exportBlankAnswerSheetToDocx(exam);
  zip.file(`a1_lesen_satz_${numStr}_antwortbogen_blanko.docx`, blankDocxBlob);

  const solDocxBlob = await exportAnswerKeyToDocx(exam);
  zip.file(`a1_lesen_satz_${numStr}_loesungen.docx`, solDocxBlob);

  onProgress?.(85, 'Erstelle Text-, Markdown- & JSON-Daten...');
  zip.file(`a1_lesen_satz_${numStr}_uebersicht.txt`, generateExamSummaryText(exam));
  zip.file(`a1_lesen_satz_${numStr}_aufbereitung.md`, generateExamMarkdown(exam));
  zip.file(`a1_lesen_satz_${numStr}_daten.json`, JSON.stringify(exam, null, 2));

  onProgress?.(95, 'Komprimiere ZIP-Archiv...');
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  onProgress?.(100, 'Fertiggestellt!');
  return zipBlob;
}

export async function exportLesenBatchZip(
  exams: ExamModel[],
  options: {
    type: LesenBatchExportType;
    onProgress?: (current: number, total: number, statusText: string) => void;
  }
): Promise<void> {
  const { type, onProgress } = options;
  const total = exams.length;

  if (type === 'compendium-only') {
    onProgress?.(1, total, 'Erstelle 10-Sätze A1 Gesamtkompendium (PDF)...');
    const compBlob = generateLesenCompendiumPdfBlob(exams);
    downloadBlob(compBlob, `Goethe_A1_Lesen_Gesamtkompendium_${total}_Saetze.pdf`);
    onProgress?.(total, total, 'Gesamtkompendium heruntergeladen!');
    return;
  }

  const zip = new JSZip();

  if (type === 'complete-all') {
    const pdfExamDir = zip.folder('01_aufgabenhefte_pdf');
    const pdfBlankDir = zip.folder('02_antwortboegen_blanko_pdf');
    const pdfSolDir = zip.folder('03_loesungen_und_belege_pdf');
    const docxExamDir = zip.folder('04_word_aufgabenhefte_docx');
    const docxBlankDir = zip.folder('05_word_antwortboegen_docx');
    const docxSolDir = zip.folder('06_word_loesungen_docx');
    const txtMdDir = zip.folder('07_text_und_markdown');
    const jsonDir = zip.folder('08_json_rohdaten');

    for (let i = 0; i < total; i++) {
      const ex = exams[i];
      const num = String(ex.examNumber).padStart(2, '0');
      onProgress?.(i + 1, total, `Packe A1 Modellsatz ${num} von ${total}...`);

      pdfExamDir?.file(`a1_lesen_satz_${num}_kandidatenheft.pdf`, generateLesenCandidatePdfBlob(ex));
      pdfBlankDir?.file(`a1_lesen_satz_${num}_antwortbogen_blanko.pdf`, generateLesenBlankAnswerSheetPdfBlob(ex));
      pdfSolDir?.file(`a1_lesen_satz_${num}_loesungen.pdf`, generateLesenSolutionsPdfBlob(ex));

      docxExamDir?.file(`a1_lesen_satz_${num}_kandidatenheft.docx`, await exportExamToDocx(ex));
      docxBlankDir?.file(`a1_lesen_satz_${num}_antwortbogen_blanko.docx`, await exportBlankAnswerSheetToDocx(ex));
      docxSolDir?.file(`a1_lesen_satz_${num}_loesungen.docx`, await exportAnswerKeyToDocx(ex));

      txtMdDir?.file(`a1_lesen_satz_${num}_uebersicht.txt`, generateExamSummaryText(ex));
      txtMdDir?.file(`a1_lesen_satz_${num}_aufbereitung.md`, generateExamMarkdown(ex));
      jsonDir?.file(`a1_lesen_satz_${num}_daten.json`, JSON.stringify(ex, null, 2));
    }

    onProgress?.(total, total, 'Erstelle A1 Gesamtkompendium PDF & Master-Lösungsschlüssel...');
    zip.file('00_GESAMTLOESUNGSSCHLUESSEL_ALLE_SAETZE.txt', buildMasterSolutionsText(exams));
    zip.file(`00_GESAMTKOMPENDIUM_${total}_SAETZE.pdf`, generateLesenCompendiumPdfBlob(exams));
  } else if (type === 'candidate-pdfs-only') {
    for (let i = 0; i < total; i++) {
      const ex = exams[i];
      const num = String(ex.examNumber).padStart(2, '0');
      onProgress?.(i + 1, total, `Erstelle A1 PDF-Aufgabenheft ${num}/${total}...`);
      zip.file(`a1_lesen_satz_${num}_kandidatenheft.pdf`, generateLesenCandidatePdfBlob(ex));
    }
  } else if (type === 'answer-sheets-only') {
    for (let i = 0; i < total; i++) {
      const ex = exams[i];
      const num = String(ex.examNumber).padStart(2, '0');
      onProgress?.(i + 1, total, `Erstelle Blanko-Antwortbogen ${num}/${total}...`);
      zip.file(`a1_lesen_satz_${num}_antwortbogen_blanko.pdf`, generateLesenBlankAnswerSheetPdfBlob(ex));
    }
  } else if (type === 'solutions-pdfs-only') {
    for (let i = 0; i < total; i++) {
      const ex = exams[i];
      const num = String(ex.examNumber).padStart(2, '0');
      onProgress?.(i + 1, total, `Erstelle A1 Lösungsbogen ${num}/${total}...`);
      zip.file(`a1_lesen_satz_${num}_loesungen.pdf`, generateLesenSolutionsPdfBlob(ex));
    }
    zip.file('00_GESAMTLOESUNGSSCHLUESSEL.txt', buildMasterSolutionsText(exams));
  } else if (type === 'docx-only') {
    const examDir = zip.folder('aufgabenhefte_docx');
    const sheetDir = zip.folder('antwortboegen_docx');
    const solDir = zip.folder('loesungen_docx');
    for (let i = 0; i < total; i++) {
      const ex = exams[i];
      const num = String(ex.examNumber).padStart(2, '0');
      onProgress?.(i + 1, total, `Erstelle A1 Word-Dateien Satz ${num}/${total}...`);
      examDir?.file(`a1_lesen_satz_${num}_kandidatenheft.docx`, await exportExamToDocx(ex));
      sheetDir?.file(`a1_lesen_satz_${num}_antwortbogen_blanko.docx`, await exportBlankAnswerSheetToDocx(ex));
      solDir?.file(`a1_lesen_satz_${num}_loesungen.docx`, await exportAnswerKeyToDocx(ex));
    }
  }

  onProgress?.(total, total, 'Komprimiere ZIP-Archiv...');
  const zipBlob = await zip.generateAsync({ type: 'blob' });

  const fileSuffixMap: Record<Exclude<LesenBatchExportType, 'compendium-only'>, string> = {
    'complete-all': `Goethe_A1_Lesen_${total}_Komplette_Pruefungssaetze_ALLES`,
    'candidate-pdfs-only': `Goethe_A1_Lesen_${total}_Kandidatenhefte_PDF`,
    'answer-sheets-only': `Goethe_A1_Lesen_${total}_Antwortboegen_Blanko_PDF`,
    'solutions-pdfs-only': `Goethe_A1_Lesen_${total}_Loesungsboegen_PDF`,
    'docx-only': `Goethe_A1_Lesen_${total}_Word_Dokumente_DOCX`,
  };

  downloadBlob(zipBlob, `${fileSuffixMap[type]}.zip`);
}

export async function exportAllExamsZip(
  exams: ExamModel[],
  onProgress?: (current: number, total: number, statusText: string) => void
): Promise<void> {
  await exportLesenBatchZip(exams, { type: 'complete-all', onProgress });
}
