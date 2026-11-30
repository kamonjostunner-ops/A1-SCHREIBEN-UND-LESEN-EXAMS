import React, { useState } from 'react';
import {
  LayoutGrid,
  FileText,
  CheckCircle2,
  Edit3,
  Play,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  XCircle,
  HelpCircle,
  Languages,
  Moon,
  Sun,
  Palette,
  Download,
  Sparkles,
  FileCheck,
  Printer,
  X,
  Columns,
  Monitor,
  BookOpen,
  Eye,
  Archive,
  Layers,
} from 'lucide-react';
import { Language, LanguageMode } from '../../utils/lesen/i18n';
import { PreviewUiAlternative } from '../../types/lesenExam';

interface Props {
  viewMode: 'dashboard' | 'paper' | 'solutions' | 'editor' | 'interactive' | 'download';
  onChangeViewMode: (mode: 'dashboard' | 'paper' | 'solutions' | 'editor' | 'interactive' | 'download') => void;
  previewUiMode: PreviewUiAlternative;
  onChangePreviewUiMode: (mode: PreviewUiAlternative) => void;
  pageFilter?: 'all' | 1 | 2 | 3 | 4;
  onChangePageFilter?: (p: 'all' | 1 | 2 | 3 | 4) => void;
  lang: Language;
  onToggleLang: () => void;
  langMode?: LanguageMode;
  onChangeLangMode?: (mode: LanguageMode) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  showStylePanel: boolean;
  onToggleStylePanel: () => void;
  onOpenDownloadModal: () => void;
  onOpenValidation: () => void;
  onOpenAiGenerator: () => void;
  onPrint: () => void;
  onExportPdf: () => void;
  onExportDocx: () => void;
  onExportBlankSheetPdf?: () => void;
  onExportSolutionsPdf: () => void;
  onExportSolutionsDocx: () => void;
  onExportCurrentExamZip?: () => void;
  onExportCompendiumPdf?: () => void;
  onBulkZip: () => void;
  onInspectExam?: () => void;
  currentExamNumber?: number;
}

