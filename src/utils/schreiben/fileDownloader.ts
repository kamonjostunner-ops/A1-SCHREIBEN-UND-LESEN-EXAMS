import { CandidateAnswers, CandidateDetails, ExamSet, Language } from '../../types/schreibenExam';

/**
 * Universal browser file download helper using native Blob and URL.createObjectURL
 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 100);
}

/**
 * Download arbitrary plain text content as a file (.txt, .md, .json, .csv)
 */
export function downloadTextFile(
  content: string,
  filename: string,
  mimeType: string = 'text/plain;charset=utf-8'
): void {
  const blob = new Blob([content], { type: mimeType });
  downloadBlob(blob, filename);
}

/**
 * Sanitize filename for safe file system saving
 */
export function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9_\-\.]/g, '_').replace(/_+/g, '_');
}

/**
 * Helper to count words
 */
export function countWords(text?: string): number {
  if (!text || !text.trim()) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/**
 * Helper to count filled Teil 1 form fields (1..5)
 */
export function countFilledFormFields(form?: Record<number, string>): number {
  if (!form) return 0;
  return [1, 2, 3, 4, 5].filter((num) => Boolean(form[num]?.trim())).length;
}

/**
 * Generates and downloads candidate essay & form transcript as .txt or .md
 */
export function exportCandidateEssayTranscript(
  examSet: ExamSet,
  candidate: CandidateDetails,
  answers: CandidateAnswers,
  lang: Language = 'de',
  format: 'txt' | 'md' = 'txt'
): void {
  const isDe = lang === 'de';
  const t1Filled = countFilledFormFields(answers.teil1Form);
  const t2Words = countWords(answers.teil2Text);

  const dateStr = candidate.examDate || new Date().toLocaleDateString(isDe ? 'de-DE' : 'en-US');
  const candName = `${candidate.lastName || 'Mustermann'}, ${candidate.firstName || 'Max'}`;

  let content = '';

  const formLinesMd = examSet.tasks.teil1.fields
    .map((f) => `| ${f.number} | ${f.label} | ${answers.teil1Form?.[f.number]?.trim() || '—'} |`)
    .join('\n');

  const formLinesTxt = examSet.tasks.teil1.fields
    .map((f) => `  [${f.number}] ${f.label}: ${answers.teil1Form?.[f.number]?.trim() || '[leer / empty]'}`)
    .join('\n');

  if (format === 'md') {
    content = `# Goethe-Zertifikat A1: Start Deutsch 1 / telc Deutsch A1 · Modul Schreiben
## ${isDe ? 'Kandidaten-Klausurtext & Prüfungsunterlagen' : 'Candidate Written Examination Transcript'}

---

### ${isDe ? 'Kandidatendaten' : 'Candidate Details'}
- **${isDe ? 'Name' : 'Full Name'}:** ${candName}
- **${isDe ? 'Geburtsdatum' : 'Date of Birth'}:** ${candidate.birthDate || '15.03.1995'}
- **${isDe ? 'PTN-Nummer' : 'PTN Number'}:** ${candidate.ptnNumber || 'PTN-10421'}
- **${isDe ? 'Institution / Prüfungsort' : 'Institution / City'}:** ${candidate.institution || 'Goethe-Institut'}, ${candidate.city || 'München'}
- **${isDe ? 'Prüfungsdatum' : 'Date of Examination'}:** ${dateStr}
- **${isDe ? 'Prüfungssatz' : 'Exam Set'}:** Satz ${examSet.id} (${examSet.code}) · "${examSet.title[lang]}"

---

### Teil 1: Formular ausfüllen (${examSet.tasks.teil1.formTitle})
- **${isDe ? 'Situation' : 'Scenario'}:** ${examSet.tasks.teil1.scenario}
- **${isDe ? 'Beispiel (0)' : 'Example (0)'}:** ${examSet.tasks.teil1.exampleField.label} → ${examSet.tasks.teil1.exampleField.value}
- **${isDe ? 'Ausgefüllte Felder' : 'Completed Fields'}:** ${t1Filled} / 5

| Nr. | ${isDe ? 'Formularfeld' : 'Form Field'} | ${isDe ? 'Kandidaten-Eintrag' : 'Candidate Entry'} |
|---|---|---|
${formLinesMd}

---

### Teil 2: Kurze Mitteilung / E-Mail (${isDe ? 'Empfänger' : 'Recipient'}: ${examSet.tasks.teil2.recipient})
- **${isDe ? 'Situation' : 'Scenario'}:** ${examSet.tasks.teil2.scenario}
- **${isDe ? 'Inhaltspunkte' : 'Bullet Points'}:**
  1. ${examSet.tasks.teil2.bullets[0]}
  2. ${examSet.tasks.teil2.bullets[1]}
  3. ${examSet.tasks.teil2.bullets[2]}
- **${isDe ? 'Wortanzahl' : 'Word Count'}:** ${t2Words} ${isDe ? 'Wörter (Ziel: ca. 30 Wörter)' : 'words (Target: approx. 30 words)'}
- **${isDe ? 'Status' : 'Target Status'}:** ${t2Words >= 20 ? '✓ ' + (isDe ? 'Zielumfang erreicht' : 'Target Met') : '⚠ ' + (isDe ? 'Zu kurz (< 20 Wörter)' : 'Under Target (< 20 words)')}

#### ${isDe ? 'Kandidatentext Teil 2:' : 'Candidate Answer Part 2:'}
\`\`\`
${answers.teil2Text?.trim() || (isDe ? '[Kein Text eingegeben]' : '[No answer entered]')}
\`\`\`

---

### ${isDe ? 'Zusammenfassung' : 'Summary'}
- **${isDe ? 'Vollständigkeit' : 'Completion'}:** ${(t1Filled > 0 ? 1 : 0) + (t2Words > 0 ? 1 : 0)} / 2 Teile bearbeitet (${t1Filled}/5 Felder · ${t2Words} Wörter)
- **${isDe ? 'Erstellt am' : 'Exported At'}:** ${new Date().toLocaleString(isDe ? 'de-DE' : 'en-US')}
`;
  } else {
    content = `================================================================================
GOETHE-ZERTIFIKAT A1 (START DEUTSCH 1) / TELC A1 · MODUL SCHREIBEN
${isDe ? 'OFFIZIELLER KANDIDATEN-TEXTAUSZUG' : 'OFFICIAL CANDIDATE EXAMINATION TRANSCRIPT'}
================================================================================

KANDIDATENDATEN / CANDIDATE DETAILS:
--------------------------------------------------------------------------------
Name:               ${candName}
Geburtsdatum:       ${candidate.birthDate || '15.03.1995'}
PTN-Nummer:         ${candidate.ptnNumber || 'PTN-10421'}
Institution / Ort:  ${candidate.institution || 'Goethe-Institut'}, ${candidate.city || 'München'}
Prüfungsdatum:      ${dateStr}
Prüfungssatz:       Satz ${examSet.id} (${examSet.code}) - ${examSet.title[lang]}
Themenbereich:      ${examSet.themeCategory[lang]}

STATISTIK:
--------------------------------------------------------------------------------
Teil 1 Formular:    ${t1Filled} / 5 Felder ausgefüllt (max. 5 Rohpunkte)
Teil 2 Wortanzahl:  ${t2Words} Wörter (Ziel: ca. 30 Wörter · max. 10 Rohpunkte)
Bearbeitungsstatus: ${(t1Filled > 0 ? 1 : 0) + (t2Words > 0 ? 1 : 0)} / 2 Teile bearbeitet


================================================================================
TEIL 1: FORMULAR AUSFÜLLEN (${examSet.tasks.teil1.formTitle})
================================================================================
Situation:
${examSet.tasks.teil1.scenario}

Beispiel (0): ${examSet.tasks.teil1.exampleField.label} -> ${examSet.tasks.teil1.exampleField.value}

Eingetragene Felder (${t1Filled}/5):
--------------------------------------------------------------------------------
${formLinesTxt}


================================================================================
TEIL 2: KURZE MITTEILUNG / E-MAIL (ca. 30 Wörter)
================================================================================
Empfänger/-in: ${examSet.tasks.teil2.recipient} (${examSet.tasks.teil2.register})
Situation:
${examSet.tasks.teil2.scenario}

Leitpunkte:
1. ${examSet.tasks.teil2.bullets[0]}
2. ${examSet.tasks.teil2.bullets[1]}
3. ${examSet.tasks.teil2.bullets[2]}

Kandidatentext (${t2Words} Wörter):
--------------------------------------------------------------------------------
${answers.teil2Text?.trim() || '[Kein Text eingegeben]'}


================================================================================
Erstellt am: ${new Date().toLocaleString('de-DE')}
CEFR Referenzniveau: A1 (Start Deutsch 1 / telc A1 Prüfungsstandard)
================================================================================
`;
  }

  const surname = sanitizeFilename(candidate.lastName || 'Kandidat');
  const filename = `A1_Schreiben_Satz${examSet.id}_${surname}_Antworten.${format}`;
  downloadTextFile(content, filename, format === 'md' ? 'text/markdown;charset=utf-8' : 'text/plain;charset=utf-8');
}

/**
 * Quick export for single task (Teil 1 formatted fields text or Teil 2 email)
 */
export function exportSingleTaskText(
  taskNumber: 1 | 2,
  examSet: ExamSet,
  text: string,
  candidate: CandidateDetails,
  lang: Language = 'de',
  format: 'txt' | 'md' = 'txt'
): void {
  const isDe = lang === 'de';
  const words = countWords(text);
  const surname = sanitizeFilename(candidate.lastName || 'Kandidat');
  const filename = `A1_Satz${examSet.id}_Teil${taskNumber}_${surname}.${format}`;

  let content = '';
  if (format === 'md') {
    content = `# A1 Schreiben · Satz ${examSet.id} · Teil ${taskNumber}
- **Kandidat:** ${candidate.lastName}, ${candidate.firstName} (PTN: ${candidate.ptnNumber})
- **Datum:** ${candidate.examDate || new Date().toLocaleDateString()}
${taskNumber === 2 ? `- **Wortanzahl:** ${words} Wörter (Ziel: ca. 30 Wörter)\n` : ''}
## ${taskNumber === 1 ? 'Formular-Einträge:' : 'Text:'}
\`\`\`
${text.trim() || (isDe ? '[Kein Text]' : '[No text]')}
\`\`\`
`;
  } else {
    content = `GOETHE / TELC A1 SCHREIBEN · SATZ ${examSet.id} · TEIL ${taskNumber}
Kandidat: ${candidate.lastName}, ${candidate.firstName} (PTN: ${candidate.ptnNumber})
Datum:    ${candidate.examDate || new Date().toLocaleDateString()}
${taskNumber === 2 ? `Wörter:   ${words} Wörter (Ziel: ca. 30 Wörter)\n` : ''}--------------------------------------------------------------------------------

${text.trim() || '[Kein Text]'}
`;
  }

  downloadTextFile(content, filename, format === 'md' ? 'text/markdown;charset=utf-8' : 'text/plain;charset=utf-8');
}

/**
 * Downloads official Model Answers transcript
 */
export function exportModelAnswersTranscript(
  examSet: ExamSet,
  lang: Language = 'de',
  format: 'txt' | 'md' = 'txt'
): void {
  const filename = `A1_Schreiben_Satz${examSet.id}_Musterloesungen.${format}`;

  const formModelMd = examSet.tasks.teil1.fields
    .map((f) => `| ${f.number} | ${f.label} | ${examSet.modelAnswers.teil1.formValues[f.number] || '—'} |`)
    .join('\n');

  const formModelTxt = examSet.tasks.teil1.fields
    .map((f) => `  [${f.number}] ${f.label}: ${examSet.modelAnswers.teil1.formValues[f.number] || '—'}`)
    .join('\n');

  let content = '';
  if (format === 'md') {
    content = `# Goethe-Zertifikat A1: Start Deutsch 1 · Modul Schreiben
## Musterlösungen & Bewertungsanalyse · Satz ${examSet.id} (${examSet.code})

### Teil 1: Formular ausfüllen (5 / 5 Rohpunkte)
**Formular:** ${examSet.tasks.teil1.formTitle}
- **Beispiel (0):** ${examSet.tasks.teil1.exampleField.label} → ${examSet.tasks.teil1.exampleField.value}

| Nr. | Formularfeld | Musterlösung |
|---|---|---|
${formModelMd}

**Didaktischer Kommentar:**
${examSet.modelAnswers.teil1.examinerNotes[lang]}

---

### Teil 2: Kurze E-Mail / Mitteilung (${examSet.modelAnswers.teil2.wordCount} Wörter · 10 / 10 Rohpunkte)
${examSet.modelAnswers.teil2.subjectOrHeader ? `**Betreff:** ${examSet.modelAnswers.teil2.subjectOrHeader}\n\n` : ''}
\`\`\`
${examSet.modelAnswers.teil2.text}
\`\`\`

**Didaktischer Kommentar:**
${examSet.modelAnswers.teil2.examinerNotes[lang]}
`;
  } else {
    content = `================================================================================
GOETHE / TELC A1 SCHREIBEN · SATZ ${examSet.id} (${examSet.code})
OFFIZIELLE MUSTERLÖSUNGEN (15 / 15 ROHPUNKTE -> 25 / 25 PUNKTE)
================================================================================

TEIL 1: FORMULAR AUSFÜLLEN (5 / 5 Rohpunkte):
Formular: ${examSet.tasks.teil1.formTitle}
Beispiel (0): ${examSet.tasks.teil1.exampleField.label} -> ${examSet.tasks.teil1.exampleField.value}
--------------------------------------------------------------------------------
${formModelTxt}

Prüferkommentar:
${examSet.modelAnswers.teil1.examinerNotes[lang]}


TEIL 2: KURZE E-MAIL (${examSet.modelAnswers.teil2.wordCount} Wörter · 10 / 10 Rohpunkte):
--------------------------------------------------------------------------------
${examSet.modelAnswers.teil2.subjectOrHeader ? `${examSet.modelAnswers.teil2.subjectOrHeader}\n\n` : ''}${examSet.modelAnswers.teil2.text}

Prüferkommentar:
${examSet.modelAnswers.teil2.examinerNotes[lang]}
`;
  }

  downloadTextFile(content, filename, format === 'md' ? 'text/markdown;charset=utf-8' : 'text/plain;charset=utf-8');
}

/**
 * Backup entire student portfolio across all 10 sets as a JSON file
 */
export function exportPortfolioBackupJson(
  allSets: ExamSet[],
  candidate: CandidateDetails,
  allAnswers: Record<number, CandidateAnswers>
): void {
  const backupData = {
    app: 'Goethe-telc-A1-Schreiben-Portal',
    version: '3.0-A1',
    exportedAt: new Date().toISOString(),
    candidate,
    examSetsCount: allSets.length,
    answers: allAnswers,
    stats: {
      totalSetsAnswered: Object.keys(allAnswers).filter((k) => {
        const a = allAnswers[Number(k)];
        return a && (countFilledFormFields(a.teil1Form) > 0 || Boolean(a.teil2Text?.trim()));
      }).length,
    },
  };

  const surname = sanitizeFilename(candidate.lastName || 'Kandidat');
  const dateStr = new Date().toISOString().slice(0, 10);
  const filename = `A1_Portfolio_Sicherung_${surname}_${dateStr}.json`;

  const jsonString = JSON.stringify(backupData, null, 2);
  downloadTextFile(jsonString, filename, 'application/json;charset=utf-8');
}

/**
 * Validate and restore JSON backup
 */
export function parseAndValidatePortfolioBackup(jsonText: string): {
  candidate?: CandidateDetails;
  answers: Record<number, CandidateAnswers>;
} | null {
  try {
    const data = JSON.parse(jsonText);
    if (!data || typeof data !== 'object') return null;

    const answers: Record<number, CandidateAnswers> = {};
    if (data.answers && typeof data.answers === 'object') {
      for (const [key, val] of Object.entries(data.answers)) {
        const num = Number(key);
        if (!isNaN(num) && val && typeof val === 'object') {
          const ansObj = val as Record<string, unknown>;
          const rawForm = ansObj.teil1Form;
          const teil1Form: Record<number, string> = {};
          if (rawForm && typeof rawForm === 'object') {
            for (const fNum of [1, 2, 3, 4, 5]) {
              const fVal = (rawForm as Record<string, unknown>)[String(fNum)];
              if (typeof fVal === 'string') {
                teil1Form[fNum] = fVal;
              }
            }
          }
          answers[num] = {
            teil1Form,
            teil2Text: typeof ansObj.teil2Text === 'string' ? ansObj.teil2Text : '',
          };
        }
      }
    }

    let candidate: CandidateDetails | undefined;
    if (data.candidate && typeof data.candidate === 'object') {
      const c = data.candidate as Record<string, unknown>;
      candidate = {
        lastName: typeof c.lastName === 'string' ? c.lastName : '',
        firstName: typeof c.firstName === 'string' ? c.firstName : '',
        birthDate: typeof c.birthDate === 'string' ? c.birthDate : '',
        ptnNumber: typeof c.ptnNumber === 'string' ? c.ptnNumber : '',
        institution: typeof c.institution === 'string' ? c.institution : '',
        city: typeof c.city === 'string' ? c.city : '',
        examDate: typeof c.examDate === 'string' ? c.examDate : '',
        signature: typeof c.signature === 'string' ? c.signature : '',
      };
    }

    return { candidate, answers };
  } catch (e) {
    console.error('Failed to parse portfolio backup JSON:', e);
    return null;
  }
}
