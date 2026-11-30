import jsPDF from 'jspdf';
import { CandidateDetails, CandidateAnswers, ExamSet, Language } from '../../types/schreibenExam';
import { teil1FormCriteria, teil2Criteria } from '../../data/schreiben/rubricCriteria';
import { translatedSchreibenSets } from '../../data/schreiben/translatedTasks';
import {
  HIGH_SCORE_TIPS,
  HIGH_SCORE_PHRASE_GROUPS,
  CRITERION_BAND_A_GUIDE,
  PROOFREADING_CHECKLIST,
} from '../../data/schreiben/highScoreTips';
import { modelAnswerTranslations } from '../../data/schreiben/modelAnswerTranslations';

function sanitizeText(text: string): string {
  if (!text) return '';
  return text
    .replace(/[„“"]/g, '"')
    .replace(/[‚‘’]/g, "'")
    .replace(/[–—]/g, '-')
    .replace(/…/g, '...')
    .replace(/[•]/g, '·')
    .replace(/[✓✔]/g, '[x]')
    .replace(/→/g, '->')
    .replace(/↔/g, '<->')
    .replace(/≥/g, '>=')
    .replace(/≤/g, '<=');
}

function drawCornerMarks(doc: jsPDF, pageWidth: number, pageHeight: number) {
  doc.setFillColor(15, 23, 42);
  doc.rect(6, 6, 3.5, 3.5, 'F');
  doc.rect(pageWidth - 9.5, 6, 3.5, 3.5, 'F');
  doc.rect(6, pageHeight - 9.5, 3.5, 3.5, 'F');
  doc.rect(pageWidth - 9.5, pageHeight - 9.5, 3.5, 3.5, 'F');
}

function drawOfficialHeader(
  doc: jsPDF,
  pageWidth: number,
  pageHeight: number,
  margin: number,
  contentWidth: number,
  _pageNumber: number,
  _totalPages: number,
  subTitleText?: string
) {
  drawCornerMarks(doc, pageWidth, pageHeight);

  doc.setTextColor(30, 58, 138);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('start deutsch 1', margin, margin + 4);

  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text('A1-AntBoSA · Modul Schreiben', margin, margin + 8);

  const centerPillWidth = contentWidth - 84;
  const centerPillX = margin + 42;
  doc.setFillColor(15, 23, 42);
  doc.rect(centerPillX, margin - 2, centerPillWidth, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('Goethe-Zertifikat A1 / telc A1 · Schreiben', centerPillX + 6, margin + 3.5);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('GOETHE / TELC', pageWidth - margin - 38, margin + 4);
  doc.setFontSize(7.5);
  doc.setTextColor(5, 150, 105);
  doc.text('ZERTIFIZIERT · CEFR A1', pageWidth - margin - 38, margin + 8);

  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.4);
  doc.line(margin, margin + 11, pageWidth - margin, margin + 11);

  if (subTitleText) {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(71, 85, 105);
    doc.text(sanitizeText(subTitleText), margin, margin + 16);
  }
}

function drawOfficialFooter(
  doc: jsPDF,
  pageWidth: number,
  pageHeight: number,
  margin: number,
  pageNumber: number,
  totalPages: number,
  examCode: string,
  note: string = ''
) {
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.line(margin, pageHeight - margin - 4, pageWidth - margin, pageHeight - margin - 4);

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Start Deutsch 1 · ${examCode}`, margin, pageHeight - margin);

  if (note) {
    doc.setFont('helvetica', 'italic');
    doc.text(sanitizeText(note), margin + 52, pageHeight - margin);
  }

  doc.setFont('helvetica', 'bold');
  doc.text(`Seite ${pageNumber} von ${totalPages}`, pageWidth - margin - 22, pageHeight - margin);
}

function drawRuledWritingArea(
  doc: jsPDF,
  _pageWidth: number,
  margin: number,
  contentWidth: number,
  startY: number,
  height: number,
  lineCount: number,
  startLineNum: number = 1,
  textContent?: string,
  startLineOffset: number = 0
) {
  const gutterWidth = 9;
  doc.setFillColor(255, 255, 255);
  doc.rect(margin, startY, contentWidth, height, 'F');
  doc.setFillColor(248, 250, 252);
  doc.rect(margin, startY, gutterWidth, height, 'F');

  const lineSpacing = height / lineCount;
  for (let i = 1; i <= lineCount; i++) {
    const lineY = startY + i * lineSpacing;
    if (i < lineCount) {
      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(0.25);
      doc.line(margin, lineY, margin + gutterWidth, lineY);
      doc.setDrawColor(148, 163, 184);
      doc.setLineWidth(0.32);
      doc.line(margin + gutterWidth, lineY, margin + contentWidth, lineY);
    }
    doc.setFontSize(6.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text(`${startLineNum + i - 1}`, margin + gutterWidth / 2, lineY - lineSpacing * 0.25, { align: 'center' });
  }

  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.42);
  doc.rect(margin, startY, contentWidth, height, 'S');
  doc.setLineWidth(0.38);
  doc.line(margin + gutterWidth, startY, margin + gutterWidth, startY + height);

  if (textContent && textContent.trim()) {
    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    const sanitized = sanitizeText(textContent);
    const writingWidth = contentWidth - gutterWidth - 6;
    const allLines = doc.splitTextToSize(sanitized, writingWidth);
    const visibleLines = allLines.slice(startLineOffset, startLineOffset + lineCount);
    visibleLines.forEach((line: string, idx: number) => {
      doc.text(line, margin + gutterWidth + 3, startY + (idx + 1) * lineSpacing - 1.5);
    });
  }
}

function drawFieldWithLine(
  doc: jsPDF,
  label: string,
  labelX: number,
  lineStartX: number,
  lineEndX: number,
  y: number,
  value: string = '',
  isBoldLabel: boolean = true
) {
  doc.setFont('helvetica', isBoldLabel ? 'bold' : 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(15, 23, 42);
  doc.text(sanitizeText(label), labelX, y);

  doc.setDrawColor(100, 116, 139);
  doc.setLineWidth(0.32);
  doc.line(lineStartX, y + 0.8, lineEndX, y + 0.8);

  if (value && value.trim()) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(15, 23, 42);
    doc.text(sanitizeText(value.trim()), lineStartX + 1.5, y);
  }
}

function drawBlankSquareBox(doc: jsPDF, x: number, y: number, size: number = 2.8) {
  doc.setDrawColor(30, 41, 59);
  doc.setLineWidth(0.32);
  doc.setFillColor(255, 255, 255);
  doc.rect(x, y - size + 0.4, size, size, 'FD');
}

function drawTeil1FormBox(
  doc: jsPDF,
  margin: number,
  contentWidth: number,
  startY: number,
  examSet: ExamSet,
  values?: Record<number, string>
): number {
  const rowH = 8.5;
  const headerH = 7;
  const totalH = headerH + rowH * 6;

  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.4);
  doc.setFillColor(255, 255, 255);
  doc.rect(margin, startY, contentWidth, totalH, 'FD');

  // Form Title Bar
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, startY, contentWidth, headerH, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.text(sanitizeText(examSet.tasks.teil1.formTitle), margin + 4, startY + 4.8);

  // Example Row (0)
  let ry = startY + headerH;
  doc.setFillColor(241, 245, 249);
  doc.rect(margin, ry, contentWidth, rowH, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  doc.setTextColor(71, 85, 105);
  doc.text('(0)', margin + 4, ry + 5.6);
  doc.text(sanitizeText(examSet.tasks.teil1.exampleField.label), margin + 14, ry + 5.6);
  doc.setFont('helvetica', 'bolditalic');
  doc.setTextColor(15, 23, 42);
  doc.text(sanitizeText(`${examSet.tasks.teil1.exampleField.value}  (Beispiel)`), margin + 76, ry + 5.6);

  // Numbered Fields (1-5)
  examSet.tasks.teil1.fields.forEach((field, idx) => {
    ry = startY + headerH + (idx + 1) * rowH;
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.25);
    doc.line(margin, ry, margin + contentWidth, ry);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(15, 23, 42);
    doc.text(`(${field.number})`, margin + 4, ry + 5.6);
    doc.text(sanitizeText(field.label), margin + 14, ry + 5.6);

    const entry = values?.[field.number]?.trim() || '';
    doc.setDrawColor(148, 163, 184);
    doc.line(margin + 76, ry + 6.5, margin + contentWidth - 4, ry + 6.5);
    if (entry) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(15, 23, 42);
      doc.text(sanitizeText(entry), margin + 78, ry + 5.5);
    }
  });

  return startY + totalH;
}

/**
 * 1. OFFICIAL A1 EXAM PAPER (AUFGABENHEFT - 3 PAGES)
 */
export function buildNativeExamPdfDoc(
  examSet: ExamSet,
  _candidate?: CandidateDetails,
  lang: Language = 'de'
): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  const totalPages = 3;

  // PAGE 1: COVER & RULES
  drawOfficialHeader(doc, pageWidth, pageHeight, margin, contentWidth, 1, totalPages, 'DECKBLATT · KANDIDATENBLÄTTER');

  let curY = margin + 22;
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, curY, contentWidth, 26, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('GOETHE-ZERTIFIKAT A1: START DEUTSCH 1 / TELC A1', margin + 6, curY + 10);
  doc.setFontSize(10.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(226, 232, 240);
  doc.text('MODUL SCHREIBEN · PRÜFUNGSUNTERLAGEN', margin + 6, curY + 17);
  doc.setFontSize(8.5);
  doc.setTextColor(249, 115, 22);
  doc.text(`Prüfungssatz ${examSet.id} · Kennung: ${examSet.code} · ${examSet.themeCategory['de'] || examSet.themeCategory[lang]}`, margin + 6, curY + 23);

  curY += 32;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.4);
  doc.rect(margin, curY, contentWidth, 42, 'FD');

  doc.setFillColor(248, 250, 252);
  doc.rect(margin, curY, contentWidth, 7, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text('ANGABEN ZUR PERSON DES PRÜFUNGSTEILNEHMERS:', margin + 3, curY + 5);

  const rightEdge = pageWidth - margin - 4;
  drawFieldWithLine(doc, 'Nachname:', margin + 4, margin + 20, margin + 66, curY + 14.5);
  drawFieldWithLine(doc, 'Vorname:', margin + 69, margin + 83, margin + 122, curY + 14.5);
  drawFieldWithLine(doc, 'Geburtsdatum:', margin + 125, margin + 146, rightEdge, curY + 14.5);

  drawFieldWithLine(doc, 'Prüfungszentrum:', margin + 4, margin + 30, margin + 91, curY + 23, '', false);
  drawFieldWithLine(doc, 'Ort:', margin + 94, margin + 101, margin + 126, curY + 23, '', false);
  drawFieldWithLine(doc, 'PTN-Nummer:', margin + 129, margin + 148, rightEdge, curY + 23, '', false);

  drawFieldWithLine(doc, 'Prüfungsdatum:', margin + 4, margin + 26, margin + 64, curY + 31.5, '', false);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text('Status:', margin + 68, curY + 31.5);
  drawBlankSquareBox(doc, margin + 79, curY + 31.5, 2.7);
  doc.text('Erwachsene', margin + 83, curY + 31.5);
  drawBlankSquareBox(doc, margin + 101, curY + 31.5, 2.7);
  doc.text('Jugendliche', margin + 105, curY + 31.5);
  drawFieldWithLine(doc, 'Prüfungssatz:', margin + 129, margin + 148, rightEdge, curY + 31.5, '', false);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(71, 85, 105);
  doc.text('Unterschrift:', margin + 4, curY + 39);
  doc.setDrawColor(100, 116, 139);
  doc.line(margin + 24, curY + 39.8, rightEdge, curY + 39.8);

  curY += 48;
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.4);
  doc.rect(margin, curY, contentWidth, 64);
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, curY, contentWidth, 7, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('WICHTIGE PRÜFUNGSHINWEISE & REGLEMENT:', margin + 3, curY + 5);

  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const instructions = [
    '• Zeitdauer: Die Gesamtarbeitszeit für das Modul Schreiben beträgt exakt 20 Minuten.',
    '• Struktur: Das Modul besteht aus 2 Teilen: Teil 1 (Formular ausfüllen) und Teil 2 (Kurze E-Mail, ca. 30 Wörter).',
    '• Bewertung: Max. 15 Rohpunkte (Teil 1 = 5 P., Teil 2 = 10 P.) -> umgerechnet auf 25 Prüfungspunkte.',
    '• Bestehensgrenze: Mindestens 9 von 15 Rohpunkten = 15 von 25 Punkten (60 %).',
    '• Hilfsmittel: Wörterbücher und Mobiltelefone sind nicht erlaubt.',
    '• Schreibgerät: Bitte schreiben Sie deutlich mit blauem oder schwarzem Kugelschreiber.',
  ];
  instructions.forEach((line, idx) => {
    doc.text(sanitizeText(line), margin + 4, curY + 14 + idx * 8);
  });

  curY += 72;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.rect(margin, curY, contentWidth, 30, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text('ÜBERSICHT DER SCHREIBTEILE (A1):', margin + 3, curY + 6);
  doc.setFillColor(226, 232, 240);
  doc.rect(margin + 2, curY + 9, contentWidth - 4, 6, 'F');
  doc.setFontSize(7.5);
  doc.text('Teil', margin + 4, curY + 13.5);
  doc.text('Aufgabentyp', margin + 28, curY + 13.5);
  doc.text('Richtzeit', margin + 92, curY + 13.5);
  doc.text('Umfang', margin + 122, curY + 13.5);
  doc.text('Punkte', margin + 154, curY + 13.5);

  doc.setFont('helvetica', 'normal');
  doc.text('Teil 1', margin + 4, curY + 19.5);
  doc.text('Formular ausfüllen (5 Felder)', margin + 28, curY + 19.5);
  doc.text('ca. 8 Min.', margin + 92, curY + 19.5);
  doc.text('5 Informationen', margin + 122, curY + 19.5);
  doc.text('5 Rohp.', margin + 154, curY + 19.5);

  doc.text('Teil 2', margin + 4, curY + 25.5);
  doc.text('Kurze E-Mail / Mitteilung', margin + 28, curY + 25.5);
  doc.text('ca. 12 Min.', margin + 92, curY + 25.5);
  doc.text('ca. 30 Wörter', margin + 122, curY + 25.5);
  doc.text('10 Rohp.', margin + 154, curY + 25.5);

  drawOfficialFooter(doc, pageWidth, pageHeight, margin, 1, totalPages, examSet.code, 'Bitte umblättern zu Teil 1');

  // PAGE 2: TEIL 1 (FORMULAR)
  doc.addPage();
  drawOfficialHeader(doc, pageWidth, pageHeight, margin, contentWidth, 2, totalPages, `TEIL 1: FORMULAR AUSFÜLLEN · ${examSet.code}`);

  curY = margin + 18;
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, curY, contentWidth, 7.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('TEIL 1: FORMULAR AUSFÜLLEN (Arbeitszeit: ca. 8 Min. · 5 Felder · max. 5 Rohpunkte)', margin + 3, curY + 5.2);

  curY += 10;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  const scen1Lines = doc.splitTextToSize(sanitizeText(examSet.tasks.teil1.scenario), contentWidth - 10);
  const scenBoxH = Math.max(24, scen1Lines.length * 4.2 + 12);
  doc.roundedRect(margin, curY, contentWidth, scenBoxH, 1, 1, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(15, 23, 42);
  doc.text('SITUATION:', margin + 4, curY + 6);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(scen1Lines, margin + 4, curY + 12);

  curY += scenBoxH + 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text('Tragen Sie die fünf fehlenden Informationen (1–5) in das Formular ein:', margin, curY);

  curY += 4;
  drawTeil1FormBox(doc, margin, contentWidth, curY, examSet);

  drawOfficialFooter(doc, pageWidth, pageHeight, margin, 2, totalPages, examSet.code, 'Ende von Teil 1 · Weiter zu Teil 2');

  // PAGE 3: TEIL 2 (KURZE E-MAIL) & MARKING BOX
  doc.addPage();
  drawOfficialHeader(doc, pageWidth, pageHeight, margin, contentWidth, 3, totalPages, `TEIL 2: KURZE E-MAIL · ${examSet.code}`);

  curY = margin + 18;
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.4);
  doc.rect(margin, curY, contentWidth, 58);

  doc.setFillColor(15, 23, 42);
  doc.rect(margin, curY, contentWidth, 7.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('TEIL 2: KURZE E-MAIL (Arbeitszeit: ca. 12 Min. · ca. 30 Wörter · max. 10 Rohpunkte)', margin + 3, curY + 5.2);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  doc.text(`Empfänger/-in: ${sanitizeText(examSet.tasks.teil2.recipient)} (${examSet.tasks.teil2.register === 'formell' ? 'formelle Anrede: Sie' : 'informelle Anrede: du'})`, margin + 4, curY + 13);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(15, 23, 42);
  const scen2Lines = doc.splitTextToSize(sanitizeText(examSet.tasks.teil2.scenario), contentWidth - 8);
  doc.text(scen2Lines, margin + 4, curY + 19);

  examSet.tasks.teil2.bullets.forEach((bullet, idx) => {
    doc.setFillColor(15, 23, 42);
    doc.circle(margin + 6, curY + 33 + idx * 6, 1.7, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.text(`${idx + 1}`, margin + 5.2, curY + 34 + idx * 6);
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(8);
    doc.text(sanitizeText(bullet), margin + 10, curY + 34 + idx * 6);
  });

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7);
  doc.setTextColor(71, 85, 105);
  doc.text('Schreiben Sie zu jedem Punkt ein bis zwei Sätze (ca. 30 Wörter). Vergessen Sie Anrede und Grußformel nicht.', margin + 4, curY + 54.5);

  curY += 63;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text('ANTWORTBOGEN TEIL 2 (Reinschrift der E-Mail / Mitteilung):', margin, curY);

  drawRuledWritingArea(doc, pageWidth, margin, contentWidth, curY + 3, 110, 14, 1);

  const markY = curY + 118;
  doc.setDrawColor(15, 23, 42);
  doc.setFillColor(248, 250, 252);
  doc.rect(margin, markY, contentWidth, 40, 'FD');
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, markY, contentWidth, 6, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('BEWERTUNG SCHREIBEN A1 · NUR FÜR DIE PRÜFER (OFFICIAL USE ONLY):', margin + 3, markY + 4.3);

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);
  doc.text('Teil 1 (Formular):  Feld 1 [  ]  Feld 2 [  ]  Feld 3 [  ]  Feld 4 [  ]  Feld 5 [  ]   =  [     / 5 Rohp.]', margin + 3, markY + 12);
  doc.text('Teil 2 (E-Mail):    Punkt 1 [   /3]   Punkt 2 [   /3]   Punkt 3 [   /3]   Gestaltung [   /1]   =  [     / 10 Rohp.]', margin + 3, markY + 18.5);
  doc.setFont('helvetica', 'bold');
  doc.text('GESAMTERGEBNIS:  Rohpunkte [     / 15]  ->  Skaliert [     / 25 P.]   STATUS: [  ] BESTANDEN (>= 15 P.)  [  ] NICHT BEST.', margin + 3, markY + 26.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.text('Prüfer/-in 1: ___________________________    Prüfer/-in 2: ___________________________    Datum: ______________', margin + 3, markY + 35);

  drawOfficialFooter(doc, pageWidth, pageHeight, margin, 3, totalPages, examSet.code, 'Ende des Prüfungshefts');

  return doc;
}

export function generateNativeExamPdf(
  examSet: ExamSet,
  candidate?: CandidateDetails,
  lang: Language = 'de'
): void {
  const doc = buildNativeExamPdfDoc(examSet, candidate, lang);
  doc.save(`Goethe_A1_Schreiben_${examSet.code}.pdf`);
}

/**
 * 2. OFFICIAL 2-PAGE ANSWER SHEET BOOKLET (ANTWORTBOGEN A1)
 */
export function buildNativeOfficialAnswerSheetPdfDoc(
  examSet: ExamSet,
  candidate?: CandidateDetails,
  answers?: CandidateAnswers,
  isBlank: boolean = false,
  _lang: Language = 'de'
): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  const totalPages = 2;

  const formValues = isBlank ? undefined : answers?.teil1Form;
  const emailText = isBlank ? '' : answers?.teil2Text || '';

  // PAGE 1: CANDIDATE HEADER + TEIL 1 FORMULAR
  drawOfficialHeader(doc, pageWidth, pageHeight, margin, contentWidth, 1, totalPages, 'ANTWORTBOGEN · TEIL 1 (FORMULAR)');

  let curY = margin + 15;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.35);
  doc.rect(margin, curY, contentWidth, 24, 'FD');

  const fullName = !isBlank && (candidate?.lastName || candidate?.firstName)
    ? `${(candidate?.lastName || '').toUpperCase()}${candidate?.lastName && candidate?.firstName ? ', ' : ''}${(candidate?.firstName || '').toUpperCase()}`
    : '';
  const birthDate = !isBlank && candidate?.birthDate ? candidate.birthDate : '';
  const ptnNumber = !isBlank && candidate?.ptnNumber ? candidate.ptnNumber : '';
  const instCity = !isBlank && (candidate?.institution || candidate?.city)
    ? [candidate?.institution, candidate?.city].filter(Boolean).join(', ')
    : '';
  const examDate = !isBlank && candidate?.examDate ? candidate.examDate : '';

  const sheetRightEdge = pageWidth - margin - 3;
  drawFieldWithLine(doc, 'Nachname, Vorname:', margin + 3, margin + 31, margin + 88, curY + 6.5, fullName);
  drawFieldWithLine(doc, 'Geburtsdatum:', margin + 91, margin + 112, margin + 137, curY + 6.5, birthDate);
  drawFieldWithLine(doc, 'PTN-Nr:', margin + 140, margin + 152, sheetRightEdge, curY + 6.5, ptnNumber);
  drawFieldWithLine(doc, 'Institution / Ort:', margin + 3, margin + 26, margin + 88, curY + 14, instCity, false);
  drawFieldWithLine(doc, 'Datum:', margin + 91, margin + 102, margin + 137, curY + 14, examDate, false);
  doc.setFontSize(7);
  doc.setTextColor(71, 85, 105);
  doc.text('Hinweis: Arbeitszeit Modul Schreiben gesamt: 20 Min. Keine Hilfsmittel erlaubt. Bitte mit Kugelschreiber schreiben.', margin + 3, curY + 21);

  curY += 29;
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, curY, contentWidth, 6.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.text('Teil 1: Formular ausfüllen (max. 5 Rohpunkte · ca. 8 Minuten)', margin + 3, curY + 4.5);

  curY += 10;
  drawTeil1FormBox(doc, margin, contentWidth, curY, examSet, formValues);

  curY += 70;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, curY, contentWidth, 24, 1, 1, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(15, 23, 42);
  doc.text('HINWEIS ZU TEIL 1 (AUFGABENTEXT):', margin + 4, curY + 6);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.text(doc.splitTextToSize(sanitizeText(examSet.tasks.teil1.scenario), contentWidth - 8), margin + 4, curY + 11.5);

  drawOfficialFooter(doc, pageWidth, pageHeight, margin, 1, totalPages, examSet.code, 'Teil 2 auf Seite 2 ->');

  // PAGE 2: TEIL 2 E-MAIL + TWO-RATER EXAMINER MATRIX
  doc.addPage();
  drawOfficialHeader(doc, pageWidth, pageHeight, margin, contentWidth, 2, totalPages, 'ANTWORTBOGEN · TEIL 2 (E-MAIL) & BEWERTUNG');

  curY = margin + 15;
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, curY, contentWidth, 6.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.text('Teil 2: Kurze E-Mail / Mitteilung (ca. 30 Wörter · max. 10 Rohpunkte · ca. 12 Minuten)', margin + 3, curY + 4.5);

  drawRuledWritingArea(doc, pageWidth, margin, contentWidth, curY + 9, 136, 17, 1, emailText, 0);

  const matrixY = curY + 152;
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.4);
  doc.setFillColor(248, 250, 252);
  doc.rect(margin, matrixY, contentWidth, 60, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text('ERGEBNIS SCHREIBEN A1 (FÜR DAS PRÜFUNGSZENTRUM / OFFICIAL MARKING SHEET):', margin + 3, matrixY + 6);

  doc.setFillColor(226, 232, 240);
  doc.rect(margin + 2, matrixY + 9, contentWidth - 4, 6, 'F');
  doc.setFontSize(7.5);
  doc.text('Teilaufgabe', margin + 4, matrixY + 13.5);
  doc.text('Einzelkriterien', margin + 32, matrixY + 13.5);
  doc.text('Erstkorrektur', margin + 115, matrixY + 13.5);
  doc.text('Zweitkorrektur', margin + 142, matrixY + 13.5);
  doc.text('Endpunkte', margin + 168, matrixY + 13.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.text('Teil 1 (Formular)', margin + 4, matrixY + 20);
  doc.text('F1 [ ]  F2 [ ]  F3 [ ]  F4 [ ]  F5 [ ] (je 1 P.)', margin + 32, matrixY + 20);
  doc.text('[    / 5]', margin + 115, matrixY + 20);
  doc.text('[    / 5]', margin + 142, matrixY + 20);
  doc.text('[    / 5]', margin + 168, matrixY + 20);

  doc.text('Teil 2 (E-Mail)', margin + 4, matrixY + 27);
  doc.text('P1 [  /3]  P2 [  /3]  P3 [  /3]  Gest. [  /1]', margin + 32, matrixY + 27);
  doc.text('[    / 10]', margin + 115, matrixY + 27);
  doc.text('[    / 10]', margin + 142, matrixY + 27);
  doc.text('[    / 10]', margin + 168, matrixY + 27);

  doc.setDrawColor(203, 213, 225);
  doc.line(margin + 2, matrixY + 31, pageWidth - margin - 2, matrixY + 31);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  doc.text('GESAMT:  Roh [    / 15] -> Skaliert [      / 25 P.]', margin + 4, matrixY + 38);
  doc.text('STATUS:  [  ] BESTANDEN (min. 15/25 P.)   [  ] NICHT BESTANDEN', margin + 88, matrixY + 38);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(71, 85, 105);
  doc.text('Prüfer/-in 1: ________________________   Unterschrift: _______________________   Datum: ____________', margin + 4, matrixY + 47);
  doc.text('Prüfer/-in 2: ________________________   Unterschrift: _______________________   Datum: ____________', margin + 4, matrixY + 54);

  drawOfficialFooter(doc, pageWidth, pageHeight, margin, 2, totalPages, examSet.code, 'Ende des Antwortbogens');
  return doc;
}

export function generateNativeOfficialAnswerSheetPdf(
  examSet: ExamSet,
  candidate?: CandidateDetails,
  answers?: CandidateAnswers,
  isBlank: boolean = false,
  lang: Language = 'de'
): void {
  const doc = buildNativeOfficialAnswerSheetPdfDoc(examSet, candidate, answers, isBlank, lang);
  const candSurname = candidate?.lastName ? `_${sanitizeText(candidate.lastName).replace(/\s+/g, '_')}` : '';
  const suffix = isBlank ? '_Blanko' : candSurname;
  doc.save(`A1_Schreiben_${examSet.code}_Antwortbogen${suffix}.pdf`);
}

/**
 * 3. MODEL ANSWERS & HIGH-SCORE GUIDE (MUSTERLÖSUNGEN · 3 PAGES BILINGUAL DE & EN)
 */
export function buildNativeAnswersPdfDoc(examSet: ExamSet, _lang: Language = 'de'): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  const totalPages = 3;

  const translatedSet = translatedSchreibenSets[examSet.id];
  const answerTrans = modelAnswerTranslations[examSet.id];

  // PAGE 1: TEIL 1 + TEIL 2 MODEL ANSWERS + TRANSLATIONS
  drawOfficialHeader(doc, pageWidth, pageHeight, margin, contentWidth, 1, totalPages, `MUSTERLÖSUNGEN · SATZ ${examSet.id} (${examSet.code})`);

  let curY = margin + 19;
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, curY, contentWidth, 14, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text(sanitizeText(`Satz ${examSet.id} (${examSet.code}): ${examSet.title['de']}`), margin + 4, curY + 6);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(253, 230, 138);
  doc.text(sanitizeText(`EN: ${examSet.title['en']}  |  Maximalwertung: 15 / 15 Rohpunkte = 25 / 25 Punkte`), margin + 4, curY + 11.2);

  // TEIL 1 MODEL
  curY += 18;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 58, 138);
  doc.text('TEIL 1: FORMULAR AUSFÜLLEN (5 / 5 Rohpunkte)', margin, curY);
  curY += 3;
  curY = drawTeil1FormBox(doc, margin, contentWidth, curY, examSet, examSet.modelAnswers.teil1.formValues);

  curY += 5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(15, 23, 42);
  const note1De = doc.splitTextToSize(sanitizeText(`DE Analyse: ${examSet.modelAnswers.teil1.examinerNotes['de']}`), contentWidth);
  doc.text(note1De, margin, curY);
  curY += note1De.length * 3.3 + 1;
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(71, 85, 105);
  const note1En = doc.splitTextToSize(sanitizeText(`EN Note: ${examSet.modelAnswers.teil1.examinerNotes['en']}`), contentWidth);
  doc.text(note1En, margin, curY);

  // TEIL 2 MODEL
  curY += note1En.length * 3.2 + 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 118, 110);
  doc.text(`TEIL 2: KURZE E-MAIL (${examSet.modelAnswers.teil2.wordCount} Wörter · 10 / 10 Rohpunkte)`, margin, curY);

  curY += 4;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.3);
  doc.setTextColor(30, 41, 59);
  const scenLines = doc.splitTextToSize(sanitizeText(`${examSet.tasks.teil2.scenario} (EN: ${translatedSet?.teil2.scenario || ''})`), contentWidth);
  doc.text(scenLines, margin, curY);
  curY += scenLines.length * 3.3 + 2;

  drawRuledWritingArea(doc, pageWidth, margin, contentWidth, curY, 46, 9, 1, examSet.modelAnswers.teil2.text, 0);
  curY += 50;

  // English translation card
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  const enLines = doc.splitTextToSize(sanitizeText(answerTrans?.teil2.text || ''), contentWidth - 8);
  const enCardH = Math.max(24, enLines.length * 3.4 + 18);
  doc.roundedRect(margin, curY, contentWidth, enCardH, 1, 1, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  doc.setTextColor(5, 150, 105);
  doc.text(sanitizeText(`ENGLISH TRANSLATION (${answerTrans?.teil2.subject || ''}):`), margin + 4, curY + 5);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.3);
  doc.setTextColor(51, 65, 85);
  doc.text(enLines, margin + 4, curY + 9.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.8);
  doc.setTextColor(15, 23, 42);
  const n2De = doc.splitTextToSize(sanitizeText(`DE Analyse: ${examSet.modelAnswers.teil2.examinerNotes['de']}`), contentWidth - 8);
  doc.text(n2De, margin + 4, curY + enLines.length * 3.4 + 12);

  drawOfficialFooter(doc, pageWidth, pageHeight, margin, 1, totalPages, examSet.code, 'Seite 2: Tipps für volle Punktzahl');

  // PAGE 2: HIGH SCORE TIPS + SCORING BREAKDOWN
  doc.addPage();
  drawOfficialHeader(doc, pageWidth, pageHeight, margin, contentWidth, 2, totalPages, 'TIPPS FÜR VOLLE PUNKTZAHL · HIGH-SCORE GUIDE (DE & EN)');

  curY = margin + 19;
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, curY, contentWidth, 12, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('A1 ERFOLGSSTRATEGIEN (25 / 25 PUNKTE) · HIGH-SCORE STRATEGIES', margin + 4, curY + 7.8);

  curY += 16;
  HIGH_SCORE_TIPS.forEach((tip) => {
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    const deL = doc.splitTextToSize(sanitizeText(tip.tipDe), contentWidth - 10);
    const enL = doc.splitTextToSize(sanitizeText(`EN: ${tip.tipEn}`), contentWidth - 10);
    const boxH = 8 + (deL.length + enL.length) * 3.1;
    doc.roundedRect(margin, curY, contentWidth, boxH, 1, 1, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(15, 23, 42);
    doc.text(sanitizeText(`${tip.num}. ${tip.titleDe}  (${tip.titleEn})`), margin + 4, curY + 5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.9);
    doc.setTextColor(30, 41, 59);
    doc.text(deL, margin + 4, curY + 9);

    doc.setFont('helvetica', 'italic');
    doc.setTextColor(71, 85, 105);
    doc.text(enL, margin + 4, curY + 9 + deL.length * 3.1);

    curY += boxH + 3;
  });

  // Criteria summary table
  curY += 3;
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, curY, contentWidth, 6, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);
  doc.text('A1 BEWERTUNGSSCHLÜSSEL · WHAT EXAMINERS GRADE', margin + 3, curY + 4.2);
  curY += 6;

  CRITERION_BAND_A_GUIDE.forEach((row, idx) => {
    doc.setFillColor(idx % 2 === 0 ? 255 : 248, idx % 2 === 0 ? 255 : 250, idx % 2 === 0 ? 255 : 252);
    doc.setDrawColor(203, 213, 225);
    doc.rect(margin, curY, contentWidth, 12, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(15, 23, 42);
    doc.text(sanitizeText(`${row.code}: ${row.nameDe}`), margin + 3, curY + 4.5);
    doc.setTextColor(5, 150, 105);
    doc.text(sanitizeText(row.points), margin + 3, curY + 9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(30, 41, 59);
    doc.text(sanitizeText(row.bandADe), margin + 55, curY + 4.5);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 116, 139);
    doc.text(sanitizeText(row.bandAEn), margin + 55, curY + 9);
    curY += 12;
  });

  drawOfficialFooter(doc, pageWidth, pageHeight, margin, 2, totalPages, examSet.code, 'Seite 3: A1 Redemittel & Checkliste');

  // PAGE 3: PHRASE BANK & CHECKLIST
  doc.addPage();
  drawOfficialHeader(doc, pageWidth, pageHeight, margin, contentWidth, 3, totalPages, 'A1 REDEMITTEL & CHECKLISTE (DE & EN)');

  curY = margin + 19;
  HIGH_SCORE_PHRASE_GROUPS.forEach((group) => {
    doc.setFillColor(15, 23, 42);
    doc.rect(margin, curY, contentWidth, 5.5, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    doc.text(sanitizeText(`${group.titleDe}  |  ${group.titleEn}`), margin + 3, curY + 3.9);
    curY += 5.5;

    group.phrases.forEach((p, idx) => {
      doc.setFillColor(idx % 2 === 0 ? 255 : 248, idx % 2 === 0 ? 255 : 250, idx % 2 === 0 ? 255 : 252);
      doc.setDrawColor(226, 232, 240);
      doc.rect(margin, curY, contentWidth, 7, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.8);
      doc.setTextColor(15, 23, 42);
      doc.text(sanitizeText(p.german), margin + 2, curY + 4.6);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
      doc.text(sanitizeText(p.english), margin + 78, curY + 4.6);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(5, 150, 105);
      doc.text(sanitizeText(p.note), margin + 135, curY + 4.6);
      curY += 7;
    });
    curY += 4;
  });

  curY += 2;
  doc.setFillColor(240, 253, 250);
  doc.setDrawColor(15, 118, 110);
  doc.roundedRect(margin, curY, contentWidth, 44, 1, 1, 'FD');
  doc.setFillColor(15, 118, 110);
  doc.rect(margin, curY, contentWidth, 6, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('CHECKLISTE VOR DER ABGABE · FINAL PROOFREADING CHECKLIST (DE & EN)', margin + 3, curY + 4.2);

  let cky = curY + 10;
  PROOFREADING_CHECKLIST.forEach((item) => {
    drawBlankSquareBox(doc, margin + 3.5, cky + 0.3, 2.5);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.9);
    doc.setTextColor(15, 23, 42);
    doc.text(sanitizeText(item.de), margin + 8.5, cky);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(6.5);
    doc.setTextColor(71, 85, 105);
    doc.text(sanitizeText(`EN: ${item.en}`), margin + 8.5, cky + 3.4);
    cky += 8.5;
  });

  drawOfficialFooter(doc, pageWidth, pageHeight, margin, 3, totalPages, examSet.code, 'Ende der Musterlösungen');
  return doc;
}

export function generateNativeAnswersPdf(examSet: ExamSet, lang: Language = 'de'): void {
  const doc = buildNativeAnswersPdfDoc(examSet, lang);
  doc.save(`A1_Schreiben_${examSet.code}_Musterloesungen.pdf`);
}

/**
 * 4. OFFICIAL A1 SCORING GUIDE (1 PAGE / 2 SECTIONS)
 */
export function buildNativeScoringGuidePdfDoc(_candidate?: CandidateDetails, lang: Language = 'de'): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  const totalPages = 1;

  drawOfficialHeader(doc, pageWidth, pageHeight, margin, contentWidth, 1, totalPages, 'OFFIZIELLES A1 BEWERTUNGSRASTER');

  let curY = margin + 20;
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, curY, contentWidth, 14, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('Start Deutsch 1 / telc A1 · Bewertungskriterien Modul Schreiben', margin + 4, curY + 9);

  curY += 18;
  // Teil 1 Box
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.rect(margin, curY, contentWidth, 24, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text(sanitizeText(lang === 'de' ? teil1FormCriteria.titleDe : teil1FormCriteria.titleEn), margin + 3, curY + 6);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text(doc.splitTextToSize(sanitizeText(lang === 'de' ? teil1FormCriteria.descriptionDe : teil1FormCriteria.descriptionEn), contentWidth - 6), margin + 3, curY + 12);

  curY += 30;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text(lang === 'de' ? 'Teil 2: Kurze Mitteilung / E-Mail (max. 10 Rohpunkte)' : 'Part 2: Short Email (max. 10 base marks)', margin, curY);
  curY += 4;

  teil2Criteria.forEach((crit) => {
    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(203, 213, 225);
    doc.rect(margin, curY, contentWidth, 6, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(15, 23, 42);
    doc.text(sanitizeText(`${lang === 'de' ? crit.titleDe : crit.titleEn} (max. ${crit.maxPoints} P.)`), margin + 3, curY + 4.2);
    curY += 7.5;

    crit.levels.forEach((lvl) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7);
      doc.setTextColor(30, 41, 59);
      doc.text(sanitizeText(lang === 'de' ? lvl.labelDe : lvl.labelEn), margin + 3, curY + 2);
      doc.setFont('helvetica', 'normal');
      doc.text(sanitizeText(lang === 'de' ? lvl.descDe : lvl.descEn), margin + 52, curY + 2);
      curY += 5.5;
    });
    curY += 3;
  });

  curY += 4;
  doc.setDrawColor(15, 23, 42);
  doc.setFillColor(248, 250, 252);
  doc.rect(margin, curY, contentWidth, 26, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text('UMRECHNUNG AUF DIE OFFIZIELLE A1-SKALA (25 PUNKTE):', margin + 3, curY + 6);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text('Formel: Skalenpunkte = (Rohpunkte / 15) × 25   |   Regel: Sind alle 3 Inhaltspunkte in Teil 2 = 0, gilt auch Gestaltung = 0.', margin + 3, curY + 13);
  doc.setFont('helvetica', 'bold');
  doc.text('GESAMT: 15 Rohpunkte = 25 Punkte   |   BESTEHENSGRENZE: min. 9 von 15 Rohpunkten = 15 von 25 Punkten (60 %).', margin + 3, curY + 20);

  drawOfficialFooter(doc, pageWidth, pageHeight, margin, 1, totalPages, 'GOETHE-TELC-A1', 'Ende des Bewertungsrasters');
  return doc;
}

export function generateNativeScoringGuidePdf(candidate?: CandidateDetails, lang: Language = 'de'): void {
  const doc = buildNativeScoringGuidePdfDoc(candidate, lang);
  doc.save('A1_Schreiben_Bewertungskriterien_Goethe_telc.pdf');
}

/**
 * 5. ALL 10 SETS COMPENDIUM
 */
export function buildNativeAllSetsCompendiumPdfDoc(allSets: ExamSet[], lang: Language = 'de'): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = 210;
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;

  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 297, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.text('START DEUTSCH 1 / A1', margin, 70);
  doc.setFontSize(22);
  doc.text('SCHREIBEN KOMPENDIUM', margin, 82);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225);
  doc.text('10 Komplette Prüfungssätze mit Formularen, E-Mails & Musterlösungen', margin, 96);
  doc.text('Gemeinsamer europäischer Referenzrahmen für Sprachen (CEFR A1)', margin, 104);

  doc.setDrawColor(249, 115, 22);
  doc.setLineWidth(1.5);
  doc.line(margin, 114, margin + 60, 114);

  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.text('ÜBERSICHT DER 10 PRÜFUNGSSÄTZE:', margin, 130);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(226, 232, 240);
  allSets.forEach((set, idx) => {
    doc.text(sanitizeText(`Satz ${set.id} (${set.code}): ${set.title[lang]} · ${set.themeCategory[lang]}`), margin, 139 + idx * 7.5);
  });

  allSets.forEach((set) => {
    doc.addPage();
    doc.setFillColor(15, 23, 42);
    doc.rect(margin, margin, contentWidth, 12, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(sanitizeText(`Prüfungssatz ${set.id}: ${set.code} - ${set.title[lang]}`), margin + 4, margin + 8);

    let y = margin + 18;
    // Teil 1
    doc.setDrawColor(148, 163, 184);
    doc.roundedRect(margin, y, contentWidth, 66, 1, 1);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text(`Teil 1: Formular "${sanitizeText(set.tasks.teil1.formTitle)}" (5 Rohpunkte · ca. 8 Min.)`, margin + 3, y + 6);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    const s1 = doc.splitTextToSize(sanitizeText(set.tasks.teil1.scenario), contentWidth - 6);
    doc.text(s1, margin + 3, y + 12);
    set.tasks.teil1.fields.forEach((f, i) => {
      doc.text(sanitizeText(`(${f.number}) ${f.label}: ${set.modelAnswers.teil1.formValues[f.number]}`), margin + 5, y + 32 + i * 5.8);
    });

    // Teil 2
    y += 72;
    doc.roundedRect(margin, y, contentWidth, 64, 1, 1);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text(sanitizeText(`Teil 2: Kurze E-Mail an ${set.tasks.teil2.recipient} (10 Rohpunkte · ca. 30 Wörter)`), margin + 3, y + 6);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    const s2 = doc.splitTextToSize(sanitizeText(set.tasks.teil2.scenario), contentWidth - 6);
    doc.text(s2, margin + 3, y + 12);
    set.tasks.teil2.bullets.forEach((b, i) => {
      doc.text(sanitizeText(`• ${b}`), margin + 5, y + 26 + i * 5);
    });

    y += 70;
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(margin, y, contentWidth, 68, 1, 1, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text(`Musterlösung Teil 2 (${set.modelAnswers.teil2.wordCount} Wörter · 10 / 10 Rohpunkte):`, margin + 3, y + 7);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    const mLines = doc.splitTextToSize(sanitizeText(set.modelAnswers.teil2.text), contentWidth - 8);
    doc.text(mLines, margin + 4, y + 14);
  });

  return doc;
}

export function generateNativeAllSetsCompendiumPdf(allSets: ExamSet[], lang: Language = 'de'): void {
  const doc = buildNativeAllSetsCompendiumPdfDoc(allSets, lang);
  doc.save('Goethe_telc_A1_Schreiben_Gesamtkompendium_10_Saetze.pdf');
}

/**
 * 6. CANDIDATE ASSESSMENT DOSSIER (1-2 PAGES)
 */
export function generateNativeCandidateDossierPdf(
  examSet: ExamSet,
  candidate: CandidateDetails,
  answers?: CandidateAnswers,
  lang: Language = 'de'
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  const totalPages = 1;

  const isDe = lang === 'de';
  const hasName = Boolean(candidate.lastName || candidate.firstName);
  const candName = hasName
    ? [candidate.lastName?.toUpperCase(), candidate.firstName?.toUpperCase()].filter(Boolean).join(', ')
    : '';

  const formFilled = [1, 2, 3, 4, 5].filter((n) => Boolean(answers?.teil1Form?.[n]?.trim())).length;
  const words = answers?.teil2Text?.trim() ? answers.teil2Text.trim().split(/\s+/).filter(Boolean).length : 0;

  drawOfficialHeader(doc, pageWidth, pageHeight, margin, contentWidth, 1, totalPages, isDe ? 'KANDIDATEN-KLAUSURBERICHT (A1)' : 'CANDIDATE ASSESSMENT DOSSIER (A1)');

  let curY = margin + 15;
  doc.setDrawColor(15, 23, 42);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, curY, contentWidth, 24, 1, 1, 'FD');

  drawFieldWithLine(doc, 'Kandidat/-in:', margin + 4, margin + 23, margin + 105, curY + 6, candName);
  drawFieldWithLine(doc, 'PTN-Nr:', margin + 110, margin + 123, pageWidth - margin - 4, curY + 6, candidate.ptnNumber || '');
  const instVal = [candidate.institution, candidate.city].filter(Boolean).join(', ');
  drawFieldWithLine(doc, 'Prüfungszentrum:', margin + 4, margin + 29, margin + 105, curY + 12, instVal, false);
  drawFieldWithLine(doc, 'Datum:', margin + 110, margin + 121, pageWidth - margin - 4, curY + 12, candidate.examDate || '', false);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(15, 23, 42);
  doc.text(`Prüfungssatz: Satz ${examSet.id} (${examSet.code}) - "${sanitizeText(examSet.title[lang])}"`, margin + 4, curY + 18.5);
  doc.text(`Status: ${formFilled}/5 Felder · ${words} Wörter`, margin + 110, curY + 18.5);

  curY += 28;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.text(`TEIL 1: FORMULAR (${formFilled}/5 Felder ausgefüllt · max. 5 Rohpunkte)`, margin, curY);
  curY += 3;
  curY = drawTeil1FormBox(doc, margin, contentWidth, curY, examSet, answers?.teil1Form);

  curY += 7;
  doc.setDrawColor(15, 23, 42);
  doc.roundedRect(margin, curY, contentWidth, 74, 1, 1);
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, curY, contentWidth, 7, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text(`TEIL 2: KURZE E-MAIL (an ${sanitizeText(examSet.tasks.teil2.recipient)} · ${words} Wörter · max. 10 Rohpunkte)`, margin + 3, curY + 4.8);

  doc.setFont('times', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(30, 41, 59);
  const t2Text = answers?.teil2Text?.trim() || '[Kein Text vom Kandidaten eingegeben]';
  const t2Lines = doc.splitTextToSize(sanitizeText(t2Text), contentWidth - 8);
  doc.text(t2Lines.slice(0, 12), margin + 4, curY + 14);

  doc.setFillColor(248, 250, 252);
  doc.rect(margin + 1, curY + 67, contentWidth - 2, 6, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(15, 23, 42);
  doc.text(`Wortanzahl: ${words} Wörter (Ziel: ca. 30 Wörter) · Status: ${words >= 20 ? 'Zielumfang erreicht [OK]' : 'Unter Richtwert (< 20 Wörter)'}`, margin + 4, curY + 71);

  curY += 80;
  doc.setDrawColor(15, 23, 42);
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(margin, curY, contentWidth, 42, 1, 1, 'FD');
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, curY, contentWidth, 6.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('OFFIZIELLER PRÜFER-BEWERTUNGSBOGEN (CEFR A1):', margin + 3, curY + 4.5);

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.3);
  doc.text('Teil 1 (Formular):   F1 [ ]  F2 [ ]  F3 [ ]  F4 [ ]  F5 [ ]    ->  [     / 5 Rohp.]', margin + 4, curY + 13);
  doc.text('Teil 2 (E-Mail):     P1 [  /3]  P2 [  /3]  P3 [  /3]  Gest. [  /1] ->  [     / 10 Rohp.]', margin + 4, curY + 19.5);
  doc.setFont('helvetica', 'bold');
  doc.text('GESAMTERGEBNIS:  Roh [    / 15] -> Skaliert [     / 25 P.]   STATUS: [  ] BESTANDEN (ab 15 P.)  [  ] NICHT BEST.', margin + 4, curY + 27);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.text('Prüfer/-in 1: _______________________   Prüfer/-in 2: _______________________   Datum: ____________', margin + 4, curY + 36.5);

  drawOfficialFooter(doc, pageWidth, pageHeight, margin, 1, totalPages, examSet.code, 'Ende des Prüfungsberichts');
  const candSurname = sanitizeText(candidate.lastName || 'Kandidat').replace(/\s+/g, '_');
  doc.save(`A1_Schreiben_${examSet.code}_${candSurname}_Pruefungsbericht.pdf`);
}

export type PdfExportType =
  | 'current-exam'
  | 'candidate-dossier'
  | 'answer-sheet'
  | 'answer-sheet-blank'
  | 'current-answers'
  | 'scoring-guide'
  | 'all-sets';

export async function exportElementToPdf(
  formatType: PdfExportType | string,
  examSet: ExamSet,
  candidate: CandidateDetails,
  allSets: ExamSet[],
  _lang: Language = 'de',
  onProgress?: (status: boolean) => void,
  answers?: CandidateAnswers,
  isBlank?: boolean
): Promise<void> {
  try {
    if (onProgress) onProgress(true);
    const exportLang: Language = 'de';

    if (formatType === 'current-answers') {
      generateNativeAnswersPdf(examSet, exportLang);
    } else if (formatType === 'scoring-guide') {
      generateNativeScoringGuidePdf(candidate, exportLang);
    } else if (formatType === 'all-sets') {
      generateNativeAllSetsCompendiumPdf(allSets, exportLang);
    } else if (formatType === 'candidate-dossier') {
      generateNativeCandidateDossierPdf(examSet, candidate, answers, exportLang);
    } else if (formatType === 'answer-sheet' || formatType === 'answer-sheet-blank') {
      generateNativeOfficialAnswerSheetPdf(examSet, candidate, answers, formatType === 'answer-sheet-blank' || !!isBlank, exportLang);
    } else {
      generateNativeExamPdf(examSet, candidate, exportLang);
    }
  } catch (err) {
    console.error('Vector PDF generation error:', err);
    window.print();
  } finally {
    if (onProgress) onProgress(false);
  }
}

export function triggerBrowserPrint(): void {
  window.print();
}
