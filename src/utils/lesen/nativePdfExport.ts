import jsPDF from 'jspdf';
import { ExamModel, DEFAULT_SPACE_LINE_CONFIG } from '../../types/lesenExam';
import { OFFICIAL_A1_CONVERSION_TABLE } from './scoreConversion';

function sanitizePdfText(text: string): string {
  if (!text) return '';
  return text
    .replace(/[„“"]/g, '"')
    .replace(/[‚‘’]/g, "'")
    .replace(/[–—]/g, '-')
    .replace(/…/g, '...')
    .replace(/[•]/g, '·')
    .replace(/[✓✔☑☒]/g, '[X]')
    .replace(/[☐]/g, '[ ]')
    .replace(/[✗✘]/g, '[x]')
    .replace(/[◯○]/g, '( )')
    .replace(/[⬛■]/g, '[#]')
    .replace(/\u00A0/g, ' ');
}

function drawCornerMarks(doc: jsPDF, pageWidth: number, pageHeight: number) {
  doc.setFillColor(15, 23, 42);
  doc.rect(6, 6, 3.5, 3.5, 'F');
  doc.rect(pageWidth - 9.5, 6, 3.5, 3.5, 'F');
  doc.rect(6, pageHeight - 9.5, 3.5, 3.5, 'F');
  doc.rect(pageWidth - 9.5, pageHeight - 9.5, 3.5, 3.5, 'F');
}

function drawWatermark(doc: jsPDF, pageWidth: number, pageHeight: number, watermarkText?: string) {
  if (!watermarkText || !watermarkText.trim()) return;
  doc.saveGraphicsState();
  doc.setTextColor(226, 232, 240);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(34);
  const text = sanitizePdfText(watermarkText.trim().toUpperCase());
  doc.text(text, pageWidth / 2, pageHeight / 2, { align: 'center', angle: 35 });
  doc.restoreGraphicsState();
}

function hexToRgb(hex?: string, fallback: [number, number, number] = [217, 217, 217]): [number, number, number] {
  if (!hex || !hex.startsWith('#')) return fallback;
  const clean = hex.replace('#', '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (!isNaN(r) && !isNaN(g) && !isNaN(b)) return [r, g, b];
  } else if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!isNaN(r) && !isNaN(g) && !isNaN(b)) return [r, g, b];
  }
  return fallback;
}

function drawGreyHeaderBar(
  doc: jsPDF,
  exam: ExamModel,
  left: string,
  middle: string,
  right: string,
  margin: number,
  contentWidth: number
) {
  const bg = hexToRgb(exam.styleConfig?.headerBarColor, [217, 217, 217]);
  const fg = hexToRgb(exam.styleConfig?.headerTextColor, [17, 24, 39]);

  doc.setFillColor(bg[0], bg[1], bg[2]);
  doc.setDrawColor(156, 163, 175);
  doc.setLineWidth(0.35);
  doc.rect(margin, 13, contentWidth, 7.5, 'FD');

  doc.setTextColor(fg[0], fg[1], fg[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(sanitizePdfText(left), margin + 3, 18);
  doc.text(sanitizePdfText(middle), margin + contentWidth / 2, 18, { align: 'center' });
  doc.text(sanitizePdfText(right), margin + contentWidth - 3, 18, { align: 'right' });
}

function drawFooter(
  doc: jsPDF,
  exam: ExamModel,
  pageNumber: number,
  totalPages: number,
  pageWidth: number,
  pageHeight: number,
  margin: number
) {
  const numStr = String(exam.examNumber).padStart(2, '0');
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.25);
  doc.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    sanitizePdfText(`Goethe-Zertifikat A1 / telc A1 · Modul Lesen · Modellsatz ${numStr}`),
    margin,
    pageHeight - 8.5
  );
  doc.setFont('helvetica', 'bold');
  doc.text(`Seite ${pageNumber} von ${totalPages}`, pageWidth - margin, pageHeight - 8.5, { align: 'right' });
}

