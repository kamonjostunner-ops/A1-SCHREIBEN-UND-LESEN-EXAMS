import React, { useState } from 'react';
import { AppView, CandidateAnswers, CandidateDetails, ExamSet, Language, ReadabilitySettings } from '../../types/schreibenExam';
import { CandidateHeader } from './CandidateHeader';
import { TaskWritingArea } from './TaskWritingArea';
import { PreviewEditPanel } from './PreviewEditPanel';
import { RedemittelVaultModal } from './RedemittelVaultModal';
import { GrammarChecklistModal } from './GrammarChecklistModal';
import { SideBySideCompareModal } from './SideBySideCompareModal';
import { VocabularyHighlighter } from './VocabularyHighlighter';
import { RuledModelAnswerBox } from './RuledModelAnswerBox';
import { getTranslation } from '../../data/schreiben/translations';
import { examSets } from '../../data/schreiben/examSets';
import { exportElementToPdf, triggerBrowserPrint } from '../../utils/schreiben/pdfGenerator';
import { countFilledFormFields } from '../../utils/schreiben/fileDownloader';
import {
  Clock,
  Printer,
  Download,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  ZoomIn,
  ZoomOut,
  Sparkles,
  Sliders,
  CheckCircle2,
  Award,
  Copy,
  Check,
  BookMarked,
  Columns,
  ClipboardList,
  Mail,
} from 'lucide-react';

interface ExamPaperViewProps {
  examSet: ExamSet;
  candidateDetails: CandidateDetails;
  onUpdateCandidate: (details: CandidateDetails) => void;
  answers?: CandidateAnswers;
  onUpdateAnswers?: (answers: CandidateAnswers) => void;
  onSelectView?: (view: AppView) => void;
  lang: Language;
  settings: ReadabilitySettings;
  onPrint: () => void;
  onOpenExport: () => void;
  onOpenPractice: () => void;
  onUpdateExamSet?: (updatedSet: ExamSet) => void;
}

