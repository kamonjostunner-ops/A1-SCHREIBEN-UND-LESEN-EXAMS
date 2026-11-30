import React, { useState, useEffect, useRef, useMemo } from 'react';
import { ExamModel } from './types/lesenExam';
import { INITIAL_EXAMS } from './data/lesen/index';
import { getResolvedLesenExam } from './data/lesen/translatedExams';
import { loadAllExams, saveExam, saveAllExams, resetToDefaultExams } from './utils/lesen/storage';
import {
  exportExamToDocx,
  exportBlankAnswerSheetToDocx,
  exportAnswerKeyToDocx,
} from './utils/lesen/docxExport';
import {
  generateLesenCandidatePdfBlob,
  generateLesenBlankAnswerSheetPdfBlob,
  generateLesenSolutionsPdfBlob,
  generateLesenCompendiumPdfBlob,
} from './utils/lesen/nativePdfExport';
import { downloadBlob } from './utils/lesen/pdfExport';
import {
  exportAllExamsZip,
  exportSingleExamZip,
  generateExamSummaryText,
  generateExamMarkdown,
} from './utils/lesen/zipExport';
import { translations, Language, LanguageMode } from './utils/lesen/i18n';
import { AppThemeId, APP_THEMES } from './utils/lesen/theme';
import { Header } from './components/lesen/Header';
import { Dashboard } from './components/lesen/Dashboard';
import { OfficialExamPaper } from './components/lesen/OfficialExamPaper';
import { AnswerKeyPaper } from './components/lesen/AnswerKeyPaper';
import { ExamEditor } from './components/lesen/ExamEditor';
import { InteractiveTestMode } from './components/lesen/InteractiveTestMode';
import { DownloadHubView } from './components/lesen/DownloadHubView';
import { StylePanel } from './components/lesen/StylePanel';
import { ValidationModal } from './components/lesen/ValidationModal';
import { ExamDownloadModal } from './components/lesen/ExamDownloadModal';
import { AiTestGeneratorModal } from './components/lesen/AiTestGeneratorModal';
import { SplitScreenPreview } from './components/lesen/preview/SplitScreenPreview';
import { DigitalExamPreview } from './components/lesen/preview/DigitalExamPreview';
import { AccessibleReaderPreview } from './components/lesen/preview/AccessibleReaderPreview';
import { StreamlinedPreviewBar, PageFilter } from './components/lesen/preview/StreamlinedPreviewBar';
import { BottomNavBar } from './components/lesen/BottomNavBar';
import {
  Undo2,
  Redo2,
  Download,
  Printer,
  Palette,
  Eye,
} from 'lucide-react';

export type PreviewUiAlternative =
  | 'official-booklet'
  | 'split-screen'
  | 'digital-exam'
  | 'accessible-reader';

interface Props {
  onSwitchModule?: (module: 'schreiben' | 'lesen') => void;
  langMode?: LanguageMode;
  onChangeLangMode?: (mode: LanguageMode) => void;
}

