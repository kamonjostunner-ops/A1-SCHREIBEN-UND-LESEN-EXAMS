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
} from 'docx';
import { CandidateDetails, ExamSet } from '../../types/schreibenExam';
import { translatedSchreibenSets } from '../../data/schreiben/translatedTasks';
import {
  HIGH_SCORE_TIPS,
  HIGH_SCORE_PHRASE_GROUPS,
  CRITERION_BAND_A_GUIDE,
  PROOFREADING_CHECKLIST,
} from '../../data/schreiben/highScoreTips';
import { modelAnswerTranslations } from '../../data/schreiben/modelAnswerTranslations';

function createOfficialHeaderBar(leftText: string, middleText: string, rightText: string): Table {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 30, type: WidthType.PERCENTAGE },
            shading: { fill: 'F1F5F9' },
            borders: {
              top: { style: BorderStyle.SINGLE, size: 8, color: '0F172A' },
              bottom: { style: BorderStyle.SINGLE, size: 8, color: '0F172A' },
              left: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
              right: { style: BorderStyle.NONE },
            },
            children: [
              new Paragraph({
                children: [new TextRun({ text: leftText, bold: true, size: 18, color: '0F172A' })],
              }),
            ],
          }),
          new TableCell({
            width: { size: 40, type: WidthType.PERCENTAGE },
            shading: { fill: 'F1F5F9' },
            borders: {
              top: { style: BorderStyle.SINGLE, size: 8, color: '0F172A' },
              bottom: { style: BorderStyle.SINGLE, size: 8, color: '0F172A' },
              left: { style: BorderStyle.NONE },
              right: { style: BorderStyle.NONE },
            },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: middleText, bold: true, size: 18, color: '0F172A' })],
              }),
            ],
          }),
          new TableCell({
            width: { size: 30, type: WidthType.PERCENTAGE },
            shading: { fill: 'F1F5F9' },
            borders: {
              top: { style: BorderStyle.SINGLE, size: 8, color: '0F172A' },
              bottom: { style: BorderStyle.SINGLE, size: 8, color: '0F172A' },
              left: { style: BorderStyle.NONE },
              right: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
            },
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [new TextRun({ text: rightText, bold: true, size: 18, color: '0F172A' })],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

function createRuledAnswerTable(
  count: number = 12,
  startLine: number = 1,
  headerTitle: string = 'OFFIZIELLES REINSCHRIFTFELD · BITTE LESERLICH MIT KUGELSCHREIBER SCHREIBEN'
): (Table | Paragraph)[] {
  const tableRows: TableRow[] = [];

  tableRows.push(
    new TableRow({
      tableHeader: true,
      children: [
        new TableCell({
          width: { size: 7, type: WidthType.PERCENTAGE },
          shading: { fill: '0F172A' },
          borders: {
            top: { style: BorderStyle.SINGLE, size: 6, color: '0F172A' },
            bottom: { style: BorderStyle.SINGLE, size: 6, color: '0F172A' },
            left: { style: BorderStyle.SINGLE, size: 6, color: '0F172A' },
            right: { style: BorderStyle.SINGLE, size: 6, color: '0F172A' },
          },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [new TextRun({ text: 'Nr.', bold: true, size: 14, color: 'FFFFFF' })],
            }),
          ],
        }),
        new TableCell({
          width: { size: 93, type: WidthType.PERCENTAGE },
          shading: { fill: '0F172A' },
          borders: {
            top: { style: BorderStyle.SINGLE, size: 6, color: '0F172A' },
            bottom: { style: BorderStyle.SINGLE, size: 6, color: '0F172A' },
            left: { style: BorderStyle.SINGLE, size: 6, color: '0F172A' },
            right: { style: BorderStyle.SINGLE, size: 6, color: '0F172A' },
          },
          children: [
            new Paragraph({
              children: [new TextRun({ text: headerTitle, bold: true, size: 14, color: 'FFFFFF' })],
            }),
          ],
        }),
      ],
    })
  );

  for (let i = 0; i < count; i++) {
    tableRows.push(
      new TableRow({
        children: [
          new TableCell({
            width: { size: 7, type: WidthType.PERCENTAGE },
            shading: { fill: 'F8FAFC' },
            borders: {
              top: { style: BorderStyle.NONE },
              bottom: { style: BorderStyle.SINGLE, size: 4, color: 'E2E8F0' },
              left: { style: BorderStyle.SINGLE, size: 6, color: '0F172A' },
              right: { style: BorderStyle.SINGLE, size: 6, color: '0F172A' },
            },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 80, after: 80 },
                children: [
                  new TextRun({
                    text: String(startLine + i).padStart(2, '0'),
                    bold: true,
                    size: 16,
                    color: '94A3B8',
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 93, type: WidthType.PERCENTAGE },
            shading: { fill: 'FFFFFF' },
            borders: {
              top: { style: BorderStyle.NONE },
              left: { style: BorderStyle.NONE },
              right: { style: BorderStyle.SINGLE, size: 6, color: '0F172A' },
              bottom: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
            },
            children: [
              new Paragraph({
                spacing: { before: 80, after: 80 },
                children: [new TextRun({ text: ' ', size: 18 })],
              }),
            ],
          }),
        ],
      })
    );
  }

  return [
    new Paragraph({ spacing: { before: 140, after: 40 } }),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: tableRows,
    }),
  ];
}

