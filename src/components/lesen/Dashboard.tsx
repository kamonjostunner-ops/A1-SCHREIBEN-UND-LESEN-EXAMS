import React, { useState } from 'react';
import { ExamModel } from '../../types/lesenExam';
import { translations, Language } from '../../utils/lesen/i18n';
import { AppThemeId, AppThemeConfig } from '../../utils/lesen/theme';
import { AppSettingsSection } from './AppSettingsSection';
import { ExamPreDownloadInspector } from './ExamPreDownloadInspector';
import {
  Search,
  SlidersHorizontal,
  Copy,
  FileText,
  CheckCircle,
  Sparkles,
  Download,
  Play,
  RotateCcw,
  Settings,
  Eye,
  Layers,
  LayoutGrid,
  Grid,
  Columns,
  List,
  MapPin,
} from 'lucide-react';

interface Props {
  exams: ExamModel[];
  selectedExamId: string;
  onSelectExam: (id: string) => void;
  onOpenExamView: (id: string, mode: 'paper' | 'solutions' | 'editor' | 'interactive') => void;
  onDuplicateExam: (id: string) => void;
  onResetExams: () => void;
  onBulkZip: () => void;
  onOpenDownloadModal?: (exam: ExamModel) => void;
  onOpenDownloadHub?: () => void;
  onOpenAiGenerator?: () => void;
  lang: Language;
  currentThemeId: AppThemeId;
  onChangeTheme: (themeId: AppThemeId) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  themeConfig: AppThemeConfig;
  onUpdateExam: (updated: ExamModel) => void;
  onDownloadPdf: (exam: ExamModel) => Promise<void>;
  onDownloadDocx: (exam: ExamModel) => Promise<void>;
  onDownloadSolutionsPdf: (exam: ExamModel) => Promise<void>;
  onDownloadSolutionsDocx: (exam: ExamModel) => Promise<void>;
  onApplyStyleToAll?: () => void;
}