export const ExamPaperView: React.FC<ExamPaperViewProps> = ({
  examSet,
  candidateDetails,
  onUpdateCandidate,
  answers,
  onUpdateAnswers,
  onSelectView,
  lang,
  settings,
  onPrint,
  onUpdateExamSet,
}) => {
  const t = getTranslation(lang);
  const isDe = lang === 'de';

  const [selectedPage, setSelectedPage] = useState<'all' | 1 | 2 | 3>('all');
  const [zoomPercent, setZoomPercent] = useState<number>(100);
  const [showCoverDetails, setShowCoverDetails] = useState<boolean>(true);
  const [showEditPanel, setShowEditPanel] = useState<boolean>(false);
  const [isDirectDownloading, setIsDirectDownloading] = useState<boolean>(false);

  const [showAnswerTeil1, setShowAnswerTeil1] = useState<boolean>(false);
  const [showAnswerTeil2, setShowAnswerTeil2] = useState<boolean>(false);
  const [copiedTeil, setCopiedTeil] = useState<number | null>(null);

  const [isRedemittelOpen, setIsRedemittelOpen] = useState<boolean>(false);
  const [isGrammarCheckOpen, setIsGrammarCheckOpen] = useState<boolean>(false);
  const [isCompareOpen, setIsCompareOpen] = useState<boolean>(false);

  const safeAnswers: CandidateAnswers = answers || { teil1Form: {}, teil2Text: '' };
  const filledFormCount = countFilledFormFields(safeAnswers.teil1Form);
  const isOptionBTranslated = examSet.tasks.teil1.title.startsWith('Part');

  const handleCopyModelAnswer = (text: string, teilNum: number) => {
    navigator.clipboard.writeText(text);
    setCopiedTeil(teilNum);
    setTimeout(() => setCopiedTeil(null), 2000);
  };

  const handleUpdateFormField = (fieldNumber: number, value: string) => {
    if (!onUpdateAnswers) return;
    onUpdateAnswers({
      teil1Form: {
        ...(safeAnswers.teil1Form || {}),
        [fieldNumber]: value,
      },
      teil2Text: safeAnswers.teil2Text || '',
    });
  };

  const handleInsertPhraseIntoEmail = (phrase: string) => {
    if (!onUpdateAnswers) return;
    onUpdateAnswers({
      teil1Form: safeAnswers.teil1Form || {},
      teil2Text: safeAnswers.teil2Text ? `${safeAnswers.teil2Text}\n${phrase}` : phrase,
    });
  };

  const handleQuickDownloadExamPdf = async () => {
    setIsDirectDownloading(true);
    try {
      const rawExamSet = examSets.find((s) => s.id === examSet.id) || examSet;
      await exportElementToPdf('current-exam', rawExamSet, candidateDetails, [rawExamSet], 'de');
    } catch (e) {
      console.error(e);
      triggerBrowserPrint();
    } finally {
      setIsDirectDownloading(false);
    }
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
    sans: "font-['Plus_Jakarta_Sans',sans-serif]",
    serif: "font-['Merriweather',serif]",
    mono: "font-['IBM_Plex_Mono',monospace]",
  }[settings.fontFamily];

  const shouldShowPage = (pageNum: 1 | 2 | 3) => selectedPage === 'all' || selectedPage === pageNum;

  const modelFormText = examSet.tasks.teil1.fields
    .map((f) => `(${f.number}) ${f.label}: ${examSet.modelAnswers.teil1.formValues[f.number] || ''}`)
    .join('\n');

  return (
    <div className="max-w-7xl mx-auto px-2 sm:px-4 py-6 print:p-0 print:max-w-none space-y-6">
      {/* 1. TOP PREVIEW CONTROL BAR */}
      <div className="no-print bg-slate-900 text-white p-3.5 sm:p-4 rounded-2xl border border-slate-800 shadow-xl flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 font-black flex items-center justify-center text-sm shadow-md">
            A4
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-sm text-white tracking-tight">
                {isDe ? 'DIN A4 PDF-Druckvorschau' : 'DIN A4 PDF Print Preview'}
              </span>
              <span className="text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full">
                1:1 PDF Replica
              </span>
              <span className="text-xs font-mono text-slate-400 hidden md:inline">
                {examSet.code} · {examSet.title[lang]}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {isDe
                ? 'Exakte Seitenansicht wie im heruntergeladenen A1-Prüfungsheft (3 DIN-A4 Seiten)'
                : 'Exact page-by-page visual replica of the exported A1 exam booklet (3 DIN A4 pages)'}
            </p>
          </div>
        </div>

        {/* Center: A4 Page Filter Selector */}
        <div className="flex items-center p-1 bg-slate-950 rounded-xl border border-slate-800 text-xs font-semibold">
          <button
            onClick={() => setSelectedPage('all')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedPage === 'all' ? 'bg-amber-500 text-slate-950 font-bold shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            {isDe ? 'Alle 3 Seiten' : 'All 3 Pages'}
          </button>
          <button
            onClick={() => setSelectedPage(1)}
            className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedPage === 1 ? 'bg-amber-500 text-slate-950 font-bold shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            {isDe ? 'S. 1 Deckblatt' : 'P. 1 Cover'}
          </button>
          <button
            onClick={() => setSelectedPage(2)}
            className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedPage === 2 ? 'bg-amber-500 text-slate-950 font-bold shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            {isDe ? 'Teil 1 (Formular)' : 'Part 1 (Form)'}
          </button>
          <button
            onClick={() => setSelectedPage(3)}
            className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedPage === 3 ? 'bg-amber-500 text-slate-950 font-bold shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            {isDe ? 'Teil 2 (E-Mail & Note)' : 'Part 2 (Email & Score)'}
          </button>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {onUpdateExamSet && (
            <button
              onClick={() => setShowEditPanel(!showEditPanel)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all shadow-md ${
                showEditPanel ? 'bg-amber-500 text-slate-950 ring-2 ring-amber-400' : 'bg-slate-800 text-slate-200 hover:text-white border border-slate-700'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>{showEditPanel ? (isDe ? 'Editor aktiv' : 'Editor Active') : isDe ? 'Editor öffnen' : 'Edit Prompts'}</span>
            </button>
          )}

          <div className="hidden md:flex items-center bg-slate-950 border border-slate-800 rounded-xl p-1 text-xs">
            <button onClick={() => setZoomPercent((z) => Math.max(65, z - 10))} className="p-1 text-slate-400 hover:text-white cursor-pointer" title="Zoom out">
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 font-mono text-slate-300 text-[11px] font-bold tabular-nums">{zoomPercent}%</span>
            <button onClick={() => setZoomPercent((z) => Math.min(140, z + 10))} className="p-1 text-slate-400 hover:text-white cursor-pointer" title="Zoom in">
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={handleQuickDownloadExamPdf}
            disabled={isDirectDownloading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold cursor-pointer transition-colors border border-slate-700"
          >
            <Download className="w-3.5 h-3.5 text-amber-400" />
            <span>{isDe ? 'PDF Laden' : 'Download PDF'}</span>
          </button>

          <button
            onClick={onPrint}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 text-xs font-bold cursor-pointer transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-slate-300" />
            <span className="hidden sm:inline">{t.printPaper}</span>
          </button>
        </div>
      </div>

      {/* 1.5. A1 SMART STUDY TOOLBAR */}
      <div className="no-print bg-slate-900 text-white px-3 sm:px-4 py-2 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs shadow-md">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          <span className="font-mono text-[10px] text-amber-400 font-bold uppercase tracking-wider shrink-0 mr-1">
            {isDe ? 'A1 Werkzeuge:' : 'A1 Tools:'}
          </span>

          <button
            onClick={() => setIsRedemittelOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 font-bold cursor-pointer transition-all shrink-0 shadow-2xs active:scale-95"
          >
            <BookMarked className="w-3.5 h-3.5 text-amber-400" />
            <span>{isDe ? 'Redemittel-Vault' : 'Redemittel Vault'}</span>
          </button>

          <button
            onClick={() => setIsGrammarCheckOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-indigo-300 font-bold cursor-pointer transition-all shrink-0 shadow-2xs active:scale-95"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
            <span>{isDe ? 'A1 Check' : 'A1 Check'}</span>
          </button>

          <button
            onClick={() => setIsCompareOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 font-bold cursor-pointer transition-all shrink-0 shadow-2xs active:scale-95"
          >
            <Columns className="w-3.5 h-3.5 text-emerald-400" />
            <span>{isDe ? 'Muster-Vergleich (Diff)' : 'Model Compare (Diff)'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <VocabularyHighlighter lang={lang} activeSetId={examSet.id} />
        </div>
      </div>

      {/* 2. SPLIT WORKBENCH */}
      <div className={`grid grid-cols-1 ${showEditPanel && onUpdateExamSet ? 'lg:grid-cols-12' : ''} gap-6 items-start`}>
        <div
          id="printable-exam-document"
          style={{
            transform: zoomPercent !== 100 ? `scale(${zoomPercent / 100})` : undefined,
            transformOrigin: 'top center',
          }}
          className={`${
            showEditPanel && onUpdateExamSet ? 'lg:col-span-7' : 'w-full max-w-[850px] mx-auto'
          } space-y-10 transition-all ${fontFamilyClasses} ${fontSizeClasses} ${lineSpacingClasses} ${textAlignClass}`}
        >
          {/* =========================================================================
              PAGE 1: OFFICIAL COVER & CANDIDATE REGISTRATION (DIN A4 PAGE 1 OF 3)
          ========================================================================= */}
          {shouldShowPage(1) && (
            <div className="bg-white border-2 border-slate-900 rounded-sm p-6 sm:p-10 shadow-2xl print:shadow-none print:border-none relative max-w-[820px] mx-auto min-h-[1100px] flex flex-col justify-between">
              <div className="absolute top-2 left-2 w-3 h-3 bg-slate-900 print:bg-black" />
              <div className="absolute top-2 right-2 w-3 h-3 bg-slate-900 print:bg-black" />
              <div className="absolute bottom-2 left-2 w-3 h-3 bg-slate-900 print:bg-black" />
              <div className="absolute bottom-2 right-2 w-3 h-3 bg-slate-900 print:bg-black" />

              <div>
                <div className="no-print mb-2 flex items-center justify-between text-[11px] font-mono text-slate-500 bg-slate-100 px-3 py-1 rounded">
                  <span className="font-bold text-slate-800">DIN A4 PAGE 1 / 3 — DECKBLATT</span>
                  <span>START DEUTSCH 1 · GOETHE / TELC A1</span>
                </div>

                <CandidateHeader
                  details={candidateDetails}
                  onChange={onUpdateCandidate}
                  lang={lang}
                  examCode={examSet.code}
                />

                <div className="avoid-break mb-6 border-2 border-slate-900 rounded-sm bg-slate-50/60 p-5 relative shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-slate-900 pb-3 mb-4">
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck className="w-6 h-6 text-slate-900" />
                      <div>
                        <h2 className="text-sm sm:text-base font-extrabold text-slate-900 uppercase tracking-tight">
                          {isDe ? 'Offizielles Prüfungsinformationsblatt & Reglement' : 'Official Examination Guidelines & Rules'}
                        </h2>
                        <div className="text-[11px] text-slate-500 font-mono">
                          Goethe-Zertifikat A1 (Start Deutsch 1) / telc Deutsch A1 · {isDe ? 'Modul Schreiben (CEFR A1)' : 'Writing Module (CEFR A1)'}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => setShowCoverDetails(!showCoverDetails)}
                      className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1 cursor-pointer no-print"
                    >
                      <span>{showCoverDetails ? (isDe ? 'Ausblenden' : 'Hide') : isDe ? 'Einblenden' : 'Show'}</span>
                      {showCoverDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  {showCoverDetails && (
                    <div className="space-y-4 text-xs">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center font-mono tabular-nums">
                        <div className="bg-white p-2.5 rounded border border-slate-300">
                          <div className="text-[10px] text-slate-500 font-bold uppercase">{isDe ? 'Gesamtzeit' : 'Total Time'}</div>
                          <div className="font-extrabold text-slate-900 text-sm mt-0.5">{t.totalTime}</div>
                        </div>
                        <div className="bg-white p-2.5 rounded border border-slate-300">
                          <div className="text-[10px] text-slate-500 font-bold uppercase">{isDe ? 'Gesamtpunkte' : 'Total Points'}</div>
                          <div className="font-extrabold text-slate-900 text-sm mt-0.5">{t.totalPoints}</div>
                        </div>
                        <div className="bg-white p-2.5 rounded border border-slate-300">
                          <div className="text-[10px] text-slate-500 font-bold uppercase">{isDe ? 'Bestehensgrenze' : 'Pass Threshold'}</div>
                          <div className="font-extrabold text-emerald-700 text-sm mt-0.5">{isDe ? '15 / 25 P. (9/15)' : '15 / 25 pts (9/15)'}</div>
                        </div>
                        <div className="bg-slate-900 text-white p-2.5 rounded shadow-2xs">
                          <div className="text-[10px] text-slate-300 font-bold uppercase">{t.examStatus}</div>
                          <div className="font-extrabold text-sm mt-0.5">{t.adultExam}</div>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse border border-slate-300 text-[11px] tabular-nums">
                          <thead>
                            <tr className="bg-slate-200/80 font-bold text-slate-800">
                              <th className="p-2 border border-slate-300">{isDe ? 'Teil' : 'Part'}</th>
                              <th className="p-2 border border-slate-300">{isDe ? 'Aufgabe & Kommunikativer Zweck' : 'Task & Purpose'}</th>
                              <th className="p-2 border border-slate-300">{isDe ? 'Arbeitszeit' : 'Time'}</th>
                              <th className="p-2 border border-slate-300">{isDe ? 'Umfang' : 'Scope'}</th>
                              <th className="p-2 border border-slate-300">{isDe ? 'Rohpunkte' : 'Base Marks'}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200 bg-white">
                            <tr>
                              <td className="p-2 font-bold font-mono border border-slate-300">Teil 1</td>
                              <td className="p-2 border border-slate-300">{isDe ? 'Formular ausfüllen (persönliche Daten / Buchung)' : 'Fill out a form (personal details / booking)'}</td>
                              <td className="p-2 font-mono border border-slate-300">ca. 8 Min.</td>
                              <td className="p-2 font-mono border border-slate-300">{isDe ? '5 Felder (1–5)' : '5 fields (1–5)'}</td>
                              <td className="p-2 font-bold font-mono border border-slate-300">5 Rohp.</td>
                            </tr>
                            <tr>
                              <td className="p-2 font-bold font-mono border border-slate-300">Teil 2</td>
                              <td className="p-2 border border-slate-300">{isDe ? 'Kurze Mitteilung / E-Mail (3 Leitpunkte + Anrede/Gruß)' : 'Short message / email (3 bullets + greeting/sign-off)'}</td>
                              <td className="p-2 font-mono border border-slate-300">ca. 12 Min.</td>
                              <td className="p-2 font-mono border border-slate-300">{isDe ? 'ca. 30 Wörter' : 'approx. 30 words'}</td>
                              <td className="p-2 font-bold font-mono border border-slate-300">10 Rohp.</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      <div className="bg-amber-50/70 border-l-3 border-amber-600 p-3 rounded-r text-[11px] text-amber-950 space-y-1">
                        <div>
                          <strong>{isDe ? 'Hinweis zur Prüfungsdurchführung:' : 'Examination Notice:'}</strong>{' '}
                          {t.instructionsText}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-300 flex justify-between items-center text-[10px] font-mono text-slate-500">
                <div>A1 Start Deutsch 1 · {examSet.code}</div>
                <div className="font-bold text-slate-800">Seite 1 von 3</div>
              </div>
            </div>
          )}

          {/* =========================================================================
              PAGE 2: TEIL 1 (FORMULAR AUSFÜLLEN) (DIN A4 PAGE 2 OF 3)
          ========================================================================= */}
          {shouldShowPage(2) && (
            <div className="bg-white border-2 border-slate-900 rounded-sm p-6 sm:p-10 shadow-2xl print:shadow-none print:border-none relative max-w-[820px] mx-auto min-h-[1100px] flex flex-col justify-between">
              <div className="absolute top-2 left-2 w-3 h-3 bg-slate-900 print:bg-black" />
              <div className="absolute top-2 right-2 w-3 h-3 bg-slate-900 print:bg-black" />
              <div className="absolute bottom-2 left-2 w-3 h-3 bg-slate-900 print:bg-black" />
              <div className="absolute bottom-2 right-2 w-3 h-3 bg-slate-900 print:bg-black" />

              <div>
                <div className="no-print mb-3 flex items-center justify-between text-[11px] font-mono text-slate-500 bg-slate-100 px-3 py-1 rounded">
                  <span className="font-bold text-slate-800">DIN A4 PAGE 2 / 3 — TEIL 1 (FORMULAR AUSFÜLLEN)</span>
                  <span>{examSet.code}</span>
                </div>

                {lang === 'en' && (
                  <div className="no-print mb-4 p-3 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-300 rounded-lg text-xs text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-sm">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-amber-900">
                        {isOptionBTranslated ? '🇬🇧 Option B: Full Translation Active' : '🇩🇪 Option A: Interface Only Active'}
                      </span>
                      <span className={`text-[10px] font-mono px-2 py-0.2 rounded font-bold ${
                        isOptionBTranslated
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-sky-100 text-sky-800 border border-sky-300'
                      }`}>
                        {isOptionBTranslated ? 'Exam Tasks Translated into English' : 'Tasks in Original German'}
                      </span>
                    </div>
                    <div className="text-[11px] text-amber-900">
                      {isOptionBTranslated
                        ? 'Forms, scenarios, and bullet points translated to English.'
                        : 'Interface is in English; writing tasks remain in authentic German.'}
                    </div>
                  </div>
                )}

                <section className="avoid-break border-2 border-slate-900 rounded-sm bg-white p-5 sm:p-7 relative shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-900 pb-3 mb-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-sm bg-slate-900 text-white font-black flex items-center justify-center text-base font-mono shadow-sm">
                        1
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold uppercase bg-slate-900 text-white px-2 py-0.5 rounded-xs">
                            {isDe ? 'PFLICHTTEIL 1' : 'TASK PART 1'}
                          </span>
                          <span className="text-xs font-mono text-slate-500">
                            {isDe ? 'Formularangaben übertragen' : 'Form completion'}
                          </span>
                        </div>
                        <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight mt-0.5">
                          {t.teil1Title}
                        </h3>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs font-mono font-bold bg-slate-100 px-3 py-1.5 rounded-sm border border-slate-300 tabular-nums">
                      <span className="flex items-center gap-1.5 text-slate-800">
                        <Clock className="w-3.5 h-3.5 text-slate-600" /> ca. {examSet.tasks.teil1.timeMinutes} Min.
                      </span>
                      <span className="text-slate-400">|</span>
                      <span className="text-slate-800">{filledFormCount}/5 {isDe ? 'Felder' : 'Fields'}</span>
                      <span className="text-slate-400">|</span>
                      <span className="text-emerald-800 font-extrabold">5 {isDe ? 'Rohp.' : 'Marks'}</span>
                    </div>
                  </div>

                  <div className="space-y-5">
                    {/* Situation Box */}
                    <div className="bg-slate-50/80 border-2 border-slate-900 rounded-sm p-4 relative">
                      <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200">
                        <span className="text-[10px] font-mono uppercase tracking-wider font-extrabold bg-slate-900 text-white px-2 py-0.5 rounded-xs">
                          {isDe ? 'SITUATION & ANGABEN' : 'SCENARIO & DETAILS'}
                        </span>
                        <span className="text-[11px] font-mono text-slate-500">{examSet.themeCategory[lang]}</span>
                      </div>
                      <p className="text-sm font-semibold text-slate-900 leading-relaxed">
                        {examSet.tasks.teil1.scenario}
                      </p>
                    </div>

                    {/* Interactive Formular Sheet */}
                    <div className="border-2 border-slate-900 rounded-sm bg-white overflow-hidden shadow-2xs">
                      <div className="bg-slate-900 text-white px-4 py-2.5 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <ClipboardList className="w-4 h-4 text-amber-400" />
                          <span className="font-extrabold text-sm tracking-wide uppercase">
                            {examSet.tasks.teil1.formTitle}
                          </span>
                        </div>
                        {examSet.tasks.teil1.formSubtitle && (
                          <span className="text-[11px] font-mono text-slate-300">{examSet.tasks.teil1.formSubtitle}</span>
                        )}
                      </div>

                      <div className="divide-y divide-slate-200">
                        {/* Beispiel (0) */}
                        <div className="p-3.5 bg-slate-100/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className="w-6 h-6 rounded-full bg-slate-300 text-slate-800 font-mono font-bold text-xs flex items-center justify-center shrink-0">
                              0
                            </span>
                            <div>
                              <div className="text-xs font-bold text-slate-800">{examSet.tasks.teil1.exampleField.label}</div>
                              <div className="text-[10px] font-mono text-slate-500 uppercase">{t.formExampleLabel}</div>
                            </div>
                          </div>
                          <div className="sm:w-1/2 px-3 py-1.5 bg-white border border-slate-300 rounded font-mono text-xs font-bold text-slate-700">
                            {examSet.tasks.teil1.exampleField.value}
                          </div>
                        </div>

                        {/* Numbered Fields 1-5 */}
                        {examSet.tasks.teil1.fields.map((field) => (
                          <div
                            key={field.number}
                            className="p-3.5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                          >
                            <div className="flex items-center gap-2.5 sm:w-1/2">
                              <span className="w-6 h-6 rounded-full bg-slate-900 text-white font-mono font-bold text-xs flex items-center justify-center shrink-0">
                                {field.number}
                              </span>
                              <div>
                                <label
                                  htmlFor={`exam-paper-form-${field.number}`}
                                  className="text-xs sm:text-sm font-bold text-slate-900 block"
                                >
                                  {field.label}
                                </label>
                                {field.hint && <span className="text-[11px] text-slate-500">{field.hint}</span>}
                              </div>
                            </div>
                            <div className="sm:w-1/2">
                              <input
                                id={`exam-paper-form-${field.number}`}
                                type="text"
                                value={safeAnswers.teil1Form?.[field.number] || ''}
                                onChange={(e) => handleUpdateFormField(field.number, e.target.value)}
                                placeholder={isDe ? `Antwort Feld (${field.number}) eintragen...` : `Enter field (${field.number})...`}
                                className="w-full px-3 py-2 border-b-2 border-slate-900 bg-slate-50 focus:bg-amber-50/40 focus:border-amber-600 outline-none text-xs sm:text-sm font-semibold text-slate-900 rounded-t-xs transition-colors"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-amber-50/80 border-l-3 border-amber-600 px-3 py-2 rounded-r text-[11px] text-amber-950">
                      <strong>{isDe ? 'Hinweis:' : 'Guidance:'}</strong> {examSet.tasks.teil1.promptNotes}
                    </div>

                    {/* Toggle Model Answer Teil 1 */}
                    <div className="no-print flex items-center justify-between bg-emerald-50/70 border border-emerald-300 p-2.5 rounded-sm">
                      <div className="flex items-center gap-2">
                        <Award className="w-4 h-4 text-emerald-700" />
                        <span className="text-xs font-bold text-emerald-950">
                          {isDe ? 'Offizielle Musterlösung (Teil 1 · 5/5 Rohpunkte)' : 'Official Model Solution (Part 1 · 5/5 Base Marks)'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowAnswerTeil1(!showAnswerTeil1)}
                        className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer ${
                          showAnswerTeil1 ? 'bg-emerald-700 text-white shadow-xs' : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        }`}
                      >
                        <span>{showAnswerTeil1 ? (isDe ? 'Lösung verbergen' : 'Hide Answer') : isDe ? 'Lösung anzeigen' : 'Show Answer'}</span>
                        {showAnswerTeil1 ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                    </div>

                    {showAnswerTeil1 && (
                      <div className="no-print border-2 border-emerald-600 bg-emerald-50/40 rounded-sm p-4 sm:p-5 space-y-3 animate-in fade-in duration-150">
                        <div className="flex items-center justify-between pb-2 border-b border-emerald-200">
                          <span className="px-2 py-0.5 rounded-xs bg-emerald-700 text-white text-[10px] font-mono font-bold">
                            TEIL 1 · MAX 5 ROHPUNKTE
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyModelAnswer(modelFormText, 1)}
                            className="flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded text-xs font-bold cursor-pointer transition-colors"
                          >
                            {copiedTeil === 1 ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{copiedTeil === 1 ? (isDe ? 'Kopiert' : 'Copied') : isDe ? 'Lösung kopieren' : 'Copy Answers'}</span>
                          </button>
                        </div>

                        <div className="overflow-x-auto bg-white border border-emerald-300 rounded">
                          <table className="w-full text-left border-collapse text-xs">
                            <thead>
                              <tr className="bg-emerald-100/80 text-emerald-950 font-bold">
                                <th className="p-2 border-b border-emerald-200 w-10">Nr.</th>
                                <th className="p-2 border-b border-emerald-200">{isDe ? 'Formularfeld' : 'Field'}</th>
                                <th className="p-2 border-b border-emerald-200">{isDe ? 'Musterlösung' : 'Model Entry'}</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-emerald-100">
                              <tr className="bg-slate-50 text-slate-600">
                                <td className="p-2 font-mono">(0)</td>
                                <td className="p-2">{examSet.tasks.teil1.exampleField.label}</td>
                                <td className="p-2 font-mono">{examSet.tasks.teil1.exampleField.value}</td>
                              </tr>
                              {examSet.tasks.teil1.fields.map((f) => (
                                <tr key={f.number}>
                                  <td className="p-2 font-mono font-bold text-emerald-900">({f.number})</td>
                                  <td className="p-2 font-semibold text-slate-800">{f.label}</td>
                                  <td className="p-2 font-bold text-emerald-800 font-mono">
                                    {examSet.modelAnswers.teil1.formValues[f.number]}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        <div className="bg-amber-50 p-3 rounded-xs border border-amber-300 text-xs text-amber-950 space-y-1">
                          <div className="font-bold flex items-center gap-1 text-amber-900">
                            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                            <span>{isDe ? 'Prüferkommentar (Teil 1):' : 'Examiner Commentary (Part 1):'}</span>
                          </div>
                          <p className="leading-relaxed">{examSet.modelAnswers.teil1.examinerNotes[lang]}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              </div>

              <div className="pt-4 border-t border-slate-300 flex justify-between items-center text-[10px] font-mono text-slate-500">
                <div>A1 Start Deutsch 1 · {examSet.code}</div>
                <div className="font-bold text-slate-800">Seite 2 von 3</div>
              </div>
            </div>
          )}

          {/* =========================================================================
              PAGE 3: TEIL 2 (KURZE E-MAIL) & OFFICIAL MARKING TABLE (DIN A4 PAGE 3 OF 3)
          ========================================================================= */}
          {shouldShowPage(3) && (
            <div className="bg-white border-2 border-slate-900 rounded-sm p-6 sm:p-10 shadow-2xl print:shadow-none print:border-none relative max-w-[820px] mx-auto min-h-[1100px] flex flex-col justify-between">
              <div className="absolute top-2 left-2 w-3 h-3 bg-slate-900 print:bg-black" />
              <div className="absolute top-2 right-2 w-3 h-3 bg-slate-900 print:bg-black" />
              <div className="absolute bottom-2 left-2 w-3 h-3 bg-slate-900 print:bg-black" />
              <div className="absolute bottom-2 right-2 w-3 h-3 bg-slate-900 print:bg-black" />

              <div>
                <div className="no-print mb-3 flex items-center justify-between text-[11px] font-mono text-slate-500 bg-slate-100 px-3 py-1 rounded">
                  <span className="font-bold text-slate-800">DIN A4 PAGE 3 / 3 — TEIL 2 (KURZE E-MAIL) & BEWERTUNG</span>
                  <span>{examSet.code}</span>
                </div>

                <section className="avoid-break border-2 border-slate-900 rounded-sm bg-white p-5 sm:p-7 relative shadow-xs mb-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-900 pb-3 mb-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-sm bg-slate-900 text-white font-black flex items-center justify-center text-base font-mono shadow-sm">
                        2
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold uppercase bg-slate-900 text-white px-2 py-0.5 rounded-xs">
                            {isDe ? 'PFLICHTTEIL 2' : 'TASK PART 2'}
                          </span>
                          <span className="text-xs font-mono text-slate-500">
                            {examSet.tasks.teil2.register === 'formell'
                              ? isDe ? 'Formelle E-Mail (Sie)' : 'Formal Email (Sie)'
                              : isDe ? 'Informelle E-Mail (du)' : 'Informal Email (du)'}
                          </span>
                        </div>
                        <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight mt-0.5">
                          {t.teil2Title}
                        </h3>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs font-mono font-bold bg-slate-100 px-3 py-1.5 rounded-sm border border-slate-300 tabular-nums">
                      <span className="flex items-center gap-1.5 text-slate-800">
                        <Clock className="w-3.5 h-3.5 text-slate-600" /> ca. {examSet.tasks.teil2.timeMinutes} Min.
                      </span>
                      <span className="text-slate-400">|</span>
                      <span className="text-slate-800">ca. {examSet.tasks.teil2.wordCountTarget} {isDe ? 'Wörter' : 'words'}</span>
                      <span className="text-slate-400">|</span>
                      <span className="text-emerald-800 font-extrabold">10 {isDe ? 'Rohp.' : 'Marks'}</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {/* Email Prompt Card */}
                    <div className="border-2 border-slate-900 rounded-sm overflow-hidden bg-white shadow-2xs">
                      <div className="bg-slate-100 px-4 py-2 border-b-2 border-slate-900 flex items-center justify-between text-xs text-slate-700 font-mono">
                        <div className="flex items-center gap-2">
                          <Mail className="w-3.5 h-3.5 text-slate-700" />
                          <span className="font-extrabold">{isDe ? 'AUFGABE · KURZE E-MAIL' : 'TASK · SHORT EMAIL'}</span>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                          examSet.tasks.teil2.register === 'formell'
                            ? 'bg-purple-50 text-purple-900 border-purple-300'
                            : 'bg-sky-50 text-sky-900 border-sky-300'
                        }`}>
                          {examSet.tasks.teil2.register === 'formell'
                            ? isDe ? 'Sie-Form (Formell)' : 'Formal (Sie)'
                            : isDe ? 'Du-Form (Informell)' : 'Informal (du)'}
                        </span>
                      </div>

                      <div className="p-4 space-y-3 text-xs">
                        <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                          <span className="text-slate-500 font-bold w-24">{t.recipientLabel}:</span>
                          <span className="font-extrabold text-slate-900 bg-slate-100 px-2.5 py-0.5 rounded-xs border border-slate-300">
                            {examSet.tasks.teil2.recipient}
                          </span>
                        </div>

                        <p className="text-sm text-slate-900 font-semibold leading-relaxed">
                          {examSet.tasks.teil2.scenario}
                        </p>

                        <div className="pt-1 space-y-2">
                          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-900 font-mono flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                            <span>{t.bulletPointsToCover}</span>
                          </div>
                          <div className="space-y-2">
                            {examSet.tasks.teil2.bullets.map((bullet, idx) => (
                              <div key={idx} className="flex items-start gap-2.5 bg-slate-50 p-2.5 rounded-xs border border-slate-200">
                                <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-[11px] font-black font-mono flex items-center justify-center shrink-0 mt-0.5">
                                  {idx + 1}
                                </span>
                                <span className="text-xs sm:text-sm font-bold text-slate-900">{bullet}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-amber-50/80 border-l-3 border-amber-600 px-3.5 py-2.5 rounded-r text-xs text-amber-950 font-medium">
                      <strong>{isDe ? 'Wichtiger Hinweis:' : 'Important Notice:'}</strong> {examSet.tasks.teil2.promptNotes}
                    </div>

                    {/* Toggle Model Answer Teil 2 */}
                    <div className="no-print flex items-center justify-between bg-emerald-50/70 border border-emerald-300 p-2.5 rounded-sm">
                      <div className="flex items-center gap-2">
                        <Award className="w-4 h-4 text-emerald-700" />
                        <span className="text-xs font-bold text-emerald-950">
                          {isDe ? 'Offizielle Musterlösung (Teil 2 · 10/10 Rohpunkte)' : 'Official Model Answer (Part 2 · 10/10 Base Marks)'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowAnswerTeil2(!showAnswerTeil2)}
                        className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer ${
                          showAnswerTeil2 ? 'bg-emerald-700 text-white shadow-xs' : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        }`}
                      >
                        <span>{showAnswerTeil2 ? (isDe ? 'Lösung verbergen' : 'Hide Answer') : isDe ? 'Lösung anzeigen' : 'Show Answer'}</span>
                        {showAnswerTeil2 ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                    </div>

                    {showAnswerTeil2 && (
                      <div className="no-print border-2 border-emerald-600 bg-emerald-50/40 rounded-sm p-4 sm:p-5 space-y-3 animate-in fade-in duration-150">
                        <div className="flex items-center justify-between pb-2 border-b border-emerald-200">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded-xs bg-emerald-700 text-white text-[10px] font-mono font-bold">
                              A1 BAND A · MAX 10 ROHP.
                            </span>
                            <span className="text-xs font-extrabold text-emerald-950 font-mono tabular-nums">
                              {examSet.modelAnswers.teil2.wordCount} {isDe ? 'Wörter' : 'words'}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCopyModelAnswer(examSet.modelAnswers.teil2.text, 2)}
                            className="flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded text-xs font-bold cursor-pointer transition-colors"
                          >
                            {copiedTeil === 2 ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{copiedTeil === 2 ? (isDe ? 'Kopiert' : 'Copied') : isDe ? 'Text kopieren' : 'Copy Text'}</span>
                          </button>
                        </div>

                        <RuledModelAnswerBox
                          text={examSet.modelAnswers.teil2.text}
                          label="ANTWORTBOGEN TEIL 2 (Musterlösung):"
                          subjectOrHeader={examSet.modelAnswers.teil2.subjectOrHeader}
                          minRows={7}
                        />

                        <div className="bg-amber-50 p-3 rounded-xs border border-amber-300 text-xs text-amber-950 space-y-1">
                          <div className="font-bold flex items-center gap-1 text-amber-900">
                            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                            <span>{isDe ? 'Prüferkommentar (Teil 2):' : 'Examiner Commentary (Part 2):'}</span>
                          </div>
                          <p className="leading-relaxed">{examSet.modelAnswers.teil2.examinerNotes[lang]}</p>
                        </div>
                      </div>
                    )}

                    {/* Writing Area for Teil 2 */}
                    <TaskWritingArea
                      taskNumber={2}
                      taskTitle={t.teil2Title}
                      targetWordCount={examSet.tasks.teil2.wordCountTarget}
                      value={safeAnswers.teil2Text || ''}
                      onChange={(val) => {
                        if (onUpdateAnswers) {
                          onUpdateAnswers({
                            teil1Form: safeAnswers.teil1Form || {},
                            teil2Text: val,
                          });
                        }
                      }}
                      lang={lang}
                      placeholder={
                        examSet.tasks.teil2.register === 'formell'
                          ? isDe
                            ? 'Sehr geehrte Damen und Herren, ... Mit freundlichen Grüßen ...'
                            : 'Dear Sir or Madam, ... Yours sincerely ...'
                          : isDe
                            ? 'Hallo ..., ... Viele Grüße ...'
                            : 'Hello ..., ... Best regards ...'
                      }
                    />
                  </div>
                </section>

                {/* Official A1 2-Rater Marking Matrix Card */}
                <div className="border-2 border-slate-900 bg-slate-50/90 p-4 sm:p-5 rounded-sm shadow-xs">
                  <div className="flex flex-wrap items-center justify-between pb-2.5 mb-3 border-b-2 border-slate-900 gap-2">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-slate-900" />
                      <span className="font-extrabold text-xs uppercase tracking-wider text-slate-900 font-mono">
                        {isDe ? 'OFFIZIELLER A1 BEWERTUNGSBOGEN · NUR FÜR PRÜFENDE' : 'OFFICIAL A1 EVALUATION SHEET · FOR EXAMINERS ONLY'}
                      </span>
                    </div>
                    <span className="text-xs font-black font-mono bg-slate-900 text-white px-3 py-1 rounded-xs tabular-nums">
                      {isDe ? 'Ergebnis' : 'Result'}: ___ / 15 Rohp. → ___ / 25 P.
                    </span>
                  </div>

                  <div className="overflow-x-auto mb-3">
                    <table className="w-full text-left border-collapse border border-slate-900 text-[11px] font-mono tabular-nums">
                      <thead>
                        <tr className="bg-slate-900 text-white font-bold">
                          <th className="p-2 border border-slate-700">{isDe ? 'Teilaufgabe' : 'Part'}</th>
                          <th className="p-2 border border-slate-700">{isDe ? 'A1 Bewertungskriterien' : 'A1 Criteria'}</th>
                          <th className="p-2 border border-slate-700 text-center">{t.examiner1Label}</th>
                          <th className="p-2 border border-slate-700 text-center">{t.examiner2Label}</th>
                          <th className="p-2 border border-slate-700 text-center">{t.finalScoreLabel}</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white">
                        <tr>
                          <td className="p-2 font-bold border border-slate-300">Teil 1 (max. 5 Rohp.)</td>
                          <td className="p-2 border border-slate-300 text-slate-600">
                            {isDe ? '5 Formularfelder à 1 Punkt (Feld 1–5)' : '5 form fields × 1 mark (Fields 1–5)'}
                          </td>
                          <td className="p-2 border border-slate-300 text-center">_____ / 5</td>
                          <td className="p-2 border border-slate-300 text-center">_____ / 5</td>
                          <td className="p-2 border border-slate-300 text-center font-bold bg-slate-50">_____ / 5</td>
                        </tr>
                        <tr>
                          <td className="p-2 font-bold border border-slate-300">Teil 2 (max. 10 Rohp.)</td>
                          <td className="p-2 border border-slate-300 text-slate-600">
                            {isDe ? '3 Inhaltspunkte (3 | 1,5 | 0) + Gestaltung (1 | 0,5 | 0)' : '3 Content Points (3 | 1.5 | 0) + Design (1 | 0.5 | 0)'}
                          </td>
                          <td className="p-2 border border-slate-300 text-center">_____ / 10</td>
                          <td className="p-2 border border-slate-300 text-center">_____ / 10</td>
                          <td className="p-2 border border-slate-300 text-center font-bold bg-slate-50">_____ / 10</td>
                        </tr>
                        <tr className="bg-slate-100 font-extrabold">
                          <td colSpan={2} className="p-2 border border-slate-300 text-slate-900">
                            {isDe ? 'GESAMTERGEBNIS A1 (Bestehensgrenze: 15 / 25 P. bzw. 9 / 15 Rohp.)' : 'TOTAL A1 SCORE (Pass mark: 15 / 25 pts or 9 / 15 raw)'}
                          </td>
                          <td className="p-2 border border-slate-300 text-center">_____ / 15</td>
                          <td className="p-2 border border-slate-300 text-center">_____ / 15</td>
                          <td className="p-2 border border-slate-300 text-center text-slate-900 bg-slate-200">_____ / 25 P.</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="pt-2 border-t border-slate-300 flex flex-wrap items-center justify-between text-xs font-mono text-slate-700 gap-3">
                    <div className="flex items-center gap-4">
                      <span className="font-bold">{isDe ? 'Ergebnis:' : 'Result:'}</span>
                      <span className="border border-slate-400 bg-white px-2 py-0.5 rounded-xs">[  ] {isDe ? 'BESTANDEN' : 'PASSED'}</span>
                      <span className="border border-slate-400 bg-white px-2 py-0.5 rounded-xs">[  ] {isDe ? 'NICHT BESTANDEN' : 'FAILED'}</span>
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {isDe ? 'Unterschriften: P1: ______________  P2: ______________' : 'Signatures: E1: ______________  E2: ______________'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-300 flex justify-between items-center text-[10px] font-mono text-slate-500">
                <div>A1 Start Deutsch 1 · {examSet.code}</div>
                <div className="font-bold text-slate-800">Seite 3 von 3</div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: INLINE PREVIEW EDITOR PANEL */}
        {showEditPanel && onUpdateExamSet && (
          <div className="lg:col-span-5 sticky top-20">
            <PreviewEditPanel
              examSet={examSet}
              onUpdateExamSet={onUpdateExamSet}
              candidateDetails={candidateDetails}
              onUpdateCandidate={onUpdateCandidate}
              settings={settings}
              onUpdateSettings={() => {}}
              lang={lang}
              onClose={() => setShowEditPanel(false)}
            />
          </div>
        )}
      </div>

      {/* MODALS */}
      <RedemittelVaultModal
        isOpen={isRedemittelOpen}
        onClose={() => setIsRedemittelOpen(false)}
        lang={lang}
        onInsertPhrase={handleInsertPhraseIntoEmail}
      />

      <GrammarChecklistModal
        isOpen={isGrammarCheckOpen}
        onClose={() => setIsGrammarCheckOpen(false)}
        lang={lang}
        answers={safeAnswers}
      />

      <SideBySideCompareModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        examSet={examSet}
        answers={safeAnswers}
        lang={lang}
      />
    </div>
  );
};