function createTeil1FormTable(examSet: ExamSet, filledValues?: Record<number, string>): Table {
  const rows: TableRow[] = [
    new TableRow({
      tableHeader: true,
      children: [
        new TableCell({
          columnSpan: 3,
          shading: { fill: '0F172A' },
          margins: { top: 80, bottom: 80, left: 120, right: 120 },
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: examSet.tasks.teil1.formTitle,
                  bold: true,
                  size: 19,
                  color: 'FFFFFF',
                }),
              ],
            }),
          ],
        }),
      ],
    }),
    new TableRow({
      children: [
        new TableCell({
          width: { size: 8, type: WidthType.PERCENTAGE },
          shading: { fill: 'E2E8F0' },
          margins: { top: 65, bottom: 65, left: 80, right: 80 },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [new TextRun({ text: '0', bold: true, size: 17, color: '0F172A' })],
            }),
          ],
        }),
        new TableCell({
          width: { size: 40, type: WidthType.PERCENTAGE },
          shading: { fill: 'F8FAFC' },
          margins: { top: 65, bottom: 65, left: 100, right: 100 },
          children: [
            new Paragraph({
              children: [new TextRun({ text: examSet.tasks.teil1.exampleField.label, bold: true, size: 17 })],
            }),
          ],
        }),
        new TableCell({
          width: { size: 52, type: WidthType.PERCENTAGE },
          shading: { fill: 'F8FAFC' },
          margins: { top: 65, bottom: 65, left: 100, right: 100 },
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: `${examSet.tasks.teil1.exampleField.value}  (Beispiel)`,
                  italics: true,
                  size: 17,
                  color: '475569',
                }),
              ],
            }),
          ],
        }),
      ],
    }),
    ...examSet.tasks.teil1.fields.map((field) => {
      const val = filledValues?.[field.number];
      return new TableRow({
        children: [
          new TableCell({
            width: { size: 8, type: WidthType.PERCENTAGE },
            shading: { fill: 'F1F5F9' },
            margins: { top: 80, bottom: 80, left: 80, right: 80 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: `(${field.number})`, bold: true, size: 18, color: '0F172A' })],
              }),
            ],
          }),
          new TableCell({
            width: { size: 40, type: WidthType.PERCENTAGE },
            margins: { top: 80, bottom: 80, left: 100, right: 100 },
            children: [
              new Paragraph({
                children: [new TextRun({ text: field.label, bold: true, size: 18, color: '0F172A' })],
              }),
            ],
          }),
          new TableCell({
            width: { size: 52, type: WidthType.PERCENTAGE },
            margins: { top: 80, bottom: 80, left: 100, right: 100 },
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: val ? val : '_______________________________________',
                    bold: Boolean(val),
                    size: 18,
                    color: val ? '0F172A' : '94A3B8',
                  }),
                ],
              }),
            ],
          }),
        ],
      });
    }),
  ];

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows,
  });
}

/**
 * Exports an official A1 Schreiben Exam as an editable Word .docx document
 */
