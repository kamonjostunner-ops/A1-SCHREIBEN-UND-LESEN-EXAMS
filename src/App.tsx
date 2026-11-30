import React, { useState, useEffect } from 'react';
import { AppSchreiben } from './AppSchreiben';
import { AppLesen } from './AppLesen';
import { PenTool, BookOpen } from 'lucide-react';
import { LanguageMode } from './types/schreibenExam';
import { LanguageChangeModule } from './components/common/LanguageChangeModule';

export type ExamModule = 'schreiben' | 'lesen';

export default function App() {
  const [activeModule, setActiveModule] = useState<ExamModule>(() => {
    try {
      const saved = localStorage.getItem('a1_active_exam_module');
      return saved === 'lesen' || saved === 'schreiben' ? saved : 'schreiben';
    } catch {
      return 'schreiben';
    }
  });

  const [langMode, setLangMode] = useState<LanguageMode>(() => {
    try {
      const saved = localStorage.getItem('a1_language_mode');
      if (saved === 'de' || saved === 'en_ui' || saved === 'en_full') return saved;
      const legacy = localStorage.getItem('a1_exam_lang');
      return legacy === 'en' ? 'en_ui' : 'de';
    } catch {
      return 'de';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('a1_active_exam_module', activeModule);
    } catch (e) {
      console.warn('Storage failed', e);
    }
  }, [activeModule]);

  useEffect(() => {
    try {
      localStorage.setItem('a1_language_mode', langMode);
      localStorage.setItem('a1_exam_lang', langMode === 'de' ? 'de' : 'en');
    } catch (e) {
      console.warn('Storage failed', e);
    }
  }, [langMode]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      {/* Top Global Module Bar */}
      <nav className="no-print bg-slate-900 border-b border-slate-800 px-3 sm:px-6 py-2 sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Brand Suite Title */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 via-orange-500 to-red-600 text-slate-950 font-black text-sm flex items-center justify-center shadow-md font-mono">
              A1
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm sm:text-base text-white tracking-tight leading-tight">
                  GOETHE / TELC ZERTIFIKAT A1 EXAM SUITE
                </span>
                <span className="text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 px-1.5 py-0.2 rounded">
                  START DEUTSCH 1
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-mono hidden sm:block">
                Complete Preparation Suite for German CEFR A1 Lesen & Schreiben
              </p>
            </div>
          </div>

          {/* Right Controls: Module Switcher Buttons & Language Change Module */}
          <div className="flex items-center flex-wrap gap-2.5">
            {/* Global Language Change Module */}
            <LanguageChangeModule
              langMode={langMode}
              onChangeLangMode={setLangMode}
              variant="button-dropdown"
              isDark={true}
            />

            {/* Module Switcher Buttons */}
            <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 shadow-inner">
              <button
                onClick={() => setActiveModule('schreiben')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer select-none ${
                  activeModule === 'schreiben'
                    ? 'bg-amber-500 text-slate-950 shadow-md font-black ring-1 ring-amber-300'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
                }`}
              >
                <PenTool className="w-4 h-4" />
                <span>Modul Schreiben (Writing)</span>
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-900/40 font-mono font-normal">
                  10 Sätze
                </span>
              </button>

              <button
                onClick={() => setActiveModule('lesen')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer select-none ${
                  activeModule === 'lesen'
                    ? 'bg-sky-500 text-slate-950 shadow-md font-black ring-1 ring-sky-300'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>Modul Lesen (Reading)</span>
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-900/40 font-mono font-normal">
                  10 Sätze
                </span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Module Content */}
      <div className="flex-1">
        {activeModule === 'schreiben' ? (
          <AppSchreiben
            onSwitchModule={setActiveModule}
            langMode={langMode}
            onChangeLangMode={setLangMode}
          />
        ) : (
          <AppLesen
            onSwitchModule={setActiveModule}
            langMode={langMode}
            onChangeLangMode={setLangMode}
          />
        )}
      </div>
    </div>
  );
}
