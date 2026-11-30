import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  BorderStyle,
  PageBreak,
  VerticalAlign,
  Footer,
  PageNumber,
} from 'docx';
import { ExamModel } from '../../types/lesenExam';
import { OFFICIAL_A1_CONVERSION_TABLE } from './scoreConversion';

const COMPACT_MARGINS = { top: 55, bottom: 55, left: 90, right: 90 };

function createGreyHeaderBar(leftText: string, middleText: string, rightText: string): Table {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 34, type: WidthType.PERCENTAGE },
            shading: { fill: 'E2E8F0' },
            margins: COMPACT_MARGINS,
            verticalAlign: VerticalAlign.CENTER,
            borders: {
              top: { style: BorderStyle.SINGLE, size: 10, color: '0F172A' },
              bottom: { style: BorderStyle.SINGLE, size: 10, color: '0F172A' },
              left: { style: BorderStyle.SINGLE, size: 6, color: '94A3B8' },
              right: { style: BorderStyle.NONE },
            },
            children: [
              new Paragraph({
                children: [new TextRun({ text: leftText, bold: true, size: 17, color: '0F172A', font: 'Calibri' })],
              }),
            ],
          }),
          new TableCell({
            width: { size: 32, type: WidthType.PERCENTAGE },
            shading: { fill: 'E2E8F0' },
            margins: COMPACT_MARGINS,
            verticalAlign: VerticalAlign.CENTER,
            borders: {
              top: { style: BorderStyle.SINGLE, size: 10, color: '0F172A' },
              bottom: { style: BorderStyle.SINGLE, size: 10, color: '0F172A' },
              left: { style: BorderStyle.NONE },
              right: { style: BorderStyle.NONE },
            },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: middleText, bold: true, size: 17, color: '0F172A', font: 'Calibri' })],
              }),
            ],
          }),
          new TableCell({
            width: { size: 34, type: WidthType.PERCENTAGE },
            shading: { fill: 'E2E8F0' },
            margins: COMPACT_MARGINS,
            verticalAlign: VerticalAlign.CENTER,
            borders: {
              top: { style: BorderStyle.SINGLE, size: 10, color: '0F172A' },
              bottom: { style: BorderStyle.SINGLE, size: 10, color: '0F172A' },
              left: { style: BorderStyle.NONE },
              right: { style: BorderStyle.SINGLE, size: 6, color: '94A3B8' },
            },
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [new TextRun({ text: rightText, bold: true, size: 17, color: '0F172A', font: 'Calibri' })],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

function createFooter(exam: ExamModel): Footer {
  const numStr = String(exam.examNumber).padStart(2, '0');
  return new Footer({
    children: [
      new Paragraph({
        alignment: AlignmentType.RIGHT,
        children: [
          new TextRun({
            text: `Goethe-Zertifikat A1 / telc A1 · Modul Lesen · Modellsatz ${numStr}   |   Seite `,
            size: 16,
            color: '64748B',
            font: 'Calibri',
          }),
          new TextRun({ children: [PageNumber.CURRENT], bold: true, size: 16, color: '334155', font: 'Calibri' }),
          new TextRun({ text: ' von ', size: 16, color: '64748B', font: 'Calibri' }),
          new TextRun({ children: [PageNumber.TOTAL_PAGES], bold: true, size: 16, color: '334155', font: 'Calibri' }),
        ],
      }),
    ],
  });
}

export async function exportExamToDocx(exam: ExamModel): Promise<Blob> {
  const numStr = String(exam.examNumber).padStart(2, '0');
  const children: (Paragraph | Table)[] = [];

  // Page 1: Cover
  children.push(
    createGreyHeaderBar(`Zertifikat A1 · Start Deutsch 1`, `MODUL LESEN`, `Modellsatz ${numStr}`),
    new Paragraph({
      spacing: { before: 180, after: 100 },
      children: [new TextRun({ text: exam.title, bold: true, size: 28, color: '0F172A', font: 'Calibri' })],
    }),
    new Paragraph({
      spacing: { after: 120 },
      children: [
        new TextRun({
          text: `Arbeitszeit: 25 Minuten · 3 Teile · 15 Aufgaben (max. 15 Rohpunkte = 25 Ergebnispunkte · Bestehensgrenze: 60% = 9 / 15 Rohpunkte)`,
          size: 19,
          color: '475569',
          font: 'Calibri',
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: 200 },
      children: [
        new TextRun({
          text: `Nachname, Vorname: ___________________________________   Institution: ${exam.candidateInfo.institution}, ${exam.candidateInfo.city}`,
          size: 20,
          font: 'Calibri',
        }),
      ],
    }),
    new Paragraph({ children: [new PageBreak()] })
  );

  // Page 2: Teil 1
  children.push(
    createGreyHeaderBar(`Zertifikat A1 · Satz ${numStr}`, 'Lesen · Teil 1', 'ca. 8 Minuten'),
    new Paragraph({
      spacing: { before: 140, after: 100 },
      children: [new TextRun({ text: exam.teil1.instruction, bold: true, size: 21, font: 'Calibri' })],
    })
  );

  [exam.teil1.message1, exam.teil1.message2].forEach((msg) => {
    children.push(
      new Paragraph({
        spacing: { before: 120, after: 60 },
        children: [new TextRun({ text: `${msg.label} — ${msg.subject} (Von: ${msg.sender})`, bold: true, size: 20, color: '1E3A8A', font: 'Calibri' })],
      }),
      new Paragraph({ children: [new TextRun({ text: msg.greeting, bold: true, size: 19, font: 'Calibri' })] }),
      new Paragraph({ spacing: { before: 40, after: 40 }, children: [new TextRun({ text: msg.body, size: 19, font: 'Calibri' })] }),
      new Paragraph({ spacing: { after: 100 }, children: [new TextRun({ text: msg.signoff.replace(/\n/g, ' — '), italics: true, size: 19, font: 'Calibri' })] })
    );
  });

  children.push(
    new Paragraph({
      spacing: { before: 100, after: 80 },
      children: [new TextRun({ text: `Beispiel (0): ${exam.teil1.beispiel.statement}   [ ] Richtig   [ ] Falsch   (Lösung: ${exam.teil1.beispiel.answer})`, bold: true, size: 18, color: '92400E', font: 'Calibri' })],
    })
  );
  exam.teil1.items.forEach((it) => {
    children.push(
      new Paragraph({
        spacing: { after: 80 },
        children: [
          new TextRun({ text: `${it.number}. ${it.statement}   ☐ Richtig   ☐ Falsch`, size: 19, font: 'Calibri' }),
        ],
      })
    );
  });

  children.push(new Paragraph({ children: [new PageBreak()] }));

  // Page 3: Teil 2
  children.push(
    createGreyHeaderBar(`Zertifikat A1 · Satz ${numStr}`, 'Lesen · Teil 2', 'ca. 9 Minuten'),
    new Paragraph({
      spacing: { before: 140, after: 100 },
      children: [new TextRun({ text: exam.teil2.instruction, bold: true, size: 21, font: 'Calibri' })],
    }),
    new Paragraph({
      spacing: { after: 100 },
      children: [new TextRun({ text: `0 (Beispiel): ${exam.teil2.beispiel.situation} -> Lösung: ${exam.teil2.beispiel.answer}`, bold: true, size: 18, color: '92400E', font: 'Calibri' })],
    })
  );

  exam.teil2.situations.forEach((sit) => {
    children.push(
      new Paragraph({
        spacing: { before: 120, after: 40 },
        children: [new TextRun({ text: `${sit.number}. ${sit.situation}`, bold: true, size: 20, font: 'Calibri' })],
      }),
      new Paragraph({
        children: [new TextRun({ text: `   ☐ a) ${sit.optionA.title} (${sit.optionA.headerOrUrl}): ${sit.optionA.body}`, size: 18, font: 'Calibri' })],
      }),
      new Paragraph({
        spacing: { after: 80 },
        children: [new TextRun({ text: `   ☐ b) ${sit.optionB.title} (${sit.optionB.headerOrUrl}): ${sit.optionB.body}`, size: 18, font: 'Calibri' })],
      })
    );
  });

  children.push(new Paragraph({ children: [new PageBreak()] }));

  // Page 4: Teil 3
  children.push(
    createGreyHeaderBar(`Zertifikat A1 · Satz ${numStr}`, 'Lesen · Teil 3', 'ca. 8 Minuten'),
    new Paragraph({
      spacing: { before: 140, after: 100 },
      children: [new TextRun({ text: exam.teil3.instruction, bold: true, size: 21, font: 'Calibri' })],
    }),
    new Paragraph({
      spacing: { after: 100 },
      children: [
        new TextRun({
          text: `0 (Beispiel) [${exam.teil3.beispiel.locationLabel}] ${exam.teil3.beispiel.signTitle}: "${exam.teil3.beispiel.signBody.replace(/\n/g, ' ')}" -> ${exam.teil3.beispiel.statement} (${exam.teil3.beispiel.answer})`,
          bold: true,
          size: 18,
          color: '92400E',
          font: 'Calibri',
        }),
      ],
    })
  );

  exam.teil3.items.forEach((it) => {
    children.push(
      new Paragraph({
        spacing: { before: 100, after: 30 },
        children: [new TextRun({ text: `${it.number}. [${it.locationLabel}] ${it.signTitle}: ${it.signBody.replace(/\n/g, ' ')}`, bold: true, size: 18, font: 'Calibri' })],
      }),
      new Paragraph({
        spacing: { after: 80 },
        children: [new TextRun({ text: `   Aussage: ${it.statement}   ☐ Richtig   ☐ Falsch`, size: 19, font: 'Calibri' })],
      })
    );
  });

  const doc = new Document({
    sections: [{ footers: { default: createFooter(exam) }, children }],
  });
  return Packer.toBlob(doc);
}

export async function exportBlankAnswerSheetToDocx(exam: ExamModel): Promise<Blob> {
  const numStr = String(exam.examNumber).padStart(2, '0');
  const rows: TableRow[] = [];

  exam.teil1.items.forEach((it) => {
    rows.push(
      new TableRow({
        children: [
          new TableCell({ children: [new Paragraph(`Teil 1 · Aufgabe ${it.number}`)] }),
          new TableCell({ children: [new Paragraph('☐ Richtig     ☐ Falsch')] }),
        ],
      })
    );
  });
  exam.teil2.situations.forEach((it) => {
    rows.push(
      new TableRow({
        children: [
          new TableCell({ children: [new Paragraph(`Teil 2 · Aufgabe ${it.number}`)] }),
          new TableCell({ children: [new Paragraph('☐ a           ☐ b')] }),
        ],
      })
    );
  });
  exam.teil3.items.forEach((it) => {
    rows.push(
      new TableRow({
        children: [
          new TableCell({ children: [new Paragraph(`Teil 3 · Aufgabe ${it.number}`)] }),
          new TableCell({ children: [new Paragraph('☐ Richtig     ☐ Falsch')] }),
        ],
      })
    );
  });

  const doc = new Document({
    sections: [
      {
        footers: { default: createFooter(exam) },
        children: [
          createGreyHeaderBar(`Goethe / telc A1`, `ANTWORTBOGEN LESEN`, `Satz ${numStr}`),
          new Paragraph({ spacing: { before: 160, after: 120 }, children: [new TextRun({ text: 'Name, Vorname: ____________________________________  PTN-Nr.: ________________', size: 20 })] }),
          new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows }),
        ],
      },
    ],
  });
  return Packer.toBlob(doc);
}

export async function exportAnswerKeyToDocx(exam: ExamModel): Promise<Blob> {
  const numStr = String(exam.examNumber).padStart(2, '0');
  const rows: TableRow[] = [
    new TableRow({
      children: [
        new TableCell({ shading: { fill: '0F172A' }, children: [new Paragraph({ children: [new TextRun({ text: 'Aufgabe', bold: true, color: 'FFFFFF' })] })] }),
        new TableCell({ shading: { fill: '0F172A' }, children: [new Paragraph({ children: [new TextRun({ text: 'Lösung', bold: true, color: 'FFFFFF' })] })] }),
        new TableCell({ shading: { fill: '0F172A' }, children: [new Paragraph({ children: [new TextRun({ text: 'Begründung', bold: true, color: 'FFFFFF' })] })] }),
      ],
    }),
  ];

  exam.teil1.items.forEach((it) => {
    rows.push(new TableRow({ children: [new TableCell({ children: [new Paragraph(`Teil 1 · Nr. ${it.number}`)] }), new TableCell({ children: [new Paragraph(it.correctAnswer)] }), new TableCell({ children: [new Paragraph(it.justification || '')] })] }));
  });
  exam.teil2.situations.forEach((it) => {
    rows.push(new TableRow({ children: [new TableCell({ children: [new Paragraph(`Teil 2 · Nr. ${it.number}`)] }), new TableCell({ children: [new Paragraph(it.correctAnswer)] }), new TableCell({ children: [new Paragraph(it.justification || '')] })] }));
  });
  exam.teil3.items.forEach((it) => {
    rows.push(new TableRow({ children: [new TableCell({ children: [new Paragraph(`Teil 3 · Nr. ${it.number}`)] }), new TableCell({ children: [new Paragraph(it.correctAnswer)] }), new TableCell({ children: [new Paragraph(it.justification || '')] })] }));
  });

  const convRows = OFFICIAL_A1_CONVERSION_TABLE.map(
    (r) =>
      new TableRow({
        children: [
          new TableCell({ children: [new Paragraph(`${r.raw} / 15`)] }),
          new TableCell({ children: [new Paragraph(`${r.scaled.toFixed(1)} / 25`)] }),
          new TableCell({ children: [new Paragraph(r.raw >= 9 ? 'BESTANDEN' : 'NICHT BESTANDEN')] }),
        ],
      })
  );

  const doc = new Document({
    sections: [
      {
        footers: { default: createFooter(exam) },
        children: [
          createGreyHeaderBar(`Goethe / telc A1`, `LÖSUNGSSCHLÜSSEL`, `Satz ${numStr}`),
          new Paragraph({ spacing: { before: 140, after: 100 }, children: [new TextRun({ text: exam.title, bold: true, size: 22 })] }),
          new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows }),
          new Paragraph({ spacing: { before: 200, after: 100 }, children: [new TextRun({ text: 'Umrechnungstabelle (15 Rohpunkte -> 25 Punkte · Passmarke >= 9 / 15)', bold: true, size: 20 })] }),
          new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: convRows }),
        ],
      },
    ],
  });
  return Packer.toBlob(doc);
}