export const BottomNavBar: React.FC<Props> = ({
  viewMode,
  onChangeViewMode,
  previewUiMode,
  onChangePreviewUiMode,
  pageFilter = 'all',
  onChangePageFilter,
  lang,
  onToggleLang,
  langMode,
  onChangeLangMode,
  darkMode,
  onToggleDarkMode,
  showStylePanel,
  onToggleStylePanel,
  onOpenDownloadModal,
  onOpenValidation,
  onOpenAiGenerator,
  onPrint,
  onExportPdf,
  onExportDocx,
  onExportBlankSheetPdf,
  onExportSolutionsPdf,
  onExportSolutionsDocx,
  onExportCurrentExamZip,
  onExportCompendiumPdf,
  onBulkZip,
  onInspectExam,
  currentExamNumber = 1,
}) => {

  const [showSettingsDrawer, setShowSettingsDrawer] = useState<boolean>(false);
  const [activeSettingsSection, setActiveSettingsSection] = useState<'all' | 'display' | 'tools' | 'downloads'>('all');

  const isEn = lang === 'en';

  const navItems = [
    {
      id: 'dashboard' as const,
      label: 'OVERVIEW',
      icon: LayoutGrid,
    },
    {
      id: 'paper' as const,
      label: 'PREVIEW',
      icon: FileText,
      badge: '4',
    },
    {
      id: 'solutions' as const,
      label: 'SOLUTIONS',
      icon: CheckCircle2,
    },
    {
      id: 'editor' as const,
      label: 'EDITOR',
      icon: Edit3,
    },
    {
      id: 'interactive' as const,
      label: 'TEST',
      icon: Play,
    },
    {
      id: 'download' as const,
      label: 'DOWNLOAD',
      icon: Download,
      badge: 'ZIP',
    },
    {
      id: 'settings' as const,
      label: 'SETTINGS',
      icon: Settings,
    },
  ];

  const handleTabClick = (id: 'dashboard' | 'paper' | 'solutions' | 'editor' | 'interactive' | 'download' | 'settings') => {
    if (id === 'settings') {
      setShowSettingsDrawer(!showSettingsDrawer);
    } else {
      onChangeViewMode(id);
      setShowSettingsDrawer(false);
    }
  };

  const handleScrollLeft = () => {
    const el = document.getElementById('navbar-track-container');
    if (el) el.scrollBy({ left: -180, behavior: 'smooth' });
  };

  const handleScrollRight = () => {
    const el = document.getElementById('navbar-track-container');
    if (el) el.scrollBy({ left: 180, behavior: 'smooth' });
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 no-print select-none font-sans">
      {/* EXPANDABLE SETTINGS & CONTROLS DRAWER */}
      {showSettingsDrawer && (
        <div className="bg-[#0b0d10] backdrop-blur-2xl border-t border-slate-800 shadow-[0_-10px_35px_rgba(0,0,0,0.85)] p-4 sm:p-6 text-white animate-in slide-in-from-bottom duration-200 max-h-[85vh] overflow-y-auto">
          <div className="max-w-4xl mx-auto space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  <Settings className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-black uppercase tracking-wider text-white">
                    {isEn ? 'Settings & Control Panel' : 'Einstellungen & Prüfungszentrale'}
                  </h4>
                  <p className="text-xs text-slate-400">
                    {isEn
                      ? 'Combined controls for language, theme, A1 tools & direct downloads'
                      : 'Zentraler Zugriff auf Sprache, Design, KI-Werkzeuge und Downloads'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowSettingsDrawer(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Section Filter Chips */}
            <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3 overflow-x-auto text-xs font-semibold">
              <button
                onClick={() => setActiveSettingsSection('all')}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  activeSettingsSection === 'all'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {isEn ? 'All Settings' : 'Alle Optionen'}
              </button>
              <button
                onClick={() => setActiveSettingsSection('display')}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  activeSettingsSection === 'display'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {isEn ? '1. Language & Appearance' : '1. Sprache & Design'}
              </button>
              <button
                onClick={() => setActiveSettingsSection('tools')}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  activeSettingsSection === 'tools'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {isEn ? '2. Exam Tools & AI' : '2. KI- & Prüf-Tools'}
              </button>
              <button
                onClick={() => setActiveSettingsSection('downloads')}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  activeSettingsSection === 'downloads'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {isEn ? '3. Downloads & Print' : '3. Downloads & Druck'}
              </button>
            </div>

            {/* SECTION 1: LANGUAGE & APPEARANCE */}
            {(activeSettingsSection === 'all' || activeSettingsSection === 'display') && (
              <div className="space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Languages className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isEn ? '1. Language & Display' : '1. Sprache & Darstellung'}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  {/* Language Mode Control (Deutsch, Option A, Option B) */}
                  <div className="p-3 rounded-xl border border-slate-800 bg-slate-900/90 flex flex-col justify-between gap-2.5 sm:col-span-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white mb-0.5">
                          {isEn ? 'Language & Exam Mode' : 'Sprache & Übersetzungsmodus'}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {langMode === 'de'
                            ? (isEn ? 'Authentic German exam' : 'Originale A1-Prüfung')
                            : langMode === 'en_ui'
                            ? (isEn ? 'Option A: UI only, German papers' : 'Option A: Nur Oberfläche, Dt. Prüfung')
                            : (isEn ? 'Option B: Exam papers translated!' : 'Option B: Prüfung übersetzt!')}
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-950 border border-slate-800 text-[11px]">
                      <button
                        type="button"
                        onClick={() => onChangeLangMode ? onChangeLangMode('de') : onToggleLang()}
                        className={`py-1.5 px-1 rounded font-bold transition-all cursor-pointer text-center ${
                          (langMode === 'de' || (!langMode && lang === 'de'))
                            ? 'bg-amber-500 text-slate-950 shadow font-black'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <div>🇩🇪 DE</div>
                        <div className="text-[9px] opacity-80">Original</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onChangeLangMode ? onChangeLangMode('en_ui') : onToggleLang()}
                        className={`py-1.5 px-1 rounded font-bold transition-all cursor-pointer text-center ${
                          langMode === 'en_ui'
                            ? 'bg-sky-500 text-slate-950 shadow font-black'
                            : 'text-slate-400 hover:text-white'
                        }`}
                        title="Option A: Translates only all interface elements (exam papers in German)"
                      >
                        <div>🇬🇧 Opt. A</div>
                        <div className="text-[9px] opacity-80">UI Only</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onChangeLangMode ? onChangeLangMode('en_full') : onToggleLang()}
                        className={`py-1.5 px-1 rounded font-bold transition-all cursor-pointer text-center ${
                          langMode === 'en_full'
                            ? 'bg-emerald-500 text-slate-950 shadow font-black'
                            : 'text-slate-400 hover:text-white'
                        }`}
                        title="Option B: Translates even the exam papers (texts, situations, questions in English)"
                      >
                        <div>🇬🇧 Opt. B</div>
                        <div className="text-[9px] opacity-80">Full Exam</div>
                      </button>
                    </div>
                  </div>

                  {/* Dark / Light Mode */}
                  <div className="p-3 rounded-xl border border-slate-800 bg-slate-900/90 flex flex-col justify-between gap-2">
                    <div>
                      <div className="font-bold text-white mb-0.5">{isEn ? 'Theme Mode' : 'Farbschema'}</div>
                      <div className="text-[11px] text-slate-400">
                        {darkMode ? (isEn ? 'Dark mode active' : 'Dunkelmodus aktiv') : (isEn ? 'Light mode active' : 'Hellmodus aktiv')}
                      </div>
                    </div>
                    <button
                      onClick={onToggleDarkMode}
                      className="w-full py-1.5 px-3 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />}
                      <span>{darkMode ? (isEn ? 'Switch to Light Mode' : 'Zu Hellmodus wechseln') : (isEn ? 'Switch to Dark Mode' : 'Zu Dunkelmodus wechseln')}</span>
                    </button>
                  </div>

                  {/* Style & Typography Panel */}
                  <div className="p-3 rounded-xl border border-slate-800 bg-slate-900/90 flex flex-col justify-between gap-2">
                    <div>
                      <div className="font-bold text-white mb-0.5">{isEn ? 'Typography & Layout' : 'Typografie & Ränder'}</div>
                      <div className="text-[11px] text-slate-400">{isEn ? 'Font size, note lines, layout' : 'Schriftart, Notizlinien, Layout'}</div>
                    </div>
                    <button
                      onClick={() => {
                        onToggleStylePanel();
                        if (viewMode !== 'paper') onChangeViewMode('paper');
                        setShowSettingsDrawer(false);
                      }}
                      className={`w-full py-1.5 px-3 rounded-lg border font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                        showStylePanel
                          ? 'bg-amber-500 text-slate-950 border-amber-500'
                          : 'border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200'
                      }`}
                    >
                      <Palette className="w-4 h-4 text-amber-400" />
                      <span>{showStylePanel ? (isEn ? 'Hide Style Panel' : 'Stil-Panel schließen') : (isEn ? 'Open Style Panel' : 'Stil-Panel öffnen')}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 2: EXAM TOOLS & AI */}
            {(activeSettingsSection === 'all' || activeSettingsSection === 'tools') && (
              <div className="space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isEn ? '2. Exam Tools & AI Generation' : '2. KI- & Prüf-Tools'}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  {/* AI Generator */}
                  <button
                    onClick={() => {
                      onOpenAiGenerator();
                      setShowSettingsDrawer(false);
                    }}
                    className="p-3 rounded-xl border border-amber-500/40 bg-gradient-to-br from-amber-500/10 to-amber-600/20 hover:from-amber-500/20 hover:to-amber-600/30 flex flex-col justify-between gap-3 text-left transition-all cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-amber-400" />
                        <span className="font-bold text-amber-300">{isEn ? 'AI Exam Generator' : 'KI-Prüfungsautor'}</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-amber-400/60 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      {isEn ? 'Draft custom A1 mock exam sets with topics, full answer keys and citations.' : 'Neue A1-Modellsätze automatisch nach Start Deutsch 1 Norm erstellen.'}
                    </p>
                  </button>

                  {/* Norm Check / Validation */}
                  <button
                    onClick={() => {
                      onOpenValidation();
                      setShowSettingsDrawer(false);
                    }}
                    className="p-3 rounded-xl border border-slate-800 bg-slate-900/90 hover:bg-slate-800 flex flex-col justify-between gap-3 text-left transition-all cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <FileCheck className="w-4 h-4 text-emerald-400" />
                        <span className="font-bold text-slate-200">{isEn ? 'A1 Norm Validator' : 'Start Deutsch 1 Prüfer'}</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                    <p className="text-[11px] text-slate-400 leading-snug">
                      {isEn ? 'Run automated audit for items 1–15, word counts, and A1 vocabulary rules.' : 'Prüft 1–15 Items, Wortgrenzen und A1-Wortschatz auf Konformität.'}
                    </p>
                  </button>

                  {/* Pre-Download Inspector */}
                  <button
                    onClick={() => {
                      if (onInspectExam) onInspectExam();
                      else {
                        onChangeViewMode('dashboard');
                        setTimeout(() => {
                          document.getElementById('pre-download-inspector')?.scrollIntoView({ behavior: 'smooth' });
                        }, 100);
                      }
                      setShowSettingsDrawer(false);
                    }}
                    className="p-3 rounded-xl border border-slate-800 bg-slate-900/90 hover:bg-slate-800 flex flex-col justify-between gap-3 text-left transition-all cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Eye className="w-4 h-4 text-rose-400" />
                        <span className="font-bold text-slate-200">{isEn ? 'Exam Inspector' : 'Prüfungsinspektor'}</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                    <p className="text-[11px] text-slate-400 leading-snug">
                      {isEn ? 'Simulate multi-page DOCX and PDF layouts before exporting.' : 'Gesamtprüfung mit allen Teilen und Layouts vor dem Download einsehen.'}
                    </p>
                  </button>
                </div>
              </div>
            )}

            {/* SECTION 3: DOWNLOADS & PRINT */}
            {(activeSettingsSection === 'all' || activeSettingsSection === 'downloads') && (
              <div className="space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Download className="w-3.5 h-3.5 text-sky-400" />
                  <span>{isEn ? '3. Downloads & Printing Center' : '3. Downloads & Druckzentrum'}</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 text-xs">
                  {/* Download Package Modal */}
                  <button
                    onClick={() => {
                      onOpenDownloadModal();
                      setShowSettingsDrawer(false);
                    }}
                    className="p-2.5 rounded-xl border border-sky-500/40 bg-sky-500/10 hover:bg-sky-500/20 text-slate-200 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer text-center"
                  >
                    <Download className="w-4 h-4 text-sky-400" />
                    <span className="font-bold text-[11px]">{isEn ? 'Download Menu' : 'Download-Menü'}</span>
                    <span className="text-[10px] text-slate-400">{isEn ? 'Format picker' : 'Formate wählen'}</span>
                  </button>

                  {/* Current Exam ZIP */}
                  {onExportCurrentExamZip && (
                    <button
                      onClick={() => {
                        onExportCurrentExamZip();
                        setShowSettingsDrawer(false);
                      }}
                      className="p-2.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-200 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer text-center"
                    >
                      <Archive className="w-4 h-4 text-amber-400" />
                      <span className="font-bold text-[11px]">{isEn ? `Set #${currentExamNumber} ZIP` : `Satz #${currentExamNumber} ZIP`}</span>
                      <span className="text-[10px] text-slate-400">{isEn ? 'All files' : 'Komplettpaket'}</span>
                    </button>
                  )}

                  {/* Candidate Paper PDF */}
                  <button
                    onClick={() => {
                      onExportPdf();
                      setShowSettingsDrawer(false);
                    }}
                    className="p-2.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-200 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer text-center"
                  >
                    <FileText className="w-4 h-4 text-rose-400" />
                    <span className="font-bold text-[11px]">{isEn ? 'Paper PDF' : 'Kandidat PDF'}</span>
                    <span className="text-[10px] text-slate-400">DIN A4</span>
                  </button>

                  {/* Candidate Paper DOCX */}
                  <button
                    onClick={() => {
                      onExportDocx();
                      setShowSettingsDrawer(false);
                    }}
                    className="p-2.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-200 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer text-center"
                  >
                    <FileText className="w-4 h-4 text-blue-400" />
                    <span className="font-bold text-[11px]">{isEn ? 'Paper DOCX' : 'Kandidat DOCX'}</span>
                    <span className="text-[10px] text-slate-400">Word</span>
                  </button>

                  {/* Blank Answer Sheet PDF */}
                  {onExportBlankSheetPdf && (
                    <button
                      onClick={() => {
                        onExportBlankSheetPdf();
                        setShowSettingsDrawer(false);
                      }}
                      className="p-2.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-200 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer text-center"
                    >
                      <FileText className="w-4 h-4 text-sky-400" />
                      <span className="font-bold text-[11px]">{isEn ? 'Blank Sheet PDF' : 'Blanko-Bogen'}</span>
                      <span className="text-[10px] text-slate-400">A1 Antwortbogen</span>
                    </button>
                  )}

                  {/* Solutions PDF */}
                  <button
                    onClick={() => {
                      onExportSolutionsPdf();
                      setShowSettingsDrawer(false);
                    }}
                    className="p-2.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-200 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer text-center"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span className="font-bold text-[11px]">{isEn ? 'Solutions PDF' : 'Lösungen PDF'}</span>
                    <span className="text-[10px] text-slate-400">Scan-Bogen</span>
                  </button>

                  {/* Solutions DOCX */}
                  <button
                    onClick={() => {
                      onExportSolutionsDocx();
                      setShowSettingsDrawer(false);
                    }}
                    className="p-2.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-200 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer text-center"
                  >
                    <CheckCircle2 className="w-4 h-4 text-blue-400" />
                    <span className="font-bold text-[11px]">{isEn ? 'Solutions DOCX' : 'Lösungen DOCX'}</span>
                    <span className="text-[10px] text-slate-400">Word</span>
                  </button>

                  {/* 10-Exam Compendium PDF */}
                  {onExportCompendiumPdf && (
                    <button
                      onClick={() => {
                        onExportCompendiumPdf();
                        setShowSettingsDrawer(false);
                      }}
                      className="p-2.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-200 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer text-center"
                    >
                      <BookOpen className="w-4 h-4 text-amber-400" />
                      <span className="font-bold text-[11px]">{isEn ? '10-Set PDF' : 'Kompendium PDF'}</span>
                      <span className="text-[10px] text-slate-400">Alle 10 Sätze</span>
                    </button>
                  )}

                  {/* Bulk ZIP all 10 Exams */}
                  <button
                    onClick={() => {
                      onBulkZip();
                      setShowSettingsDrawer(false);
                    }}
                    className="p-2.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-200 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer text-center"
                  >
                    <Layers className="w-4 h-4 text-amber-400" />
                    <span className="font-bold text-[11px]">{isEn ? '10 Exams ZIP' : 'Alle 10 Sätze'}</span>
                    <span className="text-[10px] text-slate-400">{isEn ? 'Bulk package' : 'Master-Archiv'}</span>
                  </button>

                  {/* Print */}
                  <button
                    onClick={() => {
                      onPrint();
                      setShowSettingsDrawer(false);
                    }}
                    className="p-2.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-200 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer text-center"
                  >
                    <Printer className="w-4 h-4 text-neutral-300" />
                    <span className="font-bold text-[11px]">{isEn ? 'Print Page' : 'Drucken'}</span>
                    <span className="text-[10px] text-slate-400">Strg + P</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* NAVIGATION PANEL MATCHING SCREENSHOT EXACTLY */}
      <nav className="bg-[#0b0c0e] text-white border-t border-[#1b2028] shadow-[0_-5px_25px_rgba(0,0,0,0.95)]">
        {/* Top Hint Bar: — SWIPE ⇄ TO SWITCH TABS — */}
        <div className="pt-2.5 pb-1 text-center font-mono text-[10px] tracking-[0.2em] text-[#6c788e] uppercase flex items-center justify-center gap-3 select-none">
          <span className="w-10 h-[2px] bg-[#272d38] rounded-full" />
          <span className="flex items-center gap-1.5 font-mono">
            SWIPE <span className="text-[#8a99b3] font-bold">⇄</span> TO SWITCH TABS
          </span>
          <span className="w-10 h-[2px] bg-[#272d38] rounded-full" />
        </div>

        {/* Embedded A4 PREVIEW Page Controller Bar when in PREVIEW mode */}
        {viewMode === 'paper' && (
          <div className="bg-[#12151c] border-y border-[#1c222f] px-3 py-1.5 flex items-center justify-center gap-1.5 overflow-x-auto text-[11px] font-mono no-scrollbar">
            <span className="text-amber-400 font-bold uppercase shrink-0 text-[10px] mr-1">
              A4 PREVIEW:
            </span>
            <button
              onClick={() => onChangePageFilter?.('all')}
              className={`px-2.5 py-0.5 rounded font-bold transition-colors cursor-pointer shrink-0 ${
                pageFilter === 'all'
                  ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                  : 'bg-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              {isEn ? 'All (4)' : 'Alle (4)'}
            </button>
            {[
              { p: 1, label: isEn ? 'P.1 Cover' : 'S.1 Deckblatt' },
              { p: 2, label: 'Teil 1 (1–5)' },
              { p: 3, label: 'Teil 2 (6–10)' },
              { p: 4, label: 'Teil 3 (11–15)' },
            ].map(({ p, label }) => (
              <button
                key={p}
                onClick={() => onChangePageFilter?.(p as 1 | 2 | 3 | 4)}
                className={`px-2 py-0.5 rounded font-bold transition-colors cursor-pointer shrink-0 ${
                  pageFilter === p
                    ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                    : 'bg-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}


        {/* Main Tab Strip with Left/Right Arrows */}
        <div className="px-2 sm:px-4 py-2 flex items-center justify-between gap-1 sm:gap-2">
          {/* Left Scroll Arrow */}
          <button
            onClick={handleScrollLeft}
            className="p-1.5 text-[#525d73] hover:text-white transition-colors cursor-pointer shrink-0"
            title={isEn ? 'Scroll left' : 'Nach links scrollen'}
            aria-label="Scroll left"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Navigation Track */}
          <div
            id="navbar-track-container"
            className="flex-1 flex items-center justify-around overflow-x-auto no-scrollbar scroll-smooth gap-1 sm:gap-2 py-1"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.id === 'settings'
                  ? showSettingsDrawer
                  : viewMode === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => handleTabClick(item.id)}
                  className="relative flex flex-col items-center justify-center px-3 py-1 text-center group cursor-pointer shrink-0 transition-all select-none"
                >
                  {/* Active Luminous White Bar Indicator above the icon */}
                  {isActive && (
                    <div className="absolute -top-3.5 left-1/2 transform -translate-x-1/2 w-8 h-[3.5px] bg-white rounded-full shadow-[0_0_12px_2px_rgba(255,255,255,0.95)]" />
                  )}

                  {/* Icon */}
                  <div className="relative mb-1">
                    <Icon
                      className={`w-5 h-5 transition-colors ${
                        isActive ? 'text-white' : 'text-[#808d9e] group-hover:text-slate-200'
                      }`}
                    />
                  </div>

                  {/* Label & Optional Badge */}
                  <div className="flex items-center gap-1">
                    <span
                      className={`text-[11px] font-black tracking-wider uppercase font-sans ${
                        isActive ? 'text-white font-extrabold' : 'text-[#808d9e] group-hover:text-slate-200'
                      }`}
                    >
                      {item.label}
                    </span>

                    {/* Amber Badge (e.g., "4" on PREVIEW) */}
                    {item.badge && (
                      <span className="px-1.5 py-0.2 text-[10px] font-extrabold bg-[#d97706] text-black rounded-md shadow-xs leading-none">
                        {item.badge}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Scroll Arrow */}
          <button
            onClick={handleScrollRight}
            className="p-1.5 text-[#525d73] hover:text-white transition-colors cursor-pointer shrink-0"
            title={isEn ? 'Scroll right' : 'Nach rechts scrollen'}
            aria-label="Scroll right"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Bottom Status Bar matching screenshot (Red X 1, Blue i 5, ChevronUp) + DOWNLOAD quick access */}
        <div className="bg-[#121418] border-t border-[#1b2028] px-3 sm:px-4 py-1.5 flex items-center justify-between gap-3 text-xs font-mono select-none">
          {/* Direct Quick DOWNLOAD Section on Navigation Panel */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenDownloadModal()}
              className="flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-bold tracking-tight bg-[#1b2028] hover:bg-slate-800 text-emerald-400 border border-emerald-500/30 hover:border-emerald-500/60 transition-all cursor-pointer"
              title={isEn ? 'Download Exam Papers (PDF, DOCX, ZIP)' : 'Prüfungsunterlagen herunterladen (PDF, Word, ZIP)'}
            >
              <Download className="w-3 h-3" />
              <span>DOWNLOAD</span>
              <span className="text-[9px] px-1 rounded bg-black/40 text-emerald-300 font-mono font-bold">
                PDF·ZIP
              </span>
            </button>

            {onBulkZip && (
              <button
                onClick={() => onBulkZip()}
                className="hidden sm:flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-[#1b2028] hover:bg-slate-800 text-amber-400 border border-amber-500/30 transition-all cursor-pointer"
                title={isEn ? 'Download all 10 exam sets in batch ZIP' : 'Alle 10 Prüfungssätze als ZIP herunterladen'}
              >
                <Archive className="w-3 h-3 text-amber-400" />
                <span>10 Sätze ZIP</span>
              </button>
            )}
          </div>

          {/* Right side indicators */}
          <div className="flex items-center gap-3.5">
          {/* Red X Badge (1 error/alert count) */}
          <div className="flex items-center gap-1 font-bold text-xs" title="1 Alert / Status Item">
            <XCircle className="w-4 h-4 text-[#ef4444] fill-[#ef4444]/20" />
            <span className="text-[#e2e8f0] text-[11px] font-mono font-bold">1</span>
          </div>

          {/* Blue Info Badge (5 info items) */}
          <div className="flex items-center gap-1 font-bold text-xs" title="5 Info Modules">
            <HelpCircle className="w-4 h-4 text-[#3b82f6] fill-[#3b82f6]/20" />
            <span className="text-[#e2e8f0] text-[11px] font-mono font-bold">5</span>
          </div>

          {/* Up Chevron / Toggle */}
            <button
              onClick={() => setShowSettingsDrawer(!showSettingsDrawer)}
              className="text-[#94a3b8] hover:text-white p-0.5 cursor-pointer transition-colors"
              title={showSettingsDrawer ? (isEn ? 'Close Options' : 'Optionen schließen') : (isEn ? 'Open Options' : 'Optionen öffnen')}
              aria-label="Toggle options drawer"
            >
              <ChevronUp className={`w-4 h-4 transition-transform ${showSettingsDrawer ? 'rotate-180 text-amber-400' : ''}`} />
            </button>
          </div>
        </div>
      </nav>
    </div>
  );
};