export async function exportSchreibenExamToDocx(
  examSet: ExamSet,
  candidate?: CandidateDetails
): Promise<Blob> {
  const blankLine = '___________________________';
  const candLastName = candidate?.lastName?.trim() || blankLine;
  const candFirstName = candidate?.firstName?.trim() || blankLine;
  const candBirth = candidate?.birthDate?.trim() || '_____._____._________';
  const candPtn = candidate?.ptnNumber?.trim() || '_____________________';
  const candInstCity =
    [candidate?.institution?.trim(), candidate?.city?.trim()].filter(Boolean).join(', ') || blankLine;
  const candDate = candidate?.examDate?.trim() || '_____._____._________';

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1134, right: 1134, bottom: 1134, left: 1134 },
          },
        },
        children: [
          // ==================== COVER PAGE ====================
          createOfficialHeaderBar('START DEUTSCH 1 / TELC A1', 'ZERTIFIKAT A1', 'MODUL SCHREIBEN'),
          new Paragraph({ spacing: { before: 240, after: 80 } }),

          new Paragraph({
            children: [
              new TextRun({
                text: 'GOETHE-ZERTIFIKAT A1: START DEUTSCH 1 / TELC A1',
                bold: true,
                size: 30,
                color: '0F172A',
              }),
            ],
          }),

          new Paragraph({
            children: [
              new TextRun({
                text: `KANDIDATENBLÄTTER • PRÜFUNGSSATZ ${examSet.id} (${examSet.code})`,
                bold: true,
                size: 24,
                color: 'EA580C',
              }),
            ],
          }),

          new Paragraph({
            children: [
              new TextRun({
                text: `${examSet.title['de']} • Gesamtarbeitszeit: 20 Minuten · max. 25 Punkte`,
                size: 20,
                color: '64748B',
              }),
            ],
          }),

          new Paragraph({ spacing: { before: 200, after: 120 } }),

          // Candidate Info Table
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    shading: { fill: '0F172A' },
                    columnSpan: 2,
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: 'ANGABEN ZUR PERSON DES PRÜFUNGSTEILNEHMERS',
                            bold: true,
                            color: 'FFFFFF',
                            size: 18,
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: 'Nachname: ', bold: true, size: 18 }),
                          new TextRun({ text: candLastName, size: 18 }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: 'Vorname: ', bold: true, size: 18 }),
                          new TextRun({ text: candFirstName, size: 18 }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: 'Geburtsdatum: ', bold: true, size: 18 }),
                          new TextRun({ text: candBirth, size: 18 }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: 'PTN-Nummer: ', bold: true, size: 18 }),
                          new TextRun({ text: candPtn, size: 18 }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: 'Institution / Prüfungsort: ', bold: true, size: 18 }),
                          new TextRun({ text: candInstCity, size: 18 }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: 'Prüfungsdatum: ', bold: true, size: 18 }),
                          new TextRun({ text: candDate, size: 18 }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),

          new Paragraph({ spacing: { before: 200, after: 100 } }),

          // Overview Table
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({ shading: { fill: 'E2E8F0' }, children: [new Paragraph({ children: [new TextRun({ text: 'Teil', bold: true, size: 18 })] })] }),
                  new TableCell({ shading: { fill: 'E2E8F0' }, children: [new Paragraph({ children: [new TextRun({ text: 'Aufgabentyp', bold: true, size: 18 })] })] }),
                  new TableCell({ shading: { fill: 'E2E8F0' }, children: [new Paragraph({ children: [new TextRun({ text: 'Richtzeit', bold: true, size: 18 })] })] }),
                  new TableCell({ shading: { fill: 'E2E8F0' }, children: [new Paragraph({ children: [new TextRun({ text: 'Umfang', bold: true, size: 18 })] })] }),
                  new TableCell({ shading: { fill: 'E2E8F0' }, children: [new Paragraph({ children: [new TextRun({ text: 'Rohpunkte', bold: true, size: 18 })] })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Teil 1', bold: true, size: 18 })] })] }),
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Formular ausfüllen', size: 18 })] })] }),
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'ca. 8 Min.', size: 18 })] })] }),
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: '5 Felder (1–5)', size: 18 })] })] }),
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: '5 Rohpunkte', bold: true, size: 18 })] })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Teil 2', bold: true, size: 18 })] })] }),
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Kurze E-Mail / Mitteilung', size: 18 })] })] }),
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'ca. 12 Min.', size: 18 })] })] }),
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'ca. 30 Wörter', size: 18 })] })] }),
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: '10 Rohpunkte', bold: true, size: 18 })] })] }),
                ],
              }),
            ],
          }),

          new Paragraph({ spacing: { before: 160, after: 80 } }),
          new Paragraph({
            children: [
              new TextRun({
                text: 'Umrechnung: 15 Rohpunkte entsprechen 25 Prüfungspunkten. Bestehensgrenze: mind. 9 von 15 Rohpunkten (15 / 25 Punkten, 60 %). Keine Hilfsmittel erlaubt.',
                italics: true,
                size: 16,
                color: '64748B',
              }),
            ],
          }),

          // ==================== PAGE BREAK: TEIL 1 ====================
          new Paragraph({ children: [new PageBreak()] }),
          createOfficialHeaderBar(`PRÜFUNGSSATZ ${examSet.id}`, 'TEIL 1', 'FORMULAR AUSFÜLLEN'),
          new Paragraph({ spacing: { before: 180, after: 80 } }),

          new Paragraph({
            children: [
              new TextRun({
                text: 'TEIL 1: FORMULAR AUSFÜLLEN (Arbeitszeit: ca. 8 Minuten • max. 5 Rohpunkte)',
                bold: true,
                size: 24,
                color: '0F172A',
              }),
            ],
          }),

          new Paragraph({ spacing: { before: 100, after: 80 } }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    shading: { fill: 'F8FAFC' },
                    borders: {
                      top: { style: BorderStyle.SINGLE, size: 6, color: '0F172A' },
                      bottom: { style: BorderStyle.SINGLE, size: 6, color: '0F172A' },
                      left: { style: BorderStyle.SINGLE, size: 6, color: '0F172A' },
                      right: { style: BorderStyle.SINGLE, size: 6, color: '0F172A' },
                    },
                    children: [
                      new Paragraph({
                        spacing: { before: 80, after: 40 },
                        children: [new TextRun({ text: 'SITUATION:', bold: true, size: 18 })],
                      }),
                      new Paragraph({
                        spacing: { before: 40, after: 80 },
                        children: [new TextRun({ text: examSet.tasks.teil1.scenario, size: 20 })],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),

          new Paragraph({ spacing: { before: 140, after: 60 } }),
          createTeil1FormTable(examSet),

          // ==================== PAGE BREAK: TEIL 2 ====================
          new Paragraph({ children: [new PageBreak()] }),
          createOfficialHeaderBar(`PRÜFUNGSSATZ ${examSet.id}`, 'TEIL 2', 'KURZE E-MAIL / MITTEILUNG'),
          new Paragraph({ spacing: { before: 180, after: 80 } }),

          new Paragraph({
            children: [
              new TextRun({
                text: 'TEIL 2: KURZE E-MAIL (Arbeitszeit: ca. 12 Minuten • ca. 30 Wörter • max. 10 Rohpunkte)',
                bold: true,
                size: 24,
                color: '0F172A',
              }),
            ],
          }),

          new Paragraph({ spacing: { before: 100, after: 60 } }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    shading: { fill: 'F8FAFC' },
                    borders: {
                      top: { style: BorderStyle.SINGLE, size: 6, color: '0F172A' },
                      bottom: { style: BorderStyle.SINGLE, size: 6, color: '0F172A' },
                      left: { style: BorderStyle.SINGLE, size: 6, color: '0F172A' },
                      right: { style: BorderStyle.SINGLE, size: 6, color: '0F172A' },
                    },
                    children: [
                      new Paragraph({
                        spacing: { before: 60, after: 30 },
                        children: [
                          new TextRun({ text: 'Empfänger/-in: ', bold: true, size: 18 }),
                          new TextRun({
                            text: `${examSet.tasks.teil2.recipient} (${examSet.tasks.teil2.register === 'formell' ? 'formell: Sie' : 'informell: du'})`,
                            size: 18,
                          }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { before: 40, after: 60 },
                        children: [new TextRun({ text: examSet.tasks.teil2.scenario, size: 20 })],
                      }),
                      new Paragraph({
                        spacing: { before: 40, after: 30 },
                        children: [new TextRun({ text: 'Schreiben Sie zu jedem Punkt ein bis zwei Sätze:', bold: true, size: 18 })],
                      }),
                      ...examSet.tasks.teil2.bullets.map((bullet, idx) =>
                        new Paragraph({
                          spacing: { before: 25, after: 25 },
                          children: [new TextRun({ text: `• Punkt ${idx + 1}: ${bullet}`, bold: true, size: 18 })],
                        })
                      ),
                      new Paragraph({
                        spacing: { before: 60, after: 40 },
                        children: [
                          new TextRun({
                            text: 'Schreiben Sie circa 30 Wörter. Vergessen Sie nicht die Anrede am Anfang und den Gruß am Ende.',
                            italics: true,
                            size: 16,
                            color: '475569',
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),

          ...createRuledAnswerTable(12, 1, 'ANTWORTBOGEN · REINSCHRIFT TEIL 2 (CA. 30 WÖRTER · BITTE LESERLICH SCHREIBEN)'),

          new Paragraph({ spacing: { before: 180, after: 80 } }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({ shading: { fill: '0F172A' }, columnSpan: 4, children: [new Paragraph({ children: [new TextRun({ text: 'BEWERTUNGSBOGEN A1 SCHREIBEN (NUR FÜR PRÜFER)', bold: true, color: 'FFFFFF', size: 16 })] })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Teil 1 (5 Felder × 1 P.)', bold: true, size: 16 })] })] }),
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: '[  ] F1  [  ] F2  [  ] F3  [  ] F4  [  ] F5', size: 15 })] })] }),
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Rohpunkte Teil 1:', size: 16 })] })] }),
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: '___ / 5 P.', bold: true, size: 16 })] })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Teil 2 (3 Punkte + Gestaltung)', bold: true, size: 16 })] })] }),
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'P1 [  /3]  P2 [  /3]  P3 [  /3]  Gest. [  /1]', size: 15 })] })] }),
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Rohpunkte Teil 2:', size: 16 })] })] }),
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: '___ / 10 P.', bold: true, size: 16 })] })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ columnSpan: 2, children: [new Paragraph({ children: [new TextRun({ text: 'GESAMT (Rohpunkte × 25 / 15) · Bestehensgrenze: 15 / 25 P.', italics: true, size: 15 })] })] }),
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Roh: ___ / 15', bold: true, size: 16 })] })] }),
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Skala: ___ / 25 P.', bold: true, size: 17, color: 'EA580C' })] })] }),
                ],
              }),
            ],
          }),
        ],
      },
    ],
  });

  return await Packer.toBlob(doc);
}

