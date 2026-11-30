export interface HighScoreTip {
  num: string;
  tagDe: string;
  tagEn: string;
  titleDe: string;
  titleEn: string;
  tipDe: string;
  tipEn: string;
}

export interface BilingualPhraseEntry {
  german: string;
  english: string;
  note: string;
}

export interface PhraseGroup {
  id: 'teil1' | 'teil2_informell' | 'teil2_formell' | 'connectors';
  titleDe: string;
  titleEn: string;
  accentHex: string;
  phrases: BilingualPhraseEntry[];
}

export interface CriterionTipRow {
  code: string;
  nameDe: string;
  nameEn: string;
  points: string;
  bandADe: string;
  bandAEn: string;
}

export interface ChecklistItem {
  de: string;
  en: string;
}

export const HIGH_SCORE_TIPS: HighScoreTip[] = [
  {
    num: '01',
    tagDe: 'Teil 1 · Formular',
    tagEn: 'Form Details',
    titleDe: 'Alle 5 Formularfelder genau aus dem Text übernehmen',
    titleEn: 'Extract All 5 Form Fields Accurately',
    tipDe:
      'Lesen Sie die kurzen Angaben zur Person zweimal. Achten Sie auf Zahlen (Datum, Personenanzahl, Postleitzahl) und kurze Stichwörter wie „bar“ oder „mit Frühstück“.',
    tipEn:
      'Read the personal scenario twice. Pay close attention to numbers (dates, number of guests, postal code) and key words like "cash" or "with breakfast".',
  },
  {
    num: '02',
    tagDe: 'Teil 2 · Inhalt',
    tagEn: '3 Bullets',
    titleDe: 'Alle 3 Leitpunkte in der E-Mail beantworten',
    titleEn: 'Cover All 3 Bullet Points in Your Email',
    tipDe:
      'Jeder der 3 Punkte zählt 3 Rohpunkte! Schreiben Sie zu jedem Punkt einen klaren, einfachen A1-Satz. Wenn ein Punkt fehlt, verlieren Sie sofort 3 Punkte.',
    tipEn:
      'Each bullet point is worth 3 base marks! Write at least one clear, simple sentence for each bullet. Missing a bullet immediately costs 3 marks.',
  },
  {
    num: '03',
    tagDe: 'Teil 2 · Register',
    tagEn: 'Greeting',
    titleDe: 'Anrede und Grußformel nicht vergessen (Du vs. Sie)',
    titleEn: 'Include Proper Salutation & Sign-off (Du vs. Sie)',
    tipDe:
      'An Freunde: „Hallo/Liebe(r) ...,“ + du/dein + „Viele Grüße“. An Firmen, Ärzte, Schulen oder Vermieter: „Sehr geehrte Damen und Herren,“ + Sie/Ihr + „Mit freundlichen Grüßen“. Das bringt 1 sicheren Punkt.',
    tipEn:
      'For friends: "Hallo/Liebe(r) ...," + du + "Viele Grüße". For companies, doctors, schools, or landlords: "Sehr geehrte Damen und Herren," + Sie + "Mit freundlichen Grüßen". That earns 1 full mark.',
  },
  {
    num: '04',
    tagDe: 'Umfang & Zeit',
    tagEn: 'Time & Length',
    titleDe: 'Zeitplanung: 8 Min. Formular + 12 Min. E-Mail (~30 Wörter)',
    titleEn: 'Time Budget: 8 min Form + 12 min Email (~30 words)',
    tipDe:
      'Sie haben insgesamt 20 Minuten. Schreiben Sie in Teil 2 keine langen Romane: 25 bis 40 Wörter in klaren Hauptsätzen sind ideal und vermeiden unnötige Fehler.',
    tipEn:
      'You have 20 minutes total. Keep Part 2 concise: 25 to 40 words in clear main clauses is ideal and prevents avoidable grammar slips.',
  },
  {
    num: '05',
    tagDe: 'A1 · Grammatik',
    tagEn: 'Verb Position',
    titleDe: 'Verb auf Position 2 & W-Fragen sauber stellen',
    titleEn: 'Keep Verb in Position 2 & Clean Questions',
    tipDe:
      'Nutzen Sie einfache, sichere Sätze: Subjekt + Verb (Pos. 2) oder Zeitangabe + Verb + Subjekt („Am Sonntag komme ich um 11 Uhr.“) sowie klare Fragen („Wie viel kostet...?“, „Kannst du...?“).',
    tipEn:
      'Use clean, reliable structures: Subject + Verb (pos. 2) or Time + Verb + Subject ("Am Sonntag komme ich...") and clear questions ("Wie viel kostet...?", "Kannst du...?").',
  },
  {
    num: '06',
    tagDe: 'Kontrolle',
    tagEn: 'Proofreading',
    titleDe: 'Am Schluss 2 Minuten Zahlen, Nomen und Namen prüfen',
    titleEn: 'Spend the Last 2 Minutes Checking Details',
    tipDe:
      'Kontrollieren Sie alle 5 Formularfelder auf Tippfehler bei Zahlen/Daten sowie Großschreibung der Nomen und Verbendungen in Ihrer kurzen E-Mail.',
    tipEn:
      'Double-check all 5 form entries for dates and numbers, and verify noun capitalization and verb endings in your short email.',
  },
];