function drawCheckbox(doc: jsPDF, x: number, y: number, checked = false, size = 3.2) {
  doc.setDrawColor(30, 41, 59);
  doc.setLineWidth(0.35);
  if (checked) {
    doc.setFillColor(15, 23, 42);
    doc.rect(x, y - size + 0.6, size, size, 'FD');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text('X', x + size / 2, y + 0.1, { align: 'center' });
  } else {
    doc.setFillColor(255, 255, 255);
    doc.rect(x, y - size + 0.6, size, size, 'FD');
  }
}

function drawSpaceLinesIfEnabled(
  doc: jsPDF,
  exam: ExamModel,
  teilNumber: 1 | 2 | 3,
  y: number,
  margin: number,
  contentWidth: number,
  pageHeight: number
): number {
  const sl = { ...DEFAULT_SPACE_LINE_CONFIG, ...(exam.styleConfig?.spaceLines || {}) };
  if (!sl.showNoteLines) return y;
  const active =
    (teilNumber === 1 && sl.includeInTeil1) ||
    (teilNumber === 2 && sl.includeInTeil2) ||
    (teilNumber === 3 && sl.includeInTeil3);
  if (!active || sl.linesCount <= 0) return y;

  const needed = 8 + sl.linesCount * sl.lineSpacingMm;
  if (y + needed > pageHeight - 16) return y;

  y += 2;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  doc.text(sanitizePdfText(sl.noteLabel || 'Platz für Notizen / Entwurf'), margin, y);
  y += 3;

  for (let i = 0; i < sl.linesCount; i++) {
    y += sl.lineSpacingMm;
    doc.setDrawColor(148, 163, 184);
    doc.setLineWidth(0.25);
    if (sl.lineStyle === 'dotted') {
      doc.setLineDashPattern([0.7, 1.4], 0);
    } else if (sl.lineStyle === 'dashed') {
      doc.setLineDashPattern([2.2, 1.5], 0);
    } else {
      doc.setLineDashPattern([], 0);
    }
    doc.line(margin, y, margin + contentWidth, y);
  }
  doc.setLineDashPattern([], 0);
  return y + 2;
}

