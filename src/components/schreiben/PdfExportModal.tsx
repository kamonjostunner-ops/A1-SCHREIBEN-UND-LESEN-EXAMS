import React, { useState, useRef } from 'react';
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
} from '../../utils/schreiben/fileDownloader';
import {
  exportSchreibenBatchZip,
  BatchExportType,
} from '../../utils/schreiben/batchZipExport';
import {
  exportSchreibenExamToDocx,
  exportSchreibenModelAnswersToDocx,
} from '../../utils/schreiben/docxExport';
import {
  X,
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
  Archive,
  FolderArchive,
  Package,
} from 'lucide-react';

interface PdfExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  examSet: ExamSet;
  allSets: ExamSet[];
  candidate: CandidateDetails;
  answers?: CandidateAnswers;
  allAnswers?: Record<number, CandidateAnswers>;
  onRestoreBackup?: (data: { candidate?: CandidateDetails; answers: Record<number, CandidateAnswers> }) => void;
  lang: Language;
}

type ExportTab = 'batch' | 'pdf' | 'docx' | 'text' | 'backup';
type TextFormatScope = 'all-tasks' | 'teil1' | 'teil2' | 'model-answers';

const formatFormLines = (examSet: ExamSet, form?: Record<number, string>): string => {
  return examSet.tasks.teil1.fields
    .map((f) => `(${f.number}) ${f.label}: ${form?.[f.number]?.trim() || '—'}`)
    .join('\n');
};