function wrapTextToRuledLines(text: string, maxCharsPerLine: number = 76): string[] {
  const blocks = text.trim().split(/\r?\n/);
  const lines: string[] = [];

  for (const block of blocks) {
    const trimmed = block.trim();
    if (!trimmed) {
      lines.push('');
      continue;
    }
    const words = trimmed.split(/\s+/);
    let current = '';
    for (const word of words) {
      if (!current) {
        current = word;
      } else if (current.length + 1 + word.length <= maxCharsPerLine) {
        current += ' ' + word;
      } else {
        lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }

  return lines;
}

function buildRuledModelAnswerTable(modelText: string): Table {
  const textLines = wrapTextToRuledLines(modelText, 76);
  const totalRows = Math.max(textLines.length + 1, 8);

  const rows: TableRow[] = [];
  for (let i = 0; i < totalRows; i++) {
    const isFirst = i === 0;
    const isLast = i === totalRows - 1;
    const lineContent = textLines[i] || '';

    rows.push(
      new TableRow({
        children: [
          new TableCell({
            width: { size: 7, type: WidthType.PERCENTAGE },
            shading: { fill: 'F8FAFC' },
            margins: { top: 45, bottom: 45, left: 60, right: 60 },
            borders: {
              top: isFirst ? { style: BorderStyle.SINGLE, size: 12, color: '0F172A' } : { style: BorderStyle.NONE },
              bottom: isLast
                ? { style: BorderStyle.SINGLE, size: 12, color: '0F172A' }
                : { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
              left: { style: BorderStyle.SINGLE, size: 12, color: '0F172A' },
              right: { style: BorderStyle.SINGLE, size: 12, color: '0F172A' },
            },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 0, after: 0 },
                children: [
                  new TextRun({
                    text: String(i + 1),
                    bold: true,
                    font: 'Calibri',
                    size: 15,
                    color: '64748B',
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 93, type: WidthType.PERCENTAGE },
            shading: { fill: 'FFFFFF' },
            margins: { top: 45, bottom: 45, left: 130, right: 110 },
            borders: {
              top: isFirst ? { style: BorderStyle.SINGLE, size: 12, color: '0F172A' } : { style: BorderStyle.NONE },
              bottom: isLast
                ? { style: BorderStyle.SINGLE, size: 12, color: '0F172A' }
                : { style: BorderStyle.SINGLE, size: 4, color: '94A3B8' },
              left: { style: BorderStyle.NONE },
              right: { style: BorderStyle.SINGLE, size: 12, color: '0F172A' },
            },
            children: [
              new Paragraph({
                spacing: { before: 0, after: 0 },
                children: [
                  new TextRun({
                    text: lineContent || ' ',
                    font: 'Calibri',
                    size: 19,
                    color: '0F172A',
                  }),
                ],
              }),
            ],
          }),
        ],
      })
    );
  }

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows,
  });
}

function buildEditorialParagraphs(
  text: string,
  style: { italic?: boolean; color?: string; font?: string; size?: number } = {}
): Paragraph[] {
  const { italic = false, color = '0F172A', font = 'Georgia', size = 20 } = style;
  return text.split(/\r?\n/).map((line) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return new Paragraph({ spacing: { before: 35, after: 45 } });
    }
    return new Paragraph({
      spacing: { before: 25, after: 45, line: 280 },
      children: [new TextRun({ text: trimmed, italics: italic, font, size, color })],
    });
  });
}

