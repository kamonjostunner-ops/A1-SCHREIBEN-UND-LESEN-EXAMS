import React, { useState, useRef, useEffect } from 'react';
import { CandidateAnswers, CandidateDetails, ExamSet, Language } from '../../types/schreibenExam';
import { getTranslation } from '../../data/schreiben/translations';
import { exportElementToPdf, triggerBrowserPrint, PdfExportType } from '../../utils/schreiben/pdfGenerator';
import {
  exportCandidateEssayTranscript,
  exportSingleTaskText,
  exportModelAnswersTranscript,
  exportPortfolioBackupJson,
  parseAndValidatePortfolioBackup,
  downloadBlob,
  countFilledFormFields,
  countWords,
} from '../../utils/schreiben/fileDownloader';
import {
  Download,
  Printer,
  FileText,
  CheckCircle2,
  BookOpen,
  Award,
  Layers,
  Sparkles,
  ClipboardCopy,
  Upload,
  Database,
  FileCheck,
  Check,
  AlertCircle,
  ExternalLink,
  Archive,
  FolderArchive,
} from 'lucide-react';
import { exportSchreibenBatchZip, exportSingleSchreibenExamZip, BatchExportType } from '../../utils/schreiben/batchZipExport';
import { exportSchreibenExamToDocx, exportSchreibenModelAnswersToDocx } from '../../utils/schreiben/docxExport';

interface DownloadHubViewProps {
  examSet: ExamSet;
  allSets: ExamSet[];
  candidate: CandidateDetails;
  answers?: CandidateAnswers;
  allAnswers?: Record<number, CandidateAnswers>;
  onRestoreBackup?: (data: { candidate?: CandidateDetails; answers: Record<number, CandidateAnswers> }) => void;
  lang: Language;
  onOpenModal: () => void;
  onSelectSet?: (setId: number) => void;
}

export type DownloadTab = 'catalog' | 'active' | 'batch' | 'text' | 'backup';

const serializeFormAnswers = (set: ExamSet, ans?: CandidateAnswers): string => {
  return set.tasks.teil1.fields
    .map((f) => `(${f.number}) ${f.label}: ${ans?.teil1Form?.[f.number]?.trim() || '—'}`)
    .join('\n');
};

