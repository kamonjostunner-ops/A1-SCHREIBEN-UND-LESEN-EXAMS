import React, { useState } from 'react';
import { Language, CandidateAnswers } from '../../types/schreibenExam';
import { countFilledFormFields, countWords } from '../../utils/schreiben/fileDownloader';
import {
  AlertCircle,
  X,
  Check,
  ShieldCheck,
} from 'lucide-react';

interface GrammarChecklistModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  answers?: CandidateAnswers;
}

export const GrammarChecklistModal: React.FC<GrammarChecklistModalProps> = ({
  isOpen,
  onClose,
  lang,
  answers = { teil1Form: {}, teil2Text: '' },
}) => {
  const isDe = lang === 'de';

  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({
    teil1Fields: false,
    salutationClosing: false,
    wordCountT2: false,
    verbSecond: false,
    questionForms: false,
    nounCaps: false,
    connectorsPunct: false,
  });

  const toggleCheck = (key: string) => {
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  if (!isOpen) return null;

  const filledFields = countFilledFormFields(answers.teil1Form);
  const t2 = answers.teil2Text || '';
  const t2Words = countWords(t2);
  const t2Lower = t2.toLowerCase();

  // Check salutation & sign-off
  const hasSalutation =
    t2Lower.includes('hallo') ||
    t2Lower.includes('liebe') ||
    t2Lower.includes('sehr geehrte');
  const hasClosing =
    t2Lower.includes('grüße') ||
    t2Lower.includes('gruesse') ||
    t2Lower.includes('gruß') ||
    t2Lower.includes('tschüss');

  // Check basic A1 connectors
  const a1Connectors = ['und', 'aber', 'oder', 'denn', 'dann'];
  const foundConnectors = a1Connectors.filter((c) => new RegExp(`\\b${c}\\b`, 'i').test(t2));

  // Check question mark / W-Fragen
  const hasQuestion =
    t2.includes('?') ||
    /\b(wann|wo|wie|was|wer|warum|wie viel|kannst|können|hast|haben)\b/i.test(t2);

  // Lowercase noun check for common A1 nouns
  const commonA1Nouns = [
    'termin', 'zeit', 'uhr', 'samstag', 'sonntag', 'montag', 'dienstag',
    'freitag', 'wochenende', 'geburtstag', 'party', 'zimmer', 'frühstück',
    'bahnhof', 'kurs', 'hausaufgabe', 'geld', 'cola', 'kuchen', 'salat', 'name',
  ];
  const flaggedLowercaseNouns: string[] = [];
  commonA1Nouns.forEach((noun) => {
    const regex = new RegExp(`\\s${noun}\\b`, 'g');
    if (regex.test(t2)) {
      flaggedLowercaseNouns.push(noun);
    }
  });

  // Missing punctuation at end of draft
  const missingEndingPunct = t2.trim().length > 10 && !/[.!?]$/.test(t2.trim().split('\n')[0] || '');
  const missingQuestionMarkOnWWord =
    /\b(wie viel|wann|wo|warum)\b[^.?]*$/i.test(t2) && !t2.includes('?');

  const checklistItems = [
    {
      id: 'teil1Fields',
      titleDe: 'Teil 1: Alle 5 Formularfelder (1–5) vollständig eingetragen',
      titleEn: 'Part 1: All 5 Form Fields (1–5) Completed',
      descDe: 'Übertragen Sie Datum, Zahl, Ort oder Wort präzise aus der Situation. Achten Sie auf Beispiel (0).',
      descEn: 'Transfer dates, numbers, places, and short entries accurately from the scenario. Check Example (0).',
      autoPass: filledFields === 5,
    },
    {
      id: 'salutationClosing',
      titleDe: 'Teil 2: Passende Anrede am Anfang & Gruß am Schluss',
      titleEn: 'Part 2: Salutation at the Start & Closing at the End',
      descDe: 'Informell: „Hallo / Liebe(r) ..., Viele Grüße“ · Formell: „Sehr geehrte(r) ..., Mit freundlichen Grüßen“ (1 Rohpunkt).',
      descEn: 'Informal: "Hallo / Liebe(r) ..., Viele Grüße" · Formal: "Sehr geehrte(r) ..., Mit freundlichen Grüßen" (1 mark).',
      autoPass: hasSalutation && hasClosing,
    },
    {
      id: 'wordCountT2',
      titleDe: 'Teil 2: Zielumfang von ca. 30 Wörtern erreicht',
      titleEn: 'Part 2: Target Word Count (~30 Words) Met',
      descDe: 'Schreiben Sie zu allen 3 Leitpunkten je 1–2 einfache, klare A1-Sätze (empfohlen: 20–45 Wörter).',
      descEn: 'Write 1–2 simple, clear A1 sentences for each of the 3 bullet points (recommended: 20–45 words).',
      autoPass: t2Words >= 20,
    },
    {
      id: 'verbSecond',
      titleDe: 'Verb auf Position 2 im Aussagesatz (V2-Regel)',
      titleEn: 'Verb in Second Position in Statements (V2 Rule)',
      descDe: 'Nach Zeitangaben am Satzanfang rückt das Subjekt hinter das Verb: „Am Samstag habe ich Geburtstag.“',
      descEn: 'When starting with time/place, put the subject after the verb: "Am Samstag habe ich Geburtstag."',
      autoPass: t2Words >= 12 && !missingEndingPunct,
    },
    {
      id: 'questionForms',
      titleDe: 'Fragesätze korrekt formuliert (W-Frage / Ja-Nein-Frage + ?)',
      titleEn: 'Questions Formed Correctly (Question Words / Yes-No + ?)',
      descDe: 'Bei Bitten oder Fragen (z.B. „Kannst du...?“, „Wie viel kostet...?“) am Ende ein Fragezeichen setzen.',
      descEn: 'When asking a question or making a request ("Kannst du...?", "Wie viel kostet...?"), end with "?".',
      autoPass: hasQuestion,
    },
    {
      id: 'nounCaps',
      titleDe: 'Großschreibung aller Nomen (Substantive)',
      titleEn: 'Capitalization of All German Nouns',
      descDe: 'Alle Nomen im Deutschen großschreiben (z.B. der Geburtstag, die Party, der Termin, das Zimmer, am Samstag).',
      descEn: 'All German nouns must be capitalized (e.g., Geburtstag, Party, Termin, Zimmer, Samstag).',
      autoPass: t2Words > 0 && flaggedLowercaseNouns.length === 0,
    },
    {
      id: 'connectorsPunct',
      titleDe: 'A1-Verbindungen (und, aber, oder, denn) & Zeichensetzung',
      titleEn: 'A1 Connectors (und, aber, oder, denn) & Punctuation',
      descDe: 'Verbinden Sie Sätze einfach mit „und“, „aber“ oder „oder“. Vor „aber“ und „denn“ steht ein Komma.',
      descEn: 'Connect ideas cleanly with "und", "aber", or "oder". Place a comma before "aber" and "denn".',
      autoPass: foundConnectors.length > 0 && !missingQuestionMarkOnWWord,
    },
  ];

  const totalChecks = checklistItems.length;
  const completedChecks = checklistItems.filter((item) => checkedItems[item.id] || item.autoPass).length;
  const scorePercent = Math.round((completedChecks / totalChecks) * 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-3xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-900 dark:text-slate-100"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-700 p-4 sm:p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white text-indigo-700 flex items-center justify-center shadow-md font-mono font-black">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black tracking-tight">
                  {isDe ? 'A1 Grammatik- & Selbstkorrektur-Check' : 'A1 Grammar & Self-Correction Check'}
                </h2>
                <span className="text-[10px] font-mono font-bold bg-white/20 text-white px-2 py-0.5 rounded-full">
                  Start Deutsch 1
                </span>
              </div>
              <p className="text-xs text-indigo-100 font-medium">
                {isDe
                  ? 'Formularfelder (Teil 1) & E-Mail-Kriterien (Teil 2) vor der Abgabe prüfen'
                  : 'Verify Part 1 form entries & Part 2 email essentials before submitting'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Readiness Meter */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex-1">
            <div className="flex justify-between items-center text-xs font-bold mb-1.5">
              <span>{isDe ? 'Selbstkorrektur-Fortschritt' : 'Self-Check Progress'}</span>
              <span className="font-mono text-indigo-600 dark:text-indigo-400 tabular-nums">
                {completedChecks} / {totalChecks} ({scorePercent}%)
              </span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  scorePercent >= 85 ? 'bg-emerald-500' : scorePercent >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                }`}
                style={{ width: `${scorePercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Diagnostic Alerts */}
        {(flaggedLowercaseNouns.length > 0 || missingQuestionMarkOnWWord) && (
          <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-800 text-xs text-amber-950 dark:text-amber-200 space-y-1">
            <div className="font-bold flex items-center gap-1.5 text-amber-900 dark:text-amber-100">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{isDe ? 'Hinweise zu Ihrem E-Mail-Entwurf:' : 'Notes detected in your email draft:'}</span>
            </div>
            {flaggedLowercaseNouns.length > 0 && (
              <p>
                <strong>{isDe ? 'Klein geschriebene Nomen:' : 'Lowercase nouns:'}</strong>{' '}
                {flaggedLowercaseNouns.slice(0, 5).map((n) => `„${n}“`).join(', ')}{' '}
                {isDe ? '(bitte im Deutschen großschreiben!)' : '(remember to capitalize German nouns!)'}
              </p>
            )}
            {missingQuestionMarkOnWWord && (
              <p>
                <strong>{isDe ? 'Fehlendes Fragezeichen:' : 'Missing question mark:'}</strong>{' '}
                {isDe ? 'Sie verwenden ein Fragewort – vergessen Sie nicht das „?“ am Satzende.' : 'You used a question word — remember to add "?" at the end.'}
              </p>
            )}
          </div>
        )}

        {/* Checklist */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">
          {checklistItems.map((item) => {
            const isChecked = checkedItems[item.id] || item.autoPass;
            return (
              <div
                key={item.id}
                onClick={() => toggleCheck(item.id)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-start gap-3 select-none ${
                  isChecked
                    ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800 text-emerald-950 dark:text-emerald-100'
                    : 'bg-white dark:bg-slate-850 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  <div
                    className={`w-5 h-5 rounded-md flex items-center justify-center transition-colors ${
                      isChecked
                        ? 'bg-emerald-600 text-white'
                        : 'border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800'
                    }`}
                  >
                    {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                </div>

                <div className="space-y-0.5 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                      {isDe ? item.titleDe : item.titleEn}
                    </span>
                    {item.autoPass && (
                      <span className="text-[10px] font-mono font-bold bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 px-1.5 py-0.2 rounded shrink-0">
                        {isDe ? 'Auto-Erkannt ✓' : 'Auto-Detected ✓'}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {isDe ? item.descDe : item.descEn}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 bg-slate-100 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
          <span className="text-slate-500">
            {isDe ? 'Tipp: Vor der Abgabe alle 7 A1-Punkte prüfen' : 'Tip: Verify all 7 A1 checkpoints before submitting'}
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer transition-colors"
          >
            {isDe ? 'Fertig' : 'Done'}
          </button>
        </div>
      </div>
    </div>
  );
};
