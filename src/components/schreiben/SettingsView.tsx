import React, { useState } from 'react';
import { CandidateDetails, FontFamily, FontSize, Language, LanguageMode, LineSpacing, ReadabilitySettings, TextAlignment, Theme } from '../../types/schreibenExam';
import { getTranslation } from '../../data/schreiben/translations';
import { 
  Settings as SettingsIcon, 
  Type, 
  Palette, 
  Globe, 
  UserCheck, 
  RotateCcw, 
  Check, 
  Sparkles, 
  Download, 
  Printer, 
  AlignLeft, 
  AlignJustify,
  FileText,
  Sliders,
  ShieldCheck,
  Trash2,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import { triggerBrowserPrint } from '../../utils/schreiben/pdfGenerator';

interface SettingsViewProps {
  settings: ReadabilitySettings;
  onUpdateSettings: (newSettings: ReadabilitySettings) => void;
  theme: Theme;
  onSelectTheme: (theme: Theme) => void;
  lang: Language;
  onToggleLang: () => void;
  langMode?: LanguageMode;
  onChangeLangMode?: (mode: LanguageMode) => void;
  candidateDetails: CandidateDetails;
  onUpdateCandidate: (details: CandidateDetails) => void;
  onOpenExportModal: () => void;
  onClearAnswers?: () => void;
  zoom?: number;
  onZoomChange?: (newZoom: number) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  theme,
  onSelectTheme,
  lang,
  onToggleLang,
  langMode,
  onChangeLangMode,
  candidateDetails,
  onUpdateCandidate,
  onOpenExportModal,
  onClearAnswers,
  zoom = 100,
  onZoomChange
}) => {
  const t = getTranslation(lang);
  const [saveToast, setSaveToast] = useState(false);
  const [clearAnswersToast, setClearAnswersToast] = useState(false);
  const [confirmClearAnswers, setConfirmClearAnswers] = useState(false);

  const themeList: { id: Theme; name: string; previewBg: string; previewAccent: string; desc: string }[] = [
    { 
      id: 'goethe', 
      name: t.themeGoethe, 
      previewBg: '#0f172a', 
      previewAccent: '#c2410c',
      desc: lang === 'de' ? 'Offizielles Goethe-Zertifikat Design in Graphit & Zinnoberrot' : 'Official Goethe examination aesthetic in graphite & vermilion'
    },
    { 
      id: 'emerald', 
      name: t.themeEmerald, 
      previewBg: '#064e3b', 
      previewAccent: '#059669',
      desc: lang === 'de' ? 'Akademisches Waldgrün mit hoher Lesbarkeit und Kontrast' : 'Academic forest green with high contrast for long study sessions'
    },
    { 
      id: 'slate', 
      name: t.themeSlate, 
      previewBg: '#1e293b', 
      previewAccent: '#4f46e5',
      desc: lang === 'de' ? 'Nordisches Schiefergrau mit moderner Indigo-Akzentuierung' : 'Nordic slate gray with modern indigo accents'
    },
    { 
      id: 'sepia', 
      name: t.themeSepia, 
      previewBg: '#78350f', 
      previewAccent: '#d97706',
      desc: lang === 'de' ? 'Klassisches warmes Buchdruck-Papier mit sanftem Ton' : 'Warm parchment paper tone reducing eye fatigue'
    }
  ];

  const handleFillSample = () => {
    onUpdateCandidate({
      lastName: 'Mustermann',
      firstName: 'Maximilian',
      birthDate: '15.03.1995',
      ptnNumber: 'PTN-90214',
      institution: 'Goethe-Institut München',
      city: 'München',
      examDate: new Date().toLocaleDateString('de-DE'),
      signature: 'M. Mustermann'
    });
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2500);
  };

  const handleClearCandidate = () => {
    onUpdateCandidate({
      lastName: '',
      firstName: '',
      birthDate: '',
      ptnNumber: '',
      institution: '',
      city: '',
      examDate: '',
      signature: ''
    });
  };

  const handleResetAnswersClick = () => {
    if (!confirmClearAnswers) {
      setConfirmClearAnswers(true);
      setTimeout(() => setConfirmClearAnswers(false), 3500);
      return;
    }
    if (onClearAnswers) {
      onClearAnswers();
    }
    setConfirmClearAnswers(false);
    setClearAnswersToast(true);
    setTimeout(() => setClearAnswersToast(false), 2500);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8 animate-in fade-in duration-150">
      {/* Page Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-slate-900 text-white flex items-center justify-center shadow-xs">
              <SettingsIcon className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <span>{t.settingsSectionTitle}</span>
                <span className="text-xs px-2 py-0.5 rounded font-mono font-normal bg-slate-100 text-slate-700 border border-slate-200">
                  {lang === 'de' ? 'Abschnitt Einstellungen' : 'Settings Section'}
                </span>
              </h1>
              <p className="text-xs text-slate-500">
                {t.settingsSectionSubtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Quick Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => triggerBrowserPrint()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer transition-colors shadow-2xs"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{t.printPaper}</span>
          </button>
          <button
            onClick={onOpenExportModal}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer transition-colors shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.exportPdf}</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {saveToast && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>{lang === 'de' ? 'Kandidatendaten erfolgreich aktualisiert!' : 'Candidate details updated successfully!'}</span>
        </div>
      )}

      {clearAnswersToast && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 text-amber-600" />
          <span>{t.clearAnswersDone}</span>
        </div>
      )}

      {/* 1. Language & Color Themes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Language Selection Card */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-slate-800" />
              <h2 className="text-sm font-bold text-slate-900">{t.languageModeLabel || t.languageToggle}</h2>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold border border-slate-200">
              {langMode === 'de' ? '🇩🇪 DE' : langMode === 'en_ui' ? '🇬🇧 Opt. A' : '🇬🇧 Opt. B'}
            </span>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            {lang === 'de'
              ? 'Wählen Sie zwischen deutschem Original, englischer Benutzeroberfläche (Option A) oder vollständiger englischer Prüfungsübersetzung (Option B).'
              : 'Choose between original German, English interface only (Option A), or complete English examination translation (Option B).'}
          </p>

          <div className="space-y-2 pt-1">
            {/* Deutsch */}
            <button
              type="button"
              onClick={() => onChangeLangMode ? onChangeLangMode('de') : onToggleLang()}
              className={`w-full p-2.5 rounded-lg border text-left cursor-pointer transition-all ${
                langMode === 'de'
                  ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                  : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-0.5">
                <span className="font-bold text-xs flex items-center gap-1.5">
                  <span>🇩🇪</span> Deutsch (Original)
                </span>
                {langMode === 'de' && <Check className="w-3.5 h-3.5 text-white" />}
              </div>
              <div className="text-[11px] opacity-80">Originalprüfung & deutsche Oberfläche</div>
            </button>

            {/* English Option A */}
            <button
              type="button"
              onClick={() => onChangeLangMode ? onChangeLangMode('en_ui') : onToggleLang()}
              className={`w-full p-2.5 rounded-lg border text-left cursor-pointer transition-all ${
                langMode === 'en_ui'
                  ? 'border-sky-600 bg-sky-50 text-sky-950 ring-1 ring-sky-500 shadow-xs'
                  : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-0.5">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-xs">🇬🇧 English: Option A</span>
                  <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-sky-100 text-sky-800 font-bold border border-sky-200">
                    UI ONLY
                  </span>
                </div>
                {langMode === 'en_ui' && <Check className="w-3.5 h-3.5 text-sky-600" />}
              </div>
              <div className="text-[11px] text-slate-600">
                Übersetzt <strong>nur die Oberfläche</strong>; Schreibaufgaben bleiben Deutsch.
              </div>
            </button>

            {/* English Option B */}
            <button
              type="button"
              onClick={() => onChangeLangMode ? onChangeLangMode('en_full') : onToggleLang()}
              className={`w-full p-2.5 rounded-lg border text-left cursor-pointer transition-all ${
                langMode === 'en_full'
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-500 shadow-xs'
                  : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-0.5">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-xs">🇬🇧 English: Option B</span>
                  <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 font-bold border border-emerald-200">
                    FULL + EXAM
                  </span>
                </div>
                {langMode === 'en_full' && <Check className="w-3.5 h-3.5 text-emerald-600" />}
              </div>
              <div className="text-[11px] text-slate-600">
                Übersetzt <strong>sogar die Aufgaben & Szenarien</strong> ins Englische!
              </div>
            </button>
          </div>
        </div>

        {/* 4 Themes Card */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4 lg:col-span-2">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Palette className="w-4 h-4 text-slate-800" />
            <h2 className="text-sm font-bold text-slate-900">{t.colourThemeLabel}</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {themeList.map((th) => {
              const isSelected = theme === th.id;
              return (
                <button
                  key={th.id}
                  onClick={() => onSelectTheme(th.id)}
                  className={`p-3.5 rounded-lg border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'border-slate-900 ring-2 ring-slate-900 bg-slate-50'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-5 h-5 rounded-full border border-white shadow-xs shrink-0"
                        style={{ backgroundColor: th.previewAccent }}
                      />
                      <span className="text-xs font-bold text-slate-900">{th.name}</span>
                    </div>
                    {isSelected && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-900 text-white">
                        {lang === 'de' ? 'Aktiv' : 'Active'}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">{th.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Readability & Typography Settings */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <Type className="w-4 h-4 text-slate-800" />
            <h2 className="text-sm font-bold text-slate-900">{t.readabilitySettings}</h2>
          </div>
          <span className="text-xs text-slate-400 font-mono">CSS Font Engine</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Font Size */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
              {t.fontSizeLabel}
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {(['sm', 'base', 'lg', 'xl'] as FontSize[]).map((sz) => {
                const label = sz === 'sm' ? t.sizeSm : sz === 'base' ? t.sizeBase : sz === 'lg' ? t.sizeLg : t.sizeXl;
                return (
                  <button
                    key={sz}
                    onClick={() => onUpdateSettings({ ...settings, fontSize: sz })}
                    className={`py-2 px-2.5 rounded text-xs font-semibold cursor-pointer transition-colors border text-center ${
                      settings.fontSize === sz
                        ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {label.split(' ')[0]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Line Spacing */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
              {t.lineSpacingLabel}
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {(['compact', 'normal', 'relaxed', 'loose'] as LineSpacing[]).map((sp) => {
                const label = sp === 'compact' ? t.spacingCompact : sp === 'normal' ? t.spacingNormal : sp === 'relaxed' ? t.spacingRelaxed : t.spacingLoose;
                return (
                  <button
                    key={sp}
                    onClick={() => onUpdateSettings({ ...settings, lineSpacing: sp })}
                    className={`py-2 px-2.5 rounded text-xs font-semibold cursor-pointer transition-colors border text-center ${
                      settings.lineSpacing === sp
                        ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {label.split(' ')[0]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Text Alignment */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
              {t.textAlignLabel}
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={() => onUpdateSettings({ ...settings, textAlign: 'left' })}
                className={`py-2 px-2.5 rounded text-xs font-semibold cursor-pointer transition-colors border flex items-center justify-center gap-1.5 ${
                  settings.textAlign === 'left'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <AlignLeft className="w-3.5 h-3.5" />
                <span>{t.alignLeft}</span>
              </button>
              <button
                onClick={() => onUpdateSettings({ ...settings, textAlign: 'justify' })}
                className={`py-2 px-2.5 rounded text-xs font-semibold cursor-pointer transition-colors border flex items-center justify-center gap-1.5 ${
                  settings.textAlign === 'justify'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <AlignJustify className="w-3.5 h-3.5" />
                <span>{t.alignJustify}</span>
              </button>
            </div>
          </div>

          {/* Font Family */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
              {t.fontFamilyLabel}
            </label>
            <div className="grid grid-cols-3 gap-1">
              {(['sans', 'serif', 'mono'] as FontFamily[]).map((fam) => (
                <button
                  key={fam}
                  onClick={() => onUpdateSettings({ ...settings, fontFamily: fam })}
                  className={`py-2 px-1 rounded text-xs font-semibold cursor-pointer transition-colors border text-center ${
                    settings.fontFamily === fam
                      ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {fam.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Toggles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
          <label className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-slate-50 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.showRuledLines}
              onChange={(e) => onUpdateSettings({ ...settings, showRuledLines: e.target.checked })}
              className="w-4 h-4 accent-slate-900 rounded cursor-pointer"
            />
            <div className="text-xs text-slate-800 font-medium">
              <span className="font-semibold block">{t.ruledLinesLabel}</span>
              <span className="text-[11px] text-slate-500">
                {lang === 'de' ? 'Erleichtert handschriftliche Orientierung beim Ausdrucken' : 'Helps maintain visual handwriting line rhythm'}
              </span>
            </div>
          </label>

          <label className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-slate-50 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.showWordCounter}
              onChange={(e) => onUpdateSettings({ ...settings, showWordCounter: e.target.checked })}
              className="w-4 h-4 accent-slate-900 rounded cursor-pointer"
            />
            <div className="text-xs text-slate-800 font-medium">
              <span className="font-semibold block">{t.showWordCounterLabel}</span>
              <span className="text-[11px] text-slate-500">
                {lang === 'de' ? 'Live-Wortzählung während des interaktiven Schreibens' : 'Live progress bar towards CEFR target word counts'}
              </span>
            </div>
          </label>
        </div>

        {/* Live Typography Preview Box */}
        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
            <span>{t.typographyPreviewHeading}</span>
            <span className="text-[11px] font-mono text-slate-400">
              {settings.fontFamily} · {settings.fontSize} · {settings.lineSpacing} · {settings.textAlign}
            </span>
          </div>
          <div
            className={`p-4 bg-white rounded-lg border border-slate-200 shadow-2xs ${
              settings.fontSize === 'sm' ? 'text-sm' : settings.fontSize === 'lg' ? 'text-lg' : settings.fontSize === 'xl' ? 'text-xl' : 'text-base'
            } ${
              settings.lineSpacing === 'compact' ? 'leading-snug' : settings.lineSpacing === 'relaxed' ? 'leading-relaxed' : settings.lineSpacing === 'loose' ? 'leading-loose' : 'leading-normal'
            } ${
              settings.textAlign === 'justify' ? 'text-justify' : 'text-left'
            } ${
              settings.fontFamily === 'serif' ? 'font-serif' : settings.fontFamily === 'mono' ? 'font-mono' : 'font-sans'
            } text-slate-800`}
          >
            {t.typographyPreviewSample}
          </div>
        </div>
      </div>

      {/* Zoom & Scaling Card */}
      {onZoomChange && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <ZoomIn className="w-4 h-4 text-slate-800" />
              <div>
                <h2 className="text-sm font-bold text-slate-900">{t.zoomSectionTitle}</h2>
                <p className="text-xs text-slate-500">{t.zoomSubtitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded-md border ${
                zoom === 100 
                  ? 'bg-slate-100 text-slate-800 border-slate-300' 
                  : 'bg-amber-50 text-amber-900 border-amber-300'
              }`}>
                {zoom}%
              </span>
              <button
                onClick={() => onZoomChange(100)}
                disabled={zoom === 100}
                className="px-2.5 py-1 text-xs rounded border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 cursor-pointer"
              >
                {t.zoomReset}
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-4">
              <button
                onClick={() => onZoomChange(Math.max(65, zoom - 5))}
                disabled={zoom <= 65}
                className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 cursor-pointer text-xs font-bold"
                title={t.zoomOut}
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              
              <input
                type="range"
                min="65"
                max="160"
                step="5"
                value={zoom}
                onChange={(e) => onZoomChange(Number(e.target.value))}
                className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-900"
              />

              <button
                onClick={() => onZoomChange(Math.min(160, zoom + 5))}
                disabled={zoom >= 160}
                className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 cursor-pointer text-xs font-bold"
                title={t.zoomIn}
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 mr-1">{t.zoomPresets}:</span>
              {[75, 85, 100, 115, 130, 150].map((preset) => (
                <button
                  key={preset}
                  onClick={() => onZoomChange(preset)}
                  className={`px-3 py-1.5 rounded-md text-xs font-mono font-medium transition-colors cursor-pointer border ${
                    zoom === preset
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {preset}%
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. Candidate Details Presets (Straight Lines) */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-slate-800" />
            <div>
              <h2 className="text-sm font-bold text-slate-900">{t.candidateSettingsTitle}</h2>
              <p className="text-xs text-slate-500">{t.candidateSettingsSubtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleFillSample}
              className="px-3 py-1.5 rounded text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer transition-colors"
            >
              {t.sampleCandidateFill}
            </button>
            <button
              onClick={handleClearCandidate}
              className="px-3 py-1.5 rounded text-xs font-semibold bg-white hover:bg-rose-50 text-rose-700 border border-slate-200 hover:border-rose-300 cursor-pointer transition-colors"
            >
              {t.clearCandidateDetails}
            </button>
          </div>
        </div>

        {/* Straight-line input fields for candidates */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {t.lastName}
            </label>
            <input
              type="text"
              value={candidateDetails.lastName}
              onChange={(e) => onUpdateCandidate({ ...candidateDetails, lastName: e.target.value })}
              className="w-full pb-1 pt-1 border-b-2 border-slate-900 bg-transparent text-sm font-medium focus:border-amber-600 outline-hidden"
              placeholder="z.B. Mustermann"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {t.firstName}
            </label>
            <input
              type="text"
              value={candidateDetails.firstName}
              onChange={(e) => onUpdateCandidate({ ...candidateDetails, firstName: e.target.value })}
              className="w-full pb-1 pt-1 border-b-2 border-slate-900 bg-transparent text-sm font-medium focus:border-amber-600 outline-hidden"
              placeholder="z.B. Maximilian"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {t.birthDate}
            </label>
            <input
              type="text"
              value={candidateDetails.birthDate}
              onChange={(e) => onUpdateCandidate({ ...candidateDetails, birthDate: e.target.value })}
              className="w-full pb-1 pt-1 border-b-2 border-slate-900 bg-transparent text-sm font-medium focus:border-amber-600 outline-hidden"
              placeholder="TT.MM.JJJJ"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {t.ptnNumber}
            </label>
            <input
              type="text"
              value={candidateDetails.ptnNumber}
              onChange={(e) => onUpdateCandidate({ ...candidateDetails, ptnNumber: e.target.value })}
              className="w-full pb-1 pt-1 border-b-2 border-slate-900 bg-transparent text-sm font-medium focus:border-amber-600 outline-hidden font-mono"
              placeholder="PTN-00000"
            />
          </div>

          <div className="space-y-1 sm:col-span-2">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {t.institution}
            </label>
            <input
              type="text"
              value={candidateDetails.institution}
              onChange={(e) => onUpdateCandidate({ ...candidateDetails, institution: e.target.value })}
              className="w-full pb-1 pt-1 border-b-2 border-slate-900 bg-transparent text-sm font-medium focus:border-amber-600 outline-hidden"
              placeholder="Goethe-Institut / telc A1 Prüfungszentrum"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {t.city}
            </label>
            <input
              type="text"
              value={candidateDetails.city}
              onChange={(e) => onUpdateCandidate({ ...candidateDetails, city: e.target.value })}
              className="w-full pb-1 pt-1 border-b-2 border-slate-900 bg-transparent text-sm font-medium focus:border-amber-600 outline-hidden"
              placeholder="Ort"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {t.examDate}
            </label>
            <input
              type="text"
              value={candidateDetails.examDate}
              onChange={(e) => onUpdateCandidate({ ...candidateDetails, examDate: e.target.value })}
              className="w-full pb-1 pt-1 border-b-2 border-slate-900 bg-transparent text-sm font-medium focus:border-amber-600 outline-hidden"
              placeholder="Datum"
            />
          </div>
        </div>
      </div>

      {/* 4. Data & Answers Reset Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Trash2 className="w-4 h-4 text-rose-600" />
            <h3 className="text-sm font-bold text-slate-900">{t.resetAllAnswers}</h3>
          </div>
          <p className="text-xs text-slate-500">
            {lang === 'de'
              ? 'Löscht alle gespeicherten Textentwürfe im interaktiven Schreibmodus und auf den Antwortbögen.'
              : 'Clears all cached text answers written in the interactive mode and answer sheets.'}
          </p>
        </div>
        <button
          onClick={handleResetAnswersClick}
          className={`px-4 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors shrink-0 ${
            confirmClearAnswers
              ? 'bg-rose-600 border-rose-700 text-white font-bold shadow-xs'
              : 'border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-700'
          }`}
        >
          {confirmClearAnswers
            ? (lang === 'de' ? 'Wirklich alles löschen? Klicken' : 'Confirm Clear All?')
            : (lang === 'de' ? 'Antworten leeren' : 'Clear All Answers')}
        </button>
      </div>
    </div>
  );
};
