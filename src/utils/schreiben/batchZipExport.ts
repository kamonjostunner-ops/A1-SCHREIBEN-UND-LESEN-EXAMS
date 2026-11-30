import JSZip from 'jszip';
import { CandidateDetails, ExamSet } from '../../types/schreibenExam';
import {
  buildNativeExamPdfDoc,
  buildNativeOfficialAnswerSheetPdfDoc,
  buildNativeAnswersPdfDoc,
  buildNativeScoringGuidePdfDoc,
  buildNativeAllSetsCompendiumPdfDoc
} from './pdfGenerator';
import {
  exportSchreibenExamToDocx,
  exportSchreibenModelAnswersToDocx,
  exportSchreibenSummaryText
} from './docxExport';
import { downloadBlob } from './fileDownloader';

export type BatchExportType =
  | 'complete-all'       // All 10 sets (PDFs, DOCX, Answer sheets, Model answers, Master compendium)
  | 'exam-pdfs-only'     // 10 Official Exam Question Booklets (PDF)
  | 'answer-sheets-only' // 10 Official Blank Answer Sheet Booklets (PDF)
  | 'model-answers-only' // 10 Official Model Answers (PDF)
  | 'docx-only'          // 10 Editable Microsoft Word (.docx) Exam Booklets
  | 'model-docx-only';   // 10 Model Answers in Word (.docx) format

export interface BatchExportOptions {
  type?: BatchExportType;
  candidate?: CandidateDetails;
  onProgress?: (current: number, total: number, statusText: string) => void;
}

/**
 * Universal Batch Downloader for the 10 sets of A1 Schreiben Exams.
 * Bundles Goethe Start Deutsch 1 / telc A1 examination materials into organized ZIP archives.
 */
