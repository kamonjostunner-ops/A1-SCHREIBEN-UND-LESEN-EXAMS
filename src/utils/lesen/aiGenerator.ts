import { ExamModel, ExamStyleConfig, DEFAULT_SPACE_LINE_CONFIG } from '../../types/lesenExam';
import { validateExam } from './validator';

export interface ThemePreset {
  id: string;
  title: string;
  theme: string;
  description: string;
  category: 'Alltag' | 'Reisen' | 'Einkaufen' | 'Gesundheit' | 'Arbeit' | 'Freizeit';
  suggestedCity: string;
  suggestedInstitution: string;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'wohnen_stadt',
    title: 'Wohnen, Umzug & Nachbarschaft',
    theme: 'Wohnen & Nachbarschaft',
    description: 'Neue Wohnung, Einladung zum Kaffee, Wohnungssuche online und Hausregeln.',
    category: 'Alltag',
    suggestedCity: 'Berlin',
    suggestedInstitution: 'Goethe-Institut Berlin',
  },
  {
    id: 'bahn_reisen',
    title: 'Zugfahren, Hotel & Ausflüge',
    theme: 'Reisen & Verkehr',
    description: 'Fahrkarten kaufen, Reisepläne mit Freunden, Hotel-Websites und Bahnhofsschilder.',
    category: 'Reisen',
    suggestedCity: 'München',
    suggestedInstitution: 'Goethe-Institut München',
  },
  {
    id: 'einkaufen_markt',
    title: 'Einkaufen, Kleidung & Supermarkt',
    theme: 'Einkaufen & Preise',
    description: 'Einkaufslisten, Online-Shops vs. Geschäfte, Öffnungszeiten und Sonderangebote.',
    category: 'Einkaufen',
    suggestedCity: 'Hamburg',
    suggestedInstitution: 'telc Prüfungszentrum Hamburg',
  },
  {
    id: 'arzt_apotheke',
    title: 'Arzttermin, Gesundheit & Sport',
    theme: 'Gesundheit & Arztbesuch',
    description: 'Termin beim Arzt ändern, Sportkurse wählen und Hinweise in der Praxis/Apotheke.',
    category: 'Gesundheit',
    suggestedCity: 'Frankfurt am Main',
    suggestedInstitution: 'Goethe-Institut Frankfurt',
  },
  {
    id: 'sprachkurs_arbeit',
    title: 'Deutschkurs, Schule & Büro',
    theme: 'Lernen & Arbeit',
    description: 'Kurszeiten, Hausaufgaben, Sprachschule finden und Schilder in der Bibliothek.',
    category: 'Arbeit',
    suggestedCity: 'Köln',
    suggestedInstitution: 'VHS Köln Prüfungszentrum',
  },
  {
    id: 'freizeit_cafe',
    title: 'Café, Kino & Wochenende',
    theme: 'Freizeit & Feste',
    description: 'Treffen im Café, Geburtstagseinladung, Kino/Museum im Internet und Parkregeln.',
    category: 'Freizeit',
    suggestedCity: 'Wien',
    suggestedInstitution: 'Prüfungszentrum Wien',
  },
];

export interface GenerationParams {
  theme: string;
  customTopic?: string;
  examNumber: number;
  audience: 'Erwachsene' | 'Jugendliche';
  city: string;
  institution: string;
  styleConfig?: ExamStyleConfig;
}

/**
 * Ensures strict compliance with Goethe-Zertifikat A1 (Start Deutsch 1) / telc A1 regulations:
 * - Exactly 15 items (1 base mark each, scaled to 25 pts)
 * - Teil 1: 1-5 (2 short emails/notes -> Richtig/Falsch)
 * - Teil 2: 6-10 (5 everyday situations -> Option a / b)
 * - Teil 3: 11-15 (5 public signs/notices -> Richtig/Falsch)
 */
