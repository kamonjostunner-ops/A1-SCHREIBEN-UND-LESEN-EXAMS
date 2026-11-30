import React, { useState, useRef, useEffect } from 'react';
import { Globe, Check, ChevronDown, Sparkles, BookOpen, Layout, HelpCircle } from 'lucide-react';
import { LanguageMode } from '../../types/schreibenExam';

interface LanguageChangeModuleProps {
  langMode: LanguageMode;
  onChangeLangMode: (mode: LanguageMode) => void;
  variant?: 'button-dropdown' | 'segmented' | 'cards' | 'compact';
  className?: string;
  isDark?: boolean;
}

export const LanguageChangeModule: React.FC<LanguageChangeModuleProps> = ({
  langMode,
  onChangeLangMode,
  variant = 'button-dropdown',
  className = '',
  isDark = true,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const isEn = langMode !== 'de';
  const isOptionA = langMode === 'en_ui';
  const isOptionB = langMode === 'en_full';

  // Badge label for trigger button
  const getTriggerLabel = () => {
    if (langMode === 'de') return 'DE (Original)';
    if (langMode === 'en_ui') return 'EN (Option A)';
    return 'EN (Option B)';
  };

  const getTriggerFlag = () => {
    if (langMode === 'de') return '🇩🇪';
    return '🇬🇧';
  };

  // -------------------------------------------------------------
  // VARIANT: CARDS (Ideal for Settings Drawer / Dedicated Panels)
  // -------------------------------------------------------------
  if (variant === 'cards') {
    return (
      <div className={`space-y-3 ${className}`}>
        <div className="flex items-center justify-between">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-amber-400" />
            <span>{isEn ? 'Language & Translation Mode' : 'Sprachauswahl & Übersetzungsmodus'}</span>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold">
            {langMode === 'de' ? '🇩🇪 Deutsch' : isOptionA ? '🇬🇧 Option A (UI)' : '🇬🇧 Option B (Full)'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
          {/* 1. DEUTSCH */}
          <button
            type="button"
            onClick={() => onChangeLangMode('de')}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
              langMode === 'de'
                ? 'bg-amber-500/15 border-amber-400 text-white shadow-sm ring-1 ring-amber-400'
                : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-850'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="font-extrabold text-sm flex items-center gap-1.5 text-white">
                  <span>🇩🇪</span> Deutsch
                </span>
                {langMode === 'de' && (
                  <span className="p-0.5 rounded-full bg-amber-500 text-slate-950">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 leading-snug">
                {isEn ? 'Original German A1 exam papers & German interface' : 'Originale deutsche A1-Prüfung & deutsche Oberfläche'}
              </p>
            </div>
            <div className="text-[10px] font-mono text-slate-400 pt-1 border-t border-slate-800/80">
              {isEn ? 'Official Goethe Standard' : 'Offizieller Prüfungsstandard'}
            </div>
          </button>

          {/* 2. ENGLISH OPTION A (UI ONLY) */}
          <button
            type="button"
            onClick={() => onChangeLangMode('en_ui')}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
              isOptionA
                ? 'bg-sky-500/15 border-sky-400 text-white shadow-sm ring-1 ring-sky-400'
                : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-850'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="font-extrabold text-sm flex items-center gap-1.5 text-white">
                  <span>🇬🇧</span> Option A
                </span>
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30 uppercase">
                  UI Only
                </span>
                {isOptionA && (
                  <span className="p-0.5 rounded-full bg-sky-400 text-slate-950">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 leading-snug">
                {isEn
                  ? 'Translates only all interface elements. Exam papers remain in authentic German.'
                  : 'Übersetzt nur alle Menüs & Buttons. Prüfungstexte bleiben im deutschen Original.'}
              </p>
            </div>
            <div className="text-[10px] font-mono text-sky-400 pt-1 border-t border-slate-800/80 flex items-center gap-1">
              <Layout className="w-3 h-3" />
              <span>{isEn ? 'Authentic German Exam' : 'Originale Prüfung'}</span>
            </div>
          </button>

          {/* 3. ENGLISH OPTION B (FULL TRANSLATION) */}
          <button
            type="button"
            onClick={() => onChangeLangMode('en_full')}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
              isOptionB
                ? 'bg-emerald-500/15 border-emerald-400 text-white shadow-sm ring-1 ring-emerald-400'
                : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-850'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="font-extrabold text-sm flex items-center gap-1.5 text-white">
                  <span>🇬🇧</span> Option B
                </span>
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase">
                  Full + Exam
                </span>
                {isOptionB && (
                  <span className="p-0.5 rounded-full bg-emerald-400 text-slate-950">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 leading-snug">
                {isEn
                  ? 'Translates even the exam papers! Interface, texts, prompts & questions all in English.'
                  : 'Übersetzt sogar die Prüfungspapiere! Oberfläche, Lesetexte, Fragen & Aufgaben auf Englisch.'}
              </p>
            </div>
            <div className="text-[10px] font-mono text-emerald-400 pt-1 border-t border-slate-800/80 flex items-center gap-1">
              <BookOpen className="w-3 h-3" />
              <span>{isEn ? 'Exam Papers Translated' : 'Prüfung übersetzt'}</span>
            </div>
          </button>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // VARIANT: SEGMENTED (Compact Pill in Settings Drawer)
  // -------------------------------------------------------------
  if (variant === 'segmented') {
    return (
      <div className={`p-1 bg-slate-950 rounded-xl border border-slate-800 flex flex-col sm:flex-row items-stretch gap-1 text-xs ${className}`}>
        <button
          type="button"
          onClick={() => onChangeLangMode('de')}
          className={`flex-1 py-1.5 px-3 rounded-lg font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            langMode === 'de'
              ? 'bg-amber-500 text-slate-950 shadow-sm font-black'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <span>🇩🇪</span>
          <span>Deutsch</span>
        </button>

        <button
          type="button"
          onClick={() => onChangeLangMode('en_ui')}
          className={`flex-1 py-1.5 px-3 rounded-lg font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            isOptionA
              ? 'bg-sky-500 text-slate-950 shadow-sm font-black'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
          title="Option A: Translates only all interface elements (exam papers in German)"
        >
          <span>🇬🇧</span>
          <span>EN: Option A</span>
          <span className="text-[9px] px-1 py-0.2 rounded bg-slate-900/40 opacity-80 font-mono">UI</span>
        </button>

        <button
          type="button"
          onClick={() => onChangeLangMode('en_full')}
          className={`flex-1 py-1.5 px-3 rounded-lg font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            isOptionB
              ? 'bg-emerald-500 text-slate-950 shadow-sm font-black'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
          title="Option B: Translates even the exam papers (texts, prompts, and questions translated to English)"
        >
          <span>🇬🇧</span>
          <span>EN: Option B</span>
          <span className="text-[9px] px-1 py-0.2 rounded bg-slate-900/40 opacity-80 font-mono">Exam</span>
        </button>
      </div>
    );
  }

  // -------------------------------------------------------------
  // VARIANT: BUTTON-DROPDOWN (Standard for Top Bars / Navigation)
  // -------------------------------------------------------------
  return (
    <div className={`relative inline-block text-left ${className}`} ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border shadow-sm select-none ${
          isDark
            ? isOptionB
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
              : isOptionA
              ? 'bg-sky-500/20 text-sky-300 border-sky-500/40 hover:bg-sky-500/30'
              : 'bg-slate-800 hover:bg-slate-750 text-slate-200 border-slate-700'
            : isOptionB
            ? 'bg-emerald-50 text-emerald-900 border-emerald-300 hover:bg-emerald-100'
            : isOptionA
            ? 'bg-sky-50 text-sky-900 border-sky-300 hover:bg-sky-100'
            : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-300'
        }`}
        title={
          langMode === 'de'
            ? 'Sprache: Deutsch (Original)'
            : isOptionA
            ? 'Language: English — Option A (UI only, authentic German exam papers)'
            : 'Language: English — Option B (Full translation: interface + exam papers)'
        }
      >
        <span className="text-sm">{getTriggerFlag()}</span>
        <Globe className="w-3.5 h-3.5 opacity-80" />
        <span className="font-extrabold tracking-tight">{getTriggerLabel()}</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-slate-900/98 backdrop-blur-xl border border-slate-700 shadow-2xl z-50 p-3 text-slate-100 animate-in fade-in zoom-in-95 duration-150">
          {/* Header */}
          <div className="pb-2.5 mb-2 border-b border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-amber-400" />
                <span>{isEn ? 'Language Selection' : 'Sprachauswahl'}</span>
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 font-bold">
                Goethe / telc A1
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              {isEn
                ? 'Choose your interface language and examination paper translation mode:'
                : 'Wählen Sie die Sprache für die Benutzeroberfläche und die Prüfungspapiere:'}
            </p>
          </div>

          {/* Options List */}
          <div className="space-y-2">
            {/* 1. DEUTSCH */}
            <button
              type="button"
              onClick={() => {
                onChangeLangMode('de');
                setIsOpen(false);
              }}
              className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                langMode === 'de'
                  ? 'bg-amber-500/20 border-amber-400/80 text-white ring-1 ring-amber-400'
                  : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800/80 hover:border-slate-700'
              }`}
            >
              <span className="text-xl shrink-0 mt-0.5">🇩🇪</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-xs text-white">Deutsch (Original)</span>
                  {langMode === 'de' && <Check className="w-4 h-4 text-amber-400 stroke-[3]" />}
                </div>
                <p className="text-[11px] text-slate-400 leading-snug mt-0.5">
                  {isEn
                    ? 'Authentic German A1 exam & full German interface.'
                    : 'Authentische A1-Prüfung & deutsche Oberfläche.'}
                </p>
                <div className="text-[10px] text-amber-300 font-mono mt-1">
                  ✓ {isEn ? 'Official test conditions' : 'Offizielle Prüfungsbedingungen'}
                </div>
              </div>
            </button>

            {/* Separator Banner for English Options */}
            <div className="pt-1 px-1">
              <div className="flex items-center gap-2 text-[10px] font-mono font-bold uppercase tracking-wider text-sky-400">
                <span>🇬🇧 English Modes (Options A & B):</span>
                <span className="h-[1px] flex-1 bg-sky-500/20" />
              </div>
            </div>

            {/* 2. OPTION A (UI ONLY) */}
            <button
              type="button"
              onClick={() => {
                onChangeLangMode('en_ui');
                setIsOpen(false);
              }}
              className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                isOptionA
                  ? 'bg-sky-500/20 border-sky-400/80 text-white ring-1 ring-sky-400'
                  : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800/80 hover:border-slate-700'
              }`}
            >
              <div className="w-7 h-7 rounded-lg bg-sky-500/20 text-sky-300 flex items-center justify-center font-black text-xs shrink-0 border border-sky-500/30">
                A
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-xs text-white">Option A: Interface Only</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-sky-400/20 text-sky-300 border border-sky-400/30 font-bold">
                      UI ONLY
                    </span>
                  </div>
                  {isOptionA && <Check className="w-4 h-4 text-sky-400 stroke-[3]" />}
                </div>
                <p className="text-[11px] text-slate-300 leading-snug mt-1">
                  Translates <strong className="text-white">only all interface elements</strong> (menus, rubrics, buttons, navigation).
                </p>
                <div className="text-[10px] text-sky-300 font-mono mt-1 flex items-center gap-1">
                  <span>📄 Exam papers remain in original German</span>
                </div>
              </div>
            </button>

            {/* 3. OPTION B (FULL TRANSLATION) */}
            <button
              type="button"
              onClick={() => {
                onChangeLangMode('en_full');
                setIsOpen(false);
              }}
              className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                isOptionB
                  ? 'bg-emerald-500/20 border-emerald-400/80 text-white ring-1 ring-emerald-400'
                  : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800/80 hover:border-slate-700'
              }`}
            >
              <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-black text-xs shrink-0 border border-emerald-500/30">
                B
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-xs text-white">Option B: Full Translation</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-emerald-400/20 text-emerald-300 border border-emerald-400/30 font-bold">
                      EXAM PAPERS
                    </span>
                  </div>
                  {isOptionB && <Check className="w-4 h-4 text-emerald-400 stroke-[3]" />}
                </div>
                <p className="text-[11px] text-slate-300 leading-snug mt-1">
                  Translates <strong className="text-white">even the exam papers</strong> (reading texts, questions, writing tasks, prompt scenarios).
                </p>
                <div className="text-[10px] text-emerald-300 font-mono mt-1 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  <span>Interface + Exam Papers all in English</span>
                </div>
              </div>
            </button>
          </div>

          {/* Quick Segmented Switch between Option A & B when in English */}
          {isEn && (
            <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between text-[11px]">
              <span className="text-slate-400 font-mono">Quick Switch:</span>
              <div className="flex items-center gap-1 bg-slate-950 p-0.5 rounded-lg border border-slate-800">
                <button
                  type="button"
                  onClick={() => onChangeLangMode('en_ui')}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer transition-colors ${
                    isOptionA
                      ? 'bg-sky-500 text-slate-950 shadow-xs'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Opt A (UI Only)
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLangMode('en_full')}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer transition-colors ${
                    isOptionB
                      ? 'bg-emerald-500 text-slate-950 shadow-xs'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Opt B (Full Exam)
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
