import React, { useState } from 'react';
import { CandidateAnswers, ExamSet, Language } from '../../types/schreibenExam';
import { countFilledFormFields, countWords } from '../../utils/schreiben/fileDownloader';
import { Columns, X, Award, Sparkles, Copy, Check } from 'lucide-react';
import { RuledModelAnswerBox } from './RuledModelAnswerBox';

interface SideBySideCompareModalProps {
  isOpen: boolean;
  onClose: () => void;
  examSet: ExamSet;
  answers: CandidateAnswers;
  lang: Language;
}

export const SideBySideCompareModal: React.FC<SideBySideCompareModalProps> = ({
  isOpen,
  onClose,
  examSet,
  answers,
  lang,
}) => {
  const isDe = lang === 'de';
  const [activeTeil, setActiveTeil] = useState<'teil1' | 'teil2'>('teil2');
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const candidateEmailText = answers?.teil2Text || '';
  const candidateWordCount = countWords(candidateEmailText);
  const modelEmailWordCount = examSet.modelAnswers.teil2.wordCount;
  const wordDiff = candidateWordCount - modelEmailWordCount;
  const targetWordCount = examSet.tasks.teil2.wordCountTarget || 30;
  const filledCount = countFilledFormFields(answers?.teil1Form);

  const modelFormCopy = examSet.tasks.teil1.fields
    .map((f) => `(${f.number}) ${f.label}: ${examSet.modelAnswers.teil1.formValues[f.number] || ''}`)
    .join('\n');

  const handleCopyModel = () => {
    const textToCopy = activeTeil === 'teil1' ? modelFormCopy : examSet.modelAnswers.teil2.text;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="bg-white border border-slate-200 w-full max-w-6xl max-h-[94vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-900"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="bg-slate-900 text-white p-4 sm:p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shadow-md font-mono font-black">
              <Columns className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black tracking-tight">
                  {isDe ? 'Direkter Vergleich: Eigene Eingabe vs. A1 Musterlösung' : 'Side-by-Side Comparison: Draft vs. A1 Model'}
                </h2>
                <span className="text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full">
                  Diff-View
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {examSet.code} · {examSet.title[lang]}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Teil Selector Bar */}
        <div className="p-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTeil('teil1')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTeil === 'teil1' ? 'bg-amber-500 text-slate-950 font-black shadow-xs' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {isDe ? 'Teil 1: Formular (5 Felder)' : 'Part 1: Form (5 Fields)'}
            </button>
            <button
              onClick={() => setActiveTeil('teil2')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTeil === 'teil2' ? 'bg-amber-500 text-slate-950 font-black shadow-xs' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {isDe ? 'Teil 2: Kurze E-Mail (~30 W.)' : 'Part 2: Short Email (~30 w.)'}
            </button>
          </div>

          {activeTeil === 'teil1' ? (
            <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
              <span className="bg-blue-100 text-blue-900 px-2.5 py-1 rounded font-bold">
                {isDe ? 'Ausgefüllt' : 'Filled'}: {filledCount} / 5
              </span>
              <span className="bg-emerald-100 text-emerald-900 px-2.5 py-1 rounded font-bold">
                Band A: 5 / 5 Rohp.
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
              <span className="bg-slate-200 px-2.5 py-1 rounded text-slate-700">
                {isDe ? 'Ziel' : 'Target'}: ~{targetWordCount} {isDe ? 'Wörter' : 'words'}
              </span>
              <span className="bg-blue-100 text-blue-900 px-2.5 py-1 rounded font-bold">
                {isDe ? 'Eigener Text' : 'Draft'}: {candidateWordCount} W.
              </span>
              <span className="bg-emerald-100 text-emerald-900 px-2.5 py-1 rounded font-bold">
                Band A: {modelEmailWordCount} W.
              </span>
            </div>
          )}
        </div>

        {/* Split Screen Body */}
        {activeTeil === 'teil1' ? (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-sm uppercase tracking-wide text-slate-900">
                {examSet.tasks.teil1.formTitle}
              </h3>
              <button
                onClick={handleCopyModel}
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-white text-xs font-bold border border-slate-200 cursor-pointer hover:bg-slate-50"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? (isDe ? 'Kopiert' : 'Copied') : isDe ? 'Muster kopieren' : 'Copy Model'}</span>
              </button>
            </div>

            <div className="overflow-x-auto border-2 border-slate-900 rounded-xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="p-3 w-12">Nr.</th>
                    <th className="p-3">{isDe ? 'Formularfeld' : 'Field'}</th>
                    <th className="p-3">{isDe ? 'Ihre Eingabe' : 'Your Entry'}</th>
                    <th className="p-3">{isDe ? 'Offizielle Musterlösung' : 'Official Model Answer'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  <tr className="bg-slate-100 text-slate-600">
                    <td className="p-3 font-mono">(0)</td>
                    <td className="p-3 font-semibold">{examSet.tasks.teil1.exampleField.label}</td>
                    <td className="p-3 font-mono">{examSet.tasks.teil1.exampleField.value}</td>
                    <td className="p-3 font-mono">{examSet.tasks.teil1.exampleField.value}</td>
                  </tr>
                  {examSet.tasks.teil1.fields.map((f) => {
                    const userVal = answers?.teil1Form?.[f.number]?.trim() || '';
                    const modelVal = examSet.modelAnswers.teil1.formValues[f.number] || '';
                    return (
                      <tr key={f.number}>
                        <td className="p-3 font-mono font-bold text-slate-900">({f.number})</td>
                        <td className="p-3 font-bold text-slate-900">{f.label}</td>
                        <td className={`p-3 font-mono ${userVal ? 'text-blue-900 font-bold' : 'text-slate-400 italic'}`}>
                          {userVal || (isDe ? '— leer —' : '— empty —')}
                        </td>
                        <td className="p-3 font-mono font-bold text-emerald-800 bg-emerald-50/40">{modelVal}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-950">
              <div className="font-bold mb-1 flex items-center gap-1 text-amber-900">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>{isDe ? 'Bewertungskommentar (Teil 1):' : 'Examiner Commentary (Part 1):'}</span>
              </div>
              <p className="leading-relaxed">{examSet.modelAnswers.teil1.examinerNotes[lang]}</p>
            </div>
          </div>
        ) : (
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200 overflow-y-auto">
            {/* LEFT: Candidate Draft */}
            <div className="p-4 sm:p-6 flex flex-col justify-between space-y-4 bg-slate-50/50">
              <div>
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-200">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                    <h3 className="font-extrabold text-sm uppercase tracking-wide">
                      {isDe ? 'Ihr verfasster Text (Teil 2)' : 'Your Written Draft (Part 2)'}
                    </h3>
                  </div>
                  <span className="font-mono text-xs font-bold text-slate-500 tabular-nums">
                    {candidateWordCount} {isDe ? 'Wörter' : 'words'}
                  </span>
                </div>

                {candidateEmailText.trim() ? (
                  <div className="whitespace-pre-wrap font-sans text-sm sm:text-base leading-relaxed text-slate-800 bg-white p-4 rounded-xl border border-slate-200 shadow-xs min-h-[200px]">
                    {candidateEmailText}
                  </div>
                ) : (
                  <div className="p-8 text-center text-slate-400 text-sm bg-white rounded-xl border border-dashed border-slate-300">
                    {isDe
                      ? 'Sie haben für Teil 2 noch keinen Text eingegeben. Verfassen Sie Ihre E-Mail im Schreibfeld des Aufgabenhefts!'
                      : 'You have not written a draft for Part 2 yet. Type your email on the exam sheet!'}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-200 text-xs font-mono text-slate-500 flex justify-between items-center tabular-nums">
                <span>{isDe ? 'Umfangsabgleich' : 'Length check'}:</span>
                <span className={`font-bold ${
                  candidateWordCount >= 20 && candidateWordCount <= 45 ? 'text-emerald-600' : 'text-amber-600'
                }`}>
                  {candidateWordCount >= 20 && candidateWordCount <= 45
                    ? isDe ? 'Optimaler A1-Umfang ✓' : 'Ideal A1 length ✓'
                    : isDe ? `${wordDiff > 0 ? '+' : ''}${wordDiff} Wörter vs. Muster` : `${wordDiff > 0 ? '+' : ''}${wordDiff} words vs. model`}
                </span>
              </div>
            </div>

            {/* RIGHT: Official Band A Model Answer */}
            <div className="p-4 sm:p-6 flex flex-col justify-between space-y-4 bg-emerald-50/20">
              <div>
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-emerald-200">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <h3 className="font-extrabold text-sm uppercase tracking-wide text-emerald-900 flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-emerald-600" />
                      <span>{isDe ? 'Offizielle A1 Musterlösung' : 'Official A1 Model Solution'}</span>
                    </h3>
                  </div>
                  <button
                    onClick={handleCopyModel}
                    className="flex items-center gap-1 px-2.5 py-1 rounded bg-white text-xs font-bold border border-slate-200 cursor-pointer hover:bg-slate-50 transition-colors"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? (isDe ? 'Kopiert' : 'Copied') : isDe ? 'Kopieren' : 'Copy'}</span>
                  </button>
                </div>

                <RuledModelAnswerBox
                  text={examSet.modelAnswers.teil2.text}
                  label="ANTWORTBOGEN TEIL 2 (Musterlösung):"
                  subjectOrHeader={examSet.modelAnswers.teil2.subjectOrHeader}
                  minRows={7}
                />

                <div className="mt-3 p-3 bg-amber-50/80 rounded-xl border border-amber-200 text-xs text-amber-950">
                  <div className="font-bold mb-1 flex items-center gap-1 text-amber-900">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>{isDe ? 'Bewertungskommentar der Prüfer:' : 'Examiner Assessment:'}</span>
                  </div>
                  <p className="leading-relaxed">{examSet.modelAnswers.teil2.examinerNotes[lang]}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 text-xs font-mono text-slate-500 flex justify-between items-center">
                <span>{isDe ? 'Bewertungsstufe' : 'Score Band'}:</span>
                <span className="font-bold text-emerald-700">10 / 10 Rohpunkte (100%)</span>
              </div>
            </div>
          </div>
        )}

        {/* Modal Footer */}
        <div className="p-3 sm:p-4 bg-slate-100 border-t border-slate-200 flex items-center justify-between text-xs">
          <span className="text-slate-500">
            {isDe ? 'Vergleichen Sie alle 5 Formularfelder sowie Inhaltspunkte, Anrede und Gruß' : 'Compare all 5 form fields plus content bullets, salutation, and sign-off'}
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 text-xs font-bold cursor-pointer"
          >
            {isDe ? 'Schließen' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
