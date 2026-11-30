export type Language = 'de' | 'en';
export type LanguageMode = 'de' | 'en_ui' | 'en_full';

export interface TranslationDictionary {
  // Language Change Module Options
  languageModeLabel: string;
  languageGerman: string;
  languageGermanDesc: string;
  languageOptionA: string;
  languageOptionADesc: string;
  languageOptionB: string;
  languageOptionBDesc: string;
  optionABadge: string;
  optionBBadge: string;

  // Navigation & Header
  appTitle: string;
  studioTitle: string;
  officialSubtitle: string;
  tenSets: string;
  saved: string;
  saving: string;
  dashboard: string;
  paper: string;
  solutions: string;
  editor: string;
  interactive: string;
  validate: string;
  validateNorm: string;
  download: string;
  downloadPdf: string;
  downloadDocx: string;
  downloadSolPdf: string;
  downloadSolDocx: string;
  downloadAllZip: string;
  exportPdf: string;
  exportDocx: string;
  exportSolPdf: string;
  exportSolDocx: string;
  bulkZip: string;
  candidatePaperSection: string;
  solutionsSection: string;

  // Subtoolbar
  activeSet: string;
  pageFilter: string;
  allPages: string;
  coverPage: string;
  teil1: string;
  teil2: string;
  teil3: string;
  undo: string;
  redo: string;
  zoomOut: string;
  zoomIn: string;
  designStyles: string;
  print: string;
  englishGuideToggle: string;
  englishGuideDesc: string;

  // Dashboard
  heroBadge: string;
  heroTitle: string;
  heroDescription: string;
  downloadAllBtn: string;
  resetAllBtn: string;
  readinessTitle: string;
  readinessCount: string;
  passMarkInfo: string;
  completedInfo: string;
  searchPlaceholder: string;
  statusAll: string;
  statusReady: string;
  statusDraft: string;
  sortNumber: string;
  sortTitle: string;
  sortUpdated: string;
  openExam: string;
  solutionsBtn: string;
  editBtn: string;
  simulateBtn: string;
  duplicateBtn: string;
  items15: string;
  min25: string;

  // Interactive Test Mode
  interactiveBadge: string;
  timeRemaining: string;
  submitExam: string;
  restartExam: string;
  backToOverview: string;
  testResults: string;
  totalScore: string;
  scaledScore: string;
  statusPassed: string;
  statusFailed: string;
  passCriteria: string;
  detailedBreakdown: string;
  correctAnswers: string;
  wrongAnswers: string;
  unanswered: string;
  answeredCount: string;
  nextTeil: string;
  prevTeil: string;
  yourAnswer: string;
  correctAnswer: string;
  explanation: string;
  trueOption: string;
  falseOption: string;

  // Style Panel
  stylePanelTitle: string;
  globalSync: string;
  customStyle: string;
  fontFamily: string;
  fontFamilyHelp: string;
  fontSize: string;
  lineHeight: string;
  margins: string;
  headerBarColor: string;
  headerTextColor: string;
  applyToAll: string;
  resetStyles: string;

  // Validation Modal
  validationTitle: string;
  validationValid: string;
  validationInvalid: string;
  validationTotalItems: string;
  ruleTeil1: string;
  ruleTeil2: string;
  ruleTeil3: string;
  ruleWordCount: string;
  rulePassed: string;
  ruleFailed: string;
  closeBtn: string;

  // Candidate Details Labels & Subtitles
  surname: string;
  firstName: string;
  institutionCity: string;
  birthdate: string;
  candidateNumber: string;
  testCenter: string;
  adultsVariant: string;
  youthVariant: string;
  markingInstructions: string;

  // Exam Parts Guides for English Speakers
  teil1Guide: string;
  teil2Guide: string;
  teil3Guide: string;

  // Single Exam Download Modal
  downloadExamTitle: string;
  downloadModalSubtitle: string;
  downloadSingleExamBtn: string;
  downloadCardZipTitle: string;
  downloadCardZipDesc: string;
  downloadCandidatePdfTitle: string;
  downloadCandidatePdfDesc: string;
  downloadCandidateDocxTitle: string;
  downloadCandidateDocxDesc: string;
  downloadSolutionsPdfTitle: string;
  downloadSolutionsPdfDesc: string;
  downloadSolutionsDocxTitle: string;
  downloadSolutionsDocxDesc: string;
  downloadTxtTitle: string;
  downloadTxtDesc: string;
  downloadJsonTitle: string;
  downloadJsonDesc: string;
  downloadBtn: string;
  generating: string;
  downloadExamPackage: string;