export const Dashboard: React.FC<Props> = ({
  exams,
  selectedExamId,
  onSelectExam,
  onOpenExamView,
  onDuplicateExam,
  onResetExams,
  onBulkZip,
  onOpenDownloadModal,
  onOpenDownloadHub,
  onOpenAiGenerator,
  lang,
  currentThemeId,
  onChangeTheme,
  darkMode,
  onToggleDarkMode,
  themeConfig,
  onUpdateExam,
  onDownloadPdf,
  onDownloadDocx,
  onDownloadSolutionsPdf,
  onDownloadSolutionsDocx,
  onApplyStyleToAll,
}) => {
  const t = translations[lang];
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Ready' | 'Draft' | 'Exported'>('all');
  const [sortBy, setSortBy] = useState<'number' | 'title' | 'updated'>('number');
  const [confirmReset, setConfirmReset] = useState(false);
  const [gridMode, setGridMode] = useState<'4-col' | '3-col' | '5-col' | '2-col'>(() => {
    try {
      const saved = localStorage.getItem('a1_reading_grid_mode');
      return saved === '4-col' || saved === '5-col' || saved === '2-col' || saved === '3-col' ? saved : '4-col';
    } catch {
      return '4-col';
    }
  });

  const handleSetGridMode = (mode: '4-col' | '3-col' | '5-col' | '2-col') => {
    setGridMode(mode);
    try {
      localStorage.setItem('a1_reading_grid_mode', mode);
    } catch {
      // ignore
    }
  };

  const filtered = exams
    .filter((e) => {
      const matchSearch =
        e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.theme.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.candidateInfo.city.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = statusFilter === 'all' || e.status === statusFilter;
      return matchSearch && matchStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'number') return a.examNumber - b.examNumber;
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });

  const readyCount = exams.filter((e) => e.status === 'Ready' || e.status === 'Exported').length;
  const progressPercent = exams.length > 0 ? Math.round((readyCount / exams.length) * 100) : 0;

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className={`max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12 transition-colors duration-200 ${darkMode ? 'text-slate-100' : 'text-slate-800'}`}>
      {/* Hero Banner */}
      <div
        className={`border rounded-2xl p-6 md:p-8 shadow-2xl relative overflow-hidden ${
          darkMode
            ? 'bg-gradient-to-br from-slate-800 via-slate-850 to-slate-900 border-slate-700/80'
            : 'bg-gradient-to-br from-white via-slate-50 to-amber-50/30 border-slate-200 shadow-md text-slate-900'
        }`}
      >
        <div className="max-w-2xl space-y-3 z-10 relative">
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider">
            <span className={themeConfig.accentText}>{t.heroBadge}</span>
          </div>
          <h1 className={`text-3xl md:text-4xl font-black tracking-tight ${darkMode ? 'text-white' : 'text-slate-950'}`}>
            {t.heroTitle}
          </h1>
          <p className={`text-sm leading-relaxed ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
            {t.heroDescription}
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            {onOpenAiGenerator && (
              <button
                onClick={onOpenAiGenerator}
                className="px-4 py-2 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-400 hover:from-amber-300 hover:to-amber-500 text-slate-950 text-xs font-black rounded-lg shadow-xl flex items-center gap-2 transition-all cursor-pointer transform hover:scale-[1.02] border border-amber-300"
              >
                <Sparkles className="w-4 h-4 fill-slate-950 text-slate-950" />
                <span>{lang === 'en' ? 'New A1 Set Generator' : 'Neuer A1-Modellsatz'}</span>
              </button>
            )}
            {onOpenDownloadHub && (
              <button
                onClick={onOpenDownloadHub}
                className="px-4 py-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-black rounded-lg shadow-lg flex items-center gap-2 transition-all cursor-pointer"
              >
                <Layers className="w-4 h-4 text-emerald-400" />
                <span>{lang === 'en' ? 'Download Center (10 Sets)' : 'Download-Center (10 Sätze)'}</span>
              </button>
            )}
            <button
              onClick={onBulkZip}
              className={`px-4 py-2 text-xs font-bold rounded-lg border shadow-lg flex items-center gap-2 transition-all cursor-pointer ${
                darkMode
                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                  : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-300'
              }`}
            >
              <Download className={`w-4 h-4 ${themeConfig.accentText}`} />
              {t.downloadAllBtn}
            </button>
            <button
              onClick={() => scrollToSection('app-settings-section')}
              className={`px-3 py-2 text-xs font-bold rounded-lg border flex items-center gap-1.5 transition-colors cursor-pointer ${
                darkMode
                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                  : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
              }`}
            >
              <Settings className="w-3.5 h-3.5 text-amber-500" />
              <span>{lang === 'en' ? 'Settings & Themes ↓' : 'Einstellungen & Themes ↓'}</span>
            </button>
            <button
              onClick={() => scrollToSection('pre-download-inspector')}
              className={`px-3 py-2 text-xs font-bold rounded-lg border flex items-center gap-1.5 transition-colors cursor-pointer ${
                darkMode
                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                  : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
              }`}
            >
              <Eye className="w-3.5 h-3.5 text-rose-500" />
              <span>{lang === 'en' ? 'Visual Inspector ↓' : 'Vorschau & DOCX/PDF ↓'}</span>
            </button>
            <button
              onClick={() => {
                if (!confirmReset) {
                  setConfirmReset(true);
                  setTimeout(() => setConfirmReset(false), 3500);
                  return;
                }
                setConfirmReset(false);
                onResetExams();
              }}
              className={`px-3 py-2 text-xs font-medium rounded-lg border flex items-center gap-1.5 transition-colors cursor-pointer ${
                confirmReset
                  ? 'bg-rose-600 hover:bg-rose-700 text-white border-rose-700 font-bold'
                  : darkMode
                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-300 border-slate-700'
                  : 'bg-white hover:bg-slate-100 text-slate-500 hover:text-slate-700 border-slate-300'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {confirmReset
                ? (lang === 'en' ? 'Confirm Reset?' : 'Wirklich zurücksetzen?')
                : t.resetAllBtn}
            </button>
          </div>
        </div>

        {/* Progress tracker pill */}
        <div
          className={`mt-6 md:mt-0 md:absolute md:right-8 md:top-8 border p-4 rounded-xl shadow-lg w-64 ${
            darkMode ? 'bg-slate-900/90 border-slate-700 text-slate-300' : 'bg-white/95 border-slate-200 text-slate-700'
          }`}
        >
          <div className="flex justify-between items-baseline mb-2">
            <span className="text-xs font-bold">{t.readinessTitle}</span>
            <span className={`text-xs font-mono font-bold ${themeConfig.accentText}`}>
              {readyCount} / {exams.length} {t.readinessCount}
            </span>
          </div>
          <div className={`w-full h-2.5 rounded-full overflow-hidden border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-200 border-slate-300'}`}>
            <div
              className={`h-full rounded-full transition-all duration-500 ${themeConfig.accentBg}`}
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2">
            <span>{t.passMarkInfo}</span>
            <span className="font-mono font-bold">{progressPercent}%</span>
          </div>
        </div>
      </div>

      {/* QUICK 10-EXAM SETS MATRIX GRID */}
      <div
        className={`p-4 rounded-2xl border transition-colors ${
          darkMode ? 'bg-slate-850/90 border-slate-700/80 shadow-xl' : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <LayoutGrid className="w-4 h-4 text-amber-500" />
            <h2 className="text-xs font-black uppercase tracking-wider text-inherit">
              {lang === 'en' ? 'Quick 10-Set A1 Exam Grid' : 'Prüfungsraster (Alle 10 A1-Modellsätze)'}
            </h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 font-bold border border-amber-500/20">
              10 Sätze · 150 Items
            </span>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            {lang === 'en' ? 'Select any set in the grid:' : 'Satz im Raster auswählen:'}
          </span>
        </div>

        {/* 10-Cell Grid Matrix */}
        <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
          {exams.map((ex) => {
            const isSelected = ex.id === selectedExamId;
            const num = String(ex.examNumber).padStart(2, '0');
            const isReady = ex.status === 'Ready';
            const isExported = ex.status === 'Exported';

            return (
              <button
                key={ex.id}
                onClick={() => onSelectExam(ex.id)}
                title={`${ex.title} (${ex.theme})`}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between group relative ${
                  isSelected
                    ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-lg ring-2 ring-amber-300 font-bold scale-[1.03]'
                    : darkMode
                    ? 'bg-slate-900/90 hover:bg-slate-800 border-slate-750 text-slate-300 hover:border-slate-600'
                    : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className={`text-[11px] font-mono font-black ${isSelected ? 'text-slate-950' : 'text-inherit'}`}>
                    #{num}
                  </span>
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      isReady ? 'bg-emerald-400' : isExported ? 'bg-blue-400' : 'bg-amber-400'
                    }`}
                    title={ex.status}
                  />
                </div>
                <div className={`text-[10px] font-bold line-clamp-1 leading-tight ${isSelected ? 'text-slate-950' : ''}`}>
                  {ex.theme.split('&')[0].trim()}
                </div>
                <div className={`text-[9px] font-mono mt-1 ${isSelected ? 'text-slate-800' : 'text-slate-400'}`}>
                  15 It. · 25m
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter, Search, and Grid Layout Switcher Bar */}
      <div
        className={`p-4 rounded-xl border flex flex-col lg:flex-row items-center justify-between gap-4 text-xs ${
          darkMode ? 'bg-slate-850/80 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder={t.searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full border rounded-lg pl-9 pr-4 py-2 outline-none focus:border-amber-400 transition-colors ${
              darkMode ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
            }`}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3 w-full lg:w-auto">
          <div className="flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-400 font-semibold">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className={`border rounded-lg px-2.5 py-1.5 outline-none font-medium cursor-pointer ${
                darkMode ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-300 text-slate-800'
              }`}
            >
              <option value="all">{t.statusAll}</option>
              <option value="Ready">{t.statusReady}</option>
              <option value="Draft">{t.statusDraft}</option>
              <option value="Exported">{lang === 'en' ? 'Exported' : 'Exportiert'}</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 font-semibold">{lang === 'en' ? 'Sort:' : 'Sortierung:'}</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className={`border rounded-lg px-2.5 py-1.5 outline-none font-medium cursor-pointer ${
                darkMode ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-300 text-slate-800'
              }`}
            >
              <option value="number">{t.sortNumber}</option>
              <option value="title">{t.sortTitle}</option>
              <option value="updated">{t.sortUpdated}</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 pl-2 border-l border-slate-700/50">
            <span className="text-slate-400 font-semibold hidden sm:inline">
              {lang === 'en' ? 'Grid:' : 'Raster:'}
            </span>
            <div className={`flex items-center p-0.5 rounded-lg border ${darkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-100 border-slate-300'}`}>
              <button
                onClick={() => handleSetGridMode('4-col')}
                title={lang === 'en' ? '4 Exam Sets in Grid (Recommended)' : '4 Prüfungssätze im Raster (Empfohlen)'}
                className={`p-1.5 rounded-md flex items-center gap-1 text-xs font-bold transition-all cursor-pointer ${
                  gridMode === '4-col'
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="text-[10px] hidden md:inline">4-Col</span>
              </button>
              <button
                onClick={() => handleSetGridMode('3-col')}
                title={lang === 'en' ? '3 Columns Standard Grid' : 'Standard-Raster (3 Spalten)'}
                className={`p-1.5 rounded-md flex items-center gap-1 text-xs font-bold transition-all cursor-pointer ${
                  gridMode === '3-col'
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Columns className="w-3.5 h-3.5" />
                <span className="text-[10px] hidden md:inline">3-Col</span>
              </button>
              <button
                onClick={() => handleSetGridMode('5-col')}
                title={lang === 'en' ? '5 Columns High-Density Compact Grid' : 'Kompakt-Raster (5 Spalten)'}
                className={`p-1.5 rounded-md flex items-center gap-1 text-xs font-bold transition-all cursor-pointer ${
                  gridMode === '5-col'
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Grid className="w-3.5 h-3.5" />
                <span className="text-[10px] hidden md:inline">5-Col</span>
              </button>
              <button
                onClick={() => handleSetGridMode('2-col')}
                title={lang === 'en' ? '2 Columns Detailed Inspection Grid' : 'Detail-Raster (2 Spalten)'}
                className={`p-1.5 rounded-md flex items-center gap-1 text-xs font-bold transition-all cursor-pointer ${
                  gridMode === '2-col'
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span className="text-[10px] hidden md:inline">2-Col</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* RESPONSIVE GRID OF EXAM CARDS */}
      <div
        className={
          gridMode === '4-col'
            ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5'
            : gridMode === '5-col'
            ? 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4'
            : gridMode === '2-col'
            ? 'grid grid-cols-1 lg:grid-cols-2 gap-6'
            : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
        }
      >
        {filtered.map((exam) => {
          const isSelected = exam.id === selectedExamId;
          const numStr = String(exam.examNumber).padStart(2, '0');
          const teaser = exam.teil1?.message1?.body || '';

          if (gridMode === '4-col') {
            return (
              <div
                key={exam.id}
                onClick={() => onSelectExam(exam.id)}
                className={`border-2 rounded-2xl p-4.5 transition-all duration-200 cursor-pointer flex flex-col justify-between group ${
                  isSelected
                    ? `${themeConfig.accentBorder} ${
                        darkMode ? 'bg-slate-800/95 shadow-xl ring-2 ring-amber-500/60' : 'bg-amber-50/50 shadow-lg ring-2 ring-amber-400'
                      }`
                    : darkMode
                    ? 'border-slate-800 bg-slate-850/80 hover:border-slate-700 hover:bg-slate-800/80 shadow-md'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 shadow-sm'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-xs font-mono font-black px-2 py-0.5 rounded-lg border ${
                          isSelected
                            ? themeConfig.badgeBg
                            : darkMode
                            ? 'bg-slate-900 text-slate-300 border-slate-700'
                            : 'bg-slate-100 text-slate-700 border-slate-300'
                        }`}
                      >
                        SATZ #{numStr}
                      </span>
                    </div>
                    <span
                      className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                        exam.status === 'Ready'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : exam.status === 'Exported'
                          ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {exam.status === 'Ready'
                        ? (lang === 'en' ? 'Ready' : 'Bereit')
                        : exam.status === 'Exported'
                        ? (lang === 'en' ? 'Exported' : 'Exportiert')
                        : (lang === 'en' ? 'Draft' : 'Entwurf')}
                    </span>
                  </div>

                  <h3 className={`font-extrabold text-sm tracking-tight line-clamp-1 mb-0.5 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                    {exam.title}
                  </h3>
                  <p className={`text-xs font-semibold line-clamp-1 mb-2.5 ${themeConfig.accentText}`}>
                    {exam.theme}
                  </p>

                  <div
                    className={`border rounded-lg p-2.5 mb-2.5 text-[10px] line-clamp-2 leading-relaxed italic ${
                      darkMode ? 'bg-slate-900/80 border-slate-750 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    „{teaser.slice(0, 110)}...“
                  </div>

                  <div className="grid grid-cols-3 gap-1 text-[9px] font-mono text-center mb-2.5">
                    <div className={`p-1 rounded ${darkMode ? 'bg-slate-900/90 text-slate-300' : 'bg-slate-100 text-slate-700'}`} title="Teil 1: 5 Fragen (R/F)">
                      T1: 5 R/F
                    </div>
                    <div className={`p-1 rounded ${darkMode ? 'bg-slate-900/90 text-slate-300' : 'bg-slate-100 text-slate-700'}`} title="Teil 2: 5 Situationen (a/b)">
                      T2: 5 a/b
                    </div>
                    <div className={`p-1 rounded ${darkMode ? 'bg-slate-900/90 text-slate-300' : 'bg-slate-100 text-slate-700'}`} title="Teil 3: 5 Schilder (R/F)">
                      T3: 5 R/F
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono mb-3">
                    <span>15 Items · 25 Min.</span>
                    <span className="truncate max-w-[100px]">{exam.candidateInfo.city || 'Berlin'}</span>
                  </div>
                </div>

                <div className={`space-y-1.5 pt-2.5 border-t ${darkMode ? 'border-slate-750' : 'border-slate-200'}`}>
                  <button
                    onClick={() => {
                      onSelectExam(exam.id);
                      onOpenExamView(exam.id, 'paper');
                    }}
                    className="w-full py-2 px-3 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-98"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>{t.openExam}</span>
                  </button>

                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      onClick={() => {
                        onSelectExam(exam.id);
                        onOpenExamView(exam.id, 'solutions');
                      }}
                      title={t.solutionsBtn}
                      className={`py-1.5 px-1 text-[10px] font-semibold rounded-md border flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                        darkMode ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700' : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-300'
                      }`}
                    >
                      <CheckCircle className="w-3 h-3 text-emerald-400" />
                      <span className="truncate">{t.solutionsBtn}</span>
                    </button>
                    <button
                      onClick={() => {
                        onSelectExam(exam.id);
                        onOpenExamView(exam.id, 'interactive');
                      }}
                      title={t.simulateBtn}
                      className="py-1.5 px-1 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 text-[10px] font-semibold rounded-md border border-emerald-500/30 flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Play className="w-2.5 h-2.5 fill-current" />
                      <span>Test</span>
                    </button>
                    {onOpenDownloadModal ? (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenDownloadModal(exam);
                        }}
                        title={t.downloadExamPackage}
                        className={`py-1.5 px-1 rounded-md border text-[10px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                          darkMode ? 'bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-300 border-slate-700' : 'bg-slate-100 hover:bg-amber-500 hover:text-white text-slate-700 border-slate-300'
                        }`}
                      >
                        <Download className="w-3 h-3" />
                        <span>PDF</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          onSelectExam(exam.id);
                          onOpenExamView(exam.id, 'editor');
                        }}
                        title={t.editBtn}
                        className={`py-1.5 px-1 text-[10px] rounded-md border text-center font-semibold cursor-pointer ${
                          darkMode ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700' : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
                        }`}
                      >
                        {t.editBtn}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          }

          if (gridMode === '5-col') {
            return (
              <div
                key={exam.id}
                onClick={() => onSelectExam(exam.id)}
                className={`border-2 rounded-2xl p-4 transition-all duration-200 cursor-pointer flex flex-col justify-between group ${
                  isSelected
                    ? `${themeConfig.accentBorder} ${
                        darkMode ? 'bg-slate-800/95 shadow-xl ring-2 ring-amber-500/60' : 'bg-amber-50/50 shadow-lg ring-2 ring-amber-400'
                      }`
                    : darkMode
                    ? 'border-slate-800 bg-slate-850/70 hover:border-slate-700 hover:bg-slate-800/70 shadow-md'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 shadow-sm'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`text-xs font-mono font-black px-2 py-0.5 rounded-lg border ${
                        isSelected
                          ? themeConfig.badgeBg
                          : darkMode
                          ? 'bg-slate-900 text-slate-300 border-slate-700'
                          : 'bg-slate-100 text-slate-700 border-slate-300'
                      }`}
                    >
                      #{numStr}
                    </span>
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full uppercase tracking-wider ${
                        exam.status === 'Ready'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : exam.status === 'Exported'
                          ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {exam.status === 'Ready'
                        ? (lang === 'en' ? 'Ready' : 'Bereit')
                        : exam.status === 'Exported'
                        ? (lang === 'en' ? 'Exported' : 'Exportiert')
                        : (lang === 'en' ? 'Draft' : 'Entwurf')}
                    </span>
                  </div>

                  <h3 className={`font-extrabold text-sm tracking-tight line-clamp-1 mb-1 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                    {exam.title}
                  </h3>
                  <p className={`text-[11px] font-semibold line-clamp-1 mb-2.5 ${themeConfig.accentText}`}>
                    {exam.theme}
                  </p>

                  <div className="grid grid-cols-3 gap-1 text-[9px] font-mono text-center mb-3">
                    <div className={`p-1 rounded ${darkMode ? 'bg-slate-900/80 text-slate-300' : 'bg-slate-100 text-slate-700'}`} title="Teil 1: 5 Fragen (E-Mails)">
                      T1: 5
                    </div>
                    <div className={`p-1 rounded ${darkMode ? 'bg-slate-900/80 text-slate-300' : 'bg-slate-100 text-slate-700'}`} title="Teil 2: 5 Situationen (a/b)">
                      T2: 5
                    </div>
                    <div className={`p-1 rounded ${darkMode ? 'bg-slate-900/80 text-slate-300' : 'bg-slate-100 text-slate-700'}`} title="Teil 3: 5 Schilder (R/F)">
                      T3: 5
                    </div>
                  </div>

                  <div className="text-[10px] text-slate-400 font-mono mb-3">
                    15 Aufgaben · 25 Min.
                  </div>
                </div>

                <div className={`space-y-1.5 pt-2.5 border-t ${darkMode ? 'border-slate-750' : 'border-slate-200'}`}>
                  <button
                    onClick={() => {
                      onSelectExam(exam.id);
                      onOpenExamView(exam.id, 'paper');
                    }}
                    className="w-full py-1.5 px-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black rounded-lg flex items-center justify-center gap-1 transition-all cursor-pointer shadow-sm"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>{t.openExam}</span>
                  </button>

                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => {
                        onSelectExam(exam.id);
                        onOpenExamView(exam.id, 'solutions');
                      }}
                      className={`py-1 px-1.5 text-[11px] font-semibold rounded-md border flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                        darkMode ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700' : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-300'
                      }`}
                    >
                      <CheckCircle className="w-3 h-3 text-emerald-400" />
                      <span>{t.solutionsBtn}</span>
                    </button>
                    <button
                      onClick={() => {
                        onSelectExam(exam.id);
                        onOpenExamView(exam.id, 'interactive');
                      }}
                      className="py-1 px-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 text-[11px] font-semibold rounded-md border border-emerald-500/30 flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Play className="w-2.5 h-2.5 fill-current" />
                      <span>Test</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          }

          if (gridMode === '2-col') {
            return (
              <div
                key={exam.id}
                onClick={() => onSelectExam(exam.id)}
                className={`border-2 rounded-2xl p-6 transition-all duration-200 cursor-pointer flex flex-col justify-between group ${
                  isSelected
                    ? `${themeConfig.accentBorder} ${
                        darkMode ? 'bg-slate-800/90 shadow-2xl ring-2 ring-amber-500/60' : 'bg-amber-50/50 shadow-xl ring-2 ring-amber-400'
                      }`
                    : darkMode
                    ? 'border-slate-800 bg-slate-850/60 hover:border-slate-700 hover:bg-slate-800/60 shadow-lg'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 shadow-sm'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`text-sm font-mono font-black px-3 py-1 rounded-xl border shadow-sm ${
                          isSelected
                            ? themeConfig.badgeBg
                            : darkMode
                            ? 'bg-slate-900 text-slate-200 border-slate-700'
                            : 'bg-slate-100 text-slate-800 border-slate-300'
                        }`}
                      >
                        SATZ #{numStr}
                      </span>
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                          exam.status === 'Ready'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : exam.status === 'Exported'
                            ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {exam.status === 'Ready'
                          ? t.statusReady
                          : exam.status === 'Exported'
                          ? (lang === 'en' ? 'Exported' : 'Exportiert')
                          : t.statusDraft}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-amber-500" />
                        {exam.candidateInfo.city || 'Berlin'}
                      </span>
                      <span>·</span>
                      <span>A1 {exam.candidateInfo.examType}</span>
                    </div>
                  </div>

                  <h3 className={`font-black text-xl tracking-tight mb-1 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                    {exam.title}
                  </h3>
                  <p className={`text-sm font-bold mb-4 ${themeConfig.accentText}`}>
                    {exam.theme}
                  </p>

                  <div className="mb-4 space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                      <span>{lang === 'en' ? '3 Examination Parts (15 Questions):' : 'Struktur der 3 Prüfungsteile (15 Fragen):'}</span>
                      <span className="font-mono text-amber-400">25 Min. Gesamt · 25 Punkte</span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className={`p-2.5 rounded-lg border flex flex-col justify-between ${darkMode ? 'bg-slate-900/90 border-slate-750' : 'bg-slate-50 border-slate-200'}`}>
                        <div className="font-mono font-bold text-amber-400 text-[11px]">Teil 1</div>
                        <div className="text-[11px] font-semibold leading-tight mt-0.5 line-clamp-1">{lang === 'en' ? '2 Short Messages' : '2 Kurze Nachrichten'}</div>
                        <div className="text-[10px] text-slate-400 font-mono mt-1">5 Items (R/F)</div>
                      </div>

                      <div className={`p-2.5 rounded-lg border flex flex-col justify-between ${darkMode ? 'bg-slate-900/90 border-slate-750' : 'bg-slate-50 border-slate-200'}`}>
                        <div className="font-mono font-bold text-amber-400 text-[11px]">Teil 2</div>
                        <div className="text-[11px] font-semibold leading-tight mt-0.5 line-clamp-1">{lang === 'en' ? 'Ads / Websites' : 'Anzeigen / Webseiten'}</div>
                        <div className="text-[10px] text-slate-400 font-mono mt-1">5 Items (a/b)</div>
                      </div>

                      <div className={`p-2.5 rounded-lg border flex flex-col justify-between ${darkMode ? 'bg-slate-900/90 border-slate-750' : 'bg-slate-50 border-slate-200'}`}>
                        <div className="font-mono font-bold text-amber-400 text-[11px]">Teil 3</div>
                        <div className="text-[11px] font-semibold leading-tight mt-0.5 line-clamp-1">{lang === 'en' ? 'Public Signs' : 'Öffentliche Schilder'}</div>
                        <div className="text-[10px] text-slate-400 font-mono mt-1">5 Items (R/F)</div>
                      </div>
                    </div>
                  </div>

                  <div
                    className={`border rounded-xl p-3 mb-4 text-xs italic leading-relaxed ${
                      darkMode ? 'bg-slate-900/80 border-slate-700/60 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    „{teaser.slice(0, 190)}...“
                  </div>
                </div>

                <div className={`space-y-2.5 pt-4 border-t ${darkMode ? 'border-slate-700/80' : 'border-slate-200'}`}>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => {
                        onSelectExam(exam.id);
                        onOpenExamView(exam.id, 'paper');
                      }}
                      className="py-2.5 px-3 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md"
                    >
                      <FileText className="w-4 h-4" />
                      <span>{lang === 'en' ? 'Open DIN-A4 Paper' : 'Prüfungsheft öffnen'}</span>
                    </button>

                    <button
                      onClick={() => {
                        onSelectExam(exam.id);
                        onOpenExamView(exam.id, 'solutions');
                      }}
                      className={`py-2.5 px-3 text-xs font-bold rounded-xl border flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        darkMode ? 'bg-slate-800 hover:bg-slate-700 text-white border-slate-700' : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                      }`}
                    >
                      <CheckCircle className="w-4 h-4 text-emerald-400" />
                      <span>{t.solutionsBtn}</span>
                    </button>

                    {onOpenDownloadModal && (
                      <button
                        onClick={() => onOpenDownloadModal(exam)}
                        className={`py-2.5 px-3 border text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${themeConfig.badgeBg}`}
                      >
                        <Download className="w-4 h-4" />
                        <span>{t.downloadBtn}</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => {
                        onSelectExam(exam.id);
                        onOpenExamView(exam.id, 'editor');
                      }}
                      className={`py-1.5 px-2 text-xs rounded-lg border text-center font-semibold cursor-pointer ${
                        darkMode ? 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700' : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
                      }`}
                    >
                      {t.editBtn}
                    </button>
                    <button
                      onClick={() => {
                        onSelectExam(exam.id);
                        onOpenExamView(exam.id, 'interactive');
                      }}
                      className="py-1.5 px-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 text-xs font-semibold rounded-lg border border-emerald-500/30 text-center flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>{t.simulateBtn}</span>
                    </button>
                    <button
                      onClick={() => onDuplicateExam(exam.id)}
                      className={`py-1.5 px-2 text-xs rounded-lg border flex items-center justify-center gap-1 font-semibold cursor-pointer ${
                        darkMode ? 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700' : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
                      }`}
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{t.duplicateBtn}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          }

          return (
            <div
              key={exam.id}
              onClick={() => onSelectExam(exam.id)}
              className={`border-2 rounded-2xl p-5 transition-all duration-200 cursor-pointer flex flex-col justify-between group ${
                isSelected
                  ? `${themeConfig.accentBorder} ${
                      darkMode ? 'bg-slate-800/90 shadow-2xl ring-1 ring-amber-500/50' : 'bg-amber-50/40 shadow-xl ring-2 ring-amber-400'
                    }`
                  : darkMode
                  ? 'border-slate-800 bg-slate-850/60 hover:border-slate-700 hover:bg-slate-800/60 shadow-lg'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 shadow-sm'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-mono font-black px-2.5 py-1 rounded-lg border ${
                        isSelected
                          ? themeConfig.badgeBg
                          : darkMode
                          ? 'bg-slate-900 text-slate-300 border-slate-700'
                          : 'bg-slate-100 text-slate-700 border-slate-300'
                      }`}
                    >
                      SATZ #{numStr}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                        exam.status === 'Ready'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : exam.status === 'Exported'
                          ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {exam.status === 'Ready'
                        ? t.statusReady
                        : exam.status === 'Exported'
                        ? (lang === 'en' ? 'Exported' : 'Exportiert')
                        : t.statusDraft}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    {onOpenDownloadModal && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenDownloadModal(exam);
                        }}
                        title={t.downloadExamPackage}
                        className="p-1 rounded bg-slate-700/80 hover:bg-amber-500 text-slate-300 hover:text-slate-950 transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <h3 className={`font-extrabold text-base tracking-tight line-clamp-1 mb-1 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                  {exam.title}
                </h3>
                <p className={`text-xs font-semibold mb-3 ${themeConfig.accentText}`}>
                  {exam.theme}
                </p>

                <div
                  className={`border rounded-lg p-3 mb-3 text-[11px] line-clamp-3 leading-relaxed font-sans italic ${
                    darkMode ? 'bg-slate-900/80 border-slate-700/60 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  „{teaser.slice(0, 160)}...“
                </div>

                <div className="grid grid-cols-3 gap-1 text-[9px] font-mono text-center mb-3">
                  <div className={`p-1 rounded ${darkMode ? 'bg-slate-900/80 text-slate-300' : 'bg-slate-100 text-slate-700'}`} title="Teil 1: 5 Fragen (R/F)">
                    T1: 5 R/F
                  </div>
                  <div className={`p-1 rounded ${darkMode ? 'bg-slate-900/80 text-slate-300' : 'bg-slate-100 text-slate-700'}`} title="Teil 2: 5 Situationen (a/b)">
                    T2: 5 a/b
                  </div>
                  <div className={`p-1 rounded ${darkMode ? 'bg-slate-900/80 text-slate-300' : 'bg-slate-100 text-slate-700'}`} title="Teil 3: 5 Schilder (R/F)">
                    T3: 5 R/F
                  </div>
                </div>

                <div className="flex items-center gap-2 text-[10px] text-slate-400 mb-4 font-mono">
                  <span>{t.items15}</span>
                  <span>•</span>
                  <span>3 Teile</span>
                  <span>•</span>
                  <span>{t.min25}</span>
                  <span>•</span>
                  <span>{exam.candidateInfo.city || 'Berlin'}</span>
                </div>
              </div>

              <div className={`space-y-2 pt-3 border-t ${darkMode ? 'border-slate-700/80' : 'border-slate-200'}`}>
                <div className={`grid ${onOpenDownloadModal ? 'grid-cols-3' : 'grid-cols-2'} gap-2`}>
                  <button
                    onClick={() => {
                      onSelectExam(exam.id);
                      onOpenExamView(exam.id, 'paper');
                    }}
                    className={`py-1.5 px-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                      darkMode ? 'bg-slate-700 hover:bg-slate-600 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5 text-amber-500" />
                    <span className="truncate">{t.openExam}</span>
                  </button>
                  <button
                    onClick={() => {
                      onSelectExam(exam.id);
                      onOpenExamView(exam.id, 'solutions');
                    }}
                    className={`py-1.5 px-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                      darkMode ? 'bg-slate-700 hover:bg-slate-600 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                    }`}
                  >
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="truncate">{t.solutionsBtn}</span>
                  </button>
                  {onOpenDownloadModal && (
                    <button
                      onClick={() => onOpenDownloadModal(exam)}
                      className={`py-1.5 px-2 border text-xs font-bold rounded-lg flex items-center justify-center gap-1 transition-colors cursor-pointer ${themeConfig.badgeBg}`}
                      title={t.downloadExamPackage}
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{t.downloadBtn}</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => {
                      onSelectExam(exam.id);
                      onOpenExamView(exam.id, 'editor');
                    }}
                    className={`py-1.5 px-2 text-[11px] rounded-lg border text-center cursor-pointer ${
                      darkMode ? 'bg-slate-900 hover:bg-slate-750 text-slate-300 border-slate-700' : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
                    }`}
                  >
                    {t.editBtn}
                  </button>
                  <button
                    onClick={() => {
                      onSelectExam(exam.id);
                      onOpenExamView(exam.id, 'interactive');
                    }}
                    className="py-1.5 px-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 text-[11px] font-semibold rounded-lg border border-emerald-500/30 text-center flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    {t.simulateBtn}
                  </button>
                  <button
                    onClick={() => onDuplicateExam(exam.id)}
                    title={t.duplicateBtn}
                    className={`py-1.5 px-2 text-[11px] rounded-lg border flex items-center justify-center gap-1 cursor-pointer ${
                      darkMode ? 'bg-slate-900 hover:bg-slate-750 text-slate-300 border-slate-700' : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
                    }`}
                  >
                    <Copy className="w-3 h-3" />
                    {t.duplicateBtn}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* SECTION BELOW 1: Settings */}
      <AppSettingsSection
        currentThemeId={currentThemeId}
        onChangeTheme={onChangeTheme}
        darkMode={darkMode}
        onToggleDarkMode={onToggleDarkMode}
        lang={lang}
        onScrollToInspector={() => scrollToSection('pre-download-inspector')}
      />

      {/* SECTION BELOW 2: Pre-Download Full Exam Inspector */}
      <ExamPreDownloadInspector
        exams={exams}
        selectedExamId={selectedExamId}
        onSelectExam={onSelectExam}
        onUpdateExam={onUpdateExam}
        onDownloadPdf={onDownloadPdf}
        onDownloadDocx={onDownloadDocx}
        onDownloadSolutionsPdf={onDownloadSolutionsPdf}
        onDownloadSolutionsDocx={onDownloadSolutionsDocx}
        onOpenDownloadModal={onOpenDownloadModal}
        onApplyToAll={onApplyStyleToAll}
        lang={lang}
        themeConfig={themeConfig}
        darkMode={darkMode}
      />
    </div>
  );
};
