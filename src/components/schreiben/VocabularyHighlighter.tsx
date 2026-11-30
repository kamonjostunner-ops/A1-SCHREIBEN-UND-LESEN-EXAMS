import React, { useState } from 'react';
import { Language } from '../../types/schreibenExam';
import { BookOpen, Languages, X } from 'lucide-react';

interface VocabularyHighlighterProps {
  lang: Language;
  activeSetId: number;
}

export interface A1VocabWord {
  term: string;
  deMeaning: string;
  enTranslation: string;
  collocation: string;
  partOfSpeech: string;
}

export const a1ExamVocabulary: Record<number, A1VocabWord[]> = {
  1: [
    { term: 'die Postleitzahl (PLZ)', deMeaning: 'Fünfstellige Zahl für die Stadt/Adresse im Formular', enTranslation: 'postal code / ZIP', collocation: 'die Postleitzahl eintragen', partOfSpeech: 'Nomen, f.' },
    { term: 'bar bezahlen', deMeaning: 'Mit Geldscheinen und Münzen zahlen (nicht mit Karte)', enTranslation: 'to pay in cash', collocation: 'Zahlungsart: bar im Hotel', partOfSpeech: 'Verb' },
    { term: 'das Frühstück', deMeaning: 'Die erste Mahlzeit am Morgen', enTranslation: 'breakfast', collocation: 'Zimmer mit / ohne Frühstück', partOfSpeech: 'Nomen, n.' },
    { term: 'mitbringen', deMeaning: 'Etwas zu einem Fest oder Treffen tragen', enTranslation: 'to bring along', collocation: 'Kannst du bitte Cola mitbringen?', partOfSpeech: 'Verb' },
    { term: 'einladen', deMeaning: 'Freunde zu einer Party oder einem Fest bitten', enTranslation: 'to invite', collocation: 'Ich lade dich zum Geburtstag ein', partOfSpeech: 'Verb' },
  ],
  2: [
    { term: 'das Geburtsdatum', deMeaning: 'Tag, Monat und Jahr der Geburt (TT.MM.JJJJ)', enTranslation: 'date of birth', collocation: 'Geburtsdatum: 14.05.1994', partOfSpeech: 'Nomen, n.' },
    { term: 'die Muttersprache', deMeaning: 'Die erste Sprache, die man als Kind lernt', enTranslation: 'native language', collocation: 'Meine Muttersprache ist Spanisch', partOfSpeech: 'Nomen, f.' },
    { term: 'wie viel kostet', deMeaning: 'Frage nach dem Preis einer Sache oder eines Kurses', enTranslation: 'how much does ... cost', collocation: 'Wie viel kostet der Deutschkurs?', partOfSpeech: 'Frage' },
    { term: 'wann beginnt', deMeaning: 'Frage nach der Startzeit oder dem Startdatum', enTranslation: 'when does ... start', collocation: 'Wann beginnt der Kurs?', partOfSpeech: 'Frage' },
  ],
  3: [
    { term: 'der Termin', deMeaning: 'Eine fest vereinbarte Uhrzeit bei Arzt, Amt oder Büro', enTranslation: 'appointment', collocation: 'einen Termin absagen / verschieben', partOfSpeech: 'Nomen, m.' },
    { term: 'leider', deMeaning: 'Wort für Entschuldigung oder Bedauern', enTranslation: 'unfortunately', collocation: 'Leider kann ich am Montag nicht kommen', partOfSpeech: 'Adverb' },
    { term: 'abholen', deMeaning: 'Jemanden am Bahnhof oder Flughafen treffen und mitnehmen', enTranslation: 'to pick up', collocation: 'Ich hole dich am Bahnhof ab', partOfSpeech: 'Verb' },
    { term: 'das Doppelzimmer', deMeaning: 'Ein Hotelzimmer für zwei Personen', enTranslation: 'double room', collocation: 'ein Doppelzimmer für 3 Nächte buchen', partOfSpeech: 'Nomen, n.' },
  ],
};

export const generalA1Vocabulary: A1VocabWord[] = [
  { term: 'der Familienname', deMeaning: 'Der Nachname einer Person im Formular', enTranslation: 'last name / surname', collocation: 'Familienname und Vorname angeben', partOfSpeech: 'Nomen, m.' },
  { term: 'die Unterschrift', deMeaning: 'Eigener Name mit Stift geschrieben am Ende eines Formulars', enTranslation: 'signature', collocation: 'Unterschrift und Datum eintragen', partOfSpeech: 'Nomen, f.' },
  { term: 'entschuldigen', deMeaning: 'Höflich „Es tut mir leid“ sagen', enTranslation: 'to apologize / excuse', collocation: 'Entschuldigung, ich bin leider krank', partOfSpeech: 'Verb' },
  { term: 'treffen', deMeaning: 'Sich mit Freunden an einem Ort verabreden', enTranslation: 'to meet', collocation: 'Wir treffen uns um 15 Uhr im Café', partOfSpeech: 'Verb' },
  { term: 'können / möchten', deMeaning: 'Wichtige A1-Modalverben für Bitten und Wünsche', enTranslation: 'can / would like to', collocation: 'Ich möchte ein Ticket kaufen', partOfSpeech: 'Modalverb' },
];

export const VocabularyHighlighter: React.FC<VocabularyHighlighterProps> = ({
  lang,
  activeSetId,
}) => {
  const isDe = lang === 'de';
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const words = a1ExamVocabulary[activeSetId] || generalA1Vocabulary;

  return (
    <div className="no-print">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 border border-teal-200 text-teal-900 text-xs font-bold transition-all cursor-pointer shadow-2xs"
        title={isDe ? 'Wichtigen A1-Wortschatz für diesen Prüfungssatz anzeigen' : 'Show key A1 vocabulary for this exam set'}
      >
        <BookOpen className="w-3.5 h-3.5 text-teal-700" />
        <span className="hidden sm:inline">{isDe ? 'A1 Wortschatz-Hilfe' : 'A1 Vocabulary Guide'}</span>
        <span className="sm:hidden">{isDe ? 'Wortschatz' : 'Vocab'}</span>
        <span className="text-[10px] font-mono px-1 py-0.2 rounded bg-teal-200 text-teal-900 font-bold">
          {words.length}
        </span>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-50 bg-slate-950/20 backdrop-blur-2xs"
            onClick={() => setIsOpen(false)}
          />
          <div className="fixed top-20 right-4 sm:right-8 z-50 w-80 sm:w-96 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-4 animate-in fade-in zoom-in-95 duration-100 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-teal-500 text-white flex items-center justify-center font-bold">
                  <Languages className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-xs text-slate-900 dark:text-white">
                    {isDe ? `A1 Schlüsselwortschatz (Satz ${activeSetId})` : `Key A1 Vocabulary (Set ${activeSetId})`}
                  </h3>
                  <p className="text-[10px] text-slate-500">
                    {isDe ? 'Start Deutsch 1 Formular- & E-Mail-Wörter' : 'Start Deutsch 1 form & email vocabulary'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              {words.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-black text-xs text-teal-800 dark:text-teal-300 font-mono">
                      {item.term}
                    </span>
                    <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                      {item.partOfSpeech}
                    </span>
                  </div>

                  <div className="text-xs text-slate-700 dark:text-slate-200">
                    {item.deMeaning}
                  </div>

                  <div className="text-xs text-slate-500 italic">
                    EN: {item.enTranslation}
                  </div>

                  <div className="text-[11px] font-mono text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900 px-2 py-1 rounded border border-slate-200 dark:border-slate-800">
                    <span className="text-teal-600 font-bold mr-1">Bsp:</span>
                    {item.collocation}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