  // Space Line & Print Layout Editor
  spaceLineEditorTitle: string;
  spaceLineEditorSubtitle: string;
  noteLinesToggle: string;
  noteLinesCount: string;
  noteLineStyle: string;
  noteLineSpacing: string;
  noteLineLabel: string;
  itemSpacing: string;
  itemDividersToggle: string;
  watermarkInput: string;
  watermarkHelp: string;
  spaceLinePresets: string;
  presetOfficialClean: string;
  presetCandidateNotes: string;
  presetNotebookLined: string;
  presetCompactEco: string;
  downloadLayoutSettings: string;
  downloadLayoutDesc: string;
  applySpaceLinesToAll: string;
  liveSpaceLinePreview: string;
}

export const translations: Record<Language, TranslationDictionary> = {
  de: {
    languageModeLabel: 'Sprachauswahl & Übersetzungsmodus',
    languageGerman: 'Deutsch (Original)',
    languageGermanDesc: 'Authentische A1-Prüfung & deutsche Oberfläche',
    languageOptionA: 'English (Option A: Nur Oberfläche)',
    languageOptionADesc: 'Übersetzt alle Menüs und Buttons. Die Prüfungstexte und Aufgaben bleiben im deutschen A1-Original.',
    languageOptionB: 'English (Option B: Vollständige Übersetzung)',
    languageOptionBDesc: 'Übersetzt sowohl die gesamte Benutzeroberfläche als auch alle Prüfungstexte, Schilder und Aufgaben ins Englische.',
    optionABadge: 'Option A: Nur Oberfläche (Dt. Prüfung)',
    optionBBadge: 'Option B: Prüfung übersetzt',
    appTitle: 'A1 Lesen Exam Studio',
    studioTitle: 'A1 Lesen Exam Studio',
    officialSubtitle: '10 Offizielle Start Deutsch 1 Modellsätze',
    tenSets: 'Prüfungsübersicht (10 Sätze)',
    saved: 'Gespeichert',
    saving: 'Speichert...',
    dashboard: 'Prüfungsübersicht',
    paper: 'Kandidatenblatt',
    solutions: 'Lösungen & Bogen',
    editor: 'Bogen-Editor',
    interactive: 'Prüfung simulieren',
    validate: 'Prüfen (Norm)',
    validateNorm: 'Prüfen (Norm)',
    download: 'Download',
    downloadPdf: 'PDF Kandidatenblatt',
    downloadDocx: 'DOCX Kandidatenblatt',
    downloadSolPdf: 'PDF Lösungen',
    downloadSolDocx: 'DOCX Lösungen',
    downloadAllZip: 'Alle 10 als ZIP',
    exportPdf: 'PDF Kandidatenblatt',
    exportDocx: 'DOCX Kandidatenblatt',
    exportSolPdf: 'PDF Lösungen',
    exportSolDocx: 'DOCX Lösungen',
    bulkZip: 'Alle 10 als ZIP',
    candidatePaperSection: 'Kandidatenblatt',
    solutionsSection: 'Lösungen & Scan-Bogen',

    activeSet: 'Aktiver Satz:',
    pageFilter: 'Seite:',
    allPages: 'Alle (1–4)',
    coverPage: 'Deckblatt',
    teil1: 'Teil 1',
    teil2: 'Teil 2',
    teil3: 'Teil 3',
    undo: 'Rückgängig (Ctrl+Z)',
    redo: 'Wiederholen (Ctrl+Y)',
    zoomOut: 'Verkleinern',
    zoomIn: 'Vergrößern',
    designStyles: 'Design & Stile',
    print: 'Drucken',
    englishGuideToggle: 'Englische Hinweise & Leitfaden',
    englishGuideDesc: 'Zeigt Prüfungshinweise und Übersetzungen für Englischsprachige an',

    heroBadge: 'Offizielles A1-Format (Goethe / telc) • 25 Min / 15 Aufgaben • 25 Punkte',
    heroTitle: '10 Vollständige Goethe / telc Start Deutsch A1 Modellsätze',
    heroDescription:
      'Präzise A1-Übungssätze im authentischen Prüfungsformat (2 kurze E-Mails, Option A vs. Option B Zuordnung, 5 öffentliche Schilder, Prüfer-Lösungsbogen & 25-Punkte-Skala). Editierbar, druckbereit und als PDF/DOCX exportierbar.',
    downloadAllBtn: 'Alle 10 Prüfungen als ZIP laden',
    resetAllBtn: 'Auf Werkseinstellungen zurücksetzen',
    readinessTitle: 'Prüfungsbereitschaft',
    readinessCount: 'bereit',
    passMarkInfo: 'Passmarke: 60 % (9 / 15 Rohpunkte = 15 / 25 Punkte)',
    completedInfo: 'abgeschlossen',
    searchPlaceholder: 'Thema, Stadt oder Titel suchen...',
    statusAll: 'Alle',
    statusReady: 'Bereit',
    statusDraft: 'Entwurf',
    sortNumber: 'Nach Prüfungsnummer (1–10)',
    sortTitle: 'Nach Titel',
    sortUpdated: 'Zuletzt bearbeitet',
    openExam: 'Kandidatenblatt',
    solutionsBtn: 'Lösungen',
    editBtn: 'Editor',
    simulateBtn: 'Test simulieren',
    duplicateBtn: 'Duplizieren',
    items15: '15 Aufgaben',
    min25: '25 Minuten',

    interactiveBadge: 'Interaktiver Übungsmodus',
    timeRemaining: 'Verbleibende Zeit',
    submitExam: 'Prüfung abgeben',
    restartExam: 'Neu starten',
    backToOverview: 'Zurück zur Übersicht',
    testResults: 'Prüfungsauswertung (Zertifikat A1)',
    totalScore: 'Rohpunkte Gesamt:',
    scaledScore: 'Ergebnispunkte (25er-Skala):',
    statusPassed: 'BESTANDEN! Herzlichen Glückwunsch!',
    statusFailed: 'NICHT BESTANDEN (Mindestens 15 / 25 Punkte erforderlich)',
    passCriteria: 'Bestanden ab 15 Punkten (mindestens 9 von 15 Aufgaben richtig = 60 %).',
    detailedBreakdown: 'Detaillierte Auswertung nach Teilen',
    correctAnswers: 'Richtig',
    wrongAnswers: 'Falsch',
    unanswered: 'Unbeantwortet',
    answeredCount: 'Beantwortet:',
    nextTeil: 'Nächster Teil',
    prevTeil: 'Vorheriger Teil',
    yourAnswer: 'Ihre Antwort:',
    correctAnswer: 'Richtige Lösung:',
    explanation: 'Erklärung:',
    trueOption: 'Richtig',
    falseOption: 'Falsch',

    stylePanelTitle: 'Prüfungsdesign & Layout-Stile',
    globalSync: '• Global synchron',
    customStyle: '• Individuell angepasst',
    fontFamily: 'Schriftart (Offizielle Prüfungstypografie)',
    fontFamilyHelp: 'Source Sans 3 entspricht der klaren Prüfungsschrift.',
    fontSize: 'Basis-Schriftgröße',
    lineHeight: 'Zeilenabstand',
    margins: 'Seitenränder (Drucklayout)',
    headerBarColor: 'Farbe des Sektionsbalkens',
    headerTextColor: 'Textfarbe im Balken',
    applyToAll: 'Auf alle 10 Prüfungen übertragen',
    resetStyles: 'Auf A1-Standard zurücksetzen',

    validationTitle: 'Prüfungs-Validierungsbericht (Goethe / telc A1 Norm)',
    validationValid: 'Prüfung ist vollständig & A1-normkonform',
    validationInvalid: 'Prüfungsnorm-Warnungen vorhanden',
    validationTotalItems: 'Gesamtaufgaben:',
    ruleTeil1: 'Teil 1: Zwei E-Mails/Nachrichten + 5 Richtig/Falsch-Aufgaben (1–5)',
    ruleTeil2: 'Teil 2: Genau 5 Alltagssituationen mit Option a / b (6–10)',
    ruleTeil3: 'Teil 3: Genau 5 öffentliche Schilder/Hinweise Richtig/Falsch (11–15)',
    ruleWordCount: 'Wortanzahl & Sprachniveau A1 konform',
    rulePassed: 'Bestanden',
    ruleFailed: 'Fehlerhaft',
    closeBtn: 'Schließen',

    surname: 'Nachname',
    firstName: 'Vorname',
    institutionCity: 'Institution, Ort',
    birthdate: 'Geburtsdatum (TT.MM.JJJJ)',
    candidateNumber: 'PTN-Nr.',
    testCenter: 'Prüfungszentrum',
    adultsVariant: 'A – Erwachsene (Start Deutsch 1)',
    youthVariant: 'B – Jugendliche (Fit in Deutsch 1)',
    markingInstructions: 'Markieren Sie so: ☒  NICHT so: ✓ ✗ ◯',

    teil1Guide: 'Teil 1 (ca. 8 Min. • 5 Punkte): Lesen Sie zwei kurze E-Mails oder Notizen und entscheiden Sie bei Aussagen 1–5, ob sie Richtig oder Falsch sind.',
    teil2Guide: 'Teil 2 (ca. 9 Min. • 5 Punkte): Lesen Sie 5 kurze Situationen (6–10). Welche Website oder Anzeige passt besser: Option a oder Option b?',
    teil3Guide: 'Teil 3 (ca. 8 Min. • 5 Punkte): Lesen Sie 5 öffentliche Schilder/Hinweise (11–15) und entscheiden Sie: Ist die Aussage Richtig oder Falsch?',

    downloadExamTitle: 'Prüfung einzeln herunterladen',
    downloadModalSubtitle: 'Wählen Sie das gewünschte Format für diesen A1-Modellsatz:',
    downloadSingleExamBtn: 'Herunterladen',
    downloadCardZipTitle: 'Komplettes Prüfungspaket (ZIP)',
    downloadCardZipDesc: 'Enthält Kandidatenblatt (DOCX), Lösungsbogen (DOCX), Prüfungsdaten (JSON) & Klartext-Übersicht',
    downloadCandidatePdfTitle: 'Kandidatenblatt (PDF)',
    downloadCandidatePdfDesc: 'Druckfertiges 4-seitiges A1-Prüfungsheft (Deckblatt + Teile 1–3 im Goethe/telc-Layout)',
    downloadCandidateDocxTitle: 'Kandidatenblatt (Word / DOCX)',
    downloadCandidateDocxDesc: 'Vollständig editierbares Dokument mit authentischen Kopfzeilen, Tabellen & Aufgaben',
    downloadSolutionsPdfTitle: 'Lösungsbogen & Prüferblatt (PDF)',
    downloadSolutionsPdfDesc: 'Vollständiger Lösungsschlüssel 1–15, optischer Scan-Bogen & offizielle 25-Punkte-Skala',
    downloadSolutionsDocxTitle: 'Lösungsbogen (Word / DOCX)',
    downloadSolutionsDocxDesc: 'Word-Vorlage mit Lösungen, Bewertungskriterien und 25-Punkte-Umrechnungstabelle',
    downloadTxtTitle: 'Text-Übersicht & Schlüssel (TXT)',
    downloadTxtDesc: 'Sauber formatierter Klartext aller A1-Lesetexte, Schilder, Optionen und Lösungen',
    downloadJsonTitle: 'Strukturierte Daten (JSON)',
    downloadJsonDesc: 'Vollständiges Datenmodell für Backups und digitale Weiterverarbeitung',
    downloadBtn: 'Herunterladen',
    generating: 'Wird vorbereitet...',
    downloadExamPackage: 'Prüfungspaket herunterladen',

    spaceLineEditorTitle: 'Zeilenabstand & Notizzeilen-Editor',
    spaceLineEditorSubtitle: 'Layout- & Zeilenabstands-Einstellungen für Download & Druck (PDF & DOCX)',
    noteLinesToggle: 'Kandidaten-Notizzeilen anzeigen',
    noteLinesCount: 'Anzahl der Notizzeilen',
    noteLineStyle: 'Linienstil der Notizzeilen',
    noteLineSpacing: 'Zeilenhöhe / Linienabstand',
    noteLineLabel: 'Beschriftung des Notizfelds',
    itemSpacing: 'Aufgaben-Abstand (Zwischenraum)',
    itemDividersToggle: 'Dezente Trennlinien zwischen Aufgaben',
    watermarkInput: 'Wasserzeichen-Text (Download)',
    watermarkHelp: 'z.B. OFFIZIELLER MUSTERSATZ, PROBEEXAMEN, ENTWURF (leer lassen für kein Wasserzeichen)',
    spaceLinePresets: 'Layout-Vorlagen',
    presetOfficialClean: 'Offiziell Schlicht (Ohne Notizzeilen)',
    presetCandidateNotes: 'Prüfungsstandard (4 Notizzeilen gepunktet)',
    presetNotebookLined: 'Erweitertes Notizfeld (6 durchgezogene Zeilen)',
    presetCompactEco: 'Kompakt / Papiersparend',
    downloadLayoutSettings: 'Download-Layout & Zeilenabstand anpassen',
    downloadLayoutDesc: 'Konfigurieren Sie Zeilenabstand, Notizzeilen und Aufgabenabstand für den Ausdruck und Export.',
    applySpaceLinesToAll: 'Auf alle 10 Modellsätze anwenden',
    liveSpaceLinePreview: 'Live-Vorschau der Notizzeilen:',
  },
  en: {
    languageModeLabel: 'Language Selection & Translation Mode',
    languageGerman: 'Deutsch (Original)',
    languageGermanDesc: 'Authentic German A1 exam papers & German interface',
    languageOptionA: 'English (Option A: Interface Only)',
    languageOptionADesc: 'Translates only all interface elements. Exam papers and reading passages remain in authentic German A1.',
    languageOptionB: 'English (Option B: Full Translation)',
    languageOptionBDesc: 'Translates both all interface elements AND the exam papers (messages, ads, public signs, tasks) into English.',
    optionABadge: 'Option A: Interface Only (German Papers)',
    optionBBadge: 'Option B: Full Translation (Exam Translated)',
    appTitle: 'A1 Lesen Exam Studio',
    studioTitle: 'A1 Lesen Exam Studio',
    officialSubtitle: '10 Official Start Deutsch 1 Exam Sets',
    tenSets: 'Exam Library (10 Sets)',
    saved: 'Saved',
    saving: 'Saving...',
    dashboard: 'Exams Dashboard',
    paper: 'Question Paper',
    solutions: 'Answer Key & Sheet',
    editor: 'Paper Editor',
    interactive: 'Simulate Exam',
    validate: 'Validate Norm',
    validateNorm: 'Validate Norm',
    download: 'Download',
    downloadPdf: 'Candidate Paper PDF',
    downloadDocx: 'Candidate Paper DOCX',
    downloadSolPdf: 'Answer Key PDF',
    downloadSolDocx: 'Answer Key DOCX',
    downloadAllZip: 'Download All 10 (ZIP)',
    exportPdf: 'Candidate Paper PDF',
    exportDocx: 'Candidate Paper DOCX',
    exportSolPdf: 'Answer Key PDF',
    exportSolDocx: 'Answer Key DOCX',
    bulkZip: 'Download All 10 (ZIP)',
    candidatePaperSection: 'Candidate Question Paper',
    solutionsSection: 'Answer Key & Scan Sheet',

    activeSet: 'Active Set:',
    pageFilter: 'Page:',
    allPages: 'All (1–4)',
    coverPage: 'Cover Page',
    teil1: 'Part 1',
    teil2: 'Part 2',
    teil3: 'Part 3',
    undo: 'Undo (Ctrl+Z)',
    redo: 'Redo (Ctrl+Y)',
    zoomOut: 'Zoom Out',
    zoomIn: 'Zoom In',
    designStyles: 'Design & Styles',
    print: 'Print',
    englishGuideToggle: 'English Task Guide & Explanations',
    englishGuideDesc: 'Shows English instructions, task strategies, and field translations',

    heroBadge: 'Official A1 Standard (Goethe / telc) • 25 Min / 15 Items • 25 Points',
    heroTitle: '10 Complete Goethe / telc Start Deutsch A1 Practice Sets',
    heroDescription:
      'High-fidelity A1 reading practice sets matching the official format (two short emails, Option A vs. Option B matching, 5 public signs/notices, examiner scan sheet & 25-point conversion scale). Editable, printable, and downloadable in PDF and DOCX.',
    downloadAllBtn: 'Download All 10 Exams (ZIP)',
    resetAllBtn: 'Reset All to Defaults',
    readinessTitle: 'Exam Readiness',
    readinessCount: 'ready',
    passMarkInfo: 'Pass Mark: 60% (9 / 15 base marks = 15 / 25 points)',
    completedInfo: 'completed',
    searchPlaceholder: 'Search by topic, city or title...',
    statusAll: 'All',
    statusReady: 'Ready',
    statusDraft: 'Draft',
    sortNumber: 'By Exam Number (1–10)',
    sortTitle: 'By Title',
    sortUpdated: 'Recently Modified',
    openExam: 'Question Paper',
    solutionsBtn: 'Solutions',
    editBtn: 'Editor',
    simulateBtn: 'Practice Test',
    duplicateBtn: 'Duplicate',
    items15: '15 Items',
    min25: '25 Minutes',

    interactiveBadge: 'Interactive Practice Mode',
    timeRemaining: 'Time Remaining',
    submitExam: 'Submit Exam',
    restartExam: 'Restart Test',
    backToOverview: 'Back to Overview',
    testResults: 'Exam Evaluation (Zertifikat A1)',
    totalScore: 'Total Base Marks:',
    scaledScore: 'Scaled Score (out of 25):',
    statusPassed: 'PASSED! Congratulations!',
    statusFailed: 'NOT PASSED (Minimum 15 / 25 points required)',
    passCriteria: 'Passing standard is 15 points (at least 9 out of 15 base marks = 60%).',
    detailedBreakdown: 'Detailed Breakdown by Part',
    correctAnswers: 'Correct',
    wrongAnswers: 'Incorrect',
    unanswered: 'Unanswered',
    answeredCount: 'Answered:',
    nextTeil: 'Next Part',
    prevTeil: 'Previous Part',
    yourAnswer: 'Your Answer:',
    correctAnswer: 'Correct Answer:',
    explanation: 'Explanation:',
    trueOption: 'Richtig (True)',
    falseOption: 'Falsch (False)',

    stylePanelTitle: 'Exam Design & Layout Styles',
    globalSync: '• Global Sync',
    customStyle: '• Custom per Exam',
    fontFamily: 'Font Family (Exam Typography)',
    fontFamilyHelp: 'Source Sans 3 matches clean official examination print.',
    fontSize: 'Base Font Size',
    lineHeight: 'Line Height Spacing',
    margins: 'Page Margins (Print Geometry)',
    headerBarColor: 'Header Bar Background Color',
    headerTextColor: 'Header Bar Text Color',
    applyToAll: 'Apply Styles to All 10 Exams',
    resetStyles: 'Reset to Official A1 Standard',

    validationTitle: 'Exam Norm Validation Report (Goethe / telc A1 Standard)',
    validationValid: 'Exam is 100% complete & conforms to official A1 norm',
    validationInvalid: 'Validation warnings detected',
    validationTotalItems: 'Total Items:',
    ruleTeil1: 'Part 1: Two short emails/notes + 5 True/False items (1–5)',
    ruleTeil2: 'Part 2: Exactly 5 everyday situations choosing Option a / b (6–10)',
    ruleTeil3: 'Part 3: Exactly 5 public signs/notices True/False items (11–15)',
    ruleWordCount: 'Word counts & CEFR A1 vocabulary conformant',
    rulePassed: 'Passed',
    ruleFailed: 'Failed',
    closeBtn: 'Close',

    surname: 'Last Name / Nachname',
    firstName: 'First Name / Vorname',
    institutionCity: 'Institution & City / Ort',
    birthdate: 'Birthdate (DD.MM.YYYY) / Geburtsdatum',
    candidateNumber: 'Candidate ID (PTN-Nr.)',
    testCenter: 'Test Center / Prüfungszentrum',
    adultsVariant: 'A – Adults (Start Deutsch 1)',
    youthVariant: 'B – Youth (Fit in Deutsch 1)',
    markingInstructions: 'Mark boxes like this: ☒  DO NOT mark: ✓ ✗ ◯',

    teil1Guide: 'Part 1 (approx. 8 min • 5 marks): Read two short emails or personal notes and decide whether statements 1–5 are Richtig (True) or Falsch (False).',
    teil2Guide: 'Part 2 (approx. 9 min • 5 marks): Read 5 everyday situations (6–10). Choose which ad or website fits best: Option a or Option b.',
    teil3Guide: 'Part 3 (approx. 8 min • 5 marks): Read 5 public information signs or notices (11–15) and decide whether each statement is Richtig (True) or Falsch (False).',

    downloadExamTitle: 'Download Exam Individually',
    downloadModalSubtitle: 'Select the desired format for this A1 practice test set:',
    downloadSingleExamBtn: 'Download',
    downloadCardZipTitle: 'Complete Exam Package (ZIP)',
    downloadCardZipDesc: 'Includes Candidate Paper (DOCX), Solutions Sheet (DOCX), Raw Data (JSON) & Full Text Summary',
    downloadCandidatePdfTitle: 'Candidate Question Paper (PDF)',
    downloadCandidatePdfDesc: 'Print-ready 4-page A1 exam booklet (Cover page + Parts 1–3 in official Goethe/telc layout)',
    downloadCandidateDocxTitle: 'Candidate Question Paper (Word / DOCX)',
    downloadCandidateDocxDesc: 'Fully editable Microsoft Word document with authentic headers, tables & questions',
    downloadSolutionsPdfTitle: 'Answer Key & Examiner Sheet (PDF)',
    downloadSolutionsPdfDesc: 'Complete solution key 1–15, optical bubble scan sheet & official 25-point scale',
    downloadSolutionsDocxTitle: 'Answer Key (Word / DOCX)',
    downloadSolutionsDocxDesc: 'Word document with solutions, marking guidelines, and 25-point conversion table',
    downloadTxtTitle: 'Text Summary & Key (TXT)',
    downloadTxtDesc: 'Clean formatted plain text of all A1 reading texts, signs, options and answers',
    downloadJsonTitle: 'Structured Data (JSON)',
    downloadJsonDesc: 'Full JSON schema representation for backups and developer workflows',
    downloadBtn: 'Download',
    generating: 'Generating...',
    downloadExamPackage: 'Download Exam Package',

    spaceLineEditorTitle: 'Space Line & Download Spacing Editor',
    spaceLineEditorSubtitle: 'Layout & space line controls for printed and downloaded exams (PDF & DOCX)',
    noteLinesToggle: 'Enable Candidate Note Space Lines',
    noteLinesCount: 'Number of Note Lines',
    noteLineStyle: 'Note Line Style',
    noteLineSpacing: 'Line Height / Spacing',
    noteLineLabel: 'Note Space Header Label',
    itemSpacing: 'Item / Question Spacing Gap',
    itemDividersToggle: 'Subtle Dividers Between Questions',
    watermarkInput: 'Watermark Text (Download)',
    watermarkHelp: 'e.g. OFFICIAL PRACTICE TEST, TRIAL EXAM, DRAFT (leave empty for none)',
    spaceLinePresets: 'Spacing Presets',
    presetOfficialClean: 'Official Minimal (No Note Lines)',
    presetCandidateNotes: 'Exam Standard (4 Dotted Note Lines)',
    presetNotebookLined: 'Extended Ruled Notes (6 Solid Lines)',
    presetCompactEco: 'Compact / Eco-Print Spacing',
    downloadLayoutSettings: 'Download Layout & Space Line Editor',
    downloadLayoutDesc: 'Customize line spacing, candidate scratchpad note lines, and question gaps for download.',
    applySpaceLinesToAll: 'Apply Spacing & Layout to All 10 Sets',
    liveSpaceLinePreview: 'Live Space Lines Preview:',
  },
};
