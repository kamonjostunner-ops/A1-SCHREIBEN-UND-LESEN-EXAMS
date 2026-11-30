import { ExamSet } from '../../types/schreibenExam';

export const examSets: ExamSet[] = [
  {
    id: 1,
    code: 'A1-EXAM-01',
    title: {
      de: 'Satz 1: Hotelbuchung (Formular) · Einladung zur Geburtstagsparty',
      en: 'Set 1: Hotel Booking Form · Birthday Party Invitation'
    },
    themeCategory: {
      de: 'Reisen & Feste',
      en: 'Travel & Celebrations'
    },
    overview: {
      de: 'Klassischer A1-Modellsatz: Ferienwohnung/Hotel für eine Freundin buchen (5 Formularfelder) und kurze Einladung zum Geburtstag (~30 Wörter).',
      en: 'Classic A1 practice set: Booking a hotel room for a friend (5 form fields) and writing a short birthday invitation (~30 words).'
    },
    tasks: {
      teil1: {
        title: 'Teil 1: Formular ausfüllen',
        timeMinutes: 8,
        maxBaseMarks: 5,
        formTitle: 'HOTEL AM SEE – ANMELDUNG',
        formSubtitle: 'Bitte füllen Sie das Formular für Ihren Gast aus.',
        scenario: 'Ihre Freundin Laura Becker möchte vom 12. bis 15. August in Berlin Urlaub machen. Sie reist mit ihrem Mann. Sie möchte ein Doppelzimmer mit Frühstück. Ihre Hobbys sind Schwimmen und Radfahren. Sie zahlt bar im Hotel. Schreiben Sie die fünf fehlenden Informationen in das Formular.',
        exampleField: {
          label: 'Name, Vorname (0)',
          value: 'Becker, Laura'
        },
        fields: [
          { number: 1, label: 'Reiseziel / Stadt', hint: 'Wohin fährt der Gast?' },
          { number: 2, label: 'Anreise am (Datum)', hint: 'Tag und Monat' },
          { number: 3, label: 'Anzahl der Personen', hint: 'Wie viele Gäste?' },
          { number: 4, label: 'Frühstück', hint: 'Ja / Nein' },
          { number: 5, label: 'Zahlung', hint: 'Bar oder Kreditkarte?' }
        ],
        promptNotes: 'Tragen Sie die fünf fehlenden Informationen aus dem Text in das Formular ein (5 Rohpunkte).'
      },
      teil2: {
        title: 'Teil 2: Kurze E-Mail schreiben',
        timeMinutes: 12,
        maxBaseMarks: 10,
        wordCountTarget: 30,
        recipient: 'Jan (Freund)',
        register: 'informell',
        scenario: 'Sie haben am nächsten Samstag Geburtstag und möchten eine kleine Party zu Hause machen. Schreiben Sie an Ihren Freund Jan:',
        bullets: [
          'Warum schreiben Sie? (Einladung zum Geburtstag)',
          'Wann und wo ist die Party?',
          'Was soll Jan mitbringen?'
        ],
        promptNotes: 'Schreiben Sie circa 30 Wörter. Schreiben Sie zu jedem Punkt ein bis zwei Sätze. Vergessen Sie nicht Anrede und Gruß.'
      }
    },
    modelAnswers: {
      teil1: {
        formValues: {
          1: 'Berlin',
          2: '12. August',
          3: '2 Personen',
          4: 'Ja (mit Frühstück)',
          5: 'bar (im Hotel)'
        },
        keyPhrases: ['12. August', '2 Personen', 'mit Frühstück', 'bar'],
        examinerNotes: {
          de: 'Alle 5 Felder korrekt und eindeutig aus den persönlichen Angaben übertragen (5 von 5 Rohpunkten).',
          en: 'All 5 form fields accurately completed from the scenario clues (5 / 5 base marks).'
        }
      },
      teil2: {
        subjectOrHeader: 'Betreff: Einladung zu meinem Geburtstag',
        text: `Hallo Jan,

am Samstag habe ich Geburtstag. Ich mache um 18 Uhr eine Party bei mir zu Hause in der Bergstraße 4. Kannst du bitte eine Flasche Cola mitbringen?

Viele Grüße
Lukas`,
        wordCount: 33,
        keyPhrases: ['Hallo Jan,', 'am Samstag habe ich Geburtstag', 'bei mir zu Hause', 'Kannst du bitte ... mitbringen?', 'Viele Grüße'],
        examinerNotes: {
          de: 'Volle 10/10 Rohpunkte: Alle 3 Inhaltspunkte klar erfüllt (9 P.) plus passende informelle Anrede und Grußformel (1 P.). Einfache, korrekte A1-Sätze (33 Wörter).',
          en: 'Full 10/10 base marks: All 3 content bullets clearly addressed (9 marks) + proper greeting and sign-off (1 mark). Simple, accurate A1 German (33 words).'
        }
      }
    }
  },
  {
    id: 2,
    code: 'A1-EXAM-02',
    title: {
      de: 'Satz 2: Sprachkurs-Anmeldung · Bitte um Informationen (Kurs)',
      en: 'Set 2: Language Course Form · Asking for Course Information'
    },
    themeCategory: {
      de: 'Schule & Lernen',
      en: 'School & Learning'
    },
    overview: {
      de: 'Anmeldung bei einer Sprachschule für einen Kollegen (Formular) und formelle E-Mail an die Sprachschule mit 3 Fragen.',
      en: 'Registering a colleague at a language school (form) and writing a short formal inquiry email.'
    },
    tasks: {
      teil1: {
        title: 'Teil 1: Formular ausfüllen',
        timeMinutes: 8,
        maxBaseMarks: 5,
        formTitle: 'SPRACHSCHULE KLAR – ANMELDUNG',
        formSubtitle: 'Kursanmeldung für neue Teilnehmer',
        scenario: 'Ihr Freund Mateo Silva kommt aus Brasilien und wohnt jetzt in München, Goethestraße 14. Er möchte am Montagabend ab 18:00 Uhr einen Deutschkurs (A1) besuchen. Seine Telefonnummer ist 0176-884422. Er spielt in seiner Freizeit gern Fußball.',
        exampleField: {
          label: 'Vorname, Nachname (0)',
          value: 'Mateo Silva'
        },
        fields: [
          { number: 1, label: 'Heimatland', hint: 'Woher kommt er?' },
          { number: 2, label: 'Adresse (Straße, Stadt)', hint: 'Wo wohnt er?' },
          { number: 3, label: 'Telefonnummer', hint: 'Handynummer' },
          { number: 4, label: 'Kurswunsch / Zeit', hint: 'Welcher Kurs und wann?' },
          { number: 5, label: 'Hobby', hint: 'Was macht er gern?' }
        ],
        promptNotes: 'Tragen Sie die fünf fehlenden Angaben deutlich in das Anmeldeformular ein.'
      },
      teil2: {
        title: 'Teil 2: Kurze E-Mail schreiben',
        timeMinutes: 12,
        maxBaseMarks: 10,
        wordCountTarget: 30,
        recipient: 'Sprachschule Dialog',
        register: 'formell',
        scenario: 'Sie möchten im Sommer einen Deutschkurs in Hamburg besuchen. Schreiben Sie eine E-Mail an die Sprachschule Dialog:',
        bullets: [
          'Warum schreiben Sie? (Interesse an einem Kurs im Juli)',
          'Fragen Sie nach den Preisen.',
          'Fragen Sie nach einer Wohnung / einem Zimmer.'
        ],
        promptNotes: 'Schreiben Sie circa 30 Wörter. Beachten Sie die formelle Anrede („Sehr geehrte Damen und Herren,“) und den Gruß.'
      }
    },
    modelAnswers: {
      teil1: {
        formValues: {
          1: 'Brasilien',
          2: 'Goethestraße 14, München',
          3: '0176-884422',
          4: 'Deutsch A1, Montagabend (18:00 Uhr)',
          5: 'Fußball spielen'
        },
        keyPhrases: ['Brasilien', 'Goethestraße 14, München', '0176-884422', 'Deutsch A1', 'Fußball'],
        examinerNotes: {
          de: '5/5 Punkte: Alle Daten aus dem Szenario exakt in die Felder übertragen.',
          en: '5/5 marks: All personal details accurately extracted into the form.'
        }
      },
      teil2: {
        subjectOrHeader: 'Betreff: Deutschkurs im Juli',
        text: `Sehr geehrte Damen und Herren,

ich möchte im Juli einen Deutschkurs in Hamburg machen. Wie viel kostet ein Kurs für vier Wochen? Haben Sie auch ein Zimmer für mich?

Mit freundlichen Grüßen
Anna Novak`,
        wordCount: 34,
        keyPhrases: ['Sehr geehrte Damen und Herren,', 'ich möchte ... machen', 'Wie viel kostet...?', 'Haben Sie auch...?', 'Mit freundlichen Grüßen'],
        examinerNotes: {
          de: '10/10 Punkte: Alle 3 Leitpunkte mit klaren A1-Fragen abgedeckt, korrekte formelle Anrede und Grußformel.',
          en: '10/10 marks: All 3 prompts covered using clear A1 questions with formal greeting and closing.'
        }
      }
    }
  },
  {
    id: 3,
    code: 'A1-EXAM-03',
    title: {
      de: 'Satz 3: Bahnticket & Reisekarte · Besuch beim Freund',
      en: 'Set 3: Train Ticket Form · Visiting a Friend'
    },
    themeCategory: {
      de: 'Reisen & Verkehr',
      en: 'Travel & Transport'
    },
    overview: {
      de: 'Formular für eine Monatskarte der Bahn ausfüllen und einem Freund eine kurze E-Mail über die Ankunft schreiben.',
      en: 'Filling out a monthly rail pass form and emailing a friend about your arrival.'
    },
    tasks: {
      teil1: {
        title: 'Teil 1: Formular ausfüllen',
        timeMinutes: 8,
        maxBaseMarks: 5,
        formTitle: 'DEUTSCHE BAHN – ANTRAG MONATSKARTE',
        formSubtitle: 'Antrag für Pendler und Studierende',
        scenario: 'Ihre Schwester Sofia Rossi ist am 04.05.2001 geboren. Sie wohnt in Köln, Domstraße 7, und arbeitet ab dem 1. Oktober in Bonn. Sie möchte die Monatskarte für die 2. Klasse bestellen. Sie bezahlt per Bankkarte.',
        exampleField: {
          label: 'Name, Vorname (0)',
          value: 'Rossi, Sofia'
        },
        fields: [
          { number: 1, label: 'Geburtsdatum', hint: 'Tag.Monat.Jahr' },
          { number: 2, label: 'Wohnort / Straße', hint: 'Adresse in Köln' },
          { number: 3, label: 'Strecke (von – nach)', hint: 'Start und Ziel' },
          { number: 4, label: 'Klasse', hint: '1. oder 2. Klasse?' },
          { number: 5, label: 'Gültig ab (Datum)', hint: 'Ab wann?' }
        ],
        promptNotes: 'Ergänzen Sie alle 5 fehlenden Felder auf dem Bahn-Antrag.'
      },
      teil2: {
        title: 'Teil 2: Kurze E-Mail schreiben',
        timeMinutes: 12,
        maxBaseMarks: 10,
        wordCountTarget: 30,
        recipient: 'Paul (Freund in Köln)',
        register: 'informell',
        scenario: 'Sie fahren am Sonntag mit dem Zug nach Köln und möchten Ihren Freund Paul treffen. Schreiben Sie an Paul:',
        bullets: [
          'Wann kommt Ihr Zug an?',
          'Wo wollen Sie sich treffen?',
          'Was möchten Sie zusammen machen?'
        ],
        promptNotes: 'Schreiben Sie circa 30 Wörter. Schreiben Sie zu allen drei Punkten.'
      }
    },
    modelAnswers: {
      teil1: {
        formValues: {
          1: '04.05.2001',
          2: 'Domstraße 7, Köln',
          3: 'Köln – Bonn',
          4: '2. Klasse',
          5: '1. Oktober'
        },
        keyPhrases: ['04.05.2001', 'Domstraße 7', 'Köln – Bonn', '2. Klasse', '1. Oktober'],
        examinerNotes: {
          de: '5/5 Punkte: Geburtsdatum, Adresse, Strecke, Klasse und Startdatum vollständig und richtig.',
          en: '5/5 marks: Birthdate, address, route, class, and start date accurately entered.'
        }
      },
      teil2: {
        subjectOrHeader: 'Betreff: Besuch am Sonntag in Köln',
        text: `Hallo Paul,

am Sonntag komme ich um 11:30 Uhr mit dem Zug in Köln an. Treffen wir uns vor dem Hauptbahnhof? Danach können wir zusammen Kaffee trinken.

Viele Grüße
Tim`,
        wordCount: 31,
        keyPhrases: ['Hallo Paul,', 'um 11:30 Uhr mit dem Zug', 'Treffen wir uns...?', 'Danach können wir...', 'Viele Grüße'],
        examinerNotes: {
          de: '10/10 Punkte: Alle drei Inhaltspunkte (Ankunft, Treffpunkt, Aktivität) und Anrede/Gruß perfekt umgesetzt (31 Wörter).',
          en: '10/10 marks: Arrival time, meeting spot, and shared activity all addressed with friendly greeting/closing (31 words).'
        }
      }
    }
  },
  {
    id: 4,
    code: 'A1-EXAM-04',
    title: {
      de: 'Satz 4: Sportverein-Mitgliedschaft · Arzttermin verschieben',
      en: 'Set 4: Sports Club Membership · Rescheduling a Doctor Appointment'
    },
    themeCategory: {
      de: 'Gesundheit & Sport',
      en: 'Health & Sports'
    },
    overview: {
      de: 'Anmeldeformular für ein Fitnessstudio/einen Sportverein und kurze formelle E-Mail zur Terminänderung beim Arzt.',
      en: 'Sports club registration form and short formal email to reschedule a doctor appointment.'
    },
    tasks: {
      teil1: {
        title: 'Teil 1: Formular ausfüllen',
        timeMinutes: 8,
        maxBaseMarks: 5,
        formTitle: 'SPORTVEREIN VITAL – MITGLIEDSCHAFT',
        formSubtitle: 'Anmeldung für Kurse und Training',
        scenario: 'Herr Tariq Mansour ist 28 Jahre alt und wohnt in Frankfurt, Mainweg 9. Er möchte jeden Dienstagabend Schwimmen trainieren. Seine E-Mail-Adresse ist tariq@mail.de. Er ist Student und zahlt 20 Euro im Monat.',
        exampleField: {
          label: 'Name (0)',
          value: 'Mansour, Tariq'
        },
        fields: [
          { number: 1, label: 'Alter', hint: 'Wie alt ist er?' },
          { number: 2, label: 'Adresse', hint: 'Straße und Stadt' },
          { number: 3, label: 'E-Mail', hint: 'E-Mail-Adresse' },
          { number: 4, label: 'Sportart & Tag', hint: 'Welcher Sport und wann?' },
          { number: 5, label: 'Beruf / Status', hint: 'Was macht er? (Student?)' }
        ],
        promptNotes: 'Tragen Sie die fünf Angaben in das Vereinsformular ein.'
      },
      teil2: {
        title: 'Teil 2: Kurze E-Mail schreiben',
        timeMinutes: 12,
        maxBaseMarks: 10,
        wordCountTarget: 30,
        recipient: 'Praxis Dr. Klein',
        register: 'formell',
        scenario: 'Sie haben am Donnerstag um 10:00 Uhr einen Termin bei Frau Dr. Klein. Sie müssen aber arbeiten. Schreiben Sie an die Arztpraxis:',
        bullets: [
          'Warum können Sie am Donnerstag nicht kommen?',
          'Entschuldigen Sie sich.',
          'Bitten Sie um einen neuen Termin am Freitag.'
        ],
        promptNotes: 'Schreiben Sie circa 30 Wörter. Denken Sie an Anrede („Sehr geehrte Damen und Herren,“ oder „Sehr geehrte Frau Dr. Klein,“) und Gruß.'
      }
    },
    modelAnswers: {
      teil1: {
        formValues: {
          1: '28 Jahre',
          2: 'Mainweg 9, Frankfurt',
          3: 'tariq@mail.de',
          4: 'Schwimmen, Dienstagabend',
          5: 'Student'
        },
        keyPhrases: ['28 Jahre', 'Mainweg 9', 'tariq@mail.de', 'Schwimmen', 'Student'],
        examinerNotes: {
          de: '5/5 Punkte: Alle 5 Formularfelder vollständig und fehlerfrei ausgefüllt.',
          en: '5/5 marks: All 5 fields filled accurately.'
        }
      },
      teil2: {
        subjectOrHeader: 'Betreff: Termin am Donnerstag',
        text: `Sehr geehrte Damen und Herren,

ich habe am Donnerstag um 10 Uhr einen Termin. Es tut mir leid, aber ich muss arbeiten. Kann ich bitte am Freitag kommen?

Mit freundlichen Grüßen
Sara Demir`,
        wordCount: 33,
        keyPhrases: ['Sehr geehrte Damen und Herren,', 'Es tut mir leid,', 'ich muss arbeiten', 'Kann ich bitte ... kommen?', 'Mit freundlichen Grüßen'],
        examinerNotes: {
          de: '10/10 Punkte: Entschuldigung, Grund und Terminwunsch am Freitag klar auf A1-Niveau formuliert.',
          en: '10/10 marks: Apology, work reason, and new Friday request clearly stated at A1 level.'
        }
      }
    }
  },
  {
    id: 5,
    code: 'A1-EXAM-05',
    title: {
      de: 'Satz 5: Bibliotheksausweis · Hilfe beim Umzug',
      en: 'Set 5: Library Card Form · Asking Help for Moving'
    },
    themeCategory: {
      de: 'Alltag & Nachbarschaft',
      en: 'Everyday Life & Neighborhood'
    },
    overview: {
      de: 'Antrag für einen Bibliotheksausweis ausfüllen und einer Freundin wegen des Umzugs schreiben.',
      en: 'Applying for a library card and writing a friend to ask for moving help.'
    },
    tasks: {
      teil1: {
        title: 'Teil 1: Formular ausfüllen',
        timeMinutes: 8,
        maxBaseMarks: 5,
        formTitle: 'STADTBIBLIOTHEK – ANMELDUNG',
        formSubtitle: 'Antrag auf einen Leseausweis',
        scenario: 'Frau Mei Chen wohnt in Hamburg, Poststraße 22. Ihre Postleitzahl ist 20354. Sie spricht Chinesisch und lernt Deutsch. Sie möchte vor allem Filme auf DVD und Hörbücher ausleihen. Ihr Geburtstag ist der 19.11.1996.',
        exampleField: {
          label: 'Name, Vorname (0)',
          value: 'Chen, Mei'
        },
        fields: [
          { number: 1, label: 'Geburtsdatum', hint: 'TT.MM.JJJJ' },
          { number: 2, label: 'Straße, Hausnummer', hint: 'Wo wohnt sie?' },
          { number: 3, label: 'PLZ / Wohnort', hint: 'Postleitzahl und Stadt' },
          { number: 4, label: 'Muttersprache', hint: 'Welche Sprache spricht sie?' },
          { number: 5, label: 'Interesse / Medien', hint: 'Was möchte sie ausleihen?' }
        ],
        promptNotes: 'Schreiben Sie die 5 Informationen aus dem Text in das Formular.'
      },
      teil2: {
        title: 'Teil 2: Kurze E-Mail schreiben',
        timeMinutes: 12,
        maxBaseMarks: 10,
        wordCountTarget: 30,
        recipient: 'Lisa (Freundin)',
        register: 'informell',
        scenario: 'Sie ziehen am nächsten Sonntag um und haben viele Kisten. Schreiben Sie eine E-Mail an Ihre Freundin Lisa:',
        bullets: [
          'Bitten Sie Lisa um Hilfe beim Umzug.',
          'Wann und wo soll sie kommen?',
          'Was machen Sie danach zusammen (z.B. Essen)?'
        ],
        promptNotes: 'Schreiben Sie circa 30 Wörter. Vergessen Sie nicht Anrede und Gruß.'
      }
    },
    modelAnswers: {
      teil1: {
        formValues: {
          1: '19.11.1996',
          2: 'Poststraße 22',
          3: '20354 Hamburg',
          4: 'Chinesisch',
          5: 'Filme (DVD) und Hörbücher'
        },
        keyPhrases: ['19.11.1996', 'Poststraße 22', '20354 Hamburg', 'Chinesisch', 'DVD und Hörbücher'],
        examinerNotes: {
          de: '5/5 Punkte: Alle fünf Detailangaben präzise eingetragen.',
          en: '5/5 marks: All 5 details correctly transferred.'
        }
      },
      teil2: {
        subjectOrHeader: 'Betreff: Hilfe am Sonntag!',
        text: `Liebe Lisa,

ich ziehe am Sonntag um. Kannst du mir um 10 Uhr helfen? Meine neue Wohnung ist in der Parkstraße 5. Danach essen wir zusammen Pizza!

Viele Grüße
Nina`,
        wordCount: 30,
        keyPhrases: ['Liebe Lisa,', 'Kannst du mir ... helfen?', 'um 10 Uhr', 'Danach essen wir...', 'Viele Grüße'],
        examinerNotes: {
          de: '10/10 Punkte: Genau 30 Wörter! Alle 3 Inhaltspunkte knapp, klar und freundlich beantwortet.',
          en: '10/10 marks: Exactly 30 words! All 3 points clearly covered.'
        }
      }
    }
  },
  {
    id: 6,
    code: 'A1-EXAM-06',
    title: {
      de: 'Satz 6: Online-Bestellung · Zimmer im Hotel reservieren',
      en: 'Set 6: Online Order Form · Reserving a Hotel Room'
    },
    themeCategory: {
      de: 'Einkaufen & Reisen',
      en: 'Shopping & Travel'
    },
    overview: {
      de: 'Bestellformular für ein Geschenk ausfüllen und eine formelle Hotelreservierung per E-Mail schreiben.',
      en: 'Completing an online gift order form and writing a formal hotel room inquiry.'
    },
    tasks: {
      teil1: {
        title: 'Teil 1: Formular ausfüllen',
        timeMinutes: 8,
        maxBaseMarks: 5,
        formTitle: 'BUCH-SHOP ONLINE – BESTELLUNG',
        formSubtitle: 'Liefer- und Zahlungsdaten',
        scenario: 'Herr Peter Wolf bestellt ein Wörterbuch für 18 Euro. Das Paket soll an seine Firma in Dresden, Ringstraße 3, gehen. Er braucht das Buch bis zum 20. Mai. Er bezahlt per Rechnung.',
        exampleField: {
          label: 'Besteller (0)',
          value: 'Wolf, Peter'
        },
        fields: [
          { number: 1, label: 'Artikel', hint: 'Was bestellt er?' },
          { number: 2, label: 'Preis', hint: 'Wie viel kostet es?' },
          { number: 3, label: 'Lieferadresse', hint: 'Wohin geht das Paket?' },
          { number: 4, label: 'Lieferdatum bis', hint: 'Wann braucht er es?' },
          { number: 5, label: 'Zahlungsart', hint: 'Wie bezahlt er?' }
        ],
        promptNotes: 'Füllen Sie die 5 Felder im Bestellformular aus.'
      },
      teil2: {
        title: 'Teil 2: Kurze E-Mail schreiben',
        timeMinutes: 12,
        maxBaseMarks: 10,
        wordCountTarget: 30,
        recipient: 'Hotel Rose in Wien',
        register: 'formell',
        scenario: 'Sie möchten im August nach Wien fahren und ein Zimmer im Hotel Rose reservieren. Schreiben Sie eine E-Mail an das Hotel:',
        bullets: [
          'Wann kommen Sie und wie lange bleiben Sie?',
          'Welches Zimmer möchten Sie (Einzel- oder Doppelzimmer)?',
          'Fragen Sie nach dem Preis.'
        ],
        promptNotes: 'Schreiben Sie circa 30 Wörter. Nutzen Sie die formelle Anrede und Grußformel.'
      }
    },
    modelAnswers: {
      teil1: {
        formValues: {
          1: 'Wörterbuch',
          2: '18 Euro',
          3: 'Ringstraße 3, Dresden',
          4: '20. Mai',
          5: 'per Rechnung'
        },
        keyPhrases: ['Wörterbuch', '18 Euro', 'Ringstraße 3, Dresden', '20. Mai', 'Rechnung'],
        examinerNotes: {
          de: '5/5 Punkte: Artikel, Preis, Lieferadresse, Termin und Zahlungsart exakt eingetragen.',
          en: '5/5 marks: Product, price, delivery address, date, and payment method all accurate.'
        }
      },
      teil2: {
        subjectOrHeader: 'Betreff: Zimmerreservierung im August',
        text: `Sehr geehrte Damen und Herren,

ich komme vom 5. bis 9. August nach Wien. Ich möchte bitte ein Einzelzimmer für vier Nächte buchen. Wie viel kostet das Zimmer pro Nacht?

Mit freundlichen Grüßen
Mark Weber`,
        wordCount: 34,
        keyPhrases: ['Sehr geehrte Damen und Herren,', 'vom 5. bis 9. August', 'Einzelzimmer', 'Wie viel kostet...?', 'Mit freundlichen Grüßen'],
        examinerNotes: {
          de: '10/10 Punkte: Alle 3 Leitpunkte präzise beantwortet; höfliche und fehlerfreie A1-E-Mail.',
          en: '10/10 marks: All 3 requirements met with polite, accurate A1 phrasing.'
        }
      }
    }
  },
  {
    id: 7,
    code: 'A1-EXAM-07',
    title: {
      de: 'Satz 7: Ausflug-Anmeldung · Absage für ein Treffen',
      en: 'Set 7: Excursion Form · Canceling a Meeting'
    },
    themeCategory: {
      de: 'Freizeit & Alltag',
      en: 'Leisure & Daily Life'
    },
    overview: {
      de: 'Anmeldung für eine Busfahrt am Wochenende und höfliche Absage an eine Bekannte.',
      en: 'Registering for a weekend bus trip and canceling a meetup with a friend.'
    },
    tasks: {
      teil1: {
        title: 'Teil 1: Formular ausfüllen',
        timeMinutes: 8,
        maxBaseMarks: 5,
        formTitle: 'VOLKSHOCHSCHULE – TAGESAUSFLUG',
        formSubtitle: 'Busfahrt an den Bodensee am Samstag',
        scenario: 'Ihre Nachbarin Frau Erika Braun möchte mit zwei Freunden am Ausflug teilnehmen (insgesamt 3 Personen). Sie wohnt in Stuttgart, Rosenweg 11. Sie steigt am Hauptbahnhof ein. Sie isst vegetarisch (kein Fleisch).',
        exampleField: {
          label: 'Name (0)',
          value: 'Braun, Erika'
        },
        fields: [
          { number: 1, label: 'Adresse', hint: 'Straße und Stadt' },
          { number: 2, label: 'Personenzahl', hint: 'Wie viele Personen fahren mit?' },
          { number: 3, label: 'Treffpunkt / Einstieg', hint: 'Wo steigt sie in den Bus?' },
          { number: 4, label: 'Essen-Wunsch', hint: 'Vegetarisch oder normal?' },
          { number: 5, label: 'Tag des Ausflugs', hint: 'Wochentag' }
        ],
        promptNotes: 'Ergänzen Sie die fünf Angaben im Anmeldebogen.'
      },
      teil2: {
        title: 'Teil 2: Kurze E-Mail schreiben',
        timeMinutes: 12,
        maxBaseMarks: 10,
        wordCountTarget: 30,
        recipient: 'Sandra (Freundin)',
        register: 'informell',
        scenario: 'Sie wollten heute Abend mit Ihrer Freundin Sandra ins Kino gehen. Sie sind aber krank geworden. Schreiben Sie an Sandra:',
        bullets: [
          'Warum können Sie nicht kommen?',
          'Entschuldigen Sie sich.',
          'Schlagen Sie einen neuen Tag vor (z.B. nächsten Dienstag).'
        ],
        promptNotes: 'Schreiben Sie circa 30 Wörter. Schreiben Sie zu allen drei Punkten.'
      }
    },
    modelAnswers: {
      teil1: {
        formValues: {
          1: 'Rosenweg 11, Stuttgart',
          2: '3 Personen',
          3: 'Hauptbahnhof',
          4: 'vegetarisch (kein Fleisch)',
          5: 'Samstag'
        },
        keyPhrases: ['Rosenweg 11', '3 Personen', 'Hauptbahnhof', 'vegetarisch', 'Samstag'],
        examinerNotes: {
          de: '5/5 Punkte: Besondere Aufmerksamkeit bei „insgesamt 3 Personen“ richtig erfasst.',
          en: '5/5 marks: Correctly captured total of 3 people and all other clues.'
        }
      },
      teil2: {
        subjectOrHeader: 'Betreff: Kino heute Abend',
        text: `Liebe Sandra,

es tut mir sehr leid, aber ich kann heute nicht ins Kino gehen. Ich bin krank und habe Fieber. Können wir am Dienstag zusammen gehen?

Liebe Grüße
Eva`,
        wordCount: 30,
        keyPhrases: ['Liebe Sandra,', 'es tut mir sehr leid', 'Ich bin krank', 'Können wir am Dienstag...?', 'Liebe Grüße'],
        examinerNotes: {
          de: '10/10 Punkte: Genau 30 Wörter. Entschuldigung, Krankheitsgrund und Vorschlag perfekt gelöst.',
          en: '10/10 marks: Exactly 30 words covering apology, illness reason, and alternative day.'
        }
      }
    }
  },
  {
    id: 8,
    code: 'A1-EXAM-08',
    title: {
      de: 'Satz 8: Restaurant-Reservierung · Dank für die Hilfe',
      en: 'Set 8: Restaurant Reservation Form · Thank-You Note'
    },
    themeCategory: {
      de: 'Essen & Trinken',
      en: 'Food & Drink'
    },
    overview: {
      de: 'Tischreservierungs-Formular für ein Familienessen ausfüllen und eine kurze Dankes-E-Mail an einen Kollegen schreiben.',
      en: 'Filling out a restaurant table booking form and sending a short thank-you note to a colleague.'
    },
    tasks: {
      teil1: {
        title: 'Teil 1: Formular ausfüllen',
        timeMinutes: 8,
        maxBaseMarks: 5,
        formTitle: 'RESTAURANT GOLDENER HIRSCH – RESERVIERUNG',
        formSubtitle: 'Online-Tischbestellung',
        scenario: 'Herr Ali Kaya möchte am Freitag, den 10. Mai, um 19:30 Uhr mit seiner Familie (5 Personen) im Restaurant essen. Er möchte gern auf der Terrasse sitzen. Seine Telefonnummer ist 0152-991122.',
        exampleField: {
          label: 'Name (0)',
          value: 'Kaya, Ali'
        },
        fields: [
          { number: 1, label: 'Datum', hint: 'Tag und Monat' },
          { number: 2, label: 'Uhrzeit', hint: 'Wann?' },
          { number: 3, label: 'Personen', hint: 'Wie viele Gäste?' },
          { number: 4, label: 'Platz / Bereich', hint: 'Drinnen oder Terrasse?' },
          { number: 5, label: 'Telefonnummer', hint: 'Für Rückfragen' }
        ],
        promptNotes: 'Tragen Sie alle fünf Reservierungsdaten in das Formular ein.'
      },
      teil2: {
        title: 'Teil 2: Kurze E-Mail schreiben',
        timeMinutes: 12,
        maxBaseMarks: 10,
        wordCountTarget: 30,
        recipient: 'Thomas (Kollege)',
        register: 'informell',
        scenario: 'Ihr Kollege Thomas hat Ihnen gestern bei der Arbeit am Computer geholfen. Schreiben Sie eine kurze E-Mail an Thomas:',
        bullets: [
          'Bedanken Sie sich für die Hilfe.',
          'Laden Sie ihn heute Nachmittag zum Kaffee ein.',
          'Wann und wo treffen Sie sich?'
        ],
        promptNotes: 'Schreiben Sie circa 30 Wörter. Denken Sie an Anrede und Gruß.'
      }
    },
    modelAnswers: {
      teil1: {
        formValues: {
          1: 'Freitag, 10. Mai',
          2: '19:30 Uhr',
          3: '5 Personen',
          4: 'auf der Terrasse',
          5: '0152-991122'
        },
        keyPhrases: ['10. Mai', '19:30 Uhr', '5 Personen', 'Terrasse', '0152-991122'],
        examinerNotes: {
          de: '5/5 Punkte: Sämtliche Reservierungsdaten korrekt eingetragen.',
          en: '5/5 marks: All reservation fields completed accurately.'
        }
      },
      teil2: {
        subjectOrHeader: 'Betreff: Vielen Dank!',
        text: `Hallo Thomas,

vielen Dank für deine Hilfe gestern am Computer! Ich möchte dich gern zu einem Kaffee einladen. Treffen wir uns heute um 16 Uhr in der Kantine?

Viele Grüße
David`,
        wordCount: 31,
        keyPhrases: ['Hallo Thomas,', 'vielen Dank für deine Hilfe', 'zu einem Kaffee einladen', 'um 16 Uhr in der Kantine', 'Viele Grüße'],
        examinerNotes: {
          de: '10/10 Punkte: Alle 3 Leitpunkte in 31 natürlichen A1-Wörtern umgesetzt.',
          en: '10/10 marks: All 3 bullets covered in 31 natural A1 words.'
        }
      }
    }
  },
  {
    id: 9,
    code: 'A1-EXAM-09',
    title: {
      de: 'Satz 9: Paket-Reklamation · Wohnungssuche Anzeige',
      en: 'Set 9: Parcel Inquiry Form · Apartment Inquiry Email'
    },
    themeCategory: {
      de: 'Post & Wohnen',
      en: 'Post & Housing'
    },
    overview: {
      de: 'Suchauftrag bei der Post ausfüllen und eine formelle E-Mail an einen Vermieter wegen einer Wohnungsanzeige senden.',
      en: 'Filling out a parcel tracking form and emailing a landlord about a rental listing.'
    },
    tasks: {
      teil1: {
        title: 'Teil 1: Formular ausfüllen',
        timeMinutes: 8,
        maxBaseMarks: 5,
        formTitle: 'POST-SERVICE – PAKET-SUCHE',
        formSubtitle: 'Formular für vermisste Pakete',
        scenario: 'Frau Hanna Vogel wartet auf ein Paket aus Österreich. In dem Paket sind Winterschuhe (Wert: 90 Euro). Die Paketnummer lautet DE-44551. Es wurde am 2. November geschickt. Ihre Adresse ist Schillerstraße 10, 04109 Leipzig.',
        exampleField: {
          label: 'Empfängerin (0)',
          value: 'Vogel, Hanna'
        },
        fields: [
          { number: 1, label: 'Adresse', hint: 'Straße, PLZ, Ort' },
          { number: 2, label: 'Paketnummer', hint: 'Code' },
          { number: 3, label: 'Absenderland', hint: 'Woher kommt das Paket?' },
          { number: 4, label: 'Inhalt & Wert', hint: 'Was ist drin und Preis?' },
          { number: 5, label: 'Versanddatum', hint: 'Wann abgeschickt?' }
        ],
        promptNotes: 'Übertragen Sie die 5 Informationen in das Postformular.'
      },
      teil2: {
        title: 'Teil 2: Kurze E-Mail schreiben',
        timeMinutes: 12,
        maxBaseMarks: 10,
        wordCountTarget: 30,
        recipient: 'Herr Schmidt (Vermieter)',
        register: 'formell',
        scenario: 'Sie haben eine Anzeige für eine 2-Zimmer-Wohnung gelesen und interessieren sich dafür. Schreiben Sie an den Vermieter, Herrn Schmidt:',
        bullets: [
          'Warum schreiben Sie? (Interesse an der Wohnung)',
          'Wie hoch ist die Miete mit Nebenkosten?',
          'Wann können Sie die Wohnung ansehen?'
        ],
        promptNotes: 'Schreiben Sie circa 30 Wörter. Nutzen Sie die formelle Anrede („Sehr geehrter Herr Schmidt,“) und Gruß.'
      }
    },
    modelAnswers: {
      teil1: {
        formValues: {
          1: 'Schillerstraße 10, 04109 Leipzig',
          2: 'DE-44551',
          3: 'Österreich',
          4: 'Winterschuhe (90 Euro)',
          5: '2. November'
        },
        keyPhrases: ['04109 Leipzig', 'DE-44551', 'Österreich', 'Winterschuhe', '2. November'],
        examinerNotes: {
          de: '5/5 Punkte: Alle Angaben aus dem Post-Szenario korrekt zugeordnet.',
          en: '5/5 marks: All parcel details accurately entered.'
        }
      },
      teil2: {
        subjectOrHeader: 'Betreff: 2-Zimmer-Wohnung',
        text: `Sehr geehrter Herr Schmidt,

ich interessiere mich für Ihre 2-Zimmer-Wohnung. Wie hoch ist die Miete mit Nebenkosten? Wann kann ich die Wohnung diese Woche ansehen?

Mit freundlichen Grüßen
Elena Klein`,
        wordCount: 30,
        keyPhrases: ['Sehr geehrter Herr Schmidt,', 'ich interessiere mich für...', 'Wie hoch ist die Miete...?', 'Wann kann ich ... ansehen?', 'Mit freundlichen Grüßen'],
        examinerNotes: {
          de: '10/10 Punkte: Genau 30 Wörter, formell korrekt, alle drei Leitpunkte vollständig.',
          en: '10/10 marks: Exactly 30 words, formal tone, all 3 bullet points complete.'
        }
      }
    }
  },
  {
    id: 10,
    code: 'A1-EXAM-10',
    title: {
      de: 'Satz 10: Kinderferien-Club · Ausflug am Wochenende',
      en: 'Set 10: Children Holiday Club Form · Weekend Trip Invitation'
    },
    themeCategory: {
      de: 'Familie & Freizeit',
      en: 'Family & Leisure'
    },
    overview: {
      de: 'Anmeldeformular für ein Ferienprogramm eines Kindes ausfüllen und eine Freundin zum Ausflug einladen.',
      en: 'Completing a children holiday camp form and inviting a friend on a weekend trip.'
    },
    tasks: {
      teil1: {
        title: 'Teil 1: Formular ausfüllen',
        timeMinutes: 8,
        maxBaseMarks: 5,
        formTitle: 'FERIENCLUB SONNE – ANMELDUNG',
        formSubtitle: 'Anmeldung für Kinder (6–12 Jahre)',
        scenario: 'Frau Katrin Meyer meldet ihren Sohn Leon Meyer (9 Jahre alt) für den Ferienclub vom 1. bis 5. Juli an. Leon kann gut schwimmen, aber er darf keine Nüsse essen. Die Notfall-Telefonnummer der Mutter ist 0170-654321.',
        exampleField: {
          label: 'Name des Kindes (0)',
          value: 'Meyer, Leon'
        },
        fields: [
          { number: 1, label: 'Alter des Kindes', hint: 'Wie alt ist Leon?' },
          { number: 2, label: 'Name der Mutter', hint: 'Erziehungsberechtigte' },
          { number: 3, label: 'Telefon (Notfall)', hint: 'Handynummer' },
          { number: 4, label: 'Zeitraum', hint: 'Von wann bis wann?' },
          { number: 5, label: 'Besonderheiten (Essen/Schwimmen)', hint: 'Allergien oder Hinweise' }
        ],
        promptNotes: 'Tragen Sie alle fünf Angaben für den Ferienclub in das Formular ein.'
      },
      teil2: {
        title: 'Teil 2: Kurze E-Mail schreiben',
        timeMinutes: 12,
        maxBaseMarks: 10,
        wordCountTarget: 30,
        recipient: 'Maria (Freundin)',
        register: 'informell',
        scenario: 'Sie machen am Sonntag einen Ausflug an den See. Schreiben Sie an Ihre Freundin Maria:',
        bullets: [
          'Wohin fahren Sie und wann fahren Sie ab?',
          'Laden Sie Maria ein.',
          'Was soll sie mitbringen (z.B. Badekleidung, Essen)?'
        ],
        promptNotes: 'Schreiben Sie circa 30 Wörter. Schreiben Sie zu allen drei Punkten.'
      }
    },
    modelAnswers: {
      teil1: {
        formValues: {
          1: '9 Jahre',
          2: 'Katrin Meyer',
          3: '0170-654321',
          4: '1. bis 5. Juli',
          5: 'kann schwimmen / keine Nüsse'
        },
        keyPhrases: ['9 Jahre', 'Katrin Meyer', '0170-654321', '1. bis 5. Juli', 'keine Nüsse'],
        examinerNotes: {
          de: '5/5 Punkte: Wichtiger Hinweis „keine Nüsse“ sowie alle Basisdaten korrekt notiert.',
          en: '5/5 marks: Allergy note ("no nuts") and all registration fields entered accurately.'
        }
      },
      teil2: {
        subjectOrHeader: 'Betreff: Ausflug an den See am Sonntag',
        text: `Liebe Maria,

am Sonntag fahre ich um 9 Uhr an den See. Hast du Zeit und möchtest du mitkommen? Bitte bring deine Badekleidung und ein bisschen Obst mit!

Viele Grüße
Paula`,
        wordCount: 30,
        keyPhrases: ['Liebe Maria,', 'um 9 Uhr an den See', 'möchtest du mitkommen?', 'Bitte bring ... mit!', 'Viele Grüße'],
        examinerNotes: {
          de: '10/10 Punkte: Genau 30 Wörter. Alle drei Aufgabenpunkte mit freundlicher A1-Sprache gelöst.',
          en: '10/10 marks: Exactly 30 words covering all 3 prompts cleanly.'
        }
      }
    }
  }
];