function drawCoverPage(doc: jsPDF, exam: ExamModel, totalPages: number) {
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = exam.styleConfig?.marginPreset === 'narrow' ? 12 : exam.styleConfig?.marginPreset === 'wide' ? 20 : 15;
  const contentWidth = pageWidth - margin * 2;
  const numStr = String(exam.examNumber).padStart(2, '0');

  drawCornerMarks(doc, pageWidth, pageHeight);
  drawWatermark(doc, pageWidth, pageHeight, exam.styleConfig?.spaceLines?.watermarkText);

  // Top Band
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, 14, contentWidth, 14, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('GOETHE-ZERTIFIKAT A1 · START DEUTSCH 1', margin + 4, 21.5);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.text(`telc Deutsch A1 Kompatibel | Modellsatz ${numStr}`, margin + 4, 25.8);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('MODUL LESEN', pageWidth - margin - 4, 22.5, { align: 'right' });

  // CEFR Scale Badges (A1 Highlighted)
  const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  let badgeX = margin;
  const badgeY = 33;
  levels.forEach((lvl) => {
    const isA1 = lvl === 'A1';
    doc.setFillColor(isA1 ? 217 : 241, isA1 ? 119 : 245, isA1 ? 6 : 249);
    doc.setDrawColor(isA1 ? 180 : 203, isA1 ? 83 : 213, isA1 ? 9 : 225);
    doc.rect(badgeX, badgeY, 12, 6, 'FD');
    doc.setTextColor(isA1 ? 255 : 100, isA1 ? 255 : 116, isA1 ? 255 : 139);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text(lvl, badgeX + 6, badgeY + 4.3, { align: 'center' });
    badgeX += 13.5;
  });

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(sanitizePdfText(exam.title), pageWidth - margin, badgeY + 4.3, { align: 'right' });

  // Candidate Details Form
  let y = 46;
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.35);
  doc.setFillColor(248, 250, 252);
  doc.rect(margin, y, contentWidth, 42, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text('KANDIDATENDATEN / PRÜFUNGSNACHWEIS', margin + 4, y + 6);

  const drawRow = (label: string, val: string, x1: number, x2: number, ry: number) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text(sanitizePdfText(label), x1, ry);
    doc.setDrawColor(100, 116, 139);
    doc.setLineWidth(0.25);
    doc.line(x1, ry + 5, x2, ry + 5);
    if (val) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42);
      doc.text(sanitizePdfText(val), x1 + 1, ry + 4.2);
    }
  };

  drawRow('Nachname / Familienname:', '', margin + 4, margin + 92, y + 12);
  drawRow('Vorname:', '', margin + 98, pageWidth - margin - 4, y + 12);
  drawRow('Institution / Ort:', `${exam.candidateInfo.institution}, ${exam.candidateInfo.city}`, margin + 4, margin + 92, y + 23);
  drawRow('Geburtsdatum (TT.MM.JJJJ):', '', margin + 98, margin + 140, y + 23);
  drawRow('PTN-Nr.:', exam.candidateInfo.centerCode, margin + 144, pageWidth - margin - 4, y + 23);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  drawCheckbox(doc, margin + 4, y + 36, exam.candidateInfo.examType === 'Erwachsene', 3.4);
  doc.text('A - Erwachsene (Start Deutsch 1)', margin + 9, y + 36);
  drawCheckbox(doc, margin + 76, y + 36, exam.candidateInfo.examType === 'Jugendliche', 3.4);
  doc.text('B - Jugendliche (Fit in Deutsch 1)', margin + 81, y + 36);

  // Instructions
  y = 95;
  doc.setFillColor(255, 251, 235);
  doc.setDrawColor(245, 158, 11);
  doc.rect(margin, y, contentWidth, 34, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(146, 64, 14);
  doc.text('WICHTIGE HINWEISE ZUR PRÜFUNG (MODUL LESEN A1)', margin + 4, y + 6.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  const instrLines = doc.splitTextToSize(
    sanitizePdfText(
      '• Das Modul Lesen besteht aus 3 Teilen mit insgesamt 15 Aufgaben (1 Rohpunkt pro richtige Lösung).\n' +
        '• Arbeitszeit insgesamt: 25 Minuten (Teil 1: ca. 8 Min., Teil 2: ca. 9 Min., Teil 3: ca. 8 Min.).\n' +
        '• Bewertung: Maximal 15 Rohpunkte werden auf 25 Ergebnispunkte umgerechnet. Bestehensgrenze: 60 % (9 / 15 Rohpunkte = 15,0 / 25 Punkte).\n' +
        '• Hilfsmittel wie Wörterbücher oder Mobiltelefone sind nicht erlaubt. Markieren Sie Ihre Lösungen deutlich.'
    ),
    contentWidth - 8
  );
  doc.text(instrLines, margin + 4, y + 12.5);

  // Exam Structure Table
  y = 138;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text('AUFBAU DES MODULS LESEN (GOETHE / TELC A1)', margin, y);
  y += 4;

  const colWidths = [24, 62, 42, 26, contentWidth - 154];
  const headers = ['Teil', 'Textsorte & Aufgabe', 'Aufgabenformat', 'Aufgaben', 'Zeitrichtwert'];
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, y, contentWidth, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  let cx = margin;
  headers.forEach((h, i) => {
    doc.text(h, cx + 2.5, y + 5.3);
    cx += colWidths[i];
  });
  y += 8;

  const rows = [
    ['Teil 1', 'Zwei kurze E-Mails / Nachrichten', 'Richtig / Falsch', '1 – 5 (5 P.)', 'ca. 8 Min.'],
    ['Teil 2', 'Alltagssituationen & Anzeigen/Webseiten', 'Auswahl (a oder b)', '6 – 10 (5 P.)', 'ca. 9 Min.'],
    ['Teil 3', 'Fünf öffentliche Schilder & Hinweise', 'Richtig / Falsch', '11 – 15 (5 P.)', 'ca. 8 Min.'],
  ];
  rows.forEach((row, rIdx) => {
    doc.setFillColor(rIdx % 2 === 0 ? 255 : 248, rIdx % 2 === 0 ? 255 : 250, rIdx % 2 === 0 ? 255 : 252);
    doc.setDrawColor(203, 213, 225);
    doc.rect(margin, y, contentWidth, 10, 'FD');
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', rIdx === 0 ? 'bold' : 'normal');
    doc.setFontSize(8.2);
    let rx = margin;
    row.forEach((cell, cIdx) => {
      doc.setFont('helvetica', cIdx === 0 ? 'bold' : 'normal');
      doc.text(sanitizePdfText(cell), rx + 2.5, y + 6.3);
      rx += colWidths[cIdx];
    });
    y += 10;
  });

  // Total Footer Row
  doc.setFillColor(226, 232, 240);
  doc.rect(margin, y, contentWidth, 9, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('GESAMT (Zertifikat A1 Modul Lesen)', margin + 2.5, y + 6);
  doc.text('15 Aufgaben = 25 Punkte', margin + colWidths[0] + colWidths[1] + colWidths[2] + 2.5, y + 6);
  doc.text('25 Min.', pageWidth - margin - 4, y + 6, { align: 'right' });

  drawFooter(doc, exam, 1, totalPages, pageWidth, pageHeight, margin);
}

function drawTeil1Page(doc: jsPDF, exam: ExamModel, pageNum: number, totalPages: number) {
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;

  drawCornerMarks(doc, pageWidth, pageHeight);
  drawWatermark(doc, pageWidth, pageHeight, exam.styleConfig?.spaceLines?.watermarkText);
  drawGreyHeaderBar(doc, exam, `Zertifikat A1 · Satz ${String(exam.examNumber).padStart(2, '0')}`, 'Lesen · Teil 1', 'ca. 8 Minuten', margin, contentWidth);

  let y = 26;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  const instr = doc.splitTextToSize(sanitizePdfText(exam.teil1.instruction), contentWidth);
  doc.text(instr, margin, y);
  y += instr.length * 4.5 + 3;

  // Two message cards
  const renderMsg = (msg: typeof exam.teil1.message1) => {
    const bodyLines = doc.splitTextToSize(sanitizePdfText(msg.body), contentWidth - 10);
    const boxH = 18 + bodyLines.length * 4.2 + 8;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(148, 163, 184);
    doc.setLineWidth(0.35);
    doc.rect(margin, y, contentWidth, boxH, 'FD');

    doc.setFillColor(226, 232, 240);
    doc.rect(margin, y, contentWidth, 7, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(15, 23, 42);
    doc.text(sanitizePdfText(`${msg.label}  |  Von: ${msg.sender}  |  Betreff: ${msg.subject}`), margin + 3, y + 4.8);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text(sanitizePdfText(msg.greeting), margin + 5, y + 12.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(bodyLines, margin + 5, y + 17.5);

    doc.setFont('helvetica', 'bold');
    doc.text(sanitizePdfText(msg.signoff.replace(/\n/g, ' — ')), margin + 5, y + boxH - 3.5);
    y += boxH + 4;
  };

  renderMsg(exam.teil1.message1);
  renderMsg(exam.teil1.message2);

  y += 2;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text('AUFGABEN 1–5 (Richtig oder Falsch?)', margin, y);
  y += 4;

  // Beispiel row
  doc.setFillColor(254, 243, 199);
  doc.setDrawColor(217, 119, 6);
  doc.rect(margin, y, contentWidth, 10, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(146, 64, 14);
  doc.text('0 (Bsp.)', margin + 2.5, y + 6);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(sanitizePdfText(exam.teil1.beispiel.statement), margin + 20, y + 6);
  drawCheckbox(doc, pageWidth - margin - 40, y + 6.5, exam.teil1.beispiel.answer === 'Richtig');
  doc.setFontSize(7.8);
  doc.text('Richtig', pageWidth - margin - 35.5, y + 6);
  drawCheckbox(doc, pageWidth - margin - 18, y + 6.5, exam.teil1.beispiel.answer === 'Falsch');
  doc.text('Falsch', pageWidth - margin - 13.5, y + 6);
  y += 12;

  exam.teil1.items.forEach((it) => {
    const stmtLines = doc.splitTextToSize(sanitizePdfText(it.statement), contentWidth - 65);
    const rowH = Math.max(10, stmtLines.length * 4.2 + 5);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(203, 213, 225);
    doc.rect(margin, y, contentWidth, rowH, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text(`${it.number}.`, margin + 3, y + 6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);
    doc.text(stmtLines, margin + 12, y + 6);

    drawCheckbox(doc, pageWidth - margin - 40, y + 6.5, false);
    doc.setFontSize(7.8);
    doc.text('Richtig', pageWidth - margin - 35.5, y + 6);
    drawCheckbox(doc, pageWidth - margin - 18, y + 6.5, false);
    doc.text('Falsch', pageWidth - margin - 13.5, y + 6);
    y += rowH + 1.5;
  });

  drawSpaceLinesIfEnabled(doc, exam, 1, y, margin, contentWidth, pageHeight);
  drawFooter(doc, exam, pageNum, totalPages, pageWidth, pageHeight, margin);
}

function drawTeil2Page(doc: jsPDF, exam: ExamModel, pageNum: number, totalPages: number) {
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;

  drawCornerMarks(doc, pageWidth, pageHeight);
  drawWatermark(doc, pageWidth, pageHeight, exam.styleConfig?.spaceLines?.watermarkText);
  drawGreyHeaderBar(doc, exam, `Zertifikat A1 · Satz ${String(exam.examNumber).padStart(2, '0')}`, 'Lesen · Teil 2', 'ca. 9 Minuten', margin, contentWidth);

  let y = 26;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  const instr = doc.splitTextToSize(sanitizePdfText(exam.teil2.instruction), contentWidth);
  doc.text(instr, margin, y);
  y += instr.length * 4.5 + 3;

  const renderSituationRow = (
    numLabel: string,
    situation: string,
    optA: { title: string; headerOrUrl: string; body: string },
    optB: { title: string; headerOrUrl: string; body: string },
    preselected?: 'a' | 'b'
  ) => {
    const colW = (contentWidth - 4) / 2;
    const bodyA = doc.splitTextToSize(sanitizePdfText(optA.body), colW - 6);
    const bodyB = doc.splitTextToSize(sanitizePdfText(optB.body), colW - 6);
    const cardsH = Math.max(bodyA.length, bodyB.length) * 3.8 + 13;
    const sitLines = doc.splitTextToSize(sanitizePdfText(`${numLabel} ${situation}`), contentWidth - 4);
    const totalH = sitLines.length * 4.2 + cardsH + 5;

    if (y + totalH > pageHeight - 18) {
      drawFooter(doc, exam, pageNum, totalPages, pageWidth, pageHeight, margin);
      doc.addPage();
      drawCornerMarks(doc, pageWidth, pageHeight);
      y = 18;
    }

    // Situation line
    doc.setFillColor(preselected ? 254 : 241, preselected ? 243 : 245, preselected ? 199 : 249);
    doc.setDrawColor(preselected ? 217 : 203, preselected ? 119 : 213, preselected ? 6 : 225);
    doc.rect(margin, y, contentWidth, sitLines.length * 4.2 + 3.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.3);
    doc.setTextColor(15, 23, 42);
    doc.text(sitLines, margin + 2.5, y + 4.3);
    y += sitLines.length * 4.2 + 4.5;

    // Two side-by-side cards (a / b)
    const drawCard = (x: number, letter: 'a' | 'b', opt: typeof optA, lines: string[]) => {
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(148, 163, 184);
      doc.rect(x, y, colW, cardsH, 'FD');

      drawCheckbox(doc, x + 2.5, y + 5, preselected === letter, 3);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(15, 23, 42);
      doc.text(sanitizePdfText(`${letter}) ${opt.title}`), x + 7.5, y + 4.6);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(100, 116, 139);
      doc.text(sanitizePdfText(opt.headerOrUrl), x + 7.5, y + 8.3);

      doc.setFontSize(7.8);
      doc.setTextColor(30, 41, 59);
      doc.text(lines, x + 3, y + 12.3);
    };

    drawCard(margin, 'a', optA, bodyA);
    drawCard(margin + colW + 4, 'b', optB, bodyB);
    y += cardsH + 4;
  };

  renderSituationRow('0 (Beispiel):', exam.teil2.beispiel.situation, exam.teil2.beispiel.optionA, exam.teil2.beispiel.optionB, exam.teil2.beispiel.answer);
  exam.teil2.situations.forEach((sit) => {
    renderSituationRow(`${sit.number}.`, sit.situation, sit.optionA, sit.optionB);
  });

  drawSpaceLinesIfEnabled(doc, exam, 2, y, margin, contentWidth, pageHeight);
  drawFooter(doc, exam, pageNum, totalPages, pageWidth, pageHeight, margin);
}

function drawTeil3Page(doc: jsPDF, exam: ExamModel, pageNum: number, totalPages: number) {
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;

  drawCornerMarks(doc, pageWidth, pageHeight);
  drawWatermark(doc, pageWidth, pageHeight, exam.styleConfig?.spaceLines?.watermarkText);
  drawGreyHeaderBar(doc, exam, `Zertifikat A1 · Satz ${String(exam.examNumber).padStart(2, '0')}`, 'Lesen · Teil 3', 'ca. 8 Minuten', margin, contentWidth);

  let y = 26;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  const instr = doc.splitTextToSize(sanitizePdfText(exam.teil3.instruction), contentWidth);
  doc.text(instr, margin, y);
  y += instr.length * 4.5 + 3;

  const renderSignItem = (
    numLabel: string,
    loc: string,
    signTitle: string,
    signBody: string,
    statement: string,
    preAnswer?: 'Richtig' | 'Falsch'
  ) => {
    const signLines = doc.splitTextToSize(sanitizePdfText(signBody.replace(/\n/g, ' · ')), contentWidth * 0.44);
    const stmtLines = doc.splitTextToSize(sanitizePdfText(statement), contentWidth * 0.48);
    const boxH = Math.max(signLines.length * 4 + 10, stmtLines.length * 4 + 12, 24);

    if (y + boxH > pageHeight - 18) {
      drawFooter(doc, exam, pageNum, totalPages, pageWidth, pageHeight, margin);
      doc.addPage();
      drawCornerMarks(doc, pageWidth, pageHeight);
      y = 18;
    }

    doc.setFillColor(preAnswer ? 254 : 255, preAnswer ? 251 : 255, preAnswer ? 235 : 255);
    doc.setDrawColor(148, 163, 184);
    doc.rect(margin, y, contentWidth, boxH, 'FD');

    // Left: Sign card
    const leftW = contentWidth * 0.48;
    doc.setFillColor(241, 245, 249);
    doc.rect(margin + 2, y + 2, leftW - 4, boxH - 4, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text(sanitizePdfText(`${numLabel} [${loc}] · ${signTitle}`), margin + 4, y + 6.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(15, 23, 42);
    doc.text(signLines, margin + 4, y + 11);

    // Right: Statement + checkboxes
    const rightX = margin + leftW + 3;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);
    doc.text(stmtLines, rightX, y + 7);

    const checkY = y + boxH - 4;
    drawCheckbox(doc, rightX, checkY, preAnswer === 'Richtig', 3);
    doc.setFontSize(7.8);
    doc.text('Richtig', rightX + 4.5, checkY - 0.3);
    drawCheckbox(doc, rightX + 26, checkY, preAnswer === 'Falsch', 3);
    doc.text('Falsch', rightX + 30.5, checkY - 0.3);

    y += boxH + 3;
  };

  renderSignItem(
    '0 (Bsp.)',
    exam.teil3.beispiel.locationLabel,
    exam.teil3.beispiel.signTitle,
    exam.teil3.beispiel.signBody,
    exam.teil3.beispiel.statement,
    exam.teil3.beispiel.answer
  );
  exam.teil3.items.forEach((it) => {
    renderSignItem(`${it.number}.`, it.locationLabel, it.signTitle, it.signBody, it.statement);
  });

  drawSpaceLinesIfEnabled(doc, exam, 3, y, margin, contentWidth, pageHeight);
  drawFooter(doc, exam, pageNum, totalPages, pageWidth, pageHeight, margin);
}

export function buildLesenCandidatePdfDoc(exam: ExamModel): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const totalPages = 4;
  drawCoverPage(doc, exam, totalPages);
  doc.addPage();
  drawTeil1Page(doc, exam, 2, totalPages);
  doc.addPage();
  drawTeil2Page(doc, exam, 3, totalPages);
  doc.addPage();
  drawTeil3Page(doc, exam, 4, totalPages);
  return doc;
}

export function buildLesenAnswerSheetPdfDoc(exam: ExamModel, filled = false): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  const numStr = String(exam.examNumber).padStart(2, '0');

  drawCornerMarks(doc, pageWidth, pageHeight);
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, 14, contentWidth, 12, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`GOETHE / TELC A1 · ANTWORTBOGEN LESEN · SATZ ${numStr}`, margin + 4, 21.5);

  let y = 32;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  doc.text('Name, Vorname: ______________________________________   PTN-Nr.: ______________________', margin, y);
  y += 8;

  // Teil 1
  doc.setFillColor(226, 232, 240);
  doc.rect(margin, y, contentWidth, 7, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text('TEIL 1 (Aufgaben 1–5) · Richtig / Falsch', margin + 3, y + 4.8);
  y += 9;

  exam.teil1.items.forEach((it) => {
    doc.setFont('helvetica', 'bold');
    doc.text(`${it.number}.`, margin + 4, y + 4);
    drawCheckbox(doc, margin + 22, y + 4.2, filled && it.correctAnswer === 'Richtig', 3.2);
    doc.setFont('helvetica', 'normal');
    doc.text('Richtig', margin + 27, y + 4);
    drawCheckbox(doc, margin + 52, y + 4.2, filled && it.correctAnswer === 'Falsch', 3.2);
    doc.text('Falsch', margin + 57, y + 4);
    y += 7;
  });

  y += 3;
  // Teil 2
  doc.setFillColor(226, 232, 240);
  doc.rect(margin, y, contentWidth, 7, 'F');
  doc.setFont('helvetica', 'bold');
  doc.text('TEIL 2 (Aufgaben 6–10) · Option a / b', margin + 3, y + 4.8);
  y += 9;

  exam.teil2.situations.forEach((it) => {
    doc.setFont('helvetica', 'bold');
    doc.text(`${it.number}.`, margin + 4, y + 4);
    drawCheckbox(doc, margin + 22, y + 4.2, filled && it.correctAnswer === 'a', 3.2);
    doc.setFont('helvetica', 'normal');
    doc.text('a', margin + 27, y + 4);
    drawCheckbox(doc, margin + 44, y + 4.2, filled && it.correctAnswer === 'b', 3.2);
    doc.text('b', margin + 49, y + 4);
    y += 7;
  });

  y += 3;
  // Teil 3
  doc.setFillColor(226, 232, 240);
  doc.rect(margin, y, contentWidth, 7, 'F');
  doc.setFont('helvetica', 'bold');
  doc.text('TEIL 3 (Aufgaben 11–15) · Richtig / Falsch', margin + 3, y + 4.8);
  y += 9;

  exam.teil3.items.forEach((it) => {
    doc.setFont('helvetica', 'bold');
    doc.text(`${it.number}.`, margin + 4, y + 4);
    drawCheckbox(doc, margin + 22, y + 4.2, filled && it.correctAnswer === 'Richtig', 3.2);
    doc.setFont('helvetica', 'normal');
    doc.text('Richtig', margin + 27, y + 4);
    drawCheckbox(doc, margin + 52, y + 4.2, filled && it.correctAnswer === 'Falsch', 3.2);
    doc.text('Falsch', margin + 57, y + 4);
    y += 7;
  });

  y += 6;
  doc.setDrawColor(15, 23, 42);
  doc.rect(margin, y, contentWidth, 24, 'D');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('PRÜFUNGSERGEBNIS (FÜR BEWERTENDE)', margin + 4, y + 6);
  doc.setFont('helvetica', 'normal');
  doc.text('Rohpunkte: _____ / 15    ·    Umrechnung (25er-Skala): _____ / 25 Punkte', margin + 4, y + 13);
  doc.text('[  ] BESTANDEN (ab 9 / 15 Rohpunkten = 15,0 / 25 P.)     [  ] NICHT BESTANDEN', margin + 4, y + 19.5);

  drawFooter(doc, exam, 1, 1, pageWidth, pageHeight, margin);
  return doc;
}

export function buildLesenSolutionsPdfDoc(exam: ExamModel): jsPDF {
  const doc = buildLesenAnswerSheetPdfDoc(exam, true);
  doc.addPage();
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;

  drawCornerMarks(doc, pageWidth, pageHeight);
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, 14, contentWidth, 11, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('OFFIZIELLE UMRECHNUNGSTABELLE (A1 LESEN: 15 ROHPUNKTE -> 25 PUNKTE)', margin + 4, 21);

  let y = 32;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(15, 23, 42);
  doc.text('Rohpunkte (0–15)', margin + 4, y);
  doc.text('Ergebnispunkte (0–25)', margin + 48, y);
  doc.text('Prozent', margin + 100, y);
  doc.text('Status', margin + 130, y);
  y += 4;

  OFFICIAL_A1_CONVERSION_TABLE.forEach((row, idx) => {
    const pass = row.raw >= 9;
    doc.setFillColor(idx % 2 === 0 ? 248 : 255, idx % 2 === 0 ? 250 : 255, idx % 2 === 0 ? 252 : 255);
    doc.setDrawColor(203, 213, 225);
    doc.rect(margin, y, contentWidth, 6.8, 'FD');
    doc.setFont('helvetica', row.raw === 9 ? 'bold' : 'normal');
    doc.setTextColor(pass ? 5 : 185, pass ? 150 : 28, pass ? 105 : 28);
    doc.text(`${row.raw} / 15`, margin + 4, y + 4.7);
    doc.text(`${row.scaled.toFixed(1)} / 25`, margin + 48, y + 4.7);
    doc.text(`${row.percent} %`, margin + 100, y + 4.7);
    doc.text(pass ? 'BESTANDEN' : 'NICHT BESTANDEN', margin + 130, y + 4.7);
    y += 6.8;
  });

  drawFooter(doc, exam, 2, 2, pageWidth, pageHeight, margin);
  return doc;
}

export function buildLesenAllExamsCompendiumPdfDoc(exams: ExamModel[]): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;

  drawCornerMarks(doc, pageWidth, pageHeight);
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, 15, contentWidth, 18, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('GOETHE / TELC A1 · MODUL LESEN KOMPENDIUM', margin + 5, 24);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Alle ${exams.length} Modellsätze (${exams.length * 15} Aufgaben) + Lösungsschlüssel`, margin + 5, 29.5);

  let y = 42;
  exams.forEach((ex) => {
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.rect(margin, y, contentWidth, 18, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text(sanitizePdfText(`Satz ${String(ex.examNumber).padStart(2, '0')}: ${ex.title}`), margin + 3, y + 6);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    const key1 = ex.teil1.items.map((i) => `${i.number}:${i.correctAnswer[0]}`).join(' ');
    const key2 = ex.teil2.situations.map((i) => `${i.number}:${i.correctAnswer}`).join(' ');
    const key3 = ex.teil3.items.map((i) => `${i.number}:${i.correctAnswer[0]}`).join(' ');
    doc.text(sanitizePdfText(`Schlüssel: T1 [${key1}]  |  T2 [${key2}]  |  T3 [${key3}]`), margin + 3, y + 13);
    y += 21;
    if (y > pageHeight - 30) {
      doc.addPage();
      y = 20;
    }
  });

  return doc;
}

export function generateLesenCandidatePdfBlob(exam: ExamModel): Blob {
  return buildLesenCandidatePdfDoc(exam).output('blob');
}

export function generateLesenBlankAnswerSheetPdfBlob(exam: ExamModel): Blob {
  return buildLesenAnswerSheetPdfDoc(exam, false).output('blob');
}

export function generateLesenSolutionsPdfBlob(exam: ExamModel): Blob {
  return buildLesenSolutionsPdfDoc(exam).output('blob');
}

export function generateLesenCompendiumPdfBlob(exams: ExamModel[]): Blob {
  return buildLesenAllExamsCompendiumPdfDoc(exams).output('blob');
}
