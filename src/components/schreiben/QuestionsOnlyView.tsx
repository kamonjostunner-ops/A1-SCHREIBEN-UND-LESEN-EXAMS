import React, { useState } from 'react';
import { AppView, ExamSet, Language, ReadabilitySettings } from '../../types/schreibenExam';
import { getTranslation } from '../../data/schreiben/translations';
import { VocabularyHighlighter } from './VocabularyHighlighter';
import { RuledModelAnswerBox } from './RuledModelAnswerBox';
import {
  FileQuestion,
  Clock,
  Mail,
  Printer,
  Download,
  Layers,
  PenTool,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  Award,
  LayoutGrid,
  FileText,
  Archive,
  ClipboardList,
} from 'lucide-react';
import { triggerBrowserPrint } from '../../utils/schreiben/pdfGenerator';

interface QuestionsOnlyViewProps {
  examSet: ExamSet;
  lang: Language;
  settings: ReadabilitySettings;
  onSelectView: (view: AppView) => void;
  onOpenExport: () => void;
  allExamSets?: ExamSet[];
  activeSetId?: number;
  onSelectSet?: (id: number) => void;
}

type QuestionFilter = 'all' | 'teil1' | 'teil2';

export const QuestionsOnlyView: React.FC<QuestionsOnlyViewProps> = ({
  examSet,
  lang,
  settings,
  onSelectView,
  onOpenExport,
  allExamSets,
  activeSetId,
  onSelectSet,
}) => {
  const t = getTranslation(lang);
  const isDe = lang === 'de';
  const [selectedPart, setSelectedPart] = useState<QuestionFilter>('all');
  const [catalogMode, setCatalogMode] = useState<'single' | '4-grid'>('single');

  const [showAnswer, setShowAnswer] = useState<Record<'teil1' | 'teil2', boolean>>({
    teil1: false,
    teil2: false,
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleToggleTeilAnswer = (teil: 'teil1' | 'teil2') => {
    setShowAnswer((prev) => ({ ...prev, [teil]: !prev[teil] }));
  };

  const areAllAnswersShown = showAnswer.teil1 && showAnswer.teil2;

  const handleToggleAllAnswers = () => {
    const nextState = !areAllAnswersShown;
    setShowAnswer({
      teil1: nextState,
      teil2: nextState,
    });
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const fontSizeClasses = {
    sm: 'text-sm',
    base: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl',
  }[settings.fontSize];

  const lineSpacingClasses = {
    compact: 'leading-snug',
    normal: 'leading-relaxed',
    relaxed: 'leading-loose',
    loose: 'leading-[2.2]',
  }[settings.lineSpacing];

  const textAlignClass = settings.textAlign === 'justify' ? 'text-justify' : 'text-left';

  const fontFamilyClasses = {
    sans: 'font-sans',
    serif: 'font-serif',
    mono: 'font-mono',
  }[settings.fontFamily];

  const isOptionBTranslated = examSet.tasks.teil1.title.startsWith('Part');

  const modelFormText = examSet.tasks.teil1.fields
    .map((f) => `(${f.number}) ${f.label}: ${examSet.modelAnswers.teil1.formValues[f.number] || ''}`)
    .join('\n');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-indigo-500/10 skew-x-12 pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded bg-indigo-500 text-white text-xs font-black uppercase tracking-wider">
                {isDe ? 'NUR PRÜFUNGSFRAGEN' : 'QUESTIONS ONLY'}
              </span>
              <span className="text-xs text-slate-300 font-mono">
                {isDe ? 'Reine A1-Aufgabenstellungen mit optionalen Musterlösungen' : 'Pure A1 Task Prompts with Optional Model Solutions'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {isDe ? `Satz ${examSet.id}: Aufgabenstellungen 1 und 2` : `Set ${examSet.id}: Examination Tasks 1 and 2`}
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              {isDe
                ? 'Fokussierte Ansicht der offiziellen A1-Aufgaben (Formular & Kurze E-Mail) mit Schnell-Umschaltung für offizielle Musterlösungen.'
                : 'Focused view of official A1 exam tasks (Form & Short Email) with one-click toggles for official model solutions.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <VocabularyHighlighter lang={lang} activeSetId={examSet.id} />

            <button
              onClick={() => triggerBrowserPrint()}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold transition-all cursor-pointer backdrop-blur-xs"
            >
              <Printer className="w-4 h-4" />
              <span>{t.printPaper}</span>
            </button>
            <button
              onClick={onOpenExport}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-bold transition-all cursor-pointer shadow-lg hover:shadow-indigo-500/30"
            >
              <Download className="w-4 h-4" />
              <span>{isDe ? 'Aufgaben-PDF' : 'Questions PDF'}</span>
            </button>
          </div>
        </div>

        {/* Quick Specs Bar */}
        <div className="mt-6 pt-4 border-t border-white/15 flex flex-wrap items-center gap-4 text-xs text-slate-300 font-medium tabular-nums">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-indigo-400" />
            <span>{isDe ? 'Gesamtzeit: 20 Minuten' : 'Total Time: 20 Minutes'}</span>
          </div>
          <span className="text-white/20">·</span>
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>{isDe ? 'Bestehensgrenze: 15 / 25 P. (9 / 15 Rohpunkte)' : 'Pass mark: 15 / 25 pts (9 / 15 base marks)'}</span>
          </div>

          <div className="ml-auto flex items-center gap-2 pt-1 sm:pt-0">
            <button
              onClick={() => onSelectView('answersheet')}
              className="text-xs text-indigo-300 hover:text-white flex items-center gap-1 transition-colors cursor-pointer font-bold"
            >
              <span>{isDe ? 'Zum Antwortbogen' : 'To Answer Sheet'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* View Mode Toggle */}
      {allExamSets && allExamSets.length > 0 && (
        <div className="flex items-center justify-between gap-3 bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700">{isDe ? 'Ansichtsmodus:' : 'View Mode:'}</span>
            <div className="flex items-center p-0.5 rounded-lg bg-slate-100 border border-slate-200 text-xs font-semibold">
              <button
                onClick={() => setCatalogMode('single')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                  catalogMode === 'single' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{isDe ? 'Einzelsatz Aufgaben' : 'Single Set Tasks'}</span>
              </button>
              <button
                onClick={() => setCatalogMode('4-grid')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                  catalogMode === '4-grid' ? 'bg-amber-500 text-slate-950 shadow-xs font-black' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>{isDe ? '4-Sätze Raster (10 Sätze)' : '4-Sets Grid (All 10)'}</span>
              </button>
            </div>
          </div>

          <div className="text-[11px] font-mono text-slate-500 hidden sm:block">
            {catalogMode === '4-grid'
              ? isDe ? 'Alle 10 A1-Modellsätze im Raster' : 'All 10 A1 mock sets in grid'
              : isDe ? `Aktiver Satz: #${examSet.id}` : `Current Set: #${examSet.id}`}
          </div>
        </div>
      )}

      {catalogMode === '4-grid' && allExamSets ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                {isDe ? 'Alle 10 A1 Prüfungssätze (Schreiben) im 4-Spalten-Raster' : 'All 10 A1 Writing Exam Sets in 4-Column Grid'}
              </h3>
              <span className="text-[11px] font-mono text-slate-500">10 Sätze · 20 Schreibaufgaben (Formular & E-Mail)</span>
            </div>
            <button
              onClick={onOpenExport}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 transition-all cursor-pointer shadow-xs"
            >
              <Archive className="w-3.5 h-3.5 text-slate-950" />
              <span>{isDe ? '10 Sätze ZIP (Batch)' : '10 Sets ZIP (Batch)'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {allExamSets.map((s) => {
              const isCurrent = s.id === (activeSetId || examSet.id);
              return (
                <div
                  key={s.id}
                  onClick={() => {
                    if (onSelectSet) onSelectSet(s.id);
                    setCatalogMode('single');
                  }}
                  className={`border-2 rounded-2xl p-4.5 transition-all duration-200 cursor-pointer flex flex-col justify-between group bg-white shadow-sm hover:shadow-md ${
                    isCurrent ? 'border-amber-500 ring-2 ring-amber-400 bg-amber-50/30' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-xs font-mono font-black px-2 py-0.5 rounded-lg border ${
                        isCurrent ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-slate-900 text-white border-slate-800'
                      }`}>
                        SATZ #{String(s.id).padStart(2, '0')}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider truncate max-w-[120px]">
                        {s.themeCategory[lang]}
                      </span>
                    </div>

                    <h4 className="font-extrabold text-sm tracking-tight text-slate-900 line-clamp-1 mb-2">
                      {s.title[lang]}
                    </h4>

                    <div className="space-y-1.5 mb-3 text-[11px]">
                      <div className="p-2 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-between">
                        <span className="font-medium text-slate-700 truncate mr-2">Teil 1: Formular</span>
                        <span className="font-mono text-slate-500 text-[10px] shrink-0">5 Felder</span>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-between">
                        <span className="font-medium text-slate-700 truncate mr-2">Teil 2: Kurze E-Mail</span>
                        <span className="font-mono text-slate-500 text-[10px] shrink-0">~30 W.</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono mb-3 tabular-nums">
                      <span>2 Aufgaben · 20 Min.</span>
                      <span>25 Punkte</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 space-y-1.5">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onSelectSet) onSelectSet(s.id);
                        setCatalogMode('single');
                      }}
                      className="w-full py-1.5 px-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <FileQuestion className="w-3.5 h-3.5" />
                      <span>{isDe ? 'Aufgaben ansehen' : 'View Tasks'}</span>
                    </button>

                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onSelectSet) onSelectSet(s.id);
                          onSelectView('practice');
                        }}
                        className="py-1 px-1.5 text-[11px] font-semibold rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 flex items-center justify-center gap-1 cursor-pointer transition-colors"
                      >
                        <PenTool className="w-3 h-3 text-emerald-600" />
                        <span>{isDe ? 'Üben' : 'Practice'}</span>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onSelectSet) onSelectSet(s.id);
                          onSelectView('answers');
                        }}
                        className="py-1 px-1.5 text-[11px] font-semibold rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 flex items-center justify-center gap-1 cursor-pointer transition-colors"
                      >
                        <Award className="w-3 h-3 text-purple-600" />
                        <span>{isDe ? 'Muster' : 'Answers'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <>
          {/* 2. Filter Tabs & Master Answer Toggle */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-2 rounded-xl border border-slate-200 shadow-xs">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <button
                onClick={() => setSelectedPart('all')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 ${
                  selectedPart === 'all' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {isDe ? 'Alle 2 Teile' : 'All 2 Parts'}
              </button>

              <button
                onClick={() => setSelectedPart('teil1')}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 ${
                  selectedPart === 'teil1' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <ClipboardList className="w-3.5 h-3.5 text-blue-500" />
                <span>{isDe ? 'Teil 1: Formular' : 'Part 1: Form'}</span>
                <span className="text-[10px] text-slate-400 font-mono font-normal">(5 Rohp.)</span>
              </button>

              <button
                onClick={() => setSelectedPart('teil2')}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 ${
                  selectedPart === 'teil2' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Mail className="w-3.5 h-3.5 text-amber-500" />
                <span>{isDe ? 'Teil 2: Kurze E-Mail' : 'Part 2: Short Email'}</span>
                <span className="text-[10px] text-slate-400 font-mono font-normal">(10 Rohp.)</span>
              </button>
            </div>

            <button
              onClick={handleToggleAllAnswers}
              className={`flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer select-none shrink-0 ${
                areAllAnswersShown ? 'bg-emerald-600 text-white shadow-xs' : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>{areAllAnswersShown ? (isDe ? 'Alle Musterlösungen verbergen' : 'Hide All Answers') : isDe ? 'Alle Musterlösungen einblenden' : 'Show All Answers'}</span>
              {areAllAnswersShown ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>

          {lang === 'en' && (
            <div className="p-3 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-300 rounded-xl text-xs text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-amber-900">
                  {isOptionBTranslated ? '🇬🇧 Option B: Full Translation Active' : '🇩🇪 Option A: Interface Only Active'}
                </span>
                <span className={`text-[10px] font-mono px-2 py-0.2 rounded font-bold ${
                  isOptionBTranslated ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-sky-100 text-sky-800 border border-sky-300'
                }`}>
                  {isOptionBTranslated ? 'Questions & Scenarios Translated to English' : 'Questions in Original German'}
                </span>
              </div>
              <div className="text-[11px] text-amber-900">
                {isOptionBTranslated
                  ? 'All scenarios, form fields, and bullet points are translated.'
                  : 'Interface is English; authentic German exam tasks preserved.'}
              </div>
            </div>
          )}

          {/* 3. Task Cards Container */}
          <div className={`space-y-8 ${fontFamilyClasses}`}>
            {/* TEIL 1: FORMULAR AUSFÜLLEN */}
            {(selectedPart === 'all' || selectedPart === 'teil1') && (
              <div className="bg-white border-2 border-slate-900 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-900 text-white font-black flex items-center justify-center text-base font-mono">
                      1
                    </div>
                    <div>
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-indigo-700">
                        {isDe ? 'TEIL 1 · FORMULAR' : 'PART 1 · FORM'}
                      </span>
                      <h2 className="text-xl font-extrabold text-slate-900">{examSet.tasks.teil1.title}</h2>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-2 text-xs font-mono font-bold bg-slate-100 px-3 py-1.5 rounded-sm border border-slate-300 tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-slate-600" />
                      <span>ca. {examSet.tasks.teil1.timeMinutes} Min.</span>
                      <span className="text-slate-300">|</span>
                      <span>5 Felder</span>
                      <span className="text-slate-300">|</span>
                      <span className="text-emerald-800 font-extrabold">max. 5 Rohp.</span>
                    </div>

                    <button
                      onClick={() => handleToggleTeilAnswer('teil1')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        showAnswer.teil1 ? 'bg-emerald-600 text-white shadow-xs' : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300'
                      }`}
                    >
                      <Award className="w-3.5 h-3.5" />
                      <span>{showAnswer.teil1 ? (isDe ? 'Lösung verbergen' : 'Hide Answer') : isDe ? 'Musterlösung anzeigen' : 'Show Answer'}</span>
                      {showAnswer.teil1 ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Scenario Box */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                  <div className="text-[10px] font-mono font-bold uppercase text-slate-500 mb-1.5">
                    {isDe ? 'Ausgangssituation' : 'Scenario Context'}
                  </div>
                  <p className={`text-slate-900 font-semibold ${fontSizeClasses} ${lineSpacingClasses} ${textAlignClass}`}>
                    {examSet.tasks.teil1.scenario}
                  </p>
                </div>

                {/* Form Fields List */}
                <div className="border-2 border-slate-900 rounded-xl overflow-hidden">
                  <div className="bg-slate-900 text-white px-4 py-2 text-xs font-extrabold uppercase tracking-wider flex items-center justify-between">
                    <span>{examSet.tasks.teil1.formTitle}</span>
                    <span className="font-mono text-[10px] text-amber-300">Beispiel (0) + Felder 1–5</span>
                  </div>
                  <div className="divide-y divide-slate-200 text-xs">
                    <div className="p-3 bg-slate-100 flex items-center justify-between">
                      <span className="font-bold text-slate-700">(0) {examSet.tasks.teil1.exampleField.label}</span>
                      <span className="font-mono font-bold text-slate-900 bg-white px-2.5 py-0.5 rounded border border-slate-300">
                        {examSet.tasks.teil1.exampleField.value}
                      </span>
                    </div>
                    {examSet.tasks.teil1.fields.map((f) => (
                      <div key={f.number} className="p-3 bg-white flex items-center justify-between gap-4">
                        <span className="font-bold text-slate-900">
                          <span className="font-mono text-indigo-700 mr-2">({f.number})</span>
                          {f.label}
                        </span>
                        <span className="border-b-2 border-dashed border-slate-300 w-44 text-right text-[11px] font-mono text-slate-400">
                          {f.hint || '________________'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-r bg-amber-50/80 border-l-4 border-amber-600 text-xs text-amber-950">
                  <strong>{isDe ? 'Aufgabenhinweis:' : 'Note:'}</strong> {examSet.tasks.teil1.promptNotes}
                </div>

                {showAnswer.teil1 && (
                  <div className="border-2 border-emerald-600 bg-emerald-50/40 rounded-xl p-5 space-y-4 animate-in fade-in duration-150">
                    <div className="flex items-center justify-between pb-3 border-b border-emerald-200">
                      <div>
                        <h3 className="font-extrabold text-sm text-emerald-950 uppercase tracking-wide">
                          {isDe ? 'Offizielle Musterlösung (Teil 1)' : 'Official Model Solution (Part 1)'}
                        </h3>
                        <span className="text-[10px] font-mono text-emerald-700">5 / 5 Rohpunkte</span>
                      </div>
                      <button
                        onClick={() => handleCopyText(modelFormText, 't1')}
                        className="flex items-center gap-1 px-3 py-1 bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded text-xs font-bold cursor-pointer transition-colors"
                      >
                        {copiedId === 't1' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedId === 't1' ? (isDe ? 'Kopiert!' : 'Copied!') : isDe ? 'Kopieren' : 'Copy'}</span>
                      </button>
                    </div>

                    <div className="bg-white rounded-lg border border-emerald-300 divide-y divide-emerald-100 text-xs">
                      {examSet.tasks.teil1.fields.map((f) => (
                        <div key={f.number} className="p-2.5 flex items-center justify-between">
                          <span className="font-semibold text-slate-700">({f.number}) {f.label}</span>
                          <span className="font-mono font-bold text-emerald-800">{examSet.modelAnswers.teil1.formValues[f.number]}</span>
                        </div>
                      ))}
                    </div>

                    <div className="bg-amber-50 p-3 rounded-lg border border-amber-200 text-xs text-amber-950">
                      <strong>{isDe ? 'Prüferkommentar:' : 'Examiner Notes:'}</strong> {examSet.modelAnswers.teil1.examinerNotes[lang]}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TEIL 2: KURZE E-MAIL */}
            {(selectedPart === 'all' || selectedPart === 'teil2') && (
              <div className="bg-white border-2 border-slate-900 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-900 text-white font-black flex items-center justify-center text-base font-mono">
                      2
                    </div>
                    <div>
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-indigo-700">
                        {isDe ? 'TEIL 2 · KURZE E-MAIL / MITTEILUNG' : 'PART 2 · SHORT EMAIL / NOTE'}
                      </span>
                      <h2 className="text-xl font-extrabold text-slate-900">{examSet.tasks.teil2.title}</h2>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-2 text-xs font-mono font-bold bg-slate-100 px-3 py-1.5 rounded-sm border border-slate-300 tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-slate-600" />
                      <span>ca. {examSet.tasks.teil2.timeMinutes} Min.</span>
                      <span className="text-slate-300">|</span>
                      <span>ca. {examSet.tasks.teil2.wordCountTarget} Wörter</span>
                      <span className="text-slate-300">|</span>
                      <span className="text-emerald-800 font-extrabold">max. 10 Rohp.</span>
                    </div>

                    <button
                      onClick={() => handleToggleTeilAnswer('teil2')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        showAnswer.teil2 ? 'bg-emerald-600 text-white shadow-xs' : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300'
                      }`}
                    >
                      <Award className="w-3.5 h-3.5" />
                      <span>{showAnswer.teil2 ? (isDe ? 'Lösung verbergen' : 'Hide Answer') : isDe ? 'Musterlösung anzeigen' : 'Show Answer'}</span>
                      {showAnswer.teil2 ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Email Frame */}
                <div className="border-2 border-slate-900 rounded-sm overflow-hidden bg-white shadow-2xs">
                  <div className="bg-slate-100 px-4 py-2 border-b-2 border-slate-900 flex items-center justify-between text-xs text-slate-700 font-mono">
                    <span className="font-extrabold">{isDe ? 'E-MAIL AUFGABE' : 'EMAIL PROMPT'}</span>
                    <span>
                      {examSet.tasks.teil2.register === 'formell'
                        ? isDe ? 'Formell (Sie)' : 'Formal (Sie)'
                        : isDe ? 'Informell (du)' : 'Informal (du)'}
                    </span>
                  </div>

                  <div className="p-4 space-y-3 text-xs">
                    <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                      <span className="text-slate-500 font-bold w-24">{t.recipientLabel}:</span>
                      <span className="font-extrabold text-slate-900 bg-slate-100 px-2.5 py-0.5 rounded-xs border border-slate-300">
                        {examSet.tasks.teil2.recipient}
                      </span>
                    </div>

                    <div className={`pt-1 font-semibold text-slate-900 leading-relaxed ${fontSizeClasses} ${lineSpacingClasses} ${textAlignClass}`}>
                      {examSet.tasks.teil2.scenario}
                    </div>

                    <div className="space-y-2 pt-2">
                      <div className="text-xs font-extrabold uppercase tracking-wider text-slate-900 font-mono flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                        <span>{t.bulletPointsToCover}</span>
                      </div>
                      {examSet.tasks.teil2.bullets.map((bullet, idx) => (
                        <div key={idx} className="flex items-start gap-2.5 bg-slate-50 p-2.5 rounded border border-slate-200">
                          <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-[11px] font-black font-mono flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <span className="text-xs sm:text-sm font-bold text-slate-900">{bullet}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-r bg-amber-50/80 border-l-4 border-amber-600 text-xs text-amber-950 space-y-1">
                  <div className="font-extrabold flex items-center gap-1.5 uppercase font-mono tracking-wider">
                    <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                    <span>{isDe ? 'Offizielle Aufgabenstellung:' : 'Task Requirement:'}</span>
                  </div>
                  <p className="leading-relaxed font-medium">{examSet.tasks.teil2.promptNotes}</p>
                </div>

                {showAnswer.teil2 && (
                  <div className="border-2 border-emerald-600 bg-emerald-50/40 rounded-xl p-5 space-y-4 animate-in fade-in duration-150">
                    <div className="flex items-center justify-between pb-3 border-b border-emerald-200">
                      <div className="flex items-center gap-2">
                        <Award className="w-5 h-5 text-emerald-700" />
                        <div>
                          <h3 className="font-extrabold text-sm text-emerald-950 uppercase tracking-wide">
                            {isDe ? 'Offizielle Band-A Musterlösung (Teil 2)' : 'Official Band A Model Solution (Part 2)'}
                          </h3>
                          <span className="text-[10px] font-mono text-emerald-700">10 / 10 Rohpunkte</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold bg-white px-2.5 py-1 rounded border border-emerald-300 text-emerald-800">
                          {examSet.modelAnswers.teil2.wordCount} {isDe ? 'Wörter' : 'words'}
                        </span>
                        <button
                          onClick={() => handleCopyText(examSet.modelAnswers.teil2.text, 't2')}
                          className="flex items-center gap-1 px-3 py-1 bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded text-xs font-bold cursor-pointer transition-colors"
                        >
                          {copiedId === 't2' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedId === 't2' ? (isDe ? 'Kopiert!' : 'Copied!') : isDe ? 'Kopieren' : 'Copy'}</span>
                        </button>
                      </div>
                    </div>

                    <RuledModelAnswerBox
                      text={examSet.modelAnswers.teil2.text}
                      label="ANTWORTBOGEN TEIL 2 (Musterlösung):"
                      subjectOrHeader={examSet.modelAnswers.teil2.subjectOrHeader}
                      minRows={7}
                    />

                    <div className="bg-amber-50 p-3 rounded-lg border border-amber-200 text-xs text-amber-950 space-y-1">
                      <div className="font-bold flex items-center gap-1 text-amber-900">
                        <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                        <span>{isDe ? 'Prüferkommentar:' : 'Examiner Commentary:'}</span>
                      </div>
                      <p className="leading-relaxed">{examSet.modelAnswers.teil2.examinerNotes[lang]}</p>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 text-xs">
                  <span className="text-slate-500 font-medium">
                    {isDe ? 'Bereit, diesen Satz im Prüfungsheft zu bearbeiten?' : 'Ready to draft this set in the exam paper?'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onSelectView('exam')}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-all cursor-pointer shadow-xs"
                    >
                      <FileQuestion className="w-3.5 h-3.5" />
                      <span>{isDe ? 'Im Prüfungsheft (PREVIEW) schreiben' : 'Write in Exam Paper (PREVIEW)'}</span>
                    </button>
                    <button
                      onClick={() => onSelectView('answersheet')}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold transition-colors cursor-pointer"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>{isDe ? 'Antwortbogen' : 'Answer Sheet'}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