export const DownloadHubView: React.FC<DownloadHubViewProps> = ({
  examSet,
  allSets,
  candidate,
  answers,
  allAnswers = {},
  onRestoreBackup,
  lang,
  onOpenModal,
  onSelectSet,
}) => {
  const t = getTranslation(lang);
  const isDe = lang === 'de';

  const [activeTab, setActiveTab] = useState<DownloadTab>('catalog');
  const [selectedSetId, setSelectedSetId] = useState<number>(examSet.id);

  useEffect(() => {
    setSelectedSetId(examSet.id);
  }, [examSet.id]);

  const currentSet = allSets.find((s) => s.id === selectedSetId) || examSet;

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingLabel, setGeneratingLabel] = useState('');
  const [batchProgress, setBatchProgress] = useState<{ current: number; total: number; statusText: string } | null>(null);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);
  const [restoreStatus, setRestoreStatus] = useState<{ success?: boolean; message?: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const safeAnswers: CandidateAnswers = answers || { teil1Form: {}, teil2Text: '' };
  const teil1Filled = countFilledFormFields(safeAnswers.teil1Form);
  const teil2Words = countWords(safeAnswers.teil2Text);
  const answeredCount = (teil1Filled > 0 ? 1 : 0) + (teil2Words > 0 ? 1 : 0);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopyFeedback(label);
      setTimeout(() => setCopyFeedback(null), 2500);
    });
  };

  const handleSelectSet = (id: number) => {
    setSelectedSetId(id);
    if (onSelectSet) onSelectSet(id);
  };

  const handleDownloadSpecificSetPdf = async (targetSet: ExamSet, format: PdfExportType, titleLabel: string) => {
    setIsGenerating(true);
    setGeneratingLabel(titleLabel);
    try {
      const targetAnswers = allAnswers[targetSet.id] || (targetSet.id === examSet.id ? safeAnswers : undefined);
      await exportElementToPdf(format, targetSet, candidate, allSets, 'de', undefined, targetAnswers);
    } catch (err) {
      console.error('PDF export failed:', err);
    } finally {
      setIsGenerating(false);
      setGeneratingLabel('');
    }
  };

  const handleDownloadSpecificSetDocx = async (targetSet: ExamSet, scope: 'exam' | 'models') => {
    setIsGenerating(true);
    setGeneratingLabel(scope === 'models' ? `Word Musterlösung Satz ${targetSet.id}` : `Word Aufgabenheft Satz ${targetSet.id}`);
    try {
      if (scope === 'models') {
        const blob = await exportSchreibenModelAnswersToDocx(targetSet);
        downloadBlob(blob, `Goethe_A1_Schreiben_${targetSet.code}_Musterloesungen.docx`);
      } else {
        const blob = await exportSchreibenExamToDocx(targetSet, candidate);
        downloadBlob(blob, `Goethe_A1_Schreiben_${targetSet.code}_Aufgabenheft.docx`);
      }
    } catch (err) {
      console.error('DOCX download failed:', err);
    } finally {
      setIsGenerating(false);
      setGeneratingLabel('');
    }
  };

  const handleDownloadSpecificSetZip = async (targetSet: ExamSet) => {
    setIsGenerating(true);
    setGeneratingLabel(`Komplett-ZIP Satz ${targetSet.id}`);
    try {
      const blob = await exportSingleSchreibenExamZip(targetSet, candidate, (percent, statusText) => {
        setBatchProgress({ current: percent, total: 100, statusText });
      });
      downloadBlob(blob, `Goethe_A1_Schreiben_Satz_${String(targetSet.id).padStart(2, '0')}_Komplett.zip`);
    } catch (err) {
      console.error('Single exam ZIP failed:', err);
    } finally {
      setIsGenerating(false);
      setGeneratingLabel('');
      setBatchProgress(null);
    }
  };

  const handleDownloadPdf = async (format: PdfExportType, titleLabel: string) => {
    setIsGenerating(true);
    setGeneratingLabel(titleLabel);
    try {
      const targetAnswers = allAnswers[currentSet.id] || (currentSet.id === examSet.id ? safeAnswers : undefined);
      await exportElementToPdf(format, currentSet, candidate, allSets, 'de', undefined, targetAnswers);
    } catch (err) {
      console.error('PDF export failed:', err);
    } finally {
      setIsGenerating(false);
      setGeneratingLabel('');
    }
  };

  const handleDownloadBatchZip = async (type: BatchExportType, titleLabel: string) => {
    setIsGenerating(true);
    setGeneratingLabel(titleLabel);
    try {
      await exportSchreibenBatchZip(allSets, {
        type,
        candidate,
        onProgress: (current, total, statusText) => {
          setBatchProgress({ current, total, statusText });
        },
      });
    } catch (err) {
      console.error('Batch download failed:', err);
    } finally {
      setIsGenerating(false);
      setGeneratingLabel('');
      setBatchProgress(null);
    }
  };

  const handleRestoreFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const parsed = parseAndValidatePortfolioBackup(content);
      if (parsed) {
        if (onRestoreBackup) {
          onRestoreBackup({
            candidate: parsed.candidate,
            answers: parsed.answers,
          });
        }
        setRestoreStatus({
          success: true,
          message: isDe
            ? `Erfolgreich wiederhergestellt! ${Object.keys(parsed.answers).length} Prüfungssätze geladen.`
            : `Successfully restored! ${Object.keys(parsed.answers).length} exam sets loaded.`,
        });
      } else {
        setRestoreStatus({
          success: false,
          message: isDe ? 'Fehler: Ungültiges Dateiformat.' : 'Error: Invalid JSON format.',
        });
      }
      setTimeout(() => setRestoreStatus(null), 4000);
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const serializedForm = serializeFormAnswers(examSet, safeAnswers);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 text-white rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-emerald-500/10 skew-x-12 pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded bg-emerald-500 text-slate-950 text-xs font-black uppercase tracking-wider">
                DOWNLOAD A1
              </span>
              <span className="text-xs text-slate-300 font-mono">
                {isDe ? 'Goethe Start Deutsch 1 / telc A1 Unterlagen' : 'Goethe Start Deutsch 1 / telc A1 Export Center'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {isDe ? 'Download-Center & Dokumenten-Export' : 'Download Center & Document Export'}
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              {isDe
                ? 'Laden Sie offizielle Aufgabenhefte, Ihre Formular- & E-Mail-Antwortbögen, das 2-seitige Kandidaten-Dossier, Word-Dateien und Portfolio-Backups herunter.'
                : 'Download official A1 question booklets, your form & email answer sheets, 2-page Candidate Assessment Dossier, Word files, and portfolio backups.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <button
              onClick={() => triggerBrowserPrint()}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold transition-all cursor-pointer backdrop-blur-xs"
            >
              <Printer className="w-4 h-4" />
              <span>{t.printPaper}</span>
            </button>
            <button
              onClick={onOpenModal}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold transition-all cursor-pointer shadow-lg hover:shadow-emerald-500/30"
            >
              <ExternalLink className="w-4 h-4" />
              <span>{isDe ? 'Schnell-Exportfenster' : 'Quick Export Dialog'}</span>
            </button>
          </div>
        </div>

        {/* Status Bar */}
        <div className="mt-6 pt-4 border-t border-white/15 flex flex-wrap items-center gap-4 text-xs text-slate-300">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">{isDe ? 'Aktiver Satz:' : 'Active Set:'}</span>
            <span className="font-bold text-white bg-white/10 px-2 py-0.5 rounded">
              {isDe ? 'Satz' : 'Set'} {examSet.id}: {examSet.title[lang]}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">{isDe ? 'Kandidat:' : 'Candidate:'}</span>
            <span className="font-semibold text-white">
              {candidate.lastName || candidate.firstName
                ? `${candidate.lastName}, ${candidate.firstName}`
                : isDe ? 'Musterkandidat' : 'Sample Candidate'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 ml-auto tabular-nums">
            <span className="text-slate-400">{isDe ? 'Bearbeitete Teile:' : 'Completed Parts:'}</span>
            <span
              className={`px-2 py-0.5 rounded font-mono font-bold ${
                answeredCount === 2 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-white/10 text-slate-200'
              }`}
            >
              {answeredCount}/2 ({teil1Filled}/5 · {teil2Words} W.) {answeredCount === 2 && '✓'}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Navigation Tabs */}
      <div className="flex flex-wrap border-b border-slate-200 bg-white rounded-xl p-1.5 shadow-xs gap-1.5">
        <button
          onClick={() => setActiveTab('catalog')}
          className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'catalog'
              ? 'bg-slate-900 text-white shadow-xs font-extrabold'
              : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Layers className="w-4 h-4 text-emerald-400" />
          <span>{isDe ? '10 Einzelprüfungen' : '10 Individual Exams'}</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-bold">1–10</span>
        </button>

        <button
          onClick={() => setActiveTab('batch')}
          className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'batch'
              ? 'bg-amber-500 text-slate-950 shadow-xs font-extrabold'
              : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Archive className="w-4 h-4 text-slate-950" />
          <span>{isDe ? '10 Sätze Batch-ZIP' : '10 Sets Batch ZIP'}</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-950 text-amber-400 font-black uppercase">ZIP</span>
        </button>

        <button
          onClick={() => setActiveTab('active')}
          className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'active'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <FileText className="w-4 h-4 text-rose-500" />
          <span>{isDe ? 'Aktiver Satz im Detail' : 'Active Set Details'}</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-700">Satz {currentSet.id}</span>
        </button>

        <button
          onClick={() => setActiveTab('text')}
          className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'text'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <BookOpen className="w-4 h-4 text-blue-500" />
          <span>{isDe ? 'Text & Transkripte' : 'Text & Transcripts'}</span>
        </button>

        <button
          onClick={() => setActiveTab('backup')}
          className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'backup'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Database className="w-4 h-4 text-slate-500" />
          <span>{isDe ? 'JSON-Sicherung' : 'JSON Backup'}</span>
        </button>
      </div>

      {/* Live Progress */}
      {batchProgress && (
        <div className="bg-amber-500/10 border-2 border-amber-500/40 p-4 rounded-xl space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-amber-950">
            <span className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-amber-600 border-t-transparent rounded-full animate-spin" />
              {batchProgress.statusText}
            </span>
            <span className="font-mono text-sm tabular-nums">{Math.round((batchProgress.current / batchProgress.total) * 100)}%</span>
          </div>
          <div className="w-full bg-amber-200/60 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-amber-600 h-2.5 rounded-full transition-all duration-150"
              style={{ width: `${Math.round((batchProgress.current / batchProgress.total) * 100)}%` }}
            />
          </div>
        </div>
      )}

      {isGenerating && !batchProgress && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 p-4 rounded-xl flex items-center gap-3 animate-pulse shadow-sm">
          <div className="w-5 h-5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
          <div>
            <div className="font-bold text-sm">{isDe ? 'Dokument wird generiert...' : 'Generating document...'}</div>
            <div className="text-xs text-emerald-700">{generatingLabel}</div>
          </div>
        </div>
      )}

      {copyFeedback && (
        <div className="bg-slate-900 text-white p-3 rounded-xl flex items-center justify-between text-xs font-medium shadow-lg">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400" />
            <span>{isDe ? `"${copyFeedback}" in die Zwischenablage kopiert!` : `Copied "${copyFeedback}" to clipboard!`}</span>
          </div>
        </div>
      )}

      {restoreStatus && (
        <div
          className={`p-4 rounded-xl flex items-center gap-3 text-xs font-medium border ${
            restoreStatus.success ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-red-50 border-red-300 text-red-900'
          }`}
        >
          {restoreStatus.success ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-red-600" />}
          <span>{restoreStatus.message}</span>
        </div>
      )}

      {/* TAB 0: 10 INDIVIDUAL EXAM CARDS */}
      {activeTab === 'catalog' && (
        <div className="space-y-5">
          <div className="bg-slate-900 text-white p-4 sm:p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-emerald-500 text-slate-950 text-[10px] font-black uppercase">
                  10 A1 PRÜFUNGSSÄTZE
                </span>
                <span className="text-xs text-slate-300 font-medium">
                  {isDe ? 'Jeder Satz einzeln als PDF, Word (.docx) oder ZIP' : 'Each set individually as PDF, Word (.docx), or ZIP'}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-black">
                {isDe ? 'Einzelne A1-Prüfungen herunterladen (Satz 1 bis 10)' : 'Download Individual A1 Exams (Sets 1 to 10)'}
              </h2>
              <p className="text-xs text-slate-400 max-w-2xl">
                {isDe
                  ? 'Wählen Sie einen Prüfungssatz aus, um direkt das A1-Aufgabenheft, Word-Dokument (.docx), Blanko-Formularbogen oder die Musterlösung (15/15 Rohpunkte) herunterzuladen.'
                  : 'Select an exam set to download the official A1 question booklet, Word document (.docx), blank answer sheet, or full-score model answers.'}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setActiveTab('batch')}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-md transition-colors"
              >
                <Archive className="w-4 h-4 text-slate-950" />
                <span>{isDe ? 'Alle 10 als Batch-ZIP' : 'All 10 as Batch ZIP'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {allSets.map((set) => {
              const isCurrent = set.id === currentSet.id;
              const setAns = allAnswers[set.id];
              const sFilled = countFilledFormFields(setAns?.teil1Form);
              const sWords = countWords(setAns?.teil2Text);
              const sAnswered = (sFilled > 0 ? 1 : 0) + (sWords > 0 ? 1 : 0);

              return (
                <div
                  key={set.id}
                  className={`bg-white rounded-xl border-2 transition-all p-5 flex flex-col justify-between shadow-xs hover:shadow-md ${
                    isCurrent ? 'border-emerald-500 ring-2 ring-emerald-500/20' : 'border-slate-200'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-slate-900 text-white">
                            {set.code}
                          </span>
                          <span className="text-xs font-bold text-slate-500">
                            {isDe ? `Satz ${set.id} von 10` : `Set ${set.id} of 10`}
                          </span>
                          {isCurrent && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300">
                              {isDe ? 'Aktiv' : 'Active'}
                            </span>
                          )}
                        </div>
                        <h3 className="font-extrabold text-base text-slate-900 pt-1">{set.title[lang]}</h3>
                      </div>

                      {sAnswered > 0 && (
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold border border-blue-200 shrink-0 tabular-nums">
                          {sAnswered}/2 {isDe ? 'Teile' : 'parts'}
                        </span>
                      )}
                    </div>

                    <div className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-700">Teil 1:</span>
                        <span className="text-slate-500 truncate max-w-[260px]">{set.tasks.teil1.formTitle} (5 Felder)</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-700">Teil 2:</span>
                        <span className="text-slate-500 truncate max-w-[260px]">
                          E-Mail an {set.tasks.teil2.recipient} (~30 W.)
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleDownloadSpecificSetPdf(set, 'current-exam', `Aufgabenheft ${set.code} (PDF)`)}
                        disabled={isGenerating}
                        className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold cursor-pointer transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5 text-rose-400" />
                        <span>PDF Heft</span>
                      </button>

                      <button
                        onClick={() => handleDownloadSpecificSetDocx(set, 'exam')}
                        disabled={isGenerating}
                        className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer transition-colors"
                      >
                        <FolderArchive className="w-3.5 h-3.5 text-white" />
                        <span>Word .docx</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        onClick={() => handleDownloadSpecificSetPdf(set, 'answer-sheet-blank', `Blanko-Bogen ${set.code}`)}
                        disabled={isGenerating}
                        className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-semibold cursor-pointer border border-slate-200"
                      >
                        <FileCheck className="w-3 h-3 text-emerald-600" />
                        <span>Blanko</span>
                      </button>

                      <button
                        onClick={() => handleDownloadSpecificSetPdf(set, 'current-answers', `Musterlösung ${set.code}`)}
                        disabled={isGenerating}
                        className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 text-[11px] font-semibold cursor-pointer border border-amber-200"
                      >
                        <Sparkles className="w-3 h-3 text-amber-600" />
                        <span>Muster-PDF</span>
                      </button>

                      <button
                        onClick={() => handleDownloadSpecificSetZip(set)}
                        disabled={isGenerating}
                        className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-[11px] font-bold cursor-pointer border border-emerald-200"
                      >
                        <Archive className="w-3 h-3 text-emerald-700" />
                        <span>Satz-ZIP</span>
                      </button>
                    </div>

                    {!isCurrent && onSelectSet && (
                      <button
                        onClick={() => handleSelectSet(set.id)}
                        className="w-full text-center py-1 text-[11px] font-bold text-slate-500 hover:text-emerald-700 transition-colors cursor-pointer"
                      >
                        {isDe ? '→ Diesen Satz in der Schreibansicht aktivieren' : '→ Activate this set in writing mode'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 1: BATCH ZIP EXPORT */}
      {activeTab === 'batch' && (
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-amber-500/10 via-amber-50 to-orange-50 border-2 border-amber-400 rounded-2xl p-6 sm:p-7 shadow-md relative overflow-hidden">
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-amber-500 text-slate-950 text-[11px] font-black uppercase tracking-wider">
                    {isDe ? 'KOMPLETT-ARCHIV' : 'MASTER ARCHIVE'}
                  </span>
                  <span className="text-xs text-amber-900 font-bold">
                    {isDe ? 'Alle 10 A1-Prüfungssätze auf 1 Klick' : 'All 10 A1 Exam Sets with 1 Click'}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-950">
                  {isDe ? 'Komplettpaket: Alle 10 Sätze (50+ Dateien)' : 'Master Bundle: All 10 Sets (50+ Files)'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {isDe
                    ? 'Enthält alle 10 Aufgabenhefte (je 3 S. A4), alle 10 Blanko-Antwortbögen (je 2 S. A4), alle 10 Musterlösungen (15/15 Rohpunkte), 10 bearbeitbare Word-Dateien (.docx), TXT-Übersichten, Gesamt-Kompendium & offizielles A1-Bewertungsraster.'
                    : 'Includes all 10 question booklets (3 p. each), 10 blank answer sheets (2 p. each), 10 model answers, 10 Word (.docx) files, TXT digests, master handbook, and official A1 scoring rubric.'}
                </p>
              </div>

              <div className="shrink-0 flex flex-col gap-2 items-stretch sm:items-end">
                <button
                  onClick={() => handleDownloadBatchZip('complete-all', 'Komplettpaket: Alle 10 A1-Sätze (ZIP)')}
                  disabled={isGenerating}
                  className="flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 text-sm font-black transition-all cursor-pointer shadow-lg"
                >
                  <Archive className="w-5 h-5 text-slate-950" />
                  <span>{isDe ? 'Komplettpaket ZIP laden' : 'Download Master ZIP'}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {[
              {
                type: 'exam-pdfs-only' as BatchExportType,
                badge: '10 PDFs',
                titleDe: '10 Aufgabenhefte',
                titleEn: '10 Exam Booklets',
                descDe: 'Je 3 Seiten DIN A4 mit Deckblatt, Teil 1 (Formular) und Teil 2 (E-Mail).',
                descEn: '3 DIN A4 pages each with cover, Part 1 (Form), and Part 2 (Email).',
                btnDe: '10 Hefte ZIP',
                btnEn: '10 Booklets ZIP',
                btnClass: 'bg-slate-900 hover:bg-slate-800 text-white',
              },
              {
                type: 'answer-sheets-only' as BatchExportType,
                badge: '10 PDFs',
                titleDe: '10 Blanko-Bögen',
                titleEn: '10 Blank Sheets',
                descDe: 'Offizielle 2-seitige Blanko-Antwortbögen mit Formular & Schreiblinien.',
                descEn: 'Official 2-page blank answer sheets with form & ruled lines.',
                btnDe: '10 Bögen ZIP',
                btnEn: '10 Sheets ZIP',
                btnClass: 'bg-slate-900 hover:bg-slate-800 text-white',
              },
              {
                type: 'model-answers-only' as BatchExportType,
                badge: '10 PDFs',
                titleDe: '10 Musterlösungen',
                titleEn: '10 Model Answers',
                descDe: 'Alle 10 A1-Musterlösungen (15/15 Rohp.) inkl. EN-Übersetzung & Tipps.',
                descEn: 'All 10 A1 model solutions (15/15 marks) with EN translations & tips.',
                btnDe: '10 Lösungen ZIP',
                btnEn: '10 Models ZIP',
                btnClass: 'bg-slate-900 hover:bg-slate-800 text-white',
              },
              {
                type: 'docx-only' as BatchExportType,
                badge: '10 DOCX',
                titleDe: '10 Word-Hefte (.docx)',
                titleEn: '10 Word Booklets',
                descDe: 'Voll editierbare Microsoft Word Dateien aller 10 A1-Prüfungssätze.',
                descEn: 'Fully editable Microsoft Word (.docx) files for all 10 A1 exam sets.',
                btnDe: '10 Word ZIP',
                btnEn: '10 Exam DOCX',
                btnClass: 'bg-blue-600 hover:bg-blue-700 text-white',
              },
              {
                type: 'model-docx-only' as BatchExportType,
                badge: '10 DOCX',
                titleDe: '10 Word-Lösungen',
                titleEn: '10 Model DOCX',
                descDe: 'Alle 10 Musterlösungen als bearbeitbare Word-Dokumente.',
                descEn: 'All 10 A1 model answers as editable Word documents.',
                btnDe: '10 Modell-DOCX',
                btnEn: '10 Model DOCX',
                btnClass: 'bg-teal-600 hover:bg-teal-700 text-white',
              },
            ].map((card) => (
              <div key={card.type} className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                      {card.badge}
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-slate-900">{isDe ? card.titleDe : card.titleEn}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{isDe ? card.descDe : card.descEn}</p>
                </div>
                <button
                  onClick={() => handleDownloadBatchZip(card.type, isDe ? card.titleDe : card.titleEn)}
                  disabled={isGenerating}
                  className={`mt-4 w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg disabled:opacity-50 text-xs font-bold transition-all cursor-pointer shadow-xs ${card.btnClass}`}
                >
                  <Download className="w-4 h-4" />
                  <span>{isDe ? card.btnDe : card.btnEn}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: ACTIVE SET DETAILED EXPORT */}
      {activeTab === 'active' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">
                {isDe ? 'Aktiven Prüfungssatz wechseln:' : 'Switch Active Exam Set:'}
              </span>
              <span className="text-[11px] font-mono text-slate-500">
                {isDe ? `Satz ${currentSet.id} aktiv: ${currentSet.title[lang]}` : `Set ${currentSet.id} active`}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {allSets.map((s) => (
                <button
                  key={s.id}
                  onClick={() => handleSelectSet(s.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    s.id === currentSet.id ? 'bg-slate-900 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {s.code}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Candidate Dossier */}
            <div className="bg-white border-2 border-emerald-500 rounded-xl p-5 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 text-emerald-700 mb-2">
                  <FileCheck className="w-5 h-5 shrink-0" />
                  <h3 className="font-bold text-sm text-slate-900">{t.downloadDossierTitle}</h3>
                </div>
                <p className="text-xs text-slate-600 mb-3 leading-relaxed">{t.downloadDossierDesc}</p>
                <div className="text-[11px] font-mono text-emerald-700 bg-emerald-50 p-2 rounded border border-emerald-100 mb-4">
                  {isDe ? '2 Seiten A4 · Bewertungsbereit' : '2 Pages A4 · Ready for grading'}
                </div>
              </div>
              <button
                disabled={isGenerating}
                onClick={() => handleDownloadPdf('candidate-dossier', `Kandidaten-Dossier Satz ${currentSet.id}`)}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isDe ? 'Dossier als PDF laden' : 'Download Dossier PDF'}</span>
              </button>
            </div>

            {/* Question Booklet */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 text-slate-800 mb-2">
                  <FileText className="w-5 h-5 shrink-0 text-slate-700" />
                  <h3 className="font-bold text-sm text-slate-900">
                    {isDe ? `Aufgabenheft (Satz ${currentSet.id})` : `Question Booklet (Set ${currentSet.id})`}
                  </h3>
                </div>
                <p className="text-xs text-slate-600 mb-3 leading-relaxed">
                  {isDe
                    ? 'Vollständiges A1-Aufgabenheft (3 S. A4) mit Deckblatt, Teil 1 (Formular) und Teil 2 (E-Mail).'
                    : 'Complete A1 question booklet (3 p. A4) with cover, Part 1 (Form), and Part 2 (Email).'}
                </p>
              </div>
              <div className="space-y-2">
                <button
                  disabled={isGenerating}
                  onClick={() => handleDownloadPdf('current-exam', `Aufgabenheft Satz ${currentSet.id}`)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-rose-400" />
                  <span>{isDe ? 'Aufgabenheft als PDF' : 'Question Booklet (PDF)'}</span>
                </button>
                <button
                  disabled={isGenerating}
                  onClick={() => handleDownloadSpecificSetDocx(currentSet, 'exam')}
                  className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs cursor-pointer"
                >
                  <FolderArchive className="w-3.5 h-3.5 text-white" />
                  <span>{isDe ? 'Aufgabenheft als Word (.docx)' : 'Download Word (.docx)'}</span>
                </button>
              </div>
            </div>

            {/* Filled Answer Sheet */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 text-slate-800 mb-2">
                  <Layers className="w-5 h-5 shrink-0 text-indigo-600" />
                  <h3 className="font-bold text-sm text-slate-900">
                    {isDe ? `Antwortbogen (Ausgefüllt · Satz ${currentSet.id})` : `Answer Sheet (Filled · Set ${currentSet.id})`}
                  </h3>
                </div>
                <p className="text-xs text-slate-600 mb-3 leading-relaxed">
                  {isDe
                    ? 'Offizieller 2-seitiger A1-Antwortbogen mit Formularfeldern 1–5, E-Mail-Schreibfeld & Prüfertabelle.'
                    : 'Official 2-page A1 answer sheet with form fields 1–5, email grid & examiner table.'}
                </p>
                <div className="text-[11px] font-mono text-slate-600 bg-slate-50 p-2 rounded border border-slate-100 mb-4 tabular-nums">
                  {isDe ? `Status: ${answeredCount}/2 Teile ausgefüllt` : `Status: ${answeredCount}/2 parts filled`}
                </div>
              </div>
              <button
                disabled={isGenerating}
                onClick={() => handleDownloadPdf('answer-sheet', `Antwortbogen Satz ${currentSet.id}`)}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isDe ? 'Ausgefüllten Bogen laden' : 'Download Filled Sheet'}</span>
              </button>
            </div>

            {/* Blank Answer Sheet */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 text-slate-800 mb-2">
                  <Layers className="w-5 h-5 shrink-0 text-slate-600" />
                  <h3 className="font-bold text-sm text-slate-900">
                    {isDe ? 'Antwortbogen (Blanko / Druck)' : 'Answer Sheet (Blank for Print)'}
                  </h3>
                </div>
                <p className="text-xs text-slate-600 mb-3 leading-relaxed">
                  {isDe
                    ? 'Leerer A1-Antwortbogen (2 S. A4) zum Ausdrucken für handschriftliches Prüfungstraining.'
                    : 'Empty 2-page A1 answer sheet for printing and pen-and-paper practice.'}
                </p>
              </div>
              <button
                disabled={isGenerating}
                onClick={() => handleDownloadPdf('answer-sheet-blank', 'Blanko-Antwortbogen')}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isDe ? 'Blanko-Bogen laden' : 'Download Blank Sheet'}</span>
              </button>
            </div>

            {/* Model Answers */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 text-amber-700 mb-2">
                  <Sparkles className="w-5 h-5 shrink-0" />
                  <h3 className="font-bold text-sm text-slate-900">
                    {isDe ? `Musterlösungen (Satz ${currentSet.id})` : `Model Answers (Set ${currentSet.id})`}
                  </h3>
                </div>
                <p className="text-xs text-slate-600 mb-3 leading-relaxed">
                  {isDe
                    ? 'A1-Musterlösungen (15/15 Rohpunkte → 25 P.) mit englischer Übersetzung, Analyse & Tipps.'
                    : 'A1 model solutions (15/15 base marks → 25 pts) with EN translation, analysis & tips.'}
                </p>
              </div>
              <div className="space-y-2">
                <button
                  disabled={isGenerating}
                  onClick={() => handleDownloadPdf('current-answers', `Musterlösung Satz ${currentSet.id}`)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isDe ? 'Musterlösung als PDF' : 'Model Answers (PDF)'}</span>
                </button>
                <button
                  disabled={isGenerating}
                  onClick={() => handleDownloadSpecificSetDocx(currentSet, 'models')}
                  className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs cursor-pointer"
                >
                  <FolderArchive className="w-3.5 h-3.5 text-white" />
                  <span>{isDe ? 'Musterlösung als Word (.docx)' : 'Model Answers (.docx)'}</span>
                </button>
              </div>
            </div>

            {/* Complete 10-Set Compendium */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 text-purple-700 mb-2">
                  <Award className="w-5 h-5 shrink-0" />
                  <h3 className="font-bold text-sm text-slate-900">
                    {isDe ? 'Gesamtwerk: Alle 10 A1-Sätze' : 'Complete 10-Set Compendium'}
                  </h3>
                </div>
                <p className="text-xs text-slate-600 mb-3 leading-relaxed">
                  {isDe
                    ? 'Alle 10 A1-Prüfungssätze (20 Aufgaben: 10 Formulare + 10 E-Mails) als PDF-Kompendium.'
                    : 'Master handbook covering all 10 A1 exam sets (20 tasks: 10 forms + 10 emails).'}
                </p>
              </div>
              <button
                disabled={isGenerating}
                onClick={() => handleDownloadPdf('all-sets', 'Gesamtkompendium A1 (10 Sätze)')}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isDe ? '10-Sätze-Kompendium laden' : 'Download 10-Set Compendium'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: TEXT & MARKDOWN */}
      {activeTab === 'text' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-1">
              {isDe ? 'Text- & Markdown-Exporte (.txt / .md)' : 'Text & Markdown Exports (.txt / .md)'}
            </h3>
            <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
              {isDe
                ? 'Exportieren Sie Ihre Formular-Einträge (Teil 1) und Ihre E-Mail (Teil 2) als saubere Text- oder Markdown-Datei.'
                : 'Export your Part 1 form entries and Part 2 email as clean plain text (.txt) or Markdown (.md).'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Full Transcript */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between md:col-span-2">
              <div>
                <h4 className="font-bold text-sm text-slate-900 mb-1">
                  {isDe ? 'Vollständiges A1-Transkript (Teil 1 & Teil 2)' : 'Full A1 Candidate Transcript (Part 1 & Part 2)'}
                </h4>
                <p className="text-xs text-slate-600 mb-3">
                  {isDe
                    ? 'Enthält alle 5 Formularfelder sowie Ihren E-Mail-Entwurf samt Wortzählung und Kandidatendaten.'
                    : 'Includes all 5 form entries plus your short email draft, word count, and candidate details.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200">
                <button
                  onClick={() => exportCandidateEssayTranscript(examSet, candidate, safeAnswers, lang, 'txt')}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs cursor-pointer shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isDe ? 'Transkript .txt' : 'Transcript .txt'}</span>
                </button>
                <button
                  onClick={() => exportCandidateEssayTranscript(examSet, candidate, safeAnswers, lang, 'md')}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs cursor-pointer shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isDe ? 'Markdown .md' : 'Markdown .md'}</span>
                </button>
              </div>
            </div>

            {/* Individual Task 1 (Formular) */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-bold text-sm text-slate-900">Teil 1: {examSet.tasks.teil1.formTitle}</h4>
                  <span className="text-[11px] font-mono text-slate-500 tabular-nums">{teil1Filled}/5 Felder</span>
                </div>
                <p className="text-xs text-slate-600 mb-3">{examSet.tasks.teil1.scenario.slice(0, 95)}...</p>
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-slate-200">
                <button
                  onClick={() => exportSingleTaskText(1, examSet, serializedForm, candidate, lang)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isDe ? 'Teil 1 herunterladen' : 'Download Part 1'}</span>
                </button>
                <button
                  onClick={() => handleCopy(serializedForm, 'Teil 1 Formular')}
                  className="p-1.5 rounded-lg bg-white hover:bg-slate-200 text-slate-700 border border-slate-200 cursor-pointer"
                  title={isDe ? 'Text kopieren' : 'Copy text'}
                >
                  <ClipboardCopy className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Individual Task 2 (Email) */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-bold text-sm text-slate-900">Teil 2: {t.teil2Title}</h4>
                  <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                    {teil2Words} {t.words}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mb-3">{examSet.tasks.teil2.scenario.slice(0, 95)}...</p>
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-slate-200">
                <button
                  onClick={() => exportSingleTaskText(2, examSet, safeAnswers.teil2Text, candidate, lang)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isDe ? 'Teil 2 herunterladen' : 'Download Part 2'}</span>
                </button>
                <button
                  onClick={() => handleCopy(safeAnswers.teil2Text, 'Teil 2 E-Mail')}
                  className="p-1.5 rounded-lg bg-white hover:bg-slate-200 text-slate-700 border border-slate-200 cursor-pointer"
                  title={isDe ? 'Text kopieren' : 'Copy text'}
                >
                  <ClipboardCopy className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Model Answers Plaintext */}
            <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/60 md:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h4 className="font-bold text-sm text-amber-950 mb-1">
                  {isDe ? `Musterlösungen Textdatei (Satz ${examSet.id})` : `Model Answers Plaintext (Set ${examSet.id})`}
                </h4>
                <p className="text-xs text-amber-800">
                  {isDe
                    ? 'A1-Musterlösungen für Teil 1 (Formular) und Teil 2 (E-Mail) als lesbare Textdatei.'
                    : 'Complete A1 model solutions for Part 1 (Form) and Part 2 (Email) as plain text.'}
                </p>
              </div>
              <button
                onClick={() => exportModelAnswersTranscript(examSet, lang)}
                className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs cursor-pointer shrink-0 shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isDe ? 'Musterlösung .txt' : 'Model Solutions .txt'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: JSON BACKUP */}
      {activeTab === 'backup' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-1">
              {isDe ? 'Portfolio-Sicherung & JSON-Backup' : 'Portfolio Backup & JSON Restore'}
            </h3>
            <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
              {isDe
                ? 'Sichern Sie alle ausgefüllten Formulare und E-Mails über alle 10 A1-Prüfungssätze sowie Ihre Kandidatendaten in einer JSON-Datei.'
                : 'Backup all form entries and short emails across all 10 A1 exam sets along with your candidate profile in a single JSON file.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center gap-2 text-slate-900 font-bold text-sm mb-2">
                  <Database className="w-4 h-4 text-emerald-600" />
                  <span>{isDe ? 'Sicherung herunterladen' : 'Download Backup File'}</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed mb-3">
                  {isDe
                    ? 'Exportiert den aktuellen Stand aller 10 A1-Sätze und Kandidatendaten als JSON-Datei.'
                    : 'Exports the full snapshot of candidate answers and profile across all 10 sets.'}
                </p>
                <div className="text-[11px] font-mono text-slate-600 bg-white p-2.5 rounded border border-slate-200">
                  Format: A1-Portfolio-Backup.json
                </div>
              </div>

              <button
                onClick={() => exportPortfolioBackupJson(allSets, candidate, allAnswers)}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer shadow-xs transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>{isDe ? 'JSON-Sicherung herunterladen' : 'Download JSON Backup'}</span>
              </button>
            </div>

            <div className="p-5 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center gap-2 text-slate-900 font-bold text-sm mb-2">
                  <Upload className="w-4 h-4 text-indigo-600" />
                  <span>{isDe ? 'Sicherung wiederherstellen' : 'Restore from Backup'}</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed mb-3">
                  {isDe
                    ? 'Laden Sie eine zuvor gespeicherte JSON-Datei hoch, um Ihre Eingaben wieder einzuspielen.'
                    : 'Upload a previously exported backup file to restore your written answers and profile.'}
                </p>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept=".json,application/json"
                  onChange={handleRestoreFile}
                  className="hidden"
                />
              </div>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer shadow-xs transition-colors"
              >
                <Upload className="w-4 h-4" />
                <span>{isDe ? 'JSON-Datei auswählen & wiederherstellen' : 'Select JSON File to Restore'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
