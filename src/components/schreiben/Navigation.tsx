import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { AppView, CandidateAnswers, ExamSet, Language, LanguageMode, Theme } from '../../types/schreibenExam';
import { ExamTimerWidget } from './ExamTimerWidget';
import { RedemittelVaultModal } from './RedemittelVaultModal';
import { LanguageChangeModule } from '../common/LanguageChangeModule';
import {
  FileText,
  Award,
  PenTool,
  Settings as SettingsIcon,
  Download,
  Printer,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  ChevronUp,
  ChevronDown,
  CheckCircle2,
  Sparkles,
  X,
  ListFilter,
  HelpCircle,
  LayoutGrid,
  Play,
  Calculator,
  BarChart3,
  BookMarked,
  Archive,
  FolderArchive,
  FileCheck,
  Shuffle,
} from 'lucide-react';
import { triggerBrowserPrint } from '../../utils/schreiben/pdfGenerator';

interface NavigationProps {
  currentView: AppView;
  onSelectView: (view: AppView) => void;
  examSets: ExamSet[];
  activeSetId: number;
  onSelectSet: (id: number) => void;
  lang: Language;
  onToggleLang: () => void;
  langMode?: LanguageMode;
  onChangeLangMode?: (mode: LanguageMode) => void;
  theme: Theme;
  onSelectTheme: (theme: Theme) => void;
  onOpenSettings: () => void;
  onOpenExportModal: () => void;
  answers?: CandidateAnswers;
  allAnswers?: Record<number, CandidateAnswers>;
}