export async function exportSchreibenBatchZip(
  allSets: ExamSet[],
  options: BatchExportOptions = {}
): Promise<void> {
  const {
    type = 'complete-all',
    candidate,
    onProgress
  } = options;

  const zip = new JSZip();
  const total = allSets.length;

  if (type === 'exam-pdfs-only') {
    for (let i = 0; i < total; i++) {
      const set = allSets[i];
      const num = String(set.id).padStart(2, '0');
      onProgress?.(i + 1, total, `Erstelle Aufgabenheft ${num} / ${total} (PDF)...`);

      const doc = buildNativeExamPdfDoc(set, candidate, 'de');
      const blob = doc.output('blob');
      zip.file(`Goethe_A1_Schreiben_Satz_${num}_${set.code}_Aufgabenheft.pdf`, blob);
    }

    onProgress?.(total, total, 'Komprimiere 10 Aufgabenhefte (ZIP)...');
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(zipBlob, 'Goethe_A1_Schreiben_10_Aufgabenhefte_PDF.zip');
    return;
  }

  if (type === 'answer-sheets-only') {
    for (let i = 0; i < total; i++) {
      const set = allSets[i];
      const num = String(set.id).padStart(2, '0');
      onProgress?.(i + 1, total, `Erstelle Antwortbogen ${num} / ${total} (Blanko-PDF)...`);

      const doc = buildNativeOfficialAnswerSheetPdfDoc(set, candidate, undefined, true, 'de');
      const blob = doc.output('blob');
      zip.file(`Goethe_A1_Schreiben_Satz_${num}_${set.code}_Antwortbogen_Blanko.pdf`, blob);
    }

    onProgress?.(total, total, 'Komprimiere 10 Antwortbögen (ZIP)...');
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(zipBlob, 'Goethe_A1_Schreiben_10_Antwortboegen_Blanko_PDF.zip');
    return;
  }

  if (type === 'model-answers-only') {
    for (let i = 0; i < total; i++) {
      const set = allSets[i];
      const num = String(set.id).padStart(2, '0');
      onProgress?.(i + 1, total, `Erstelle Musterlösung ${num} / ${total} (PDF)...`);

      const doc = buildNativeAnswersPdfDoc(set, 'de');
      const blob = doc.output('blob');
      zip.file(`Goethe_A1_Schreiben_Satz_${num}_${set.code}_Musterloesungen.pdf`, blob);
    }

    onProgress?.(total, total, 'Komprimiere 10 Musterlösungen (ZIP)...');
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(zipBlob, 'Goethe_A1_Schreiben_10_Musterloesungen_PDF.zip');
    return;
  }

  if (type === 'docx-only') {
    for (let i = 0; i < total; i++) {
      const set = allSets[i];
      const num = String(set.id).padStart(2, '0');
      onProgress?.(i + 1, total, `Erstelle Word-Datei ${num} / ${total} (DOCX)...`);

      const docxBlob = await exportSchreibenExamToDocx(set, candidate);
      zip.file(`Goethe_A1_Schreiben_Satz_${num}_${set.code}.docx`, docxBlob);
    }

    onProgress?.(total, total, 'Komprimiere 10 Word-Dateien (ZIP)...');
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(zipBlob, 'Goethe_A1_Schreiben_10_Word_DOCX_Dateien.zip');
    return;
  }

  if (type === 'model-docx-only') {
    for (let i = 0; i < total; i++) {
      const set = allSets[i];
      const num = String(set.id).padStart(2, '0');
      onProgress?.(i + 1, total, `Erstelle Word-Musterlösung ${num} / ${total} (DOCX)...`);

      const docxBlob = await exportSchreibenModelAnswersToDocx(set);
      zip.file(`Goethe_A1_Schreiben_Satz_${num}_${set.code}_Musterloesungen.docx`, docxBlob);
    }

    onProgress?.(total, total, 'Komprimiere 10 Word-Musterlösungen (ZIP)...');
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(zipBlob, 'Goethe_A1_Schreiben_10_Word_Musterloesungen_DOCX.zip');
    return;
  }

  // =========================================================================
  // DEFAULT: 'complete-all' (Full Master Archive with all formats)
  // =========================================================================
  const folderExamsPdf = zip.folder('01_Aufgabenhefte_PDF');
  const folderAnswersPdf = zip.folder('02_Antwortboegen_Blanko_PDF');
  const folderModelPdf = zip.folder('03_Musterloesungen_PDF');
  const folderExamsDocx = zip.folder('04_Word_DOCX_Klausuren');
  const folderModelDocx = zip.folder('05_Word_DOCX_Musterloesungen');
  const folderTxt = zip.folder('06_Textuebersichten_TXT');

  for (let i = 0; i < total; i++) {
    const set = allSets[i];
    const num = String(set.id).padStart(2, '0');
    onProgress?.(i + 1, total, `Generiere Prüfungssatz ${num} / ${total} (PDF & DOCX)...`);

    const examPdfDoc = buildNativeExamPdfDoc(set, candidate, 'de');
    folderExamsPdf?.file(`Goethe_A1_Schreiben_Satz_${num}_${set.code}_Aufgabenheft.pdf`, examPdfDoc.output('blob'));

    const answerSheetDoc = buildNativeOfficialAnswerSheetPdfDoc(set, candidate, undefined, true, 'de');
    folderAnswersPdf?.file(`Goethe_A1_Schreiben_Satz_${num}_${set.code}_Antwortbogen_Blanko.pdf`, answerSheetDoc.output('blob'));

    const modelAnswersDoc = buildNativeAnswersPdfDoc(set, 'de');
    folderModelPdf?.file(`Goethe_A1_Schreiben_Satz_${num}_${set.code}_Musterloesungen.pdf`, modelAnswersDoc.output('blob'));

    const examDocxBlob = await exportSchreibenExamToDocx(set, candidate);
    folderExamsDocx?.file(`Goethe_A1_Schreiben_Satz_${num}_${set.code}.docx`, examDocxBlob);

    const modelDocxBlob = await exportSchreibenModelAnswersToDocx(set);
    folderModelDocx?.file(`Goethe_A1_Schreiben_Satz_${num}_${set.code}_Musterloesungen.docx`, modelDocxBlob);

    folderTxt?.file(`Goethe_A1_Schreiben_Satz_${num}_${set.code}_Uebersicht.txt`, exportSchreibenSummaryText(set));
  }

  onProgress?.(total, total, 'Füge Gesamtkompendium & Bewertungsraster hinzu...');

  const compendiumDoc = buildNativeAllSetsCompendiumPdfDoc(allSets, 'de');
  zip.file('Goethe_telc_A1_Schreiben_Gesamtkompendium_10_Saetze.pdf', compendiumDoc.output('blob'));

  const rubricDoc = buildNativeScoringGuidePdfDoc(candidate, 'de');
  zip.file('Goethe_telc_A1_Schreiben_Offizielles_Bewertungsraster.pdf', rubricDoc.output('blob'));

  const readme = `================================================================================
GOETHE-ZERTIFIKAT A1 (START DEUTSCH 1) / TELC DEUTSCH A1 • MODUL SCHREIBEN
OFFIZIELLES BATCH-KOMPLETTPAKET: 10 PRÜFUNGSSÄTZE (SATZ 01 BIS 10)
================================================================================

Dieses Archiv enthält alle 10 vollständigen Modellsätze für das Modul Schreiben
gemäß den Prüfungsbestimmungen von Start Deutsch 1 / telc Deutsch A1 (CEFR A1).

STRUKTUR DES ARCHIVS:
--------------------------------------------------------------------------------
📁 01_Aufgabenhefte_PDF/
   10 druckfertige Aufgabenhefte (DIN A4 Vektorqualität) mit Deckblatt,
   Teil 1 (Formular ausfüllen, 5 Felder) und Teil 2 (Kurze E-Mail, ca. 30 Wörter).

📁 02_Antwortboegen_Blanko_PDF/
   10 offizielle Blanko-Antwortbögen zum handschriftlichen Üben mit Kugelschreiber
   unter realen Prüfungsbedingungen.

📁 03_Musterloesungen_PDF/
   10 didaktische Musterlösungshefte (15/15 Rohpunkte = 25/25 Punkte)
   mit vollständiger englischer Übersetzung, DE/EN-Analyse & Erfolgstipps.

📁 04_Word_DOCX_Klausuren/
   10 vollständig editierbare Microsoft Word-Dateien der Prüfungssätze.

📁 05_Word_DOCX_Musterloesungen/
   10 formatierte Word-Dokumente mit Musterlösungen, englischen Übersetzungen
   und A1-Redemitteln.

📁 06_Textuebersichten_TXT/
   10 strukturierte Textübersichten aller Szenarien, Felder und Leitpunkte.

📄 Goethe_telc_A1_Schreiben_Gesamtkompendium_10_Saetze.pdf
   Gesamthandbuch mit allen 10 Sätzen.

📄 Goethe_telc_A1_Schreiben_Offizielles_Bewertungsraster.pdf
   Das offizielle A1-Bewertungsraster (Teil 1: 5 Rohpunkte, Teil 2: 10 Rohpunkte -> 25 P.).

REGLEMENT & ZEITVORGABEN:
- Gesamtarbeitszeit: 20 Minuten (Teil 1 Formular: ca. 8 Min., Teil 2 E-Mail: ca. 12 Min.)
- Rohpunkte: 15 Rohpunkte (Teil 1: 5 P. [5 × 1], Teil 2: 10 P. [3 × 3 + 1 Gestaltung])
- Umrechnung auf A1-Prüfungsskala: max. 25 Punkte
- Bestehensgrenze: min. 9 von 15 Rohpunkten = 15 von 25 Punkten (60 %)
- Wörterbücher oder Mobiltelefone sind nicht gestattet.
================================================================================
`;
  zip.file('README_Pruefungshinweise.txt', readme);

  onProgress?.(total, total, 'Komprimiere komplettes ZIP-Masterarchiv...');
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  downloadBlob(zipBlob, 'Goethe_A1_Schreiben_10_Komplette_Uebungssaetze.zip');
}

