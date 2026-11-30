import React, { useState } from 'react';
import { CandidateAnswers, ExamSet, Language } from '../../types/schreibenExam';
import { countFilledFormFields, countWords } from '../../utils/schreiben/fileDownloader';
import {
  BarChart3,
  CheckCircle2,
  Award,
  PenTool,
  RotateCcw,
  Layers,
  ArrowRight,
  FileText,
} from 'lucide-react';

interface CandidateAnalyticsViewProps {
  examSets: ExamSet[];
  activeSetId: number;
  onSelectSet: (id: number) => void;
  allAnswers: Record<number, CandidateAnswers>;
  onClearAllAnswers: () => void;
  lang: Language;
  onOpenExamView: () => void;
}

export const CandidateAnalyticsView: React.FC<CandidateAnalyticsViewProps> = ({
  examSets,
  activeSetId,
  onSelectSet,
  allAnswers,
  onClearAllAnswers,
  lang,
  onOpenExamView,
}) => {
  const isDe = lang === 'de';
  const [confirmReset, setConfirmReset] = useState(false);

  let totalWordsWritten = 0;
  let totalFormFieldsFilled = 0;
  let totalTasksCompleted = 0;

  const setStats = examSets.map((s) => {
    const ans = allAnswers[s.id] || { teil1Form: {}, teil2Text: '' };
    const t1Filled = countFilledFormFields(ans.teil1Form);
    const w2 = countWords(ans.teil2Text);

    totalFormFieldsFilled += t1Filled;
    totalWordsWritten += w2;

    const c1 = t1Filled >= 3;
    const c2 = w2 >= 15;
    const completedCount = (c1 ? 1 : 0) + (c2 ? 1 : 0);
    totalTasksCompleted += completedCount;

    return {
      set: s,
      t1Filled,
      w2,
      completedCount,
      isFullyCompleted: completedCount === 2,
    };
  });

  const totalPossibleTasks = examSets.length * 2; // 20 tasks across 10 sets
  const readinessPercent = Math.min(100, Math.round((totalTasksCompleted / totalPossibleTasks) * 100));
  const completedSetsCount = setStats.filter((s) => s.isFullyCompleted).length;

  return (
    <div className="max-w-7xl mx-auto px-2 sm:px-4 py-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-indigo-600 text-white font-black flex items-center justify-center text-lg shadow-md">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
                {isDe ? 'Kandidaten-Fortschritt & A1 Leistungsstatistik' : 'Candidate Progress & A1 Performance Analytics'}
              </h1>
              <span className="text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-full">
                10 Sätze Tracking
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {isDe
                ? 'Gesamtübersicht über ausgefüllte Formulare (Teil 1), geschriebene E-Mails (Teil 2) und A1-Prüfungsreife'
                : 'Overall overview of completed forms (Part 1), written emails (Part 2), and A1 exam readiness'}
            </p>
          </div>
        </div>

        {/* Inline Two-Step Reset Action (No window.confirm) */}
        <div className="flex items-center gap-2">
          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/60 text-slate-300 hover:text-rose-200 text-xs font-semibold cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isDe ? 'Fortschritt zurücksetzen' : 'Reset Progress'}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 bg-rose-950/80 border border-rose-700 px-3 py-1.5 rounded-lg text-xs">
              <span className="text-rose-200 font-semibold">{isDe ? 'Wirklich alles löschen?' : 'Clear all answers?'}</span>
              <button
                onClick={() => {
                  onClearAllAnswers();
                  setConfirmReset(false);
                }}
                className="px-2 py-0.5 rounded bg-rose-600 hover:bg-rose-500 text-white font-bold cursor-pointer"
              >
                {isDe ? 'Ja' : 'Yes'}
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="px-2 py-0.5 rounded bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold cursor-pointer"
              >
                {isDe ? 'Nein' : 'No'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Top 4 Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 font-mono tabular-nums">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-[11px] font-bold text-slate-500 uppercase flex items-center justify-between">
            <span>{isDe ? 'E-Mail Wörter & Felder' : 'Email Words & Fields'}</span>
            <PenTool className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
            {totalWordsWritten.toLocaleString()} <span className="text-sm font-normal text-slate-400">W.</span>
          </div>
          <div className="text-[10px] text-slate-500 mt-1 font-sans">
            {isDe ? 'Formularfelder' : 'Form fields'}: {totalFormFieldsFilled} / {examSets.length * 5}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-[11px] font-bold text-slate-500 uppercase flex items-center justify-between">
            <span>{isDe ? 'Erledigte Aufgaben' : 'Tasks Completed'}</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
            {totalTasksCompleted} <span className="text-sm font-normal text-slate-400">/ {totalPossibleTasks}</span>
          </div>
          <div className="text-[10px] text-slate-500 mt-1 font-sans">
            {Math.round((totalTasksCompleted / totalPossibleTasks) * 100)}% {isDe ? 'aller Teilaufgaben' : 'of all tasks'}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-[11px] font-bold text-slate-500 uppercase flex items-center justify-between">
            <span>{isDe ? 'Komplette Sätze' : 'Completed Sets'}</span>
            <Layers className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
            {completedSetsCount} <span className="text-sm font-normal text-slate-400">/ 10</span>
          </div>
          <div className="text-[10px] text-slate-500 mt-1 font-sans">
            {isDe ? 'Teil 1 & Teil 2 bearbeitet' : 'Part 1 & Part 2 completed'}
          </div>
        </div>

        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 p-4 rounded-xl border border-indigo-200 shadow-sm">
          <div className="text-[11px] font-bold text-indigo-800 uppercase flex items-center justify-between">
            <span>{isDe ? 'A1-Prüfungsreife' : 'A1 Exam Readiness'}</span>
            <Award className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-indigo-950 mt-2">{readinessPercent}%</div>
          <div className="text-[10px] text-indigo-700 mt-1 font-sans font-bold">
            {readinessPercent >= 70 ? (isDe ? 'Hervorragend vorbereitet!' : 'Well Prepared!') : isDe ? 'Übung empfohlen' : 'More Practice Recommended'}
          </div>
        </div>
      </div>

      {/* Progress Matrix */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-slate-600" />
            <h2 className="font-extrabold text-sm text-slate-900 uppercase tracking-wide">
              {isDe ? 'Übersicht aller 10 A1 Prüfungssätze' : 'Overview of All 10 A1 Exam Sets'}
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-500">
            {isDe ? 'Klicken Sie auf einen Satz, um ihn zu bearbeiten' : 'Click a set to edit'}
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {setStats.map((item) => {
            const isCurrent = item.set.id === activeSetId;
            return (
              <div
                key={item.set.id}
                onClick={() => {
                  onSelectSet(item.set.id);
                  onOpenExamView();
                }}
                className={`p-4 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer ${
                  isCurrent ? 'bg-indigo-50/70 hover:bg-indigo-50' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono font-black text-sm shrink-0 ${
                      isCurrent ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-white'
                    }`}
                  >
                    {item.set.id}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-sm text-slate-900">{item.set.title[lang]}</span>
                      {isCurrent && (
                        <span className="text-[10px] font-mono font-bold bg-indigo-600 text-white px-2 py-0.2 rounded-full">
                          Aktiv
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 font-mono">
                      {item.set.code} · {item.set.themeCategory[lang]}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0 font-mono text-xs tabular-nums">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                      item.t1Filled === 5 ? 'bg-emerald-100 text-emerald-800' : item.t1Filled > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-400'
                    }`}>
                      T1: {item.t1Filled}/5 {isDe ? 'Felder' : 'fields'}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                      item.w2 >= 20 ? 'bg-emerald-100 text-emerald-800' : item.w2 > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-400'
                    }`}>
                      T2: {item.w2} W.
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 min-w-[60px] justify-end">
                    <span className="font-bold text-slate-800">{item.completedCount}/2</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