export function AppLesen({ onSwitchModule, langMode, onChangeLangMode }: Props) {
  const [exams, setExams] = useState<ExamModel[]>(INITIAL_EXAMS);
  const [selectedExamId, setSelectedExamId] = useState<string>('a1-lesen-01');
  const [viewMode, setViewMode] = useState<'dashboard' | 'paper' | 'solutions' | 'editor' | 'interactive' | 'download'>('dashboard');
  const [previewUiMode, setPreviewUiMode] = useState<PreviewUiAlternative>(() => {
    const saved = localStorage.getItem('a1_preview_ui_mode');
    return saved === 'official-booklet' ||
      saved === 'split-screen' ||
      saved === 'digital-exam' ||
      saved === 'accessible-reader'
      ? (saved as PreviewUiAlternative)
      : 'official-booklet';
  });
  const [pageFilter, setPageFilter] = useState<PageFilter>('all');
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [showStylePanel, setShowStylePanel] = useState<boolean>(false);
  const [showValidationModal, setShowValidationModal] = useState<boolean>(false);
  const [showAiGeneratorModal, setShowAiGeneratorModal] = useState<boolean>(false);
  const [downloadModalExam, setDownloadModalExam] = useState<ExamModel | null>(null);

  const handleSetPreviewUiMode = (mode: PreviewUiAlternative) => {
    setPreviewUiMode(mode);
    localStorage.setItem('a1_preview_ui_mode', mode);
  };

  const [internalLangMode, setInternalLangMode] = useState<LanguageMode>(() => {
    try {
      const saved = localStorage.getItem('a1_language_mode');
      if (saved === 'de' || saved === 'en_ui' || saved === 'en_full') return saved;
      const legacy = localStorage.getItem('a1_exam_lang');
      return legacy === 'en' ? 'en_ui' : 'de';
    } catch {
      return 'de';
    }
  });

  const currentLangMode: LanguageMode = langMode || internalLangMode;
  const lang: Language = currentLangMode === 'de' ? 'de' : 'en';

  const handleSetLangMode = (newMode: LanguageMode) => {
    setInternalLangMode(newMode);
    try {
      localStorage.setItem('a1_language_mode', newMode);
      localStorage.setItem('a1_exam_lang', newMode === 'de' ? 'de' : 'en');
    } catch (e) {
      console.warn(e);
    }
    if (onChangeLangMode) onChangeLangMode(newMode);
    showToast(
      newMode === 'de'
        ? 'Sprache: Deutsch (Original)'
        : newMode === 'en_ui'
        ? 'Option A: Interface Only (Original German exam papers)'
        : 'Option B: Full Translation (Exam papers & texts translated!)'
    );
  };

  const handleToggleLang = () => {
    const next: LanguageMode = currentLangMode === 'de' ? 'en_ui' : 'de';
    handleSetLangMode(next);
  };

  const [themeId, setThemeId] = useState<AppThemeId>(() => {
    const saved = localStorage.getItem('a1_exam_theme');
    return (saved && APP_THEMES[saved as AppThemeId]) ? (saved as AppThemeId) : 'goethe';
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('a1_exam_dark_mode');
    return saved !== null ? saved === 'true' : true;
  });

  const currentAppTheme = APP_THEMES[themeId] || APP_THEMES.goethe;

  const handleThemeChange = (newTheme: AppThemeId) => {
    setThemeId(newTheme);
    localStorage.setItem('a1_exam_theme', newTheme);
    showToast(lang === 'en' ? `Theme activated: ${APP_THEMES[newTheme].nameEn}` : `Farbschema aktiviert: ${APP_THEMES[newTheme].nameDe}`);
  };

  const handleToggleDarkMode = () => {
    setDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem('a1_exam_dark_mode', String(next));
      return next;
    });
  };

  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const t = translations[lang];

  // Undo / Redo history
  const [history, setHistory] = useState<ExamModel[][]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);

  const paperRef = useRef<HTMLDivElement>(null);
  const solutionsRef = useRef<HTMLDivElement>(null);

  // Show Toast
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3500);
  };

  // Load from IndexedDB on initial mount
  useEffect(() => {
    loadAllExams().then((loaded) => {
      if (loaded && loaded.length > 0) {
        setExams(loaded);
        setHistory([loaded]);
        setHistoryIndex(0);
      }
    });
  }, []);

  const rawCurrentExam = exams.find((e) => e.id === selectedExamId) || exams[0];
  const currentExam = useMemo(() => {
    return getResolvedLesenExam(rawCurrentExam, currentLangMode);
  }, [rawCurrentExam, currentLangMode]);

  // Record history for Undo/Redo
  const recordHistory = (newExams: ExamModel[]) => {
    const updatedHistory = history.slice(0, historyIndex + 1);
    updatedHistory.push(newExams);
    if (updatedHistory.length > 50) {
      updatedHistory.shift();
    }
    setHistory(updatedHistory);
    setHistoryIndex(updatedHistory.length - 1);
  };

  // Update Exam
  const handleUpdateExam = (updated: ExamModel) => {
    const newExams = exams.map((e) => (e.id === updated.id ? updated : e));
    setExams(newExams);
    recordHistory(newExams);

    // Trigger save
    setIsSaving(true);
    saveExam(updated).finally(() => {
      setTimeout(() => setIsSaving(false), 300);
    });
  };

  // Undo / Redo handlers
  const handleUndo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      const pastState = history[newIndex];
      setExams(pastState);
      saveAllExams(pastState);
      showToast(lang === 'en' ? 'Undone (Undo)' : 'Rückgängig gemacht (Undo)');
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      const futureState = history[newIndex];
      setExams(futureState);
      saveAllExams(futureState);
      showToast(lang === 'en' ? 'Restored (Redo)' : 'Wiederhergestellt (Redo)');
    }
  };

  // Duplicate exam
  const handleDuplicateExam = (id: string) => {
    const source = exams.find((e) => e.id === id);
    if (!source) return;

    const newNumber = exams.length + 1;
    const duplicated: ExamModel = {
      ...JSON.parse(JSON.stringify(source)),
      id: `a1-lesen-copy-${Date.now()}`,
      examNumber: newNumber,
      title: `${source.title} (${lang === 'en' ? 'Copy' : 'Kopie'})`,
      status: 'Draft',
      updatedAt: new Date().toISOString(),
    };

    const newExams = [...exams, duplicated];
    setExams(newExams);
    recordHistory(newExams);
    saveAllExams(newExams);
    setSelectedExamId(duplicated.id);
    showToast(lang === 'en' ? `Exam duplicated as #${newNumber}!` : `Prüfung als #${newNumber} dupliziert!`);
  };

  // AI Exam Created handler
  const handleExamCreated = (newExam: ExamModel) => {
    const updatedExams = [newExam, ...exams];
    setExams(updatedExams);
    recordHistory(updatedExams);
    saveExam(newExam);
    setSelectedExamId(newExam.id);
    showToast(
      lang === 'en'
        ? `Exam #${String(newExam.examNumber).padStart(2, '0')} generated successfully!`
        : `Übungssatz #${String(newExam.examNumber).padStart(2, '0')} erfolgreich generiert!`
    );
  };

  // Reset to default 10 exams
  const handleResetExams = async () => {
    const fresh = await resetToDefaultExams();
    setExams(fresh);
    recordHistory(fresh);
    setSelectedExamId(fresh[0].id);
    showToast(lang === 'en' ? 'All 10 exams reset to factory defaults.' : 'Alle 10 Prüfungen wurden auf Werkszustand zurückgesetzt.');
  };

  // Global Style Propagation
  const handleApplyStyleToAll = () => {
    const targetStyle = currentExam.styleConfig;
    const updated = exams.map((e) => ({
      ...e,
      styleConfig: { ...targetStyle },
    }));
    setExams(updated);
    recordHistory(updated);
    saveAllExams(updated);
    showToast(lang === 'en' ? 'Styles applied to all 10 exams!' : 'Stil wurde auf alle Prüfungen übertragen!');
  };

  // Always use the authentic raw German exam for official exam downloads
  const getRawGermanExam = (exam: ExamModel): ExamModel => {
    return exams.find((e) => e.id === exam.id) || exam;
  };

  // Restore / Import exam portfolio JSON
  const handleRestoreExams = (restored: ExamModel[]) => {
    setExams(restored);
    recordHistory(restored);
    saveAllExams(restored);
    showToast(
      lang === 'en'
        ? `${restored.length} exam set(s) imported cleanly.`
        : `${restored.length} Prüfungssätze erfolgreich wiederhergestellt!`
    );
  };

  // Download Native Vector Candidate Paper PDF for any exam
  const handleDownloadSingleExamCandidatePdf = async (exam: ExamModel) => {
    const rawExam = getRawGermanExam(exam);
    const num = String(rawExam.examNumber).padStart(2, '0');
    showToast(lang === 'en' ? `Generating vector PDF for Exam ${num}...` : `Erstelle Vektor-PDF für Prüfung ${num}...`);
    try {
      const blob = generateLesenCandidatePdfBlob(rawExam);
      downloadBlob(blob, `Goethe_A1_Lesen_Satz_${num}_Kandidatenheft.pdf`);
      showToast(lang === 'en' ? `Exam ${num} PDF downloaded!` : `Prüfung ${num} PDF heruntergeladen!`);
    } catch (err) {
      console.error(err);
      showToast(lang === 'en' ? 'PDF generation error.' : 'Fehler bei PDF-Erstellung.');
    }
  };

  // Download Blank Optical Scan Answer Sheet PDF
  const handleDownloadSingleExamBlankSheetPdf = async (exam: ExamModel) => {
    const rawExam = getRawGermanExam(exam);
    const num = String(rawExam.examNumber).padStart(2, '0');
    showToast(lang === 'en' ? `Generating blank answer sheet for Exam ${num}...` : `Erstelle Blanko-Antwortbogen für Satz ${num}...`);
    try {
      const blob = generateLesenBlankAnswerSheetPdfBlob(rawExam);
      downloadBlob(blob, `Goethe_A1_Lesen_Satz_${num}_Antwortbogen_Blanko.pdf`);
      showToast(lang === 'en' ? `Blank answer sheet ${num} downloaded!` : `Blanko-Antwortbogen ${num} heruntergeladen!`);
    } catch (err) {
      console.error(err);
      showToast(lang === 'en' ? 'Error creating blank sheet.' : 'Fehler bei Antwortbogen-PDF.');
    }
  };

  // Download Blank Optical Scan Answer Sheet DOCX
  const handleDownloadSingleExamBlankSheetDocx = async (exam: ExamModel) => {
    const rawExam = getRawGermanExam(exam);
    const num = String(rawExam.examNumber).padStart(2, '0');
    showToast(lang === 'en' ? `Generating blank answer sheet DOCX ${num}...` : `Erstelle Blanko-Antwortbogen Word ${num}...`);
    try {
      const blob = await exportBlankAnswerSheetToDocx(rawExam);
      downloadBlob(blob, `Goethe_A1_Lesen_Satz_${num}_Antwortbogen_Blanko.docx`);
      showToast(lang === 'en' ? `Blank sheet DOCX ${num} downloaded!` : `Antwortbogen DOCX ${num} heruntergeladen!`);
    } catch (err) {
      console.error(err);
      showToast(lang === 'en' ? 'Error creating blank sheet DOCX.' : 'Fehler bei Antwortbogen-DOCX.');
    }
  };

  // Download Candidate Paper DOCX for any exam
  const handleDownloadSingleExamCandidateDocx = async (exam: ExamModel) => {
    const rawExam = getRawGermanExam(exam);
    const num = String(rawExam.examNumber).padStart(2, '0');
    showToast(lang === 'en' ? `Generating DOCX for Exam ${num}...` : `Erstelle Word-Datei (.docx) für Satz ${num}...`);
    try {
      const blob = await exportExamToDocx(rawExam);
      downloadBlob(blob, `Goethe_A1_Lesen_Satz_${num}_Kandidatenheft.docx`);
      showToast(lang === 'en' ? `Exam ${num} DOCX downloaded!` : `Prüfung ${num} Word (.docx) heruntergeladen!`);
    } catch (err) {
      console.error(err);
      showToast(lang === 'en' ? 'Error generating DOCX.' : 'Fehler bei DOCX-Erstellung.');
    }
  };

  // Download Native Vector Solutions PDF for any exam
  const handleDownloadSingleExamSolutionsPdf = async (exam: ExamModel) => {
    const rawExam = getRawGermanExam(exam);
    const num = String(rawExam.examNumber).padStart(2, '0');
    showToast(lang === 'en' ? `Generating Answer Key PDF for Exam ${num}...` : `Erstelle Lösungs-PDF für Prüfung ${num}...`);
    try {
      const blob = generateLesenSolutionsPdfBlob(rawExam);
      downloadBlob(blob, `Goethe_A1_Lesen_Satz_${num}_Loesungen.pdf`);
      showToast(lang === 'en' ? `Exam ${num} solutions PDF downloaded!` : `Prüfung ${num} Lösungs-PDF heruntergeladen!`);
    } catch (err) {
      console.error(err);
      showToast(lang === 'en' ? 'Error generating Answer Key PDF.' : 'Fehler bei Lösungen-PDF.');
    }
  };

  // Download Solutions DOCX for any exam
  const handleDownloadSingleExamSolutionsDocx = async (exam: ExamModel) => {
    const rawExam = getRawGermanExam(exam);
    const num = String(rawExam.examNumber).padStart(2, '0');
    showToast(lang === 'en' ? `Generating Answer Key DOCX for Exam ${num}...` : `Erstelle Lösungen-DOCX für Prüfung ${num}...`);
    try {
      const blob = await exportAnswerKeyToDocx(rawExam);
      downloadBlob(blob, `Goethe_A1_Lesen_Satz_${num}_Loesungen.docx`);
      showToast(lang === 'en' ? `Exam ${num} solutions DOCX downloaded!` : `Prüfung ${num} Lösungen-DOCX heruntergeladen!`);
    } catch (err) {
      console.error(err);
      showToast(lang === 'en' ? 'Error generating Answer Key DOCX.' : 'Fehler bei Lösungen-DOCX.');
    }
  };

  // Download Complete Single Exam ZIP package (now includes all PDFs, Blank Sheet PDF/DOCX, DOCX, MD, TXT, JSON!)
  const handleDownloadSingleExamZip = async (exam: ExamModel) => {
    const rawExam = getRawGermanExam(exam);
    const num = String(rawExam.examNumber).padStart(2, '0');
    showToast(lang === 'en' ? `Building complete ZIP package for Exam ${num}...` : `Erstelle komplettes ZIP-Paket für Satz ${num}...`);
    try {
      const zipBlob = await exportSingleExamZip(rawExam, null, null, (_pct, statusText) => {
        showToast(statusText);
      });
      downloadBlob(zipBlob, `Goethe_A1_Lesen_Satz_${num}_Komplettpaket.zip`);
      showToast(lang === 'en' ? `Exam ${num} package downloaded!` : `Satz ${num} Komplettpaket heruntergeladen!`);
    } catch (err) {
      console.error(err);
      showToast(lang === 'en' ? 'Error generating ZIP package.' : 'Fehler beim Erstellen des ZIP-Pakets.');
    }
  };

  // Download Master 10-Exam Compendium PDF
  const handleDownloadCompendiumPdf = async () => {
    showToast(lang === 'en' ? 'Building 10-Exam Master Compendium PDF...' : 'Erstelle 10-Sätze Gesamtkompendium PDF...');
    try {
      const blob = generateLesenCompendiumPdfBlob(exams);
      downloadBlob(blob, `Goethe_A1_Lesen_Gesamtkompendium_${exams.length}_Saetze.pdf`);
      showToast(lang === 'en' ? 'Compendium PDF downloaded!' : 'Gesamtkompendium PDF heruntergeladen!');
    } catch (err) {
      console.error(err);
      showToast(lang === 'en' ? 'Error creating Compendium PDF.' : 'Fehler beim Erstellen des Kompendiums.');
    }
  };

  // Download Plain Text & Solutions for any exam
  const handleDownloadTxt = (exam: ExamModel) => {
    const rawExam = getRawGermanExam(exam);
    const num = String(rawExam.examNumber).padStart(2, '0');
    const text = generateExamSummaryText(rawExam);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    downloadBlob(blob, `Goethe_A1_Lesen_Satz_${num}_Uebersicht.txt`);
    showToast(lang === 'en' ? `Exam ${num} summary text downloaded!` : `Prüfung ${num} Textübersicht heruntergeladen!`);
  };

  // Download Markdown for any exam
  const handleDownloadMarkdown = (exam: ExamModel) => {
    const rawExam = getRawGermanExam(exam);
    const num = String(rawExam.examNumber).padStart(2, '0');
    const md = generateExamMarkdown(rawExam);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    downloadBlob(blob, `Goethe_A1_Lesen_Satz_${num}_Aufbereitung.md`);
    showToast(lang === 'en' ? `Exam ${num} Markdown downloaded!` : `Prüfung ${num} Markdown heruntergeladen!`);
  };

  // Download JSON schema for any exam
  const handleDownloadJson = (exam: ExamModel) => {
    const rawExam = getRawGermanExam(exam);
    const num = String(rawExam.examNumber).padStart(2, '0');
    const jsonStr = JSON.stringify(rawExam, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
    downloadBlob(blob, `Goethe_A1_Lesen_Satz_${num}_Daten.json`);
    showToast(lang === 'en' ? `Exam ${num} JSON data downloaded!` : `Prüfung ${num} JSON-Daten heruntergeladen!`);
  };

  // Quick handlers
  const handleExportPdf = () => handleDownloadSingleExamCandidatePdf(currentExam);
  const handleExportDocx = () => handleDownloadSingleExamCandidateDocx(currentExam);
  const handleExportBlankSheetPdf = () => handleDownloadSingleExamBlankSheetPdf(currentExam);
  const handleExportSolutionsPdf = () => handleDownloadSingleExamSolutionsPdf(currentExam);
  const handleExportSolutionsDocx = () => handleDownloadSingleExamSolutionsDocx(currentExam);

  // Bulk ZIP Export (All 10 Exams)
  const handleBulkZip = async () => {
    showToast(lang === 'en' ? 'Creating Master ZIP package for all 10 exams...' : 'Erstelle Master-ZIP-Paket für alle 10 Sätze...');
    try {
      await exportAllExamsZip(exams, (curr, total, statusText) => {
        showToast(`${statusText} (${curr}/${total})`);
      });
      showToast(lang === 'en' ? 'Master ZIP archive downloaded!' : 'Master-ZIP-Archiv erfolgreich heruntergeladen!');
    } catch (err) {
      console.error(err);
      showToast(lang === 'en' ? 'Error creating ZIP archive.' : 'Fehler beim Erstellen des ZIP-Archivs.');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-200 ${
      darkMode ? 'bg-slate-900 text-slate-100' : 'bg-slate-100 text-slate-900'
    }`}>
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-amber-500 text-slate-950 font-bold px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 text-xs border border-amber-400 animate-bounce">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <Header
        selectedExamTitle={currentExam.title}
        currentExamNumber={currentExam.examNumber}
        lang={lang}
        langMode={currentLangMode}
        onChangeLangMode={handleSetLangMode}
        isSaving={isSaving}
        themeConfig={currentAppTheme}
        darkMode={darkMode}
        onNavigateHome={() => setViewMode('dashboard')}
      />

      {/* Sub-Header Toolbar when viewing Solutions or Editor */}
      {(viewMode === 'solutions' || viewMode === 'editor') && (
        <div className="no-print bg-slate-850 border-b border-slate-800 px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Exam Switcher Dropdown & 10-Set Grid Matrix */}
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-semibold">{t.activeSet}</span>
            <select
              value={selectedExamId}
              onChange={(e) => setSelectedExamId(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-white font-bold rounded-lg px-2.5 py-1 text-xs outline-none focus:border-amber-400 cursor-pointer"
            >
              {exams.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  #{String(ex.examNumber).padStart(2, '0')}: {ex.title}
                </option>
              ))}
            </select>

            {/* Quick 10-Grid Numbers */}
            <div className="hidden sm:flex items-center gap-0.5 bg-slate-900 p-0.5 rounded-lg border border-slate-800">
              {exams.slice(0, 10).map((ex) => {
                const isSelected = ex.id === selectedExamId;
                return (
                  <button
                    key={ex.id}
                    onClick={() => setSelectedExamId(ex.id)}
                    title={`Satz ${ex.examNumber}: ${ex.title}`}
                    className={`w-6 h-6 rounded text-[11px] font-mono font-bold flex items-center justify-center transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-amber-500 text-slate-950 font-black shadow-sm'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800'
                    }`}
                  >
                    {ex.examNumber}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Controls: Undo, Redo, Download, Print */}
          <div className="flex items-center gap-2 ml-auto">
            <div className="flex items-center bg-slate-900 rounded-lg border border-slate-800 p-0.5">
              <button
                onClick={handleUndo}
                disabled={historyIndex <= 0}
                title={t.undo}
                className="p-1 text-slate-400 hover:text-white disabled:opacity-30 rounded cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleRedo}
                disabled={historyIndex >= history.length - 1}
                title={t.redo}
                className="p-1 text-slate-400 hover:text-white disabled:opacity-30 rounded cursor-pointer"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              onClick={() => setShowStylePanel(!showStylePanel)}
              className={`px-2.5 py-1 rounded-lg border flex items-center gap-1.5 transition-colors cursor-pointer ${
                showStylePanel ? 'bg-amber-500 text-slate-950 font-bold border-amber-400' : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              <span>{t.designStyles}</span>
            </button>

            <button
              onClick={() => setDownloadModalExam(currentExam)}
              title={t.downloadExamPackage}
              className="px-2.5 py-1 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 rounded-lg border border-amber-500/40 flex items-center gap-1.5 font-bold transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden md:inline">
                {lang === 'en'
                  ? `Download Set #${String(currentExam.examNumber).padStart(2, '0')}`
                  : `Satz #${String(currentExam.examNumber).padStart(2, '0')} laden`}
              </span>
              <span className="md:hidden">{t.downloadBtn}</span>
            </button>

            <button
              onClick={handlePrint}
              title={`${t.print} (Ctrl+P)`}
              className="px-2.5 py-1 bg-slate-900 hover:bg-slate-750 text-slate-300 rounded-lg border border-slate-700 flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{t.print}</span>
            </button>
          </div>
        </div>
      )}

      {/* Main View Area */}
      <main className="flex-1 p-4 md:p-8 pb-36 sm:pb-40 overflow-x-hidden">
        {/* VIEW: DASHBOARD */}
        {viewMode === 'dashboard' && (
          <Dashboard
            exams={exams}
            selectedExamId={selectedExamId}
            onSelectExam={(id) => setSelectedExamId(id)}
            onOpenExamView={(id, mode) => {
              setSelectedExamId(id);
              setViewMode(mode);
            }}
            onDuplicateExam={handleDuplicateExam}
            onResetExams={handleResetExams}
            onBulkZip={handleBulkZip}
            onOpenDownloadModal={(exam) => setDownloadModalExam(exam)}
            onOpenDownloadHub={() => setViewMode('download')}
            onOpenAiGenerator={() => setShowAiGeneratorModal(true)}
            lang={lang}
            currentThemeId={themeId}
            onChangeTheme={handleThemeChange}
            darkMode={darkMode}
            onToggleDarkMode={handleToggleDarkMode}
            themeConfig={currentAppTheme}
            onUpdateExam={handleUpdateExam}
            onDownloadPdf={handleDownloadSingleExamCandidatePdf}
            onDownloadDocx={handleDownloadSingleExamCandidateDocx}
            onDownloadSolutionsPdf={handleDownloadSingleExamSolutionsPdf}
            onDownloadSolutionsDocx={handleDownloadSingleExamSolutionsDocx}
            onApplyStyleToAll={handleApplyStyleToAll}
          />
        )}

        {/* VIEW: FULL-PAGE DOWNLOAD HUB CENTER */}
        {viewMode === 'download' && (
          <DownloadHubView
            exams={exams}
            selectedExam={currentExam}
            onSelectExamId={(id) => setSelectedExamId(id)}
            onUpdateExam={handleUpdateExam}
            onRestoreExams={handleRestoreExams}
            onOpenDownloadModal={(exam) => setDownloadModalExam(exam)}
            onPrint={handlePrint}
            lang={lang}
            darkMode={darkMode}
            themeConfig={currentAppTheme}
          />
        )}

        {/* VIEW: CANDIDATE EXAM PAPER PREVIEW */}
        {viewMode === 'paper' && (
          <div className="space-y-4 max-w-6xl mx-auto">
            <StreamlinedPreviewBar
              currentExam={currentExam}
              exams={exams}
              selectedExamId={selectedExamId}
              onSelectExamId={(id) => setSelectedExamId(id)}
              previewUiMode={previewUiMode}
              onChangePreviewUiMode={handleSetPreviewUiMode}
              pageFilter={pageFilter}
              onChangePageFilter={(p) => setPageFilter(p)}
              zoomLevel={zoomLevel}
              onZoomIn={() => setZoomLevel((z) => Math.min(150, z + 10))}
              onZoomOut={() => setZoomLevel((z) => Math.max(60, z - 10))}
              showStylePanel={showStylePanel}
              onToggleStylePanel={() => setShowStylePanel(!showStylePanel)}
              onDownloadModal={() => setDownloadModalExam(currentExam)}
              onPrint={handlePrint}
              lang={lang}
            />

            {previewUiMode === 'official-booklet' && (
              <div className="flex justify-center items-start gap-6">
                <div
                  ref={paperRef}
                  style={{
                    transform: zoomLevel !== 100 ? `scale(${zoomLevel / 100})` : undefined,
                    transformOrigin: 'top center',
                  }}
                  className="transition-transform duration-200"
                >
                  <OfficialExamPaper
                    exam={currentExam}
                    isEditable={false}
                    currentPageFilter={pageFilter}
                    lang={lang}
                  />
                </div>
                {showStylePanel && (
                  <div className="no-print w-80 flex-shrink-0 sticky top-28">
                    <StylePanel
                      styleConfig={currentExam.styleConfig}
                      onChangeStyle={(newSt) => {
                        const cloned = { ...currentExam, styleConfig: newSt };
                        handleUpdateExam(cloned);
                      }}
                      onApplyToAll={handleApplyStyleToAll}
                      lang={lang}
                    />
                  </div>
                )}
              </div>
            )}

            {previewUiMode === 'split-screen' && (
              <SplitScreenPreview exam={currentExam} lang={lang} />
            )}

            {previewUiMode === 'digital-exam' && (
              <DigitalExamPreview exam={currentExam} lang={lang} />
            )}

            {previewUiMode === 'accessible-reader' && (
              <AccessibleReaderPreview exam={currentExam} lang={lang} />
            )}
          </div>
        )}

        {/* VIEW: ANSWER KEY & SCAN-SHEET */}
        {viewMode === 'solutions' && (
          <div className="flex justify-center items-start gap-6">
            <div ref={solutionsRef} className="w-full max-w-4xl">
              <AnswerKeyPaper exam={currentExam} lang={lang} />
            </div>
            {showStylePanel && (
              <div className="no-print w-80 flex-shrink-0 sticky top-28">
                <StylePanel
                  styleConfig={currentExam.styleConfig}
                  onChangeStyle={(newSt) => {
                    const cloned = { ...currentExam, styleConfig: newSt };
                    handleUpdateExam(cloned);
                  }}
                  onApplyToAll={handleApplyStyleToAll}
                  lang={lang}
                />
              </div>
            )}
          </div>
        )}

        {/* VIEW: FULL INLINE EDITOR */}
        {viewMode === 'editor' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">
                  {lang === 'en' ? 'Question Paper Editor' : 'Prüfungsbogen-Editor'}
                </h2>
                <p className="text-xs text-slate-400">
                  {lang === 'en'
                    ? 'Changes are automatically saved live and instantly updated in the candidate sheet and solution sheet.'
                    : 'Änderungen werden live gespeichert und sofort im Kandidatenblatt sowie im Lösungsbogen aktualisiert.'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setViewMode('paper')}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-lg border border-slate-700 flex items-center gap-1.5 text-slate-200 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-amber-400" />
                  {t.paper}
                </button>
              </div>
            </div>
            <ExamEditor exam={currentExam} onUpdateExam={handleUpdateExam} lang={lang} />
          </div>
        )}

        {/* VIEW: INTERACTIVE SIMULATION TEST */}
        {viewMode === 'interactive' && (
          <InteractiveTestMode
            exam={currentExam}
            onExit={() => setViewMode('paper')}
            lang={lang}
          />
        )}
      </main>

      {/* Validation Modal */}
      {showValidationModal && (
        <ValidationModal
          exam={currentExam}
          onClose={() => setShowValidationModal(false)}
          lang={lang}
        />
      )}

      {/* Single Exam Download Modal */}
      {downloadModalExam && (
        <ExamDownloadModal
          exam={downloadModalExam}
          allExams={exams}
          onSelectExam={(e) => setDownloadModalExam(e)}
          onDownloadAllZip={handleBulkZip}
          onDownloadCompendiumPdf={handleDownloadCompendiumPdf}
          onClose={() => setDownloadModalExam(null)}
          lang={lang}
          onDownloadZip={handleDownloadSingleExamZip}
          onDownloadCandidatePdf={handleDownloadSingleExamCandidatePdf}
          onDownloadCandidateDocx={handleDownloadSingleExamCandidateDocx}
          onDownloadBlankSheetPdf={handleDownloadSingleExamBlankSheetPdf}
          onDownloadBlankSheetDocx={handleDownloadSingleExamBlankSheetDocx}
          onDownloadSolutionsPdf={handleDownloadSingleExamSolutionsPdf}
          onDownloadSolutionsDocx={handleDownloadSingleExamSolutionsDocx}
          onDownloadTxt={handleDownloadTxt}
          onDownloadMarkdown={handleDownloadMarkdown}
          onDownloadJson={handleDownloadJson}
          onUpdateExam={handleUpdateExam}
          onOpenFullDownloadHub={() => setViewMode('download')}
        />
      )}

      {/* AI Test Generator Wizard Modal */}
      {showAiGeneratorModal && (
        <AiTestGeneratorModal
          nextExamNumber={Math.max(...exams.map((e) => e.examNumber), 0) + 1}
          onClose={() => setShowAiGeneratorModal(false)}
          onExamCreated={handleExamCreated}
          onOpenExamView={(examId, mode) => {
            setSelectedExamId(examId);
            setViewMode(mode);
            setShowAiGeneratorModal(false);
          }}
          onDownloadZip={handleDownloadSingleExamZip}
          onDownloadCandidatePdf={handleDownloadSingleExamCandidatePdf}
          onDownloadCandidateDocx={handleDownloadSingleExamCandidateDocx}
          onDownloadSolutionsPdf={handleDownloadSingleExamSolutionsPdf}
          lang={lang}
        />
      )}

      {/* BOTTOM NAVIGATION BAR */}
      <BottomNavBar
        viewMode={viewMode}
        onChangeViewMode={(mode) => setViewMode(mode)}
        previewUiMode={previewUiMode}
        onChangePreviewUiMode={handleSetPreviewUiMode}
        pageFilter={pageFilter}
        onChangePageFilter={setPageFilter}
        lang={lang}
        langMode={currentLangMode}
        onChangeLangMode={handleSetLangMode}
        onToggleLang={handleToggleLang}
        darkMode={darkMode}
        onToggleDarkMode={handleToggleDarkMode}
        showStylePanel={showStylePanel}
        onToggleStylePanel={() => setShowStylePanel(!showStylePanel)}
        onOpenDownloadModal={() => setDownloadModalExam(currentExam)}
        onOpenValidation={() => setShowValidationModal(true)}
        onOpenAiGenerator={() => setShowAiGeneratorModal(true)}
        onPrint={handlePrint}
        onExportPdf={handleExportPdf}
        onExportDocx={handleExportDocx}
        onExportBlankSheetPdf={handleExportBlankSheetPdf}
        onExportSolutionsPdf={handleExportSolutionsPdf}
        onExportSolutionsDocx={handleExportSolutionsDocx}
        onExportCurrentExamZip={() => handleDownloadSingleExamZip(currentExam)}
        onExportCompendiumPdf={handleDownloadCompendiumPdf}
        onBulkZip={handleBulkZip}
        onInspectExam={() => {
          setViewMode('dashboard');
          setTimeout(() => {
            document.getElementById('pre-download-inspector')?.scrollIntoView({ behavior: 'smooth' });
          }, 100);
        }}
        currentExamNumber={currentExam.examNumber}
      />
    </div>
  );
}
