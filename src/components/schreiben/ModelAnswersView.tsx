import React, { useState } from 'react';
import { ExamSet, Language } from '../../types/schreibenExam';
import { getTranslation } from '../../data/schreiben/translations';
import { BookOpen, Copy, Check, Sparkles, Printer, ArrowRight, Download, FileText, FolderArchive } from 'lucide-react';
import { generateNativeAnswersPdf } from '../../utils/schreiben/pdfGenerator';
import { exportModelAnswersTranscript, downloadBlob } from '../../utils/schreiben/fileDownloader';
import { exportSchreibenModelAnswersToDocx } from '../../utils/schreiben/docxExport';
import { RuledModelAnswerBox } from './RuledModelAnswerBox';
import { modelAnswerTranslations } from '../../data/schreiben/modelAnswerTranslations';

interface ModelAnswersViewProps {
  examSet: ExamSet;
  lang: Language;
  onPrint: () => void;
  onOpenPractice: () => void;
}

export const ModelAnswersView: React.FC<ModelAnswersViewProps> = ({
  examSet,
  lang,
  onPrint,
  onOpenPractice,
}) => {
  const t = getTranslation(lang);
  const isDe = lang === 'de';
  const [copiedTask, setCopiedTask] = useState<string | null>(null);
  const enTranslations = modelAnswerTranslations[examSet.id];

  const copyToClipboard = (taskId: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedTask(taskId);
    setTimeout(() => setCopiedTask(null), 2500);
  };

  const teil1CopyText = examSet.tasks.teil1.fields
    .map((f) => `(${f.number}) ${f.label}: ${examSet.modelAnswers.teil1.formValues[f.number] || ''}`)
    .join('\n');

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 print:p-0 print:max-w-none">
      {/* Top Banner Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 mb-6 bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
        <div>
          <span className="text-xs uppercase tracking-wider text-slate-500 font-semibold block">
            {t.set} {examSet.id} · {examSet.code}
          </span>
          <h1 className="text-xl font-bold text-slate-900">
            {isDe ? 'Offizielle A1 Musterlösungen & Bewertungsanalyse' : 'Official A1 Model Answers & Marking Analysis'}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => generateNativeAnswersPdf(examSet, lang)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer transition-colors shadow-xs"
            title={isDe ? 'Musterlösungen & Bestnoten-Tipps als PDF' : 'Download Model Answers & High-Score Tips as PDF'}
          >
            <Download className="w-3.5 h-3.5 text-amber-400" />
            <span>{isDe ? 'PDF Musterlösung' : 'Download PDF'}</span>
          </button>
          <button
            onClick={async () => {
              const blob = await exportSchreibenModelAnswersToDocx(examSet);
              downloadBlob(blob, `Goethe_A1_Schreiben_${examSet.code}_Musterloesungen.docx`);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold cursor-pointer transition-colors shadow-xs"
            title={isDe ? 'Musterlösungen als Word (.docx)' : 'Download Model Answers as Word (.docx)'}
          >
            <FolderArchive className="w-3.5 h-3.5 text-white" />
            <span>Word (.docx)</span>
          </button>
          <button
            onClick={() => exportModelAnswersTranscript(examSet, lang, 'txt')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-200 text-xs font-semibold cursor-pointer transition-colors"
          >
            <FileText className="w-3.5 h-3.5 text-blue-700" />
            <span>{isDe ? 'Mustertext (.txt)' : 'Transcript (.txt)'}</span>
          </button>
          <button
            onClick={onOpenPractice}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-semibold cursor-pointer transition-colors"
          >
            <span>{t.viewPractice}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onPrint}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-xs font-semibold cursor-pointer transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{t.printPaper}</span>
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs">
        {/* Intro notice */}
        <div className="mb-8 p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed flex items-start gap-3">
          <BookOpen className="w-5 h-5 text-slate-700 shrink-0 mt-0.5" />
          <div>
            <strong className="text-slate-900">
              {isDe ? 'Hinweis für Lernende & Dozenten: ' : 'Note for Candidates & Instructors: '}
            </strong>
            {isDe
              ? 'Diese Musterlösungen erreichen die volle Punktzahl (15 / 15 Rohpunkte = 25 / 25 Punkte) nach den Kriterien von Goethe-Zertifikat A1: Start Deutsch 1 und telc Deutsch A1.'
              : 'These model answers achieve full marks (15 / 15 base marks = 25 / 25 points) according to Goethe-Zertifikat A1: Start Deutsch 1 and telc Deutsch A1 criteria.'}
          </div>
        </div>

        {/* TEIL 1: FORMULAR */}
        <div className="mb-10 pb-8 border-b border-slate-200 avoid-break">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded bg-slate-900 text-white font-bold flex items-center justify-center text-xs">
                1
              </span>
              <h2 className="text-lg font-bold text-slate-900">{t.teil1Title}</h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs px-2.5 py-1 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold tabular-nums">
                5 / 5 Rohpunkte
              </span>
              <button
                onClick={() => copyToClipboard('teil1', teil1CopyText)}
                className="flex items-center gap-1 text-xs px-2.5 py-1 rounded border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer transition-colors"
              >
                {copiedTask === 'teil1' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedTask === 'teil1' ? t.copiedSuccess : t.copyAnswer}</span>
              </button>
            </div>
          </div>

          <p className="text-xs text-slate-500 mb-3 italic">
            <strong>{isDe ? 'Situation: ' : 'Scenario: '}</strong>{examSet.tasks.teil1.scenario}
          </p>

          <div className="mb-4 border-2 border-slate-900 rounded overflow-hidden">
            <div className="bg-slate-900 text-white px-4 py-2 text-xs font-bold uppercase tracking-wider">
              {examSet.tasks.teil1.formTitle}
            </div>
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-300 text-slate-700">
                  <th className="p-2.5 w-12">Nr.</th>
                  <th className="p-2.5">{isDe ? 'Formularfeld' : 'Form Field'}</th>
                  <th className="p-2.5">{isDe ? 'Offizielle Musterlösung (DE)' : 'Official Model Entry (DE)'}</th>
                  {enTranslations?.teil1FormValues && <th className="p-2.5">English</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr className="bg-slate-50 text-slate-600">
                  <td className="p-2.5 font-mono">(0)</td>
                  <td className="p-2.5">{examSet.tasks.teil1.exampleField.label}</td>
                  <td className="p-2.5 font-mono">{examSet.tasks.teil1.exampleField.value}</td>
                  {enTranslations?.teil1FormValues && <td className="p-2.5 italic text-slate-500">(example)</td>}
                </tr>
                {examSet.tasks.teil1.fields.map((f) => (
                  <tr key={f.number} className="bg-white">
                    <td className="p-2.5 font-mono font-bold text-slate-900">({f.number})</td>
                    <td className="p-2.5 font-semibold text-slate-800">{f.label}</td>
                    <td className="p-2.5 font-mono font-bold text-emerald-800">
                      {examSet.modelAnswers.teil1.formValues[f.number]}
                    </td>
                    {enTranslations?.teil1FormValues && (
                      <td className="p-2.5 italic text-slate-600">{enTranslations.teil1FormValues[f.number]}</td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mb-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>{t.keyPhrasesUsed}</span>
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {examSet.modelAnswers.teil1.keyPhrases.map((phrase, idx) => (
                <span key={idx} className="text-xs bg-slate-100 text-slate-800 px-2 py-0.5 rounded font-medium border border-slate-200">
                  {phrase}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-emerald-50/70 border border-emerald-200 rounded p-3 text-xs text-emerald-950">
            <strong>{t.examinerAnalysis}: </strong>
            {examSet.modelAnswers.teil1.examinerNotes[lang]}
          </div>
        </div>

        {/* TEIL 2: KURZE E-MAIL */}
        <div className="avoid-break">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded bg-slate-900 text-white font-bold flex items-center justify-center text-xs">
                2
              </span>
              <h2 className="text-lg font-bold text-slate-900">{t.teil2Title}</h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs px-2.5 py-1 rounded bg-slate-100 text-slate-700 font-semibold tabular-nums">
                {examSet.modelAnswers.teil2.wordCount} {t.words} (~30) · 10 / 10 Rohp.
              </span>
              <button
                onClick={() => copyToClipboard('teil2', examSet.modelAnswers.teil2.text)}
                className="flex items-center gap-1 text-xs px-2.5 py-1 rounded border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer transition-colors"
              >
                {copiedTask === 'teil2' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedTask === 'teil2' ? t.copiedSuccess : t.copyAnswer}</span>
              </button>
            </div>
          </div>

          <p className="text-xs text-slate-500 mb-3 italic">
            <strong>{t.recipientLabel}: </strong>{examSet.tasks.teil2.recipient} ({examSet.tasks.teil2.register})
          </p>

          <RuledModelAnswerBox
            text={examSet.modelAnswers.teil2.text}
            label="ANTWORTBOGEN TEIL 2 (Musterlösung):"
            subjectOrHeader={examSet.modelAnswers.teil2.subjectOrHeader}
            minRows={8}
            className="mb-4"
          />

          {enTranslations?.teil2 && (
            <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50/90 p-4 text-xs text-slate-700">
              <div className="font-bold uppercase tracking-wider text-[11px] text-slate-600 mb-1.5">
                English Translation {enTranslations.teil2.subject ? `| ${enTranslations.teil2.subject}` : ''}
              </div>
              <div className="italic whitespace-pre-line leading-relaxed text-slate-700">
                {enTranslations.teil2.text}
              </div>
            </div>
          )}

          <div className="mb-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>{t.keyPhrasesUsed}</span>
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {examSet.modelAnswers.teil2.keyPhrases.map((phrase, idx) => (
                <span key={idx} className="text-xs bg-slate-100 text-slate-800 px-2 py-0.5 rounded font-medium border border-slate-200">
                  {phrase}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-emerald-50/70 border border-emerald-200 rounded p-3 text-xs text-emerald-950">
            <strong>{t.examinerAnalysis}: </strong>
            {examSet.modelAnswers.teil2.examinerNotes[lang]}
          </div>
        </div>
      </div>
    </div>
  );
};