export const HIGH_SCORE_PHRASE_GROUPS: PhraseGroup[] = [
  {
    id: 'teil1',
    titleDe: 'Teil 1: Formular-Schlüsselwörter',
    titleEn: 'Part 1: Form Key Vocabulary',
    accentHex: '1E3A8A',
    phrases: [
      { german: 'Anreise / Abreise (Datum)', english: 'Arrival / Departure (date)', note: 'Hotel & Travel forms' },
      { german: 'Anzahl der Personen', english: 'Number of persons', note: 'Count carefully (e.g. "2 Personen")' },
      { german: 'bar / per Karte / per Rechnung', english: 'cash / by card / by invoice', note: 'Payment method' },
      { german: 'Einzelzimmer / Doppelzimmer / mit Frühstück', english: 'Single / Double room / with breakfast', note: 'Accommodation details' },
    ],
  },
  {
    id: 'teil2_informell',
    titleDe: 'Teil 2: Informelle E-Mail (Freunde & Familie)',
    titleEn: 'Part 2: Informal Email (Friends & Family)',
    accentHex: '0F766E',
    phrases: [
      { german: 'Hallo [Name], / Liebe(r) [Name],', english: 'Hello [Name], / Dear [Name],', note: 'Friendly greeting' },
      { german: 'Ich habe am Samstag Geburtstag. Kommst du?', english: 'My birthday is on Saturday. Are you coming?', note: 'Direct invitation' },
      { german: 'Kannst du bitte ... mitbringen?', english: 'Can you please bring ...?', note: 'Polite friend request' },
      { german: 'Es tut mir leid, ich bin krank.', english: 'I am sorry, I am sick.', note: 'Short A1 apology' },
      { german: 'Viele Grüße / Liebe Grüße, [Dein Name]', english: 'Best regards, [Your Name]', note: 'Informal sign-off' },
    ],
  },
  {
    id: 'teil2_formell',
    titleDe: 'Teil 2: Formelle E-Mail (Hotel, Kurs, Arzt, Amt)',
    titleEn: 'Part 2: Formal Email (Hotel, School, Doctor)',
    accentHex: '9A3412',
    phrases: [
      { german: 'Sehr geehrte Damen und Herren,', english: 'Dear Sir or Madam,', note: 'Unknown recipient' },
      { german: 'Sehr geehrte(r) Frau/Herr [Nachname],', english: 'Dear Ms./Mr. [Last Name],', note: 'Named recipient' },
      { german: 'Ich möchte bitte ein Zimmer buchen.', english: 'I would like to book a room please.', note: 'Polite request with möchte' },
      { german: 'Wie viel kostet ...? / Wann beginnt ...?', english: 'How much does ... cost? / When does ... begin?', note: 'Clear W-question' },
      { german: 'Mit freundlichen Grüßen, [Vorname Nachname]', english: 'Yours sincerely, [Full Name]', note: 'Mandatory formal closing' },
    ],
  },
  {
    id: 'connectors',
    titleDe: 'Einfache A1-Satzmuster',
    titleEn: 'Simple A1 Sentence Patterns',
    accentHex: '334155',
    phrases: [
      { german: 'Am [Tag] um [Uhrzeit] + Verb + Subjekt ...', english: 'On [Day] at [Time] + Verb + Subject ...', note: 'Verb in position 2' },
      { german: '... und ... / ... oder ...', english: '... and ... / ... or ...', note: 'Basic coordination' },
      { german: '..., aber ...', english: '..., but ...', note: 'Simple contrast' },
      { german: 'Danach können wir ...', english: 'Afterwards we can ...', note: 'Sequence + modal verb' },
    ],
  },
];

