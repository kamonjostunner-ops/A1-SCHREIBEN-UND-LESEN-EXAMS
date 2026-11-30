export interface RedemittelItem {
  phrase: string;
  translation: string;
  usageExample?: string;
  category: string;
  taskType: 'all' | 'teil1' | 'teil2';
  level: 'A1';
}

export const redemittelCategories = [
  { id: 'all', labelDe: 'Alle A1-Redemittel', labelEn: 'All A1 Phrases' },
  { id: 'teil1', labelDe: 'Teil 1: Formular-Wörter', labelEn: 'Part 1: Form Vocabulary' },
  { id: 'teil2', labelDe: 'Teil 2: E-Mail / Brief (~30 W.)', labelEn: 'Part 2: Short Email (~30 words)' },
  { id: 'connectors', labelDe: 'A1-Satzverbindungen (und, aber...)', labelEn: 'A1 Connectors (und, aber...)' },
];

export const redemittelList: RedemittelItem[] = [
  // --- TEIL 1: FORMULAR-VOKABULAR ---
  {
    category: 'Formular: Persönliche Daten',
    taskType: 'teil1',
    phrase: 'Familienname / Nachname & Vorname',
    translation: 'Last name / surname & First name',
    usageExample: 'Becker, Laura',
    level: 'A1',
  },
  {
    category: 'Formular: Persönliche Daten',
    taskType: 'teil1',
    phrase: 'Geburtsdatum / Wohnort / PLZ',
    translation: 'Date of birth / City / Postal code',
    usageExample: '19.11.1996 / 20354 Hamburg',
    level: 'A1',
  },
  {
    category: 'Formular: Zahlung & Buchung',
    taskType: 'teil1',
    phrase: 'bar / mit Karte / per Rechnung',
    translation: 'cash / by card / by invoice',
    usageExample: 'Zahlungsart: bar im Hotel',
    level: 'A1',
  },
  {
    category: 'Formular: Angaben & Termine',
    taskType: 'teil1',
    phrase: 'Einzelzimmer / Doppelzimmer / mit Frühstück',
    translation: 'Single room / Double room / with breakfast',
    usageExample: '2 Personen, mit Frühstück',
    level: 'A1',
  },

  // --- TEIL 2: KURZE E-MAIL (INFORMELL) ---
  {
    category: 'Informelle Anrede',
    taskType: 'teil2',
    phrase: 'Hallo ..., / Liebe(r) ...,',
    translation: 'Hello ..., / Dear ... (informal)',
    usageExample: 'Hallo Jan, / Liebe Maria,',
    level: 'A1',
  },
  {
    category: 'Einladung aussprechen',
    taskType: 'teil2',
    phrase: 'Ich mache am Samstag eine Party. Kommst du auch?',
    translation: 'I am having a party on Saturday. Are you coming too?',
    usageExample: 'Ich habe Geburtstag. Kommst du um 18 Uhr?',
    level: 'A1',
  },
  {
    category: 'Um etwas bitten (Informell)',
    taskType: 'teil2',
    phrase: 'Kannst du bitte ... mitbringen?',
    translation: 'Can you please bring ...?',
    usageExample: 'Kannst du bitte einen Salat oder Cola mitbringen?',
    level: 'A1',
  },
  {
    category: 'Treffen vorschlagen',
    taskType: 'teil2',
    phrase: 'Treffen wir uns am ... um ... Uhr?',
    translation: 'Shall we meet on ... at ... o’clock?',
    usageExample: 'Treffen wir uns um 11 Uhr vor dem Bahnhof?',
    level: 'A1',
  },
  {
    category: 'Informeller Gruß',
    taskType: 'teil2',
    phrase: 'Viele Grüße / Liebe Grüße',
    translation: 'Best regards / Warm regards',
    usageExample: 'Viele Grüße\nLukas',
    level: 'A1',
  },

  // --- TEIL 2: KURZE E-MAIL (FORMELL) ---
  {
    category: 'Formelle Anrede',
    taskType: 'teil2',
    phrase: 'Sehr geehrte Damen und Herren, / Sehr geehrte(r) Frau/Herr ...,',
    translation: 'Dear Sir or Madam, / Dear Ms./Mr. ...,',
    usageExample: 'Sehr geehrter Herr Schmidt,',
    level: 'A1',
  },
  {
    category: 'Informationen erfragen',
    taskType: 'teil2',
    phrase: 'Wie viel kostet ...? / Wann beginnt ...?',
    translation: 'How much does ... cost? / When does ... start?',
    usageExample: 'Wie viel kostet das Zimmer pro Nacht?',
    level: 'A1',
  },
  {
    category: 'Entschuldigung & Terminänderung',
    taskType: 'teil2',
    phrase: 'Es tut mir leid, aber ich kann am ... nicht kommen.',
    translation: 'I am sorry, but I cannot come on ...',
    usageExample: 'Es tut mir leid, ich bin krank. Kann ich am Freitag kommen?',
    level: 'A1',
  },
  {
    category: 'Formeller Gruß',
    taskType: 'teil2',
    phrase: 'Mit freundlichen Grüßen',
    translation: 'Yours sincerely / Kind regards',
    usageExample: 'Mit freundlichen Grüßen\nAnna Novak',
    level: 'A1',
  },

  // --- A1 SATZVERBINDUNGEN ---
  {
    category: 'A1 Konnektoren',
    taskType: 'all',
    phrase: '... und ... / ... oder ...',
    translation: '... and ... / ... or ...',
    usageExample: 'Wir essen Pizza und trinken Cola.',
    level: 'A1',
  },
  {
    category: 'A1 Konnektoren',
    taskType: 'all',
    phrase: '..., aber ...',
    translation: '..., but ...',
    usageExample: 'Ich habe am Donnerstag einen Termin, aber ich muss arbeiten.',
    level: 'A1',
  },
  {
    category: 'A1 Zeit & Reihenfolge',
    taskType: 'all',
    phrase: 'Zuerst ... / Danach ...',
    translation: 'First ... / After that ...',
    usageExample: 'Danach essen wir zusammen Pizza!',
    level: 'A1',
  },
];