export function sanitizeAndValidateExam(rawExam: Partial<ExamModel>, params: GenerationParams): ExamModel {
  const numStr = String(params.examNumber).padStart(2, '0');
  const now = new Date().toISOString();

  const fallbackStyle: ExamStyleConfig = params.styleConfig || {
    fontFamily: 'Source Sans 3',
    baseFontSizePt: 10,
    lineHeight: 1.4,
    headerBarColor: '#d9d9d9',
    headerTextColor: '#000000',
    accentColor: '#d97706',
    marginPreset: 'normal',
    spaceLines: DEFAULT_SPACE_LINE_CONFIG,
  };

  const id = `a1-lesen-gen-${params.examNumber}-${Date.now().toString(36)}`;
  const title = rawExam.title || `A1 Modellsatz ${numStr}: ${params.theme}`;

  const defaultT1Statements = [
    `Laura hat am Samstag ein Problem und braucht Hilfe beim Thema ${params.theme}.`,
    `Das Treffen beginnt schon am Morgen um 8:00 Uhr.`,
    `Tim soll etwas zu essen oder zu trinken mitbringen.`,
    `Die Veranstaltung findet am Sonntag in der Stadtmitte statt.`,
    `Man muss vorher eine Karte kaufen.`,
  ];
  const defaultT1Answers: Array<'Richtig' | 'Falsch'> = ['Richtig', 'Falsch', 'Richtig', 'Richtig', 'Falsch'];

  const t1Items = Array.from({ length: 5 }, (_, idx) => {
    const it = rawExam.teil1?.items?.[idx];
    return {
      id: `g${params.examNumber}-t1-${idx + 1}`,
      number: idx + 1,
      statement: it?.statement || defaultT1Statements[idx],
      correctAnswer: (it?.correctAnswer === 'Richtig' || it?.correctAnswer === 'Falsch'
        ? it.correctAnswer
        : defaultT1Answers[idx]) as 'Richtig' | 'Falsch',
      textReference: it?.textReference || (idx < 3 ? 'Nachricht 1' : 'Nachricht 2'),
      justification: it?.justification || 'Information steht direkt im kurzen A1-Text.',
    };
  });

  const defaultT2Situations = [
    {
      situation: `Sie möchten am Wochenende einen günstigen Kurs zum Thema ${params.theme} besuchen.`,
      optionA: {
        title: `Wochenend-Kurs ${params.theme}`,
        headerOrUrl: 'www.kurse-stadt.de/wochenende',
        body: 'Jeden Samstag und Sonntag von 10:00 bis 13:00 Uhr. Nur 25 Euro pro Monat! Für alle Anfänger.',
      },
      optionB: {
        title: `Abend-Club ${params.theme}`,
        headerOrUrl: 'www.abend-treff.de',
        body: 'Treffen immer am Dienstag um 19:30 Uhr. Kosten: 80 Euro pro Woche.',
      },
      ans: 'a' as const,
    },
    {
      situation: `Ihr Freund sucht Informationen zu ${params.theme} auf Englisch.`,
      optionA: {
        title: 'Info-Seite Deutsch',
        headerOrUrl: 'www.info-deutsch.de',
        body: 'Alle Texte und Tipps nur auf Deutsch. Für Profis und Firmen.',
      },
      optionB: {
        title: 'International Guide',
        headerOrUrl: 'www.guide-english.de',
        body: 'Leichte Infos auf Deutsch und Englisch. Ideal für neue Gäste in der Stadt.',
      },
      ans: 'b' as const,
    },
    {
      situation: `Sie wollen am Sonntagabend mit Ihrer Familie essen gehen.`,
      optionA: {
        title: 'Bäckerei & Café Morgen',
        headerOrUrl: 'www.cafe-morgen.de',
        body: 'Frühstück und Kuchen von Montag bis Samstag, 7:00 bis 15:00 Uhr. Sonntag geschlossen.',
      },
      optionB: {
        title: 'Restaurant Familie',
        headerOrUrl: 'www.restaurant-familie.de',
        body: 'Warme Küche jeden Tag von 12:00 bis 22:00 Uhr! Auch am Sonntag. Kinder essen günstig.',
      },
      ans: 'b' as const,
    },
    {
      situation: `Sie suchen eine Nummer und möchten heute jemanden anrufen.`,
      optionA: {
        title: 'Service-Telefon',
        headerOrUrl: 'Tel. 030 / 44 55 66',
        body: 'Wir helfen Ihnen gern! Telefon-Service täglich von 8:00 bis 20:00 Uhr.',
      },
      optionB: {
        title: 'Nur Online-Formular',
        headerOrUrl: 'www.nur-online-service.de',
        body: 'Kein Telefon, keine E-Mail! Schreiben Sie nur im Formular. Antwort in 5 Tagen.',
      },
      ans: 'a' as const,
    },
    {
      situation: `Sie möchten mit dem Bus schnell ins Zentrum fahren.`,
      optionA: {
        title: 'Stadtbus Linie 12',
        headerOrUrl: 'www.stadtbus-info.de',
        body: 'Fährt alle 10 Minuten direkt zum Hauptbahnhof und ins Zentrum. Ticket im Bus: 2,50 Euro.',
      },
      optionB: {
        title: 'Fahrrad-Werkstatt',
        headerOrUrl: 'www.rad-shop.de',
        body: 'Wir reparieren Ihr Fahrrad in 2 Stunden. Keine Vermietung, keine Buskarten.',
      },
      ans: 'a' as const,
    },
  ];

  const t2Situations = Array.from({ length: 5 }, (_, idx) => {
    const s = rawExam.teil2?.situations?.[idx];
    const def = defaultT2Situations[idx];
    return {
      id: `g${params.examNumber}-t2-${6 + idx}`,
      number: 6 + idx,
      situation: s?.situation || def.situation,
      optionA: {
        title: s?.optionA?.title || def.optionA.title,
        headerOrUrl: s?.optionA?.headerOrUrl || def.optionA.headerOrUrl,
        body: s?.optionA?.body || def.optionA.body,
      },
      optionB: {
        title: s?.optionB?.title || def.optionB.title,
        headerOrUrl: s?.optionB?.headerOrUrl || def.optionB.headerOrUrl,
        body: s?.optionB?.body || def.optionB.body,
      },
      correctAnswer: (s?.correctAnswer === 'a' || s?.correctAnswer === 'b' ? s.correctAnswer : def.ans) as 'a' | 'b',
      justification: s?.justification || 'Vergleich von Zeit, Preis und Angebot zwischen Option A und B.',
    };
  });

  const defaultT3Signs = [
    {
      locationLabel: 'Eingang / Haus',
      signTitle: 'ÖFFNUNGSZEITEN',
      signBody: 'Montag bis Freitag: 09:00 – 18:00 Uhr\nSamstag: 10:00 – 14:00 Uhr\nSonntag: geschlossen',
      statement: 'Am Samstag ist bis 14:00 Uhr geöffnet.',
      ans: 'Richtig' as const,
    },
    {
      locationLabel: 'Supermarkt',
      signTitle: 'KASSE',
      signBody: 'Heute nur Barzahlung möglich!\nKartenzahlung geht leider nicht.',
      statement: 'Man kann heute mit der Bankkarte bezahlen.',
      ans: 'Falsch' as const,
    },
    {
      locationLabel: 'Bahnhof',
      signTitle: 'GLEIS 4',
      signBody: 'Der Zug nach München um 11:20 Uhr\nfährt heute von Gleis 7!',
      statement: 'Der Zug nach München fährt heute von Gleis 7 ab.',
      ans: 'Richtig' as const,
    },
    {
      locationLabel: 'Bibliothek',
      signTitle: 'LESESAAL',
      signBody: 'Bitte hier nicht laut sprechen!\nEssen und Trinken sind im Raum verboten.',
      statement: 'Man darf im Lesesaal Kaffee trinken.',
      ans: 'Falsch' as const,
    },
    {
      locationLabel: 'Arztpraxis',
      signTitle: 'TERMIN',
      signBody: 'Bitte bringen Sie Ihre Krankenkassenkarte mit.\nOhne Termin: Wartezeit ca. 1 Stunde.',
      statement: 'Ohne Termin muss man ungefähr eine Stunde warten.',
      ans: 'Richtig' as const,
    },
  ];

  const t3Items = Array.from({ length: 5 }, (_, idx) => {
    const it = rawExam.teil3?.items?.[idx];
    const def = defaultT3Signs[idx];
    return {
      id: `g${params.examNumber}-t3-${11 + idx}`,
      number: 11 + idx,
      locationLabel: it?.locationLabel || def.locationLabel,
      signTitle: it?.signTitle || def.signTitle,
      signBody: it?.signBody || def.signBody,
      statement: it?.statement || def.statement,
      correctAnswer: (it?.correctAnswer === 'Richtig' || it?.correctAnswer === 'Falsch'
        ? it.correctAnswer
        : def.ans) as 'Richtig' | 'Falsch',
      justification: it?.justification || 'Steht direkt auf dem Schild.',
    };
  });

  const exam: ExamModel = {
    id,
    examNumber: params.examNumber,
    title,
    theme: params.theme,
    status: 'Ready',
    updatedAt: now,
    styleConfig: fallbackStyle,
    candidateInfo: {
      institution: params.institution || 'Goethe-Institut',
      city: params.city || 'Berlin',
      examType: params.audience,
      centerCode: `A1-${params.city.slice(0, 2).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
    },
    teil1: {
      workTimeMinutes: 8,
      instruction:
        rawExam.teil1?.instruction ||
        'Lesen Sie die beiden Texte und die Aufgaben 1 bis 5. Kreuzen Sie an: Richtig oder Falsch?',
      contextDescription:
        rawExam.teil1?.contextDescription ||
        `Zwei kurze persönliche Nachrichten zum Thema ${params.theme}.`,
      message1: rawExam.teil1?.message1 || {
        label: 'Nachricht 1 (Aufgaben 1–3)',
        sender: 'Laura',
        recipient: 'Tim',
        subject: params.theme,
        greeting: 'Hallo Tim,',
        body: `ich habe am Samstag ein Problem mit ${params.theme} und brauche deine Hilfe. Wir treffen uns am Samstag um 10:00 Uhr bei mir. Kannst du bitte ein bisschen Obst und Wasser mitbringen? Danke dir!`,
        signoff: 'Viele Grüße\nLaura',
      },
      message2: rawExam.teil1?.message2 || {
        label: 'Nachricht 2 (Aufgaben 4–5)',
        sender: 'Marco',
        recipient: 'Anna',
        subject: 'Einladung am Sonntag',
        greeting: 'Liebe Anna,',
        body: `am Sonntag ist ein kleines Fest in der Stadtmitte zum Thema ${params.theme}. Es beginnt um 14:00 Uhr im Stadtpark. Der Eintritt ist frei, du brauchst keine Karte. Kommst du mit?`,
        signoff: 'Bis bald!\nMarco',
      },
      beispiel: {
        statement: rawExam.teil1?.beispiel?.statement || 'Laura trifft Tim am Freitag.',
        answer: (rawExam.teil1?.beispiel?.answer as 'Richtig' | 'Falsch') || 'Falsch',
      },
      items: t1Items,
    },
    teil2: {
      workTimeMinutes: 9,
      instruction:
        rawExam.teil2?.instruction ||
        'Lesen Sie die Aufgaben 6 bis 10 und die Anzeigen/Webseiten. Welche Anzeige passt? Kreuzen Sie an: a oder b.',
      contextDescription:
        rawExam.teil2?.contextDescription ||
        `Alltagssituationen rund um ${params.theme}: Wählen Sie Option a oder Option b.`,
      beispiel: {
        situation: rawExam.teil2?.beispiel?.situation || 'Sie möchten heute kostenlos eine Zeitung lesen.',
        optionA: {
          title: 'Stadt-Bibliothek',
          headerOrUrl: 'www.bibliothek-stadt.de',
          body: 'Alle Tageszeitungen und Magazine im Lesesaal kostenlos lesen! Heute bis 19:00 Uhr.',
        },
        optionB: {
          title: 'Kiosk am Bahnhof',
          headerOrUrl: 'www.bahnhof-kiosk.de',
          body: 'Neue Zeitungen ab 2,80 Euro. Nur Verkauf.',
        },
        answer: (rawExam.teil2?.beispiel?.answer as 'a' | 'b') || 'a',
      },
      situations: t2Situations,
    },
    teil3: {
      workTimeMinutes: 8,
      instruction:
        rawExam.teil3?.instruction ||
        'Lesen Sie die Texte 11 bis 15 (Schilder und Hinweise). Kreuzen Sie an: Richtig oder Falsch?',
      contextDescription:
        rawExam.teil3?.contextDescription ||
        'Öffentliche Schilder und Hinweise im Alltag.',
      beispiel: {
        locationLabel: 'Eingang',
        signTitle: 'RUHE BITTE',
        signBody: 'Bitte machen Sie Ihr Handy hier aus.',
        statement: 'Man darf hier laut telefonieren.',
        answer: 'Falsch',
      },
      items: t3Items,
    },
  };

  validateExam(exam);
  return exam;
}

export function generateCuratedA1Exam(
  themePreset: ThemePreset,
  examNumber: number,
  customParams?: Partial<GenerationParams>
): ExamModel {
  const numStr = String(examNumber).padStart(2, '0');
  const baseParams: GenerationParams = {
    theme: themePreset.theme,
    examNumber,
    audience: customParams?.audience || 'Erwachsene',
    city: customParams?.city || themePreset.suggestedCity || 'Berlin',
    institution: customParams?.institution || themePreset.suggestedInstitution || 'Goethe-Institut',
    ...customParams,
  };

  return sanitizeAndValidateExam(
    {
      title: `A1 Modellsatz ${numStr}: ${themePreset.title || themePreset.theme}`,
    },
    baseParams
  );
}

export async function requestAIGeneratedExam(params: GenerationParams): Promise<ExamModel> {
  try {
    const response = await fetch('/api/generate-exam', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...params, level: 'A1' }),
    });

    if (response.ok) {
      const data = await response.json();
      if (data && data.exam) {
        return sanitizeAndValidateExam(data.exam, params);
      }
    }
  } catch (err) {
    console.warn('Backend /api/generate-exam unavailable, using instant A1 procedural generator:', err);
  }

  const matchedPreset =
    THEME_PRESETS.find(
      (p) =>
        p.theme.toLowerCase().includes(params.theme.toLowerCase()) ||
        params.theme.toLowerCase().includes(p.id)
    ) || {
      id: 'custom',
      title: `A1 Modellsatz: ${params.theme}`,
      theme: params.theme,
      description: `A1 Prüfungssatz zu ${params.theme}`,
      category: 'Alltag' as const,
      suggestedCity: params.city || 'Berlin',
      suggestedInstitution: params.institution || 'Goethe-Institut',
    };

  return generateCuratedA1Exam(matchedPreset, params.examNumber, params);
}