export const CRITERION_BAND_A_GUIDE: CriterionTipRow[] = [
  {
    code: 'T1',
    nameDe: 'Teil 1: Formular (5 Felder)',
    nameEn: 'Part 1: Form (5 fields)',
    points: '5 × 1 P. = max. 5 Rohpunkte',
    bandADe: 'Alle 5 Daten (Name, Datum, Adresse, Zahlung usw.) richtig und lesbar eingetragen.',
    bandAEn: 'All 5 details (date, address, count, payment, etc.) accurately and clearly entered.',
  },
  {
    code: 'T2-P',
    nameDe: 'Teil 2: 3 Inhaltspunkte',
    nameEn: 'Part 2: 3 Content Points',
    points: '3 × 3 P. = max. 9 Rohpunkte',
    bandADe: 'Jeder Leitpunkt voll verständlich und passend beantwortet (3 / 1,5 / 0 P. pro Punkt).',
    bandAEn: 'Each bullet point clearly and completely addressed (3 / 1.5 / 0 marks per bullet).',
  },
  {
    code: 'T2-G',
    nameDe: 'Teil 2: Kommunikative Gestaltung',
    nameEn: 'Part 2: Communicative Design',
    points: 'max. 1 Rohpunkt',
    bandADe: 'Passende Anrede (du/Sie) und Grußformel am Ende (1 / 0,5 / 0 P.).',
    bandAEn: 'Appropriate salutation and sign-off matching formal/informal tone (1 / 0.5 / 0 mark).',
  },
  {
    code: 'SUM',
    nameDe: 'Gesamtpunktzahl & Bestehen',
    nameEn: 'Total Score & Pass Mark',
    points: '15 Rohpunkte → 25 Punkte',
    bandADe: 'Bestehensgrenze: mind. 9 von 15 Rohpunkten = 15 von 25 Punkten (60 %).',
    bandAEn: 'Passing score: at least 9 of 15 base marks = 15 of 25 points (60%).',
  },
];

export const PROOFREADING_CHECKLIST: ChecklistItem[] = [
  {
    de: 'Sind alle 5 nummerierten Felder im Formular (Teil 1) vollständig ausgefüllt?',
    en: 'Are all 5 numbered form fields in Part 1 completely filled out?',
  },
  {
    de: 'Deckt die kurze E-Mail (Teil 2) alle 3 Leitpunkte mit ca. 30 Wörtern ab?',
    en: 'Does the short email (Part 2) address all 3 bullet points in around 30 words?',
  },
  {
    de: 'Passen Anrede und Grußformel zum Empfänger (Freund = Du vs. Firma/Arzt = Sie)?',
    en: 'Do greeting and sign-off fit the recipient (friend = Du vs. company/doctor = Sie)?',
  },
  {
    de: 'Steht das Verb auf Position 2 und sind Nomen, Namen und Zahlen richtig geschrieben?',
    en: 'Is the verb in second position and are nouns, names, and numbers spelled accurately?',
  },
];