/**
 * Exports Model Answers & Bilingual Guide as an editable Word .docx document
 */
export async function exportSchreibenModelAnswersToDocx(examSet: ExamSet): Promise<Blob> {
  const translatedSet = translatedSchreibenSets[examSet.id];
  const answerTrans = modelAnswerTranslations[examSet.id];

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 960, right: 960, bottom: 960, left: 960 },
          },
        },
        children: [
          // ==================== PAGE 1: TEIL 1 & TEIL 2 MODEL ANSWERS ====================
          createOfficialHeaderBar('START DEUTSCH 1 / TELC A1', `SATZ ${examSet.id} · ${examSet.code}`, 'MUSTERLÖSUNGEN (DE & EN)'),
          new Paragraph({ spacing: { before: 120, after: 40 } }),

          new Paragraph({
            children: [
              new TextRun({
                text: `MUSTERLÖSUNGEN · PRÜFUNGSSATZ ${examSet.id}: ${examSet.title['de']}`,
                bold: true,
                size: 24,
                color: '0F172A',
              }),
            ],
          }),
          new Paragraph({
            spacing: { before: 20, after: 120 },
            children: [
              new TextRun({
                text: `EN: ${examSet.title['en']} · Zielwertung: 15 / 15 Rohpunkte = 25 / 25 Punkten`,
                italics: true,
                size: 18,
                color: '475569',
              }),
            ],
          }),

          // Teil 1 Section
          new Paragraph({
            spacing: { before: 60, after: 40 },
            children: [
              new TextRun({
                text: 'TEIL 1: FORMULAR AUSFÜLLEN (5 / 5 ROHPUNKTE)',
                bold: true,
                size: 20,
                color: '1E3A8A',
              }),
            ],
          }),
          new Paragraph({
            spacing: { before: 20, after: 60 },
            children: [new TextRun({ text: examSet.tasks.teil1.scenario, size: 18, color: '1E293B' })],
          }),
          createTeil1FormTable(examSet, examSet.modelAnswers.teil1.formValues),
          new Paragraph({
            spacing: { before: 60, after: 100 },
            children: [
              new TextRun({ text: 'DE Analyse: ', bold: true, size: 17, color: '0F172A' }),
              new TextRun({ text: examSet.modelAnswers.teil1.examinerNotes['de'], size: 17, color: '334155' }),
            ],
          }),
          new Paragraph({
            spacing: { before: 0, after: 140 },
            children: [
              new TextRun({ text: 'EN Note: ', bold: true, size: 17, color: '059669' }),
              new TextRun({ text: examSet.modelAnswers.teil1.examinerNotes['en'], italics: true, size: 17, color: '475569' }),
            ],
          }),

          // Teil 2 Section
          new Paragraph({
            spacing: { before: 80, after: 40 },
            children: [
              new TextRun({
                text: `TEIL 2: KURZE E-MAIL (${examSet.modelAnswers.teil2.wordCount} WÖRTER · 10 / 10 ROHPUNKTE)`,
                bold: true,
                size: 20,
                color: '0F766E',
              }),
            ],
          }),
          new Paragraph({
            spacing: { before: 20, after: 40 },
            children: [
              new TextRun({ text: `${examSet.tasks.teil2.scenario} `, size: 18, color: '1E293B' }),
              new TextRun({ text: `(EN: ${translatedSet?.teil2.scenario || ''})`, italics: true, size: 17, color: '64748B' }),
            ],
          }),
          ...examSet.tasks.teil2.bullets.map((b, i) =>
            new Paragraph({
              spacing: { before: 15, after: 15 },
              children: [new TextRun({ text: `• Punkt ${i + 1}: ${b}`, bold: true, size: 17, color: '0F172A' })],
            })
          ),

          new Paragraph({
            spacing: { before: 80, after: 40 },
            children: [
              new TextRun({
                text: `MUSTERLÖSUNG (${examSet.modelAnswers.teil2.subjectOrHeader || 'E-Mail'}):`,
                bold: true,
                size: 17,
                color: '0F172A',
              }),
            ],
          }),
          buildRuledModelAnswerTable(examSet.modelAnswers.teil2.text),

          new Paragraph({ spacing: { before: 80, after: 20 } }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    shading: { fill: 'F8FAFC' },
                    margins: { top: 80, bottom: 80, left: 140, right: 140 },
                    children: [
                      new Paragraph({
                        spacing: { before: 10, after: 30 },
                        children: [
                          new TextRun({
                            text: `ENGLISH TRANSLATION (${answerTrans?.teil2.subject || ''}):`,
                            bold: true,
                            size: 17,
                            color: '059669',
                          }),
                        ],
                      }),
                      ...buildEditorialParagraphs(answerTrans?.teil2.text || '', {
                        italic: true,
                        color: '334155',
                        size: 18,
                      }),
                      new Paragraph({
                        spacing: { before: 40, after: 20 },
                        children: [
                          new TextRun({ text: 'Schlüsselphrasen: ', bold: true, size: 16, color: '0F172A' }),
                          new TextRun({ text: examSet.modelAnswers.teil2.keyPhrases.join('  •  '), size: 16, color: '1E3A8A' }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { before: 30, after: 20 },
                        children: [
                          new TextRun({ text: 'DE Analyse: ', bold: true, size: 16, color: '0F172A' }),
                          new TextRun({ text: examSet.modelAnswers.teil2.examinerNotes['de'], size: 16, color: '334155' }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { before: 10, after: 10 },
                        children: [
                          new TextRun({ text: 'EN Analysis: ', bold: true, size: 16, color: '059669' }),
                          new TextRun({ text: examSet.modelAnswers.teil2.examinerNotes['en'], italics: true, size: 16, color: '475569' }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),

          // ==================== PAGE 2: HIGH-SCORE TIPS, CRITERIA & PHRASE BANK ====================
          new Paragraph({ children: [new PageBreak()] }),
          createOfficialHeaderBar('START DEUTSCH 1 / TELC A1', 'ERFOLGSSTRATEGIEN & REDEMITTEL', 'BESTNOTEN-LEITFADEN'),
          new Paragraph({ spacing: { before: 120, after: 60 } }),

          new Paragraph({
            children: [
              new TextRun({
                text: 'TIPPS FÜR VOLLE PUNKTZAHL (25 / 25 P.) · HIGH-SCORE STRATEGIES (DE & EN)',
                bold: true,
                size: 20,
                color: '0F172A',
              }),
            ],
          }),
          new Paragraph({ spacing: { before: 40, after: 40 } }),

          ...HIGH_SCORE_TIPS.map((tip) =>
            new Paragraph({
              spacing: { before: 40, after: 60 },
              children: [
                new TextRun({ text: `${tip.num}. ${tip.titleDe} `, bold: true, size: 17, color: '0F172A' }),
                new TextRun({ text: `(${tip.titleEn}): `, bold: true, italics: true, size: 16, color: '059669' }),
                new TextRun({ text: `${tip.tipDe} `, size: 16, color: '334155' }),
                new TextRun({ text: `EN: ${tip.tipEn}`, italics: true, size: 15, color: '64748B' }),
              ],
            })
          ),

          new Paragraph({ spacing: { before: 100, after: 40 } }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                tableHeader: true,
                children: [
                  new TableCell({ width: { size: 25, type: WidthType.PERCENTAGE }, shading: { fill: '0F172A' }, children: [new Paragraph({ children: [new TextRun({ text: 'Bereich / Part', bold: true, color: 'FFFFFF', size: 16 })] })] }),
                  new TableCell({ width: { size: 20, type: WidthType.PERCENTAGE }, shading: { fill: '0F172A' }, children: [new Paragraph({ children: [new TextRun({ text: 'Punkte', bold: true, color: 'FFFFFF', size: 16 })] })] }),
                  new TableCell({ width: { size: 55, type: WidthType.PERCENTAGE }, shading: { fill: '0F172A' }, children: [new Paragraph({ children: [new TextRun({ text: 'Anforderung (DE / EN)', bold: true, color: 'FFFFFF', size: 16 })] })] }),
                ],
              }),
              ...CRITERION_BAND_A_GUIDE.map((row, idx) =>
                new TableRow({
                  children: [
                    new TableCell({
                      shading: { fill: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' },
                      children: [
                        new Paragraph({ children: [new TextRun({ text: `${row.nameDe}`, bold: true, size: 16 })] }),
                        new Paragraph({ children: [new TextRun({ text: `${row.nameEn}`, italics: true, size: 15, color: '059669' })] }),
                      ],
                    }),
                    new TableCell({
                      shading: { fill: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' },
                      children: [new Paragraph({ children: [new TextRun({ text: row.points, bold: true, size: 15 })] })],
                    }),
                    new TableCell({
                      shading: { fill: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' },
                      children: [
                        new Paragraph({ children: [new TextRun({ text: row.bandADe, size: 15 })] }),
                        new Paragraph({ children: [new TextRun({ text: row.bandAEn, italics: true, size: 14, color: '64748B' })] }),
                      ],
                    }),
                  ],
                })
              ),
            ],
          }),

          new Paragraph({ spacing: { before: 120, after: 40 } }),
          ...HIGH_SCORE_PHRASE_GROUPS.flatMap((group) => [
            new Paragraph({
              spacing: { before: 60, after: 20 },
              children: [
                new TextRun({ text: `${group.titleDe} | ${group.titleEn}`, bold: true, size: 17, color: '1E3A8A' }),
              ],
            }),
            ...group.phrases.map((p) =>
              new Paragraph({
                spacing: { before: 10, after: 15 },
                children: [
                  new TextRun({ text: `• ${p.german} `, bold: true, size: 16 }),
                  new TextRun({ text: `— ${p.english} `, size: 15, color: '475569' }),
                  new TextRun({ text: `(${p.note})`, italics: true, size: 14, color: '059669' }),
                ],
              })
            ),
          ]),

          new Paragraph({ spacing: { before: 100, after: 30 } }),
          new Paragraph({
            children: [
              new TextRun({ text: 'CHECKLISTE VOR DER ABGABE (DE & EN):', bold: true, size: 17, color: '0F766E' }),
            ],
          }),
          ...PROOFREADING_CHECKLIST.map((item) =>
            new Paragraph({
              spacing: { before: 15, after: 20 },
              children: [
                new TextRun({ text: '☐ ', bold: true, size: 16, color: '0F766E' }),
                new TextRun({ text: `${item.de} `, bold: true, size: 15 }),
                new TextRun({ text: `(${item.en})`, italics: true, size: 14, color: '64748B' }),
              ],
            })
          ),
        ],
      },
    ],
  });

  return await Packer.toBlob(doc);
}

/**
 * Generates clean text summary for an A1 Schreiben exam set
 */
export function exportSchreibenSummaryText(examSet: ExamSet): string {
  const numStr = String(examSet.id).padStart(2, '0');
  const formSummary = examSet.tasks.teil1.fields
    .map((f) => `  (${f.number}) ${f.label}: ${examSet.modelAnswers.teil1.formValues[f.number] || ''}`)
    .join('\n');

  return `================================================================================
GOETHE-ZERTIFIKAT A1 (START DEUTSCH 1) / TELC A1 • MODUL SCHREIBEN
PRÜFUNGSSATZ ${numStr} (${examSet.code}): ${examSet.title['de']}
THEMENFELD: ${examSet.themeCategory['de']}
GESAMTZEIT: 20 MINUTEN • ROHPUNKTE: 15 (SKALA: 25 PUNKTE) • BESTEHEN: 9/15 (15/25 P.)
================================================================================

--- TEIL 1: FORMULAR AUSFÜLLEN (ca. 8 Min. | 5 Felder | max. 5 Rohpunkte) ---
FORMULAR: ${examSet.tasks.teil1.formTitle}
SITUATION:
${examSet.tasks.teil1.scenario}

BEISPIEL (0): ${examSet.tasks.teil1.exampleField.label} -> ${examSet.tasks.teil1.exampleField.value}

MUSTERLÖSUNG FELDER (1-5):
${formSummary}

PRÜFERKOMMENTAR:
${examSet.modelAnswers.teil1.examinerNotes['de']}


--- TEIL 2: KURZE E-MAIL / MITTEILUNG (ca. 12 Min. | ca. 30 Wörter | max. 10 Rohpunkte) ---
EMPFÄNGER: ${examSet.tasks.teil2.recipient} (${examSet.tasks.teil2.register})
SITUATION:
${examSet.tasks.teil2.scenario}

LEITPUNKTE:
1. ${examSet.tasks.teil2.bullets[0]}
2. ${examSet.tasks.teil2.bullets[1]}
3. ${examSet.tasks.teil2.bullets[2]}

MUSTERLÖSUNG (${examSet.modelAnswers.teil2.wordCount} Wörter):
${examSet.modelAnswers.teil2.subjectOrHeader ? `${examSet.modelAnswers.teil2.subjectOrHeader}\n\n` : ''}${examSet.modelAnswers.teil2.text}

PRÜFERKOMMENTAR:
${examSet.modelAnswers.teil2.examinerNotes['de']}

================================================================================
OFFIZIELLES A1-BEWERTUNGSRASTER:
- Teil 1 (Formular): 5 Felder × 1 Rohpunkt = max. 5 Rohpunkte
- Teil 2 (E-Mail): 3 Inhaltspunkte (je 3 / 1,5 / 0 P.) + Gestaltung (1 / 0,5 / 0 P.) = max. 10 Rohpunkte
- Gesamtergebnis: 15 Rohpunkte × 25 / 15 = 25 Punkte (Bestehensgrenze: 15/25 Punkte = 60 %)
================================================================================
`;
}