export const PdfExportModal: React.FC<PdfExportModalProps> = ({
  isOpen,
  onClose,
  examSet,
  allSets,
  candidate,
  answers,
  allAnswers = {},
  onRestoreBackup,
  lang,
}) => {
  const t = getTranslation(lang);
  const isDe = lang === 'de';

  const [activeTab, setActiveTab] = useState<ExportTab>('batch');
  const [selectedPdfFormat, setSelectedPdfFormat] = useState<PdfExportType>('current-exam');

  const [batchType, setBatchType] = useState<BatchExportType>('complete-all');
  const [batchProgress, setBatchProgress] = useState<{ current: number; total: number; statusText: string } | null>(null);
  const [docxScope, setDocxScope] = useState<'current-exam' | 'current-models' | 'all-10-docx'>('current-exam');

  const [textScope, setTextScope] = useState<TextFormatScope>('all-tasks');
  const [textFileExt, setTextFileExt] = useState<'txt' | 'md'>('txt');
  const [copySuccess, setCopySuccess] = useState<boolean>(false);

  const [isGenerating, setIsGenerating] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [restoreMessage, setRestoreMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const safeAnswers: CandidateAnswers = answers || { teil1Form: {}, teil2Text: '' };
  const hasCandidateAnswers =
    countFilledFormFields(safeAnswers.teil1Form) > 0 || Boolean(safeAnswers.teil2Text?.trim());
  const serializedForm = formatFormLines(examSet, safeAnswers.teil1Form);

  const getPreviewContent = (): string => {
    if (textScope === 'model-answers') {
      const modelForm = formatFormLines(examSet, examSet.modelAnswers.teil1.formValues);
      return (
        `${examSet.code}: ${examSet.title[lang]}\n\n` +
        `TEIL 1 (Formular · 5/5 Rohpunkte):\n${modelForm}\n\n` +
        `TEIL 2 (${examSet.modelAnswers.teil2.wordCount} Wörter · 10/10 Rohpunkte):\n${examSet.modelAnswers.teil2.text}`
      );
    }

    if (textScope === 'teil1') {
      return serializedForm;
    }

    if (textScope === 'teil2') {
      return safeAnswers.teil2Text?.trim() || (isDe ? '[Kein Text für Teil 2 eingegeben]' : '[No answer entered for Part 2]');
    }

    return (
      `KANDIDAT: ${candidate.lastName}, ${candidate.firstName} (PTN: ${candidate.ptnNumber})\n` +
      `SATZ ${examSet.id} (${examSet.code}): ${examSet.title[lang]}\n\n` +
      `--- TEIL 1 (FORMULAR) ---\n${serializedForm}\n\n` +
      `--- TEIL 2 (KURZE E-MAIL) ---\n${safeAnswers.teil2Text?.trim() || '[Kein Text]'}`
    );
  };

  const handleDownloadPdf = async () => {
    setIsGenerating(true);
    setDownloadSuccess(false);
    const isBlank = selectedPdfFormat === 'answer-sheet-blank';

    try {
      await exportElementToPdf(
        selectedPdfFormat,
        examSet,
        candidate,
        allSets,
        'de',
        (status) => setIsGenerating(status),
        safeAnswers,
        isBlank
      );

      setDownloadSuccess(true);
      setTimeout(() => {
        setDownloadSuccess(false);
        onClose();
      }, 1400);
    } catch (e) {
      console.error(e);
      triggerBrowserPrint();
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadBatch = async (customType?: BatchExportType) => {
    const targetType = customType || batchType;
    setIsGenerating(true);
    setDownloadSuccess(false);
    try {
      await exportSchreibenBatchZip(allSets, {
        type: targetType,
        candidate,
        onProgress: (current, total, statusText) => {
          setBatchProgress({ current, total, statusText });
        },
      });
      setDownloadSuccess(true);
      setTimeout(() => {
        setDownloadSuccess(false);
        onClose();
      }, 1500);
    } catch (e) {
      console.error('Batch download failed:', e);
    } finally {
      setIsGenerating(false);
      setBatchProgress(null);
    }
  };

  const handleDownloadDocx = async () => {
    setIsGenerating(true);
    setDownloadSuccess(false);
    try {
      if (docxScope === 'all-10-docx') {
        await exportSchreibenBatchZip(allSets, {
          type: 'docx-only',
          candidate,
          onProgress: (current, total, statusText) => {
            setBatchProgress({ current, total, statusText });
          },
        });
      } else if (docxScope === 'current-models') {
        const blob = await exportSchreibenModelAnswersToDocx(examSet);
        downloadBlob(blob, `Goethe_A1_Schreiben_${examSet.code}_Musterloesungen.docx`);
      } else {
        const blob = await exportSchreibenExamToDocx(examSet, candidate);
        downloadBlob(blob, `Goethe_A1_Schreiben_${examSet.code}.docx`);
      }
      setDownloadSuccess(true);
      setTimeout(() => {
        setDownloadSuccess(false);
        onClose();
      }, 1400);
    } catch (e) {
      console.error('DOCX download failed:', e);
    } finally {
      setIsGenerating(false);
      setBatchProgress(null);
    }
  };

  const handleDownloadText = () => {
    if (textScope === 'model-answers') {
      exportModelAnswersTranscript(examSet, lang, textFileExt);
    } else if (textScope === 'teil1') {
      exportSingleTaskText(1, examSet, serializedForm, candidate, lang, textFileExt);
    } else if (textScope === 'teil2') {
      exportSingleTaskText(2, examSet, safeAnswers.teil2Text || '', candidate, lang, textFileExt);
    } else {
      exportCandidateEssayTranscript(examSet, candidate, safeAnswers, lang, textFileExt);
    }

    setDownloadSuccess(true);
    setTimeout(() => {
      setDownloadSuccess(false);
      onClose();
    }, 1200);
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(getPreviewContent());
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (e) {
      console.warn('Copy failed', e);
    }
  };

  const handleDownloadJsonBackup = () => {
    exportPortfolioBackupJson(allSets, candidate, allAnswers);
    setDownloadSuccess(true);
    setTimeout(() => {
      setDownloadSuccess(false);
    }, 2000);
  };

  const handleFileRestoreChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const parsed = parseAndValidatePortfolioBackup(content);

      if (parsed && onRestoreBackup) {
        onRestoreBackup(parsed);
        setRestoreMessage({ type: 'success', text: t.restoreSuccess });
      } else {
        setRestoreMessage({ type: 'error', text: t.restoreError });
      }

      setTimeout(() => setRestoreMessage(null), 4000);
    };

    reader.readAsText(file);
    e.target.value = '';
  };

  const handlePrint = () => {
    onClose();
    setTimeout(() => {
      triggerBrowserPrint();
    }, 200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150 max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
              <Download className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900">{t.downloadCenterTitle}</h2>
              <p className="text-[11px] text-slate-500 font-mono">
                {examSet.code} · {examSet.title[lang]}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-100/70 px-4 pt-2 gap-1 text-xs overflow-x-auto">
          <button
            onClick={() => setActiveTab('batch')}
            className={`flex items-center gap-1.5 px-3.5 py-2 font-bold rounded-t-lg transition-all cursor-pointer border-t border-x shrink-0 ${
              activeTab === 'batch'
                ? 'bg-white text-amber-950 border-slate-200 shadow-2xs -mb-px'
                : 'text-slate-600 hover:text-slate-900 border-transparent hover:bg-slate-200/50'
            }`}
          >
            <Archive className="w-3.5 h-3.5 text-amber-500" />
            <span>{isDe ? '10 Sätze ZIP' : '10 Sets ZIP'}</span>
            <span className="text-[10px] font-bold bg-amber-500 text-slate-950 px-1.5 py-0.2 rounded-full uppercase">Batch</span>
          </button>

          <button
            onClick={() => setActiveTab('pdf')}
            className={`flex items-center gap-1.5 px-3.5 py-2 font-bold rounded-t-lg transition-all cursor-pointer border-t border-x shrink-0 ${
              activeTab === 'pdf'
                ? 'bg-white text-slate-900 border-slate-200 shadow-2xs -mb-px'
                : 'text-slate-600 hover:text-slate-900 border-transparent hover:bg-slate-200/50'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-rose-600" />
            <span>{t.downloadTabPdf}</span>
          </button>

          <button
            onClick={() => setActiveTab('docx')}
            className={`flex items-center gap-1.5 px-3.5 py-2 font-bold rounded-t-lg transition-all cursor-pointer border-t border-x shrink-0 ${
              activeTab === 'docx'
                ? 'bg-white text-blue-950 border-slate-200 shadow-2xs -mb-px'
                : 'text-slate-600 hover:text-slate-900 border-transparent hover:bg-slate-200/50'
            }`}
          >
            <FolderArchive className="w-3.5 h-3.5 text-blue-600" />
            <span>Word (.docx)</span>
          </button>

          <button
            onClick={() => setActiveTab('text')}
            className={`flex items-center gap-1.5 px-3.5 py-2 font-bold rounded-t-lg transition-all cursor-pointer border-t border-x shrink-0 ${
              activeTab === 'text'
                ? 'bg-white text-slate-900 border-slate-200 shadow-2xs -mb-px'
                : 'text-slate-600 hover:text-slate-900 border-transparent hover:bg-slate-200/50'
            }`}
          >
            <FileCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>{t.downloadTabText}</span>
          </button>

          <button
            onClick={() => setActiveTab('backup')}
            className={`flex items-center gap-1.5 px-3.5 py-2 font-bold rounded-t-lg transition-all cursor-pointer border-t border-x shrink-0 ${
              activeTab === 'backup'
                ? 'bg-white text-slate-900 border-slate-200 shadow-2xs -mb-px'
                : 'text-slate-600 hover:text-slate-900 border-transparent hover:bg-slate-200/50'
            }`}
          >
            <Database className="w-3.5 h-3.5 text-slate-600" />
            <span>{t.downloadTabBackup}</span>
          </button>
        </div>

        {/* Tab 0: BATCH ZIP */}
        {activeTab === 'batch' && (
          <div className="p-5 overflow-y-auto space-y-3.5 max-h-[58vh]">
            <div className="flex items-center justify-between text-xs text-slate-600 mb-0.5">
              <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                <Archive className="w-4 h-4 text-amber-500" />
                {isDe ? 'Batch-Download aller 10 A1-Prüfungssätze (ZIP)' : 'Batch Download: All 10 A1 Exam Sets (ZIP)'}
              </span>
              <span className="text-[10px] font-mono text-amber-900 bg-amber-100 px-2 py-0.5 rounded border border-amber-300 font-bold">
                Start Deutsch 1 · DIN A4
              </span>
            </div>

            {batchProgress && (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border-2 border-amber-500/40 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-amber-950">
                  <span className="flex items-center gap-2">
                    <div className="w-3.5 h-3.5 border-2 border-amber-600 border-t-transparent rounded-full animate-spin" />
                    {batchProgress.statusText}
                  </span>
                  <span className="font-mono tabular-nums">{Math.round((batchProgress.current / batchProgress.total) * 100)}%</span>
                </div>
                <div className="w-full bg-amber-200/60 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-amber-600 h-2 rounded-full transition-all duration-150"
                    style={{ width: `${Math.round((batchProgress.current / batchProgress.total) * 100)}%` }}
                  />
                </div>
              </div>
            )}

            <div className="space-y-2.5">
              {[
                {
                  id: 'complete-all' as BatchExportType,
                  icon: <Package className="w-5 h-5" />,
                  titleDe: 'Komplettpaket: Alle 10 A1-Sätze (50+ Dateien)',
                  titleEn: 'Complete Master Package: All 10 A1 Sets (50+ files)',
                  badge: 'ZIP Master',
                  descDe: 'Enthält alle 10 Aufgabenhefte (3 S.), alle 10 Blanko-Antwortbögen (2 S.), 10 Musterlösungen, 10 Word (.docx), Gesamt-Kompendium & Bewertungsraster.',
                  descEn: 'Includes all 10 question papers (3 p.), 10 blank answer sheets (2 p.), 10 model answers, 10 Word (.docx) files, compendium & A1 rubric.',
                },
                {
                  id: 'exam-pdfs-only' as BatchExportType,
                  icon: <FileText className="w-4 h-4 text-rose-500" />,
                  titleDe: '10 Aufgabenhefte (PDF-ZIP)',
                  titleEn: '10 Exam Booklets (PDF-ZIP)',
                  badge: '10 PDFs · 3 S.',
                  descDe: 'Alle 10 A1-Prüfungshefte (DIN A4, je 3 Seiten) mit Deckblatt, Teil 1 (Formular) und Teil 2 (Kurze E-Mail).',
                  descEn: 'All 10 A1 exam booklets (DIN A4, 3 pages each) with cover, Part 1 (Form), and Part 2 (Email).',
                },
                {
                  id: 'answer-sheets-only' as BatchExportType,
                  icon: <FileCheck className="w-4 h-4 text-emerald-500" />,
                  titleDe: '10 Blanko-Antwortbögen (PDF-ZIP)',
                  titleEn: '10 Blank Answer Sheets (PDF-ZIP)',
                  badge: '10 PDFs · 2 S.',
                  descDe: 'Offizielle 2-seitige Blanko-Bögen mit 5-Felder-Formular, linierten Schreibzeilen und Prüfer-Bewertungstabelle.',
                  descEn: 'Official 2-page blank answer sheets with 5-field form, lined grid, and examiner scoring table.',
                },
                {
                  id: 'model-answers-only' as BatchExportType,
                  icon: <Sparkles className="w-4 h-4 text-amber-400" />,
                  titleDe: '10 Musterlösungen (PDF-ZIP)',
                  titleEn: '10 Model Answers (PDF-ZIP)',
                  badge: '10 PDFs',
                  descDe: 'Vollständige A1-Lösungen (15/15 Rohpunkte → 25 P.) für Teil 1 & Teil 2 aller 10 Sätze inkl. EN-Übersetzung.',
                  descEn: 'Complete A1 model answers (15/15 base marks → 25 pts) for Parts 1 & 2 across all 10 sets.',
                },
                {
                  id: 'docx-only' as BatchExportType,
                  icon: <FolderArchive className="w-4 h-4 text-blue-500" />,
                  titleDe: '10 Prüfungssätze als Word (.docx ZIP)',
                  titleEn: '10 Exam Sets as Word (.docx ZIP)',
                  badge: '10 DOCX',
                  descDe: 'Editierbare Microsoft Word Dateien aller 10 A1-Sätze für Lehrkräfte und Kurse.',
                  descEn: 'Editable Microsoft Word (.docx) files for all 10 A1 sets.',
                },
              ].map((opt) => (
                <div
                  key={opt.id}
                  onClick={() => setBatchType(opt.id)}
                  className={`p-3 rounded-xl border-2 flex items-start gap-3.5 cursor-pointer transition-all ${
                    batchType === opt.id
                      ? 'border-amber-500 bg-amber-50/70 shadow-sm ring-1 ring-amber-500'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className={`p-2 rounded-xl shrink-0 mt-0.5 ${batchType === opt.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'}`}>
                    {opt.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-bold text-slate-900">{isDe ? opt.titleDe : opt.titleEn}</div>
                      <span className="text-[10px] font-mono font-bold bg-slate-200 px-1.5 py-0.2 rounded text-slate-700 shrink-0">
                        {opt.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">{isDe ? opt.descDe : opt.descEn}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 1: PDF Documents */}
        {activeTab === 'pdf' && (
          <div className="p-5 overflow-y-auto space-y-2.5 max-h-[58vh]">
            {[
              {
                id: 'current-exam' as PdfExportType,
                icon: <FileText className="w-4 h-4" />,
                titleDe: 'Komplettes Prüfungsheft (Deckblatt + Teil 1 & 2)',
                titleEn: 'Complete Exam Paper (Cover + Part 1 & 2)',
                pages: '3 Seiten A4',
                descDe: 'Offizielles Deckblatt, Teil 1 (Formular 5 Felder) und Teil 2 (Kurze E-Mail ~30 W.).',
                descEn: 'Official cover sheet, Part 1 (5-field Form), and Part 2 (Short Email ~30 w.).',
              },
              {
                id: 'candidate-dossier' as PdfExportType,
                icon: <FileCheck className="w-4 h-4" />,
                titleDe: t.downloadDossierTitle,
                titleEn: t.downloadDossierTitle,
                pages: '2 Seiten A4',
                descDe: t.downloadDossierDesc,
                descEn: t.downloadDossierDesc,
              },
              {
                id: 'answer-sheet' as PdfExportType,
                icon: <Layers className="w-4 h-4" />,
                titleDe: `Offizieller Antwortbogen (${hasCandidateAnswers ? 'Ausgefüllt' : 'Mit Eingaben'})`,
                titleEn: `Official Answer Sheet (${hasCandidateAnswers ? 'Filled' : 'Interactive'})`,
                pages: '2 Seiten A4',
                descDe: 'Formularfelder 1–5 + liniertes E-Mail-Schreibfeld & 2-Prüfer-Bewertungstabelle.',
                descEn: 'Form fields 1–5 + ruled email box & 2-examiner A1 grading table.',
              },
              {
                id: 'answer-sheet-blank' as PdfExportType,
                icon: <Printer className="w-4 h-4" />,
                titleDe: 'Blanko-Antwortbogen (Für handschriftliche Klausur)',
                titleEn: 'Blank Answer Sheet (For Handwritten Mocks)',
                pages: '2 Seiten A4',
                descDe: 'Leeres Formular & saubere Linien für handschriftliche Übung mit Kugelschreiber.',
                descEn: 'Empty form & clean ruled lines for pen-and-paper mock practice.',
              },
              {
                id: 'current-answers' as PdfExportType,
                icon: <BookOpen className="w-4 h-4" />,
                titleDe: 'A1 Musterlösungen, Analyse & Bestnoten-Tipps (DE & EN)',
                titleEn: 'A1 Model Answers, Analysis & High-Score Tips (DE & EN)',
                pages: '3 Seiten A4',
                descDe: 'Formular-Musterlösung (5/5 P.), E-Mail-Mustertext (10/10 P.), EN-Übersetzung & A1-Tipps.',
                descEn: 'Form model entries (5/5), Email model answer (10/10), EN translation & A1 tips.',
              },
              {
                id: 'scoring-guide' as PdfExportType,
                icon: <Award className="w-4 h-4" />,
                titleDe: 'Offizielles A1-Bewertungsraster (Goethe / telc)',
                titleEn: 'Official A1 Scoring Rubric (Goethe / telc)',
                pages: '2 Seiten A4',
                descDe: 'Teil 1 (5 Rohp.), Teil 2 (3×3 + 1 = 10 Rohp.), Null-Regel & Umrechnung auf 25 Punkte.',
                descEn: 'Part 1 (5 marks), Part 2 (3×3 + 1 = 10 marks), zero-rule & 25-point scaling table.',
              },
              {
                id: 'all-sets' as PdfExportType,
                icon: <Sparkles className="w-4 h-4" />,
                titleDe: 'Gesamt-Kompendium (Alle 10 A1-Prüfungssätze)',
                titleEn: 'Master Compendium (All 10 A1 Exam Sets)',
                pages: '11 Seiten A4',
                descDe: 'Vollständiges Handbuch mit allen 10 Sätzen (20 Aufgaben) und Musterlösungen.',
                descEn: 'Comprehensive handbook containing all 10 sets (20 tasks) and model answers.',
              },
            ].map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedPdfFormat(item.id)}
                className={`p-3 rounded-xl border-2 flex items-start gap-3 cursor-pointer transition-all ${
                  selectedPdfFormat === item.id
                    ? 'border-slate-900 bg-slate-50 shadow-xs ring-1 ring-slate-900'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className={`p-2 rounded-lg shrink-0 mt-0.5 ${selectedPdfFormat === item.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'}`}>
                  {item.icon}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-bold text-slate-900">{isDe ? item.titleDe : item.titleEn}</div>
                    <span className="text-[10px] font-mono font-bold bg-slate-200 px-1.5 py-0.2 rounded text-slate-700">
                      {item.pages}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">{isDe ? item.descDe : item.descEn}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 2: DOCX */}
        {activeTab === 'docx' && (
          <div className="p-5 overflow-y-auto space-y-3.5 max-h-[58vh]">
            <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
              <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                <FolderArchive className="w-4 h-4 text-blue-600" />
                {isDe ? 'Microsoft Word (.docx) Dokumente:' : 'Microsoft Word (.docx) Documents:'}
              </span>
              <span className="text-[10px] font-mono text-blue-800 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 font-bold">
                100% Editierbar
              </span>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  id: 'all-10-docx' as const,
                  titleDe: 'Alle 10 A1-Sätze als Word-Paket (ZIP)',
                  titleEn: 'All 10 A1 Sets as Word Package (ZIP)',
                  badge: '10 DOCX',
                  descDe: 'Alle 10 A1-Prüfungshefte als editierbare Word-Dokumente (.docx).',
                  descEn: 'Download all 10 A1 exam sets as editable Microsoft Word files.',
                },
                {
                  id: 'current-exam' as const,
                  titleDe: `Aktueller Satz ${examSet.code} als Word (.docx)`,
                  titleEn: `Current Set ${examSet.code} as Word (.docx)`,
                  badge: '1 DOCX',
                  descDe: `Aufgabenheft Satz ${examSet.id} mit Formular-Tabelle und E-Mail-Leitpunkten.`,
                  descEn: `Exam booklet for Set ${examSet.id} with form table and email bullets.`,
                },
                {
                  id: 'current-models' as const,
                  titleDe: `Musterlösungen zu Satz ${examSet.code} (.docx)`,
                  titleEn: `Model Answers for Set ${examSet.code} (.docx)`,
                  badge: '15/15 Rohp.',
                  descDe: 'Formatierte A1-Musterlösungen inkl. englischer Übersetzung & Prüferanalyse.',
                  descEn: 'Formatted A1 model solutions with English translation & commentary.',
                },
              ].map((opt) => (
                <div
                  key={opt.id}
                  onClick={() => setDocxScope(opt.id)}
                  className={`p-3.5 rounded-xl border-2 flex items-start gap-3 cursor-pointer transition-all ${
                    docxScope === opt.id
                      ? 'border-blue-600 bg-blue-50/70 shadow-sm ring-1 ring-blue-600'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className={`p-2 rounded-xl shrink-0 mt-0.5 ${docxScope === opt.id ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'}`}>
                    <FolderArchive className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-bold text-slate-900">{isDe ? opt.titleDe : opt.titleEn}</div>
                      <span className="text-[10px] font-mono font-bold bg-slate-200 px-1.5 py-0.2 rounded text-slate-700 shrink-0">
                        {opt.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">{isDe ? opt.descDe : opt.descEn}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Text & Markdown */}
        {activeTab === 'text' && (
          <div className="p-5 overflow-y-auto space-y-3.5 max-h-[58vh]">
            <p className="text-xs text-slate-600">{t.downloadTextDesc}</p>

            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              <div className="flex flex-wrap items-center gap-1">
                <span className="text-[11px] font-bold text-slate-600 mr-1">Inhalt:</span>
                {[
                  { id: 'all-tasks', label: isDe ? 'Alle 2 Teile' : 'Both Parts' },
                  { id: 'teil1', label: isDe ? 'Teil 1 (Formular)' : 'Part 1 (Form)' },
                  { id: 'teil2', label: isDe ? 'Teil 2 (E-Mail)' : 'Part 2 (Email)' },
                  { id: 'model-answers', label: isDe ? 'Musterlösung' : 'Models' },
                ].map((sc) => (
                  <button
                    key={sc.id}
                    onClick={() => setTextScope(sc.id as TextFormatScope)}
                    className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer transition-colors ${
                      textScope === sc.id ? 'bg-slate-900 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
                    }`}
                  >
                    {sc.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 bg-white p-0.5 rounded border border-slate-200 text-xs">
                <button
                  onClick={() => setTextFileExt('txt')}
                  className={`px-2 py-0.5 rounded font-mono font-bold cursor-pointer ${
                    textFileExt === 'txt' ? 'bg-slate-900 text-white' : 'text-slate-600'
                  }`}
                >
                  .TXT
                </button>
                <button
                  onClick={() => setTextFileExt('md')}
                  className={`px-2 py-0.5 rounded font-mono font-bold cursor-pointer ${
                    textFileExt === 'md' ? 'bg-slate-900 text-white' : 'text-slate-600'
                  }`}
                >
                  .MD
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span className="font-semibold">{isDe ? 'Textvorschau' : 'Live Preview'}:</span>
                <button
                  onClick={handleCopyText}
                  className="flex items-center gap-1 text-[11px] font-medium text-slate-700 hover:text-slate-900 cursor-pointer bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded transition-colors"
                >
                  {copySuccess ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" />
                      <span className="text-emerald-700 font-bold">{t.copyTextSuccess}</span>
                    </>
                  ) : (
                    <>
                      <ClipboardCopy className="w-3 h-3" />
                      <span>{t.copyText}</span>
                    </>
                  )}
                </button>
              </div>

              <textarea
                readOnly
                value={getPreviewContent()}
                className="w-full h-44 p-3 bg-slate-900 text-slate-100 font-mono text-xs rounded-xl border border-slate-800 resize-none outline-none"
              />
            </div>
          </div>
        )}

        {/* Tab 4: JSON Backup */}
        {activeTab === 'backup' && (
          <div className="p-5 overflow-y-auto space-y-4 max-h-[58vh]">
            {restoreMessage && (
              <div
                className={`p-3 rounded-xl flex items-center gap-2 text-xs font-semibold ${
                  restoreMessage.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                    : 'bg-rose-50 text-rose-800 border border-rose-300'
                }`}
              >
                {restoreMessage.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-600" />
                )}
                <span>{restoreMessage.text}</span>
              </div>
            )}

            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-slate-800" />
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-tight">
                  {isDe ? 'Portfolio-Sicherungsstand' : 'Portfolio Status'}
                </h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <span className="text-[10px] text-slate-500 block">{isDe ? 'Kandidat' : 'Candidate'}</span>
                  <span className="font-bold text-slate-900 truncate block">
                    {candidate.lastName || 'Mustermann'}, {candidate.firstName || 'M.'}
                  </span>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <span className="text-[10px] text-slate-500 block">{isDe ? 'Prüfungssätze' : 'Exam Sets'}</span>
                  <span className="font-bold text-slate-900">10 {isDe ? 'Sätze (A1)' : 'Sets (A1)'}</span>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-slate-200 col-span-2 sm:col-span-1">
                  <span className="text-[10px] text-slate-500 block">{isDe ? 'Gespeicherte Sätze' : 'Saved Sets'}</span>
                  <span className="font-bold text-emerald-700 font-mono tabular-nums">
                    {Object.keys(allAnswers).length} / 10
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-3">
              <div>
                <h4 className="text-xs font-bold text-slate-900">
                  {isDe ? '1. Portfolio als JSON-Datei exportieren' : '1. Export Portfolio as JSON file'}
                </h4>
                <p className="text-[11px] text-slate-500">
                  {isDe ? 'Sichert alle A1-Antworten und Kandidatendaten.' : 'Backs up all A1 answers and candidate details.'}
                </p>
              </div>
              <button
                onClick={handleDownloadJsonBackup}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer shrink-0"
              >
                <Download className="w-3.5 h-3.5 text-amber-400" />
                <span>{t.downloadBackupJson}</span>
              </button>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-3">
              <div>
                <h4 className="text-xs font-bold text-slate-900">
                  {isDe ? '2. Vorherige Sicherung wiederherstellen (.json)' : '2. Restore Previous Backup (.json)'}
                </h4>
                <p className="text-[11px] text-slate-500">
                  {isDe ? 'Laden Sie eine gespeicherte JSON-Sicherung hoch.' : 'Upload a previously exported JSON backup.'}
                </p>
              </div>
              <div>
                <input ref={fileInputRef} type="file" accept=".json,application/json" onChange={handleFileRestoreChange} className="hidden" />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 font-bold text-xs cursor-pointer shrink-0"
                >
                  <Upload className="w-3.5 h-3.5 text-blue-600" />
                  <span>{t.restoreBackupJson}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="px-5 sm:px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4 text-slate-600" />
            <span>{t.printPaper}</span>
          </button>

          <div className="flex items-center gap-2">
            <button onClick={onClose} className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer">
              {t.cancel}
            </button>

            {activeTab === 'batch' ? (
              <button
                onClick={() => handleDownloadBatch()}
                disabled={isGenerating}
                className="flex items-center gap-2 px-5 py-2 text-xs font-bold text-slate-950 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 rounded-lg transition-all cursor-pointer shadow-md"
              >
                <Archive className="w-4 h-4 text-slate-950" />
                <span>{downloadSuccess ? (isDe ? 'ZIP geladen!' : 'Downloaded!') : isDe ? '10 Sätze ZIP laden' : 'Download 10 Sets ZIP'}</span>
              </button>
            ) : activeTab === 'docx' ? (
              <button
                onClick={handleDownloadDocx}
                disabled={isGenerating}
                className="flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg transition-all cursor-pointer shadow-md"
              >
                <FolderArchive className="w-4 h-4" />
                <span>{downloadSuccess ? (isDe ? 'Geladen!' : 'Downloaded!') : isDe ? 'Word (.docx) laden' : 'Download (.docx)'}</span>
              </button>
            ) : activeTab === 'pdf' ? (
              <button
                onClick={handleDownloadPdf}
                disabled={isGenerating}
                className="flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-lg transition-all cursor-pointer shadow-md"
              >
                <Download className="w-4 h-4 text-amber-400" />
                <span>{isGenerating ? t.generatingPdf : downloadSuccess ? (isDe ? 'Geladen!' : 'Downloaded!') : isDe ? 'PDF herunterladen' : 'Download PDF Now'}</span>
              </button>
            ) : activeTab === 'text' ? (
              <button
                onClick={handleDownloadText}
                className="flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-all cursor-pointer shadow-md"
              >
                <Download className="w-4 h-4" />
                <span>{isDe ? `Text als .${textFileExt.toUpperCase()} laden` : `Download .${textFileExt.toUpperCase()}`}</span>
              </button>
            ) : (
              <button
                onClick={handleDownloadJsonBackup}
                className="flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-all cursor-pointer shadow-md"
              >
                <Download className="w-4 h-4 text-amber-400" />
                <span>{t.downloadBackupJson}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