/**
 * Downloads a single A1 exam set bundled with PDFs, DOCX, and text summary in a ZIP.
 */
export async function exportSingleSchreibenExamZip(
  examSet: ExamSet,
  candidate?: CandidateDetails,
  onProgress?: (percent: number, statusText: string) => void
): Promise<Blob> {
  const zip = new JSZip();
  const num = String(examSet.id).padStart(2, '0');

  onProgress?.(20, 'Erstelle Prüfungsheft (PDF)...');
  const examPdfDoc = buildNativeExamPdfDoc(examSet, candidate, 'de');
  zip.file(`Goethe_A1_Schreiben_Satz_${num}_Aufgabenheft.pdf`, examPdfDoc.output('blob'));

  onProgress?.(40, 'Erstelle Blanko-Antwortbogen (PDF)...');
  const answerSheetDoc = buildNativeOfficialAnswerSheetPdfDoc(examSet, candidate, undefined, true, 'de');
  zip.file(`Goethe_A1_Schreiben_Satz_${num}_Antwortbogen_Blanko.pdf`, answerSheetDoc.output('blob'));

  onProgress?.(60, 'Erstelle Musterlösung (PDF)...');
  const modelDoc = buildNativeAnswersPdfDoc(examSet, 'de');
  zip.file(`Goethe_A1_Schreiben_Satz_${num}_Musterloesungen.pdf`, modelDoc.output('blob'));

  onProgress?.(75, 'Erstelle Word-Aufgabenheft (DOCX)...');
  const docxBlob = await exportSchreibenExamToDocx(examSet, candidate);
  zip.file(`Goethe_A1_Schreiben_Satz_${num}_Aufgabenheft.docx`, docxBlob);

  onProgress?.(85, 'Erstelle Word-Musterlösung (DOCX)...');
  const modelDocxBlob = await exportSchreibenModelAnswersToDocx(examSet);
  zip.file(`Goethe_A1_Schreiben_Satz_${num}_Musterloesungen.docx`, modelDocxBlob);

  zip.file(`Goethe_A1_Schreiben_Satz_${num}_Uebersicht.txt`, exportSchreibenSummaryText(examSet));

  onProgress?.(95, 'Komprimiere ZIP-Archiv...');
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  onProgress?.(100, 'Fertiggestellt!');
  return zipBlob;
}