export const Navigation: React.FC<NavigationProps> = ({
  currentView,
  onSelectView,
  examSets,
  activeSetId,
  onSelectSet,
  lang,
  onToggleLang,
  langMode,
  onChangeLangMode,
  theme,
  onSelectTheme,
  onOpenExportModal,
  answers,
  allAnswers = {},
}) => {
  const isDe = lang === 'de';
  const activeSet = examSets.find((s) => s.id === activeSetId) || examSets[0];

  const [isSetMenuOpen, setIsSetMenuOpen] = useState<boolean>(false);
  const [isActionsMenuOpen, setIsActionsMenuOpen] = useState<boolean>(false);
  const [isDockCollapsed, setIsDockCollapsed] = useState<boolean>(false);
  const [isRedemittelVaultOpen, setIsRedemittelVaultOpen] = useState<boolean>(false);

  const navRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [startX, setStartX] = useState<number>(0);
  const [scrollStartLeft, setScrollStartLeft] = useState<number>(0);

  const checkNavScroll = useCallback(() => {
    // keeps layout smooth
  }, []);

  useEffect(() => {
    const el = navRef.current;
    if (!el || isDockCollapsed) return;
    const activeBtn = el.querySelector(`[data-nav-view="${currentView}"]`) as HTMLElement | null;
    if (activeBtn) {
      activeBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    }
    const timer = setTimeout(checkNavScroll, 300);
    return () => clearTimeout(timer);
  }, [currentView, isDockCollapsed, checkNavScroll]);

  const scrollNavLeft = () => {
    navRef.current?.scrollBy({ left: -240, behavior: 'smooth' });
  };

  const scrollNavRight = () => {
    navRef.current?.scrollBy({ left: 240, behavior: 'smooth' });
  };

  const handleNavWheel = (e: React.WheelEvent<HTMLElement>) => {
    if (navRef.current && e.deltaY !== 0 && !e.deltaX) {
      navRef.current.scrollLeft += e.deltaY;
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLElement>) => {
    if (!navRef.current) return;
    setIsDragging(true);
    setStartX(e.pageX - navRef.current.offsetLeft);
    setScrollStartLeft(navRef.current.scrollLeft);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!isDragging || !navRef.current) return;
    e.preventDefault();
    const x = e.pageX - navRef.current.offsetLeft;
    const walk = (x - startX) * 1.5;
    navRef.current.scrollLeft = scrollStartLeft - walk;
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  // Compute completed A1 parts (out of 2: Teil 1 Formular + Teil 2 E-Mail)
  const getSetProgress = (setId: number) => {
    const ans = setId === activeSetId ? answers : allAnswers?.[setId];
    if (!ans) return 0;
    const t1Filled = [1, 2, 3, 4, 5].filter((num) => Boolean(ans.teil1Form?.[num]?.trim())).length;
    const t2Words = ans.teil2Text?.trim() ? ans.teil2Text.trim().split(/\s+/).filter(Boolean).length : 0;
    return (t1Filled >= 3 ? 1 : 0) + (t2Words >= 15 ? 1 : 0);
  };

  const themeOptions: { id: Theme; name: string; color: string; label: string }[] = [
    { id: 'goethe', name: 'Goethe / telc', color: '#c2410c', label: 'Klassik' },
    { id: 'emerald', name: 'Emerald', color: '#059669', label: 'Smaragd' },
    { id: 'slate', name: 'Nordic Slate', color: '#4f46e5', label: 'Schiefer' },
    { id: 'sepia', name: 'Parchment', color: '#b45309', label: 'Pergament' },
  ];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (e.altKey || e.ctrlKey || e.metaKey) return;

      if (e.key === 'Escape') {
        setIsSetMenuOpen(false);
        setIsActionsMenuOpen(false);
        return;
      }

      if (e.key === 'q' || e.key === 'Q' || e.key === '0') { onSelectView('questions'); setIsDockCollapsed(false); }
      else if (e.key === '1') { onSelectView('exam'); setIsDockCollapsed(false); }
      else if (e.key === '2') { onSelectView('answersheet'); setIsDockCollapsed(false); }
      else if (e.key === '3') { onSelectView('practice'); setIsDockCollapsed(false); }
      else if (e.key === '4') { onSelectView('answers'); setIsDockCollapsed(false); }
      else if (e.key === '5') { onSelectView('rubric'); setIsDockCollapsed(false); }
      else if (e.key === '6') { onSelectView('settings'); setIsDockCollapsed(false); }
      else if (e.key === '7' || e.key === 'd' || e.key === 'D') { onSelectView('download'); setIsDockCollapsed(false); }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onSelectView]);

  const currentSetIndex = Math.max(0, examSets.findIndex((s) => s.id === activeSetId));

  const handlePrevSet = () => {
    if (examSets.length === 0) return;
    const prevIdx = (currentSetIndex - 1 + examSets.length) % examSets.length;
    onSelectSet(examSets[prevIdx].id);
  };

  const handleNextSet = () => {
    if (examSets.length === 0) return;
    const nextIdx = (currentSetIndex + 1) % examSets.length;
    onSelectSet(examSets[nextIdx].id);
  };

  const handleShuffleSet = () => {
    if (examSets.length <= 1) return;
    const candidates = examSets.filter((s) => s.id !== activeSetId);
    if (candidates.length === 0) return;
    const randomSet = candidates[Math.floor(Math.random() * candidates.length)];
    onSelectSet(randomSet.id);
  };

  const navItems: { view: AppView; label: string; icon: React.ReactNode; shortcut: string; badge?: string; desc: string }[] = [
    {
      view: 'questions',
      label: 'OVERVIEW',
      icon: <LayoutGrid className="w-4 h-4" />,
      shortcut: '1',
      desc: isDe ? 'Aufgaben-Übersicht' : 'Overview',
    },
    {
      view: 'exam',
      label: 'PREVIEW',
      icon: <FileText className="w-4 h-4" />,
      shortcut: '2',
      badge: '3',
      desc: isDe ? 'DIN A4 Druckansicht (3 Seiten)' : 'A4 Print Preview (3 Pages)',
    },
    {
      view: 'answers',
      label: 'SOLUTIONS',
      icon: <CheckCircle2 className="w-4 h-4" />,
      shortcut: '3',
      desc: isDe ? 'A1 Musterlösungen' : 'A1 Model Solutions',
    },
    {
      view: 'answersheet',
      label: 'ANSWER SHEET',
      icon: <PenTool className="w-4 h-4" />,
      shortcut: '4',
      desc: isDe ? 'Formular & E-Mail ausfüllen' : 'Fill Form & Email',
    },
    {
      view: 'calculator',
      label: 'CALCULATOR',
      icon: <Calculator className="w-4 h-4" />,
      shortcut: '5',
      badge: '25P',
      desc: isDe ? 'Doppelprüfer-Rechner (15 -> 25 P.)' : 'Dual Examiner Scoring (15 -> 25 pts)',
    },
    {
      view: 'analytics',
      label: 'ANALYTICS',
      icon: <BarChart3 className="w-4 h-4" />,
      shortcut: '6',
      desc: isDe ? 'Lernstatistik & Fortschritt' : 'Progress & Analytics',
    },
    {
      view: 'practice',
      label: 'PRACTICE',
      icon: <Play className="w-4 h-4" />,
      shortcut: '7',
      desc: isDe ? 'Prüfungstraining A1' : 'A1 Practice Mode',
    },
    {
      view: 'download',
      label: 'DOWNLOAD',
      icon: <Download className="w-4 h-4 text-emerald-400" />,
      shortcut: '8',
      badge: 'ZIP',
      desc: isDe ? 'Prüfungsunterlagen herunterladen (PDF, Word, ZIP)' : 'Download Exam Papers (PDF, Word, ZIP)',
    },
    {
      view: 'settings',
      label: 'SETTINGS',
      icon: <SettingsIcon className="w-4 h-4" />,
      shortcut: '9',
      desc: isDe ? 'Einstellungen' : 'Settings',
    },
  ];

  const activeNavItem = navItems.find((item) => item.view === currentView) || navItems[0];

  return (
    <>
      <header className="w-full no-print bg-white border-b border-slate-200 relative z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-3">
          {/* Left: Brand Wordmark & A1 Badge */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-black text-xs tracking-tight shadow-sm ring-1 ring-slate-800 shrink-0">
              A1
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-base font-extrabold tracking-tight text-slate-900 leading-tight truncate">
                  {isDe ? 'Goethe / telc Zertifikat A1' : 'Goethe / telc Certificate A1'}
                </span>
                <span className="hidden md:inline-flex items-center text-[10px] font-bold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                  {isDe ? 'Start Deutsch 1 · Schreiben' : 'Start Deutsch 1 · Writing'}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                <span className="hidden sm:inline font-medium">
                  {isDe ? 'Bereich:' : 'Section:'}
                </span>
                <span className="font-semibold text-slate-700 truncate">
                  {activeNavItem.label}
                </span>
                <span className="text-slate-300">·</span>
                <span className="font-mono text-slate-500">
                  {isDe ? 'Satz' : 'Set'} {activeSet.id}/{examSets.length}
                </span>
              </div>
            </div>
          </div>

          {/* Center: Clean Set Switcher */}
          <div className="hidden sm:flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={handlePrevSet}
              className="p-1.5 rounded-lg hover:bg-white text-slate-600 hover:text-slate-900 cursor-pointer transition-colors"
              title={isDe ? 'Vorheriger Satz' : 'Previous Set'}
              aria-label="Previous set"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setIsActionsMenuOpen(false);
                setIsSetMenuOpen((prev) => !prev);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-800 hover:bg-white cursor-pointer transition-colors"
              title={isDe ? 'Prüfungssatz 1–10 auswählen' : 'Select exam set 1–10'}
            >
              <span className="font-mono bg-slate-900 text-white px-1.5 py-0.2 rounded text-[10px] font-bold">
                {isDe ? 'Satz' : 'Set'} {activeSet.id}
              </span>
              <span className="hidden md:inline max-w-[130px] truncate text-slate-600 font-medium">{activeSet.title[lang]}</span>
              <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform ${isSetMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            <button
              type="button"
              onClick={handleNextSet}
              className="p-1.5 rounded-lg hover:bg-white text-slate-600 hover:text-slate-900 cursor-pointer transition-colors"
              title={isDe ? 'Nächster Satz' : 'Next Set'}
              aria-label="Next set"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

            <div className="w-px h-4 bg-slate-300 mx-0.5" />

            <button
              type="button"
              onClick={handleShuffleSet}
              className="flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-white text-amber-700 hover:text-amber-900 cursor-pointer transition-colors text-[11px] font-bold"
              title={isDe ? 'Zufälligen Satz wählen (Shuffle)' : 'Shuffle to a random exam set'}
              aria-label={isDe ? 'Zufälligen Satz wählen' : 'Shuffle exam set'}
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">{isDe ? 'Zufall' : 'Shuffle'}</span>
            </button>
          </div>

          {/* Right: Actions & Download */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="sm:hidden flex items-center bg-slate-100 border border-slate-200 rounded-lg p-0.5">
              <button
                type="button"
                onClick={handlePrevSet}
                className="p-1 rounded hover:bg-white text-slate-600 hover:text-slate-900 cursor-pointer"
                aria-label="Previous set"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsActionsMenuOpen(false);
                  setIsSetMenuOpen((prev) => !prev);
                }}
                className="flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-white text-xs font-semibold text-slate-800 cursor-pointer"
              >
                <span className="font-mono font-bold">#{activeSet.id}</span>
                <ChevronDown className={`w-3 h-3 text-slate-500 transition-transform ${isSetMenuOpen ? 'rotate-180' : ''}`} />
              </button>
              <button
                type="button"
                onClick={handleNextSet}
                className="p-1 rounded hover:bg-white text-slate-600 hover:text-slate-900 cursor-pointer"
                aria-label="Next set"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsSetMenuOpen(false);
                setIsActionsMenuOpen((prev) => !prev);
              }}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
                isActionsMenuOpen
                  ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                  : 'bg-slate-100 hover:bg-slate-200/90 text-slate-800 border-slate-200'
              }`}
              title={isDe ? 'Aktionsmenü & Werkzeuge öffnen' : 'Open Actions & Tools menu'}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">{isDe ? 'Aktionen' : 'Actions'}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isActionsMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            <button
              type="button"
              onClick={onOpenExportModal}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black tracking-tight bg-amber-500 hover:bg-amber-600 text-slate-950 transition-all cursor-pointer shadow-xs active:scale-95"
              title={isDe ? 'Alle 10 Prüfungssätze als ZIP herunterladen' : 'Download all 10 exam sets as ZIP'}
            >
              <Archive className="w-3.5 h-3.5 text-slate-950" />
              <span>10 Sätze ZIP</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectView('download')}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-black tracking-wider transition-all cursor-pointer shadow-xs active:scale-95 ${
                currentView === 'download'
                  ? 'bg-emerald-700 text-white ring-2 ring-emerald-400 shadow-md'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
              title={isDe ? 'Download-Center öffnen' : 'Open Download Center'}
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">DOWNLOAD</span>
            </button>
          </div>
        </div>
      </header>

      {/* Bottom Dock */}
      <div className="fixed bottom-0 left-0 right-0 z-50 no-print select-none font-sans">
        <nav className="bg-[#0b0c0e] text-white border-t border-[#1b2028] shadow-[0_-5px_25px_rgba(0,0,0,0.95)]">
          <div className="pt-2.5 pb-1 text-center font-mono text-[10px] tracking-[0.2em] text-[#6c788e] uppercase flex items-center justify-center gap-3 select-none">
            <span className="w-10 h-[2px] bg-[#272d38] rounded-full" />
            <span className="flex items-center gap-1.5 font-mono">
              SWIPE <span className="text-[#8a99b3] font-bold">⇄</span> TO SWITCH TABS
            </span>
            <span className="w-10 h-[2px] bg-[#272d38] rounded-full" />
          </div>

          {currentView === 'exam' && (
            <div className="bg-[#12151c] border-y border-[#1c222f] px-3 py-1.5 flex items-center justify-center gap-1.5 overflow-x-auto text-[11px] font-mono no-scrollbar">
              <span className="text-amber-400 font-bold uppercase shrink-0 text-[10px] mr-1">
                A4 PREVIEW:
              </span>
              <button
                onClick={() => onSelectView('exam')}
                className="px-2.5 py-0.5 rounded font-bold bg-amber-500 text-slate-950 font-black shadow-xs shrink-0 cursor-pointer"
              >
                {isDe ? 'Alle 3 Seiten' : 'All 3 Pages'}
              </button>
              <button
                onClick={() => onSelectView('exam')}
                className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 hover:text-white font-bold shrink-0 cursor-pointer"
              >
                {isDe ? 'S.1 Deckblatt' : 'P.1 Cover'}
              </button>
              <button
                onClick={() => onSelectView('exam')}
                className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 hover:text-white font-bold shrink-0 cursor-pointer"
              >
                {isDe ? 'Teil 1 (Formular)' : 'Part 1 (Form)'}
              </button>
              <button
                onClick={() => onSelectView('exam')}
                className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 hover:text-white font-bold shrink-0 cursor-pointer"
              >
                {isDe ? 'Teil 2 (E-Mail)' : 'Part 2 (Email)'}
              </button>
            </div>
          )}

          {currentView === 'download' && (
            <div className="bg-[#12151c] border-y border-[#1c222f] px-3 py-1.5 flex items-center justify-center gap-2 overflow-x-auto text-[11px] font-mono no-scrollbar">
              <span className="text-emerald-400 font-bold uppercase shrink-0 text-[10px] mr-1 flex items-center gap-1.5">
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span>DOWNLOAD:</span>
              </span>
              <button
                onClick={onOpenExportModal}
                className="px-2.5 py-0.5 rounded font-black bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-xs shrink-0 cursor-pointer flex items-center gap-1"
              >
                <Archive className="w-3 h-3 text-slate-950" />
                <span>{isDe ? '10 Sätze ZIP' : '10 Sets ZIP'}</span>
              </button>
              <button
                onClick={onOpenExportModal}
                className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-bold shrink-0 cursor-pointer flex items-center gap-1"
              >
                <FileText className="w-3 h-3 text-rose-400" />
                <span>{isDe ? 'Aufgabenheft (PDF)' : 'Exam Paper (PDF)'}</span>
              </button>
              <button
                onClick={onOpenExportModal}
                className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-bold shrink-0 cursor-pointer flex items-center gap-1"
              >
                <FileCheck className="w-3 h-3 text-emerald-400" />
                <span>{isDe ? 'Antwortbogen (PDF)' : 'Answer Sheet (PDF)'}</span>
              </button>
              <button
                onClick={onOpenExportModal}
                className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-bold shrink-0 cursor-pointer flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>{isDe ? 'Musterlösung (PDF)' : 'Model Answers (PDF)'}</span>
              </button>
              <button
                onClick={onOpenExportModal}
                className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-bold shrink-0 cursor-pointer flex items-center gap-1"
              >
                <FolderArchive className="w-3 h-3 text-blue-400" />
                <span>Word (.docx)</span>
              </button>
              <button
                onClick={triggerBrowserPrint}
                className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-bold shrink-0 cursor-pointer flex items-center gap-1"
              >
                <Printer className="w-3 h-3 text-slate-400" />
                <span>{isDe ? 'Drucken' : 'Print'}</span>
              </button>
            </div>
          )}

          <div className="px-2 sm:px-4 py-2 flex items-center justify-between gap-1 sm:gap-2">
            <button
              onClick={scrollNavLeft}
              className="p-1.5 text-[#525d73] hover:text-white transition-colors cursor-pointer shrink-0"
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div
              ref={navRef}
              onWheel={handleNavWheel}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUpOrLeave}
              onMouseLeave={handleMouseUpOrLeave}
              className={`flex-1 flex items-center justify-around overflow-x-auto no-scrollbar scroll-smooth gap-1 sm:gap-2 py-1 ${
                isDragging ? 'cursor-grabbing select-none' : 'cursor-grab'
              }`}
            >
              {navItems.map((item) => {
                const isActive = currentView === item.view;
                return (
                  <button
                    key={item.view}
                    data-nav-view={item.view}
                    onClick={() => onSelectView(item.view)}
                    className="relative flex flex-col items-center justify-center px-3 py-1 text-center group cursor-pointer shrink-0 transition-all select-none"
                    title={`${item.label} · ${item.desc}`}
                  >
                    {isActive && (
                      <div className="absolute -top-3.5 left-1/2 transform -translate-x-1/2 w-8 h-[3.5px] bg-white rounded-full shadow-[0_0_12px_2px_rgba(255,255,255,0.95)]" />
                    )}

                    <div className="relative mb-1">
                      <span className={`transition-colors ${isActive ? 'text-white' : 'text-[#808d9e] group-hover:text-slate-200'}`}>
                        {item.icon}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <span
                        className={`text-[11px] font-black tracking-wider uppercase font-sans ${
                          isActive ? 'text-white font-extrabold' : 'text-[#808d9e] group-hover:text-slate-200'
                        }`}
                      >
                        {item.label}
                      </span>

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

            <button
              onClick={scrollNavRight}
              className="p-1.5 text-[#525d73] hover:text-white transition-colors cursor-pointer shrink-0"
              aria-label="Scroll right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-[#121418] border-t border-[#1b2028] px-3 sm:px-4 py-1.5 flex items-center justify-between gap-2 text-xs font-mono select-none">
            <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
              <div className="flex items-center bg-[#1b2028] border border-slate-700/70 rounded p-0.5 shrink-0">
                <button
                  type="button"
                  onClick={handlePrevSet}
                  className="p-0.5 text-slate-300 hover:text-white cursor-pointer"
                  aria-label="Previous set"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsActionsMenuOpen(false);
                    setIsSetMenuOpen((prev) => !prev);
                  }}
                  className="px-1.5 py-0.2 text-[11px] font-bold text-white hover:text-amber-300 cursor-pointer flex items-center gap-1"
                >
                  <span>{isDe ? 'Satz' : 'Set'} {activeSet.id}/{examSets.length}</span>
                  <ChevronUp className="w-3 h-3 text-slate-400" />
                </button>
                <button
                  type="button"
                  onClick={handleNextSet}
                  className="p-0.5 text-slate-300 hover:text-white cursor-pointer"
                  aria-label="Next set"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleShuffleSet}
                  className="p-0.5 ml-0.5 text-amber-400 hover:text-amber-300 cursor-pointer border-l border-slate-700 pl-1"
                  aria-label="Shuffle set"
                >
                  <Shuffle className="w-3 h-3" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onSelectView('download')}
                className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-bold tracking-tight transition-all cursor-pointer shrink-0 ${
                  currentView === 'download'
                    ? 'bg-emerald-500 text-slate-950 font-black shadow-xs'
                    : 'bg-[#1b2028] hover:bg-slate-800 text-emerald-400 border border-emerald-500/30 hover:border-emerald-500/60'
                }`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>DOWNLOAD</span>
                <span className="hidden xs:inline text-[9px] px-1 rounded bg-black/40 text-emerald-300 font-mono font-bold">
                  PDF·ZIP
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenExportModal}
                className="hidden sm:flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-[#1b2028] hover:bg-slate-800 text-amber-400 border border-amber-500/30 transition-all cursor-pointer shrink-0"
              >
                <Archive className="w-3 h-3 text-amber-400" />
                <span>10 Sätze ZIP</span>
              </button>
            </div>

            <div className="flex items-center gap-3.5 shrink-0">
              <button
                type="button"
                onClick={() => onSelectView('settings')}
                className="text-[#94a3b8] hover:text-white p-0.5 cursor-pointer transition-colors"
                title={isDe ? 'Einstellungen' : 'Settings'}
                aria-label="Settings"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
            </div>
          </div>
        </nav>
      </div>

      {/* Set Quick-Selector Modal */}
      {isSetMenuOpen && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-[100] flex items-start sm:items-center justify-center p-3 sm:p-6 pt-16 sm:pt-6 bg-slate-950/50 backdrop-blur-xs"
          onClick={() => setIsSetMenuOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 p-3 max-h-[82vh] flex flex-col animate-in fade-in zoom-in-95 duration-100"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-center justify-between px-2 py-2 border-b border-slate-100 mb-2 gap-2">
              <div className="flex items-center gap-1.5 font-bold text-xs text-slate-800">
                <ListFilter className="w-4 h-4 text-slate-600" />
                <span>{isDe ? '10 A1 Prüfungssätze auswählen' : 'Select A1 Exam Set (1–10)'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePrevSet}
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleNextSet}
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleShuffleSet}
                  className="flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-[11px] font-bold cursor-pointer"
                >
                  <Shuffle className="w-3 h-3" />
                  <span>{isDe ? 'Zufall' : 'Shuffle'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsSetMenuOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-1 overflow-y-auto pr-0.5">
              {examSets.map((s) => {
                const isCurrent = s.id === activeSetId;
                const progress = getSetProgress(s.id);
                return (
                  <button
                    type="button"
                    key={s.id}
                    onClick={() => {
                      onSelectSet(s.id);
                      setIsSetMenuOpen(false);
                    }}
                    className={`w-full text-left p-2.5 rounded-xl text-xs transition-all flex items-center justify-between gap-2 cursor-pointer ${
                      isCurrent
                        ? 'bg-slate-900 text-white font-semibold shadow-xs'
                        : 'hover:bg-slate-100 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`w-6 h-6 rounded flex items-center justify-center font-mono font-bold text-[11px] shrink-0 ${
                        isCurrent ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-800'
                      }`}>
                        {s.id}
                      </span>
                      <div className="truncate">
                        <div className="truncate font-medium">{s.title[lang]}</div>
                        <div className={`text-[10px] ${isCurrent ? 'text-slate-300' : 'text-slate-500'}`}>
                          {s.themeCategory[lang]}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {progress === 2 ? (
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold ${
                          isCurrent ? 'bg-emerald-400 text-slate-950' : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          2/2 ✓
                        </span>
                      ) : progress > 0 ? (
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold ${
                          isCurrent ? 'bg-amber-300 text-slate-950' : 'bg-amber-100 text-amber-900'
                        }`}>
                          {progress}/2
                        </span>
                      ) : (
                        <span className={`text-[10px] font-mono opacity-50 ${isCurrent ? 'text-white' : 'text-slate-400'}`}>
                          0/2
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Actions & Tools Popover Menu */}
      {isActionsMenuOpen && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-[100] flex items-start justify-end p-3 sm:p-6 pt-16 sm:pt-20 bg-slate-950/35 backdrop-blur-xs"
          onClick={() => setIsActionsMenuOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-slate-200 p-3 animate-in fade-in zoom-in-95 duration-100 max-h-[82vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-100">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  {isDe ? 'Aktionen & Werkzeuge' : 'Actions & Tools'}
                </h4>
                <p className="text-[10px] text-slate-400">
                  {isDe ? 'Steuerungszentrale für Prüfungssatz' : 'Quick control hub for exam set'} #{activeSet.id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsActionsMenuOpen(false)}
                className="p-1 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mb-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 px-1">
                {isDe ? 'Lernwerkzeuge & Aufgaben' : 'Study Tools & Tasks'}
              </div>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsActionsMenuOpen(false);
                    onSelectView('questions');
                  }}
                  className={`w-full flex items-center justify-between p-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                    currentView === 'questions' ? 'bg-indigo-50 text-indigo-900 border border-indigo-200' : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-indigo-600" />
                    <span>{isDe ? 'Nur Aufgaben (Fragen-Katalog)' : 'Questions Only (Task Catalog)'}</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">Taste Q</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsActionsMenuOpen(false);
                    setIsRedemittelVaultOpen(true);
                  }}
                  className="w-full flex items-center justify-between p-2 rounded-xl text-xs font-semibold hover:bg-amber-50 text-amber-900 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <BookMarked className="w-4 h-4 text-amber-600" />
                    <span>{isDe ? 'A1 Redemittel-Schatzkiste' : 'A1 Phrases & Connectors Vault'}</span>
                  </div>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                    A1
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsActionsMenuOpen(false);
                    onSelectView('answers');
                  }}
                  className={`w-full flex items-center justify-between p-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                    currentView === 'answers' ? 'bg-purple-50 text-purple-900 border border-purple-200' : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-purple-600" />
                    <span>{isDe ? 'Musterlösungen (25 / 25 P.)' : 'Model Answers (25 / 25 pts)'}</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">Taste 4</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsActionsMenuOpen(false);
                    onSelectView('practice');
                  }}
                  className={`w-full flex items-center justify-between p-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                    currentView === 'practice' ? 'bg-emerald-50 text-emerald-900 border border-emerald-200' : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <PenTool className="w-4 h-4 text-emerald-600" />
                    <span>{isDe ? 'Formular & E-Mail Training' : 'Form & Email Practice'}</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">Taste 3</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsActionsMenuOpen(false);
                    onSelectView('answersheet');
                  }}
                  className={`w-full flex items-center justify-between p-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                    currentView === 'answersheet' ? 'bg-blue-50 text-blue-900 border border-blue-200' : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-blue-600" />
                    <span>{isDe ? 'Offizieller Antwortbogen' : 'Official Answer Sheet'}</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">Taste 2</span>
                </button>
              </div>
            </div>

            <div className="mb-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {isDe ? 'Prüfungs-Timer (20 Min.)' : 'Exam Timer (20 Min.)'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <ExamTimerWidget lang={lang} />
              </div>
            </div>

            <div className="mb-3 pt-2 border-t border-slate-100">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 px-1">
                {isDe ? 'Drucken & Exportieren' : 'Print & Export'}
              </div>
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsActionsMenuOpen(false);
                    onOpenExportModal();
                  }}
                  className="w-full flex items-center justify-between p-2 rounded-xl text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-200 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <Archive className="w-4 h-4 text-amber-600" />
                    <span>{isDe ? 'Alle 10 Sätze (Batch ZIP)' : 'All 10 Sets (Batch ZIP)'}</span>
                  </div>
                  <span className="text-[10px] font-black uppercase px-1.5 py-0.2 rounded bg-amber-400 text-slate-950">
                    10 Sätze
                  </span>
                </button>

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsActionsMenuOpen(false);
                      triggerBrowserPrint();
                    }}
                    className="flex items-center gap-2 p-2 rounded-xl text-xs font-semibold bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 cursor-pointer transition-colors"
                  >
                    <Printer className="w-3.5 h-3.5 text-slate-600" />
                    <span>{isDe ? 'Drucken' : 'Print'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsActionsMenuOpen(false);
                      onOpenExportModal();
                    }}
                    className="flex items-center gap-2 p-2 rounded-xl text-xs font-semibold bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 cursor-pointer transition-colors"
                  >
                    <FolderArchive className="w-3.5 h-3.5 text-blue-600" />
                    <span>{isDe ? 'Word / DOCX' : 'DOCX Export'}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 px-1">
                {isDe ? 'Sprache & Farbschema' : 'Language & Theme'}
              </div>

              <div className="space-y-2">
                <div>
                  <LanguageChangeModule
                    langMode={langMode || (lang === 'de' ? 'de' : 'en_ui')}
                    onChangeLangMode={onChangeLangMode || (() => onToggleLang())}
                    variant="button-dropdown"
                    isDark={false}
                  />
                </div>

                <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                  <span className="text-slate-600 font-medium">
                    {isDe ? 'Farbe:' : 'Theme:'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {themeOptions.map((opt) => (
                      <button
                        type="button"
                        key={opt.id}
                        onClick={() => onSelectTheme(opt.id)}
                        title={`${isDe ? 'Farbschema' : 'Theme'}: ${opt.name}`}
                        className={`w-5 h-5 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                          theme === opt.id ? 'ring-2 ring-slate-900 scale-110 shadow-xs' : 'opacity-70 hover:opacity-100 hover:scale-105'
                        }`}
                        style={{ backgroundColor: opt.color }}
                      />
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsActionsMenuOpen(false);
                    onSelectView('settings');
                  }}
                  className="w-full flex items-center justify-center gap-1.5 p-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer transition-colors"
                >
                  <SettingsIcon className="w-3.5 h-3.5" />
                  <span>{isDe ? 'Alle Einstellungen öffnen' : 'Open All Settings'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      <RedemittelVaultModal
        isOpen={isRedemittelVaultOpen}
        onClose={() => setIsRedemittelVaultOpen(false)}
        lang={lang}
      />
    </>
  );
};
