import React from 'react';
import { translations, Language, LanguageMode } from '../../utils/lesen/i18n';
import { AppThemeConfig } from '../../utils/lesen/theme';
import { LanguageChangeModule } from '../common/LanguageChangeModule';

interface Props {
  selectedExamTitle?: string;
  currentExamNumber?: number;
  lang: Language;
  langMode?: LanguageMode;
  onChangeLangMode?: (mode: LanguageMode) => void;
  isSaving?: boolean;
  themeConfig?: AppThemeConfig;
  darkMode?: boolean;
  onNavigateHome?: () => void;
}

export const Header: React.FC<Props> = ({
  selectedExamTitle,
  currentExamNumber = 1,
  lang,
  langMode,
  onChangeLangMode,
  isSaving = false,
  themeConfig,
  darkMode = true,
  onNavigateHome,
}) => {
  const t = translations[lang];

  return (
    <header
      className={`sticky top-0 z-40 backdrop-blur border-b transition-colors duration-200 ${
        darkMode ? 'bg-slate-900/95 border-slate-800 text-slate-100' : 'bg-white/95 border-slate-200 text-slate-800 shadow-sm'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        {/* Brand & Clean Title */}
        <div
          onClick={onNavigateHome}
          className="flex items-center gap-3 cursor-pointer group select-none"
        >
          <div
            className={`w-8 h-8 rounded-lg text-white font-black text-sm flex items-center justify-center shadow-md group-hover:scale-105 transition-transform ${
              themeConfig ? themeConfig.accentBg : 'bg-orange-600'
            }`}
          >
            A1
          </div>
          <div>
            <div className={`font-extrabold text-sm tracking-tight flex items-center gap-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              <span>{t.studioTitle}</span>
              <span
                className={`text-[10px] uppercase font-mono px-1.5 py-0.2 rounded border font-bold ${
                  themeConfig ? themeConfig.badgeBg : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                }`}
              >
                Goethe / telc
              </span>
            </div>
            <div className="text-[10px] text-slate-400 font-mono truncate max-w-[280px]">
              {selectedExamTitle || (lang === 'en' ? `Exam Set #${String(currentExamNumber).padStart(2, '0')}` : `Modellsatz #${String(currentExamNumber).padStart(2, '0')}`)}
            </div>
          </div>
        </div>

        {/* Status on Right */}
        <div className="flex items-center gap-3">
          {/* Language Change Module */}
          {onChangeLangMode && (
            <LanguageChangeModule
              langMode={langMode || (lang === 'de' ? 'de' : 'en_ui')}
              onChangeLangMode={onChangeLangMode}
              variant="button-dropdown"
              isDark={darkMode}
            />
          )}

          {/* Autosave status indicator */}
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <span className={`w-2 h-2 rounded-full ${isSaving ? 'bg-amber-400 animate-ping' : 'bg-emerald-400'}`}></span>
            <span className="hidden sm:inline text-[11px] font-mono">{isSaving ? t.saving : t.saved}</span>
          </div>

          <div className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700 hidden md:block">
            {lang === 'en' ? 'Module READING • 25 Min.' : 'Modul LESEN • 25 Min.'}
          </div>
        </div>
      </div>
    </header>
  );
};
