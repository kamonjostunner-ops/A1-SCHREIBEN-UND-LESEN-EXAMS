import { FontFamily, FontSize, Language, LanguageMode, LineSpacing, ReadabilitySettings, TextAlignment, Theme } from '../../types/schreibenExam';
import { getTranslation } from '../../data/schreiben/translations';
import { X, Type, AlignLeft, AlignJustify, Palette, Globe, Check } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ReadabilitySettings;
  onUpdateSettings: (newSettings: ReadabilitySettings) => void;
  theme: Theme;
  onSelectTheme: (theme: Theme) => void;
  lang: Language;
  onToggleLang: () => void;
  langMode?: LanguageMode;
  onChangeLangMode?: (mode: LanguageMode) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  theme,
  onSelectTheme,
  lang,
  onToggleLang,
  langMode,
  onChangeLangMode
}) => {
  if (!isOpen) return null;
  const t = getTranslation(lang);

  const themeList: { id: Theme; name: string; previewBg: string; previewAccent: string }[] = [
    { id: 'goethe', name: t.themeGoethe, previewBg: '#0f172a', previewAccent: '#c2410c' },
    { id: 'emerald', name: t.themeEmerald, previewBg: '#064e3b', previewAccent: '#059669' },
    { id: 'slate', name: t.themeSlate, previewBg: '#1e293b', previewAccent: '#4f46e5' },
    { id: 'sepia', name: t.themeSepia, previewBg: '#78350f', previewAccent: '#d97706' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <Type className="w-5 h-5 text-slate-800" />
            <h2 className="text-base font-bold text-slate-900">
              {t.readabilitySettings}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm">
          {/* Language and Color Theme Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Language Selector */}
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-slate-700" />
                  <span>{t.languageModeLabel || t.languageToggle}</span>
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-200 text-slate-700 font-bold">
                  {langMode === 'de' ? 'DE' : langMode === 'en_ui' ? 'Opt. A' : 'Opt. B'}
                </span>
              </label>
              <div className="grid grid-cols-3 gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => onChangeLangMode ? onChangeLangMode('de') : onToggleLang()}
                  className={`py-1.5 px-2 rounded font-semibold cursor-pointer transition-colors border text-center ${
                    langMode === 'de'
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  <div className="text-[11px] font-bold">🇩🇪 Deutsch</div>
                  <div className="text-[9px] opacity-75">Original</div>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLangMode ? onChangeLangMode('en_ui') : onToggleLang()}
                  className={`py-1.5 px-2 rounded font-semibold cursor-pointer transition-colors border text-center ${
                    langMode === 'en_ui'
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                  title="Option A: Translates only all interface elements"
                >
                  <div className="text-[11px] font-bold">🇬🇧 Option A</div>
                  <div className="text-[9px] opacity-75">UI Only</div>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLangMode ? onChangeLangMode('en_full') : onToggleLang()}
                  className={`py-1.5 px-2 rounded font-semibold cursor-pointer transition-colors border text-center ${
                    langMode === 'en_full'
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                  title="Option B: Translates even the exam papers"
                >
                  <div className="text-[11px] font-bold">🇬🇧 Option B</div>
                  <div className="text-[9px] opacity-75">Full Exam</div>
                </button>
              </div>
            </div>

            {/* Ruled Lines Toggle */}
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex flex-col justify-between">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                {t.ruledLinesLabel}
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.showRuledLines}
                  onChange={(e) => onUpdateSettings({ ...settings, showRuledLines: e.target.checked })}
                  className="w-4 h-4 accent-slate-900 rounded cursor-pointer"
                />
                <span className="text-xs text-slate-700 font-medium">
                  {lang === 'de' ? 'Offizielle Schreiblinien einblenden' : 'Enable ruled handwriting lines'}
                </span>
              </label>
            </div>
          </div>

          {/* 4 Themes */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2 flex items-center gap-1.5">
              <Palette className="w-4 h-4 text-slate-700" />
              <span>{t.colourThemeLabel}</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {themeList.map((th) => {
                const isSelected = theme === th.id;
                return (
                  <button
                    key={th.id}
                    onClick={() => onSelectTheme(th.id)}
                    className={`p-3 rounded-lg border text-left flex items-center justify-between cursor-pointer transition-all ${
                      isSelected
                        ? 'border-slate-900 ring-2 ring-slate-900 bg-slate-50'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-5 h-5 rounded-full border border-white shadow-xs shrink-0"
                        style={{ backgroundColor: th.previewAccent }}
                      />
                      <span className="text-xs font-semibold text-slate-800">{th.name}</span>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-slate-900" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Font Family */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
              {t.fontFamilyLabel}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'sans', label: t.fontSans, font: 'font-sans' },
                { id: 'serif', label: t.fontSerif, font: 'font-serif' },
                { id: 'mono', label: t.fontMono, font: 'font-mono' }
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => onUpdateSettings({ ...settings, fontFamily: f.id as FontFamily })}
                  className={`p-2.5 rounded-lg border text-xs text-center cursor-pointer transition-colors ${f.font} ${
                    settings.fontFamily === f.id
                      ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Font Size & Spacing Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                {t.fontSizeLabel}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'sm', label: t.sizeSm },
                  { id: 'base', label: t.sizeBase },
                  { id: 'lg', label: t.sizeLg },
                  { id: 'xl', label: t.sizeXl }
                ].map((s) => (
                  <button
                    key={s.id}
                    onClick={() => onUpdateSettings({ ...settings, fontSize: s.id as FontSize })}
                    className={`py-2 px-2.5 rounded border text-xs text-center cursor-pointer transition-colors ${
                      settings.fontSize === s.id
                        ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                {t.lineSpacingLabel}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'compact', label: t.spacingCompact },
                  { id: 'normal', label: t.spacingNormal },
                  { id: 'relaxed', label: t.spacingRelaxed },
                  { id: 'loose', label: t.spacingLoose }
                ].map((sp) => (
                  <button
                    key={sp.id}
                    onClick={() => onUpdateSettings({ ...settings, lineSpacing: sp.id as LineSpacing })}
                    className={`py-2 px-2.5 rounded border text-xs text-center cursor-pointer transition-colors ${
                      settings.lineSpacing === sp.id
                        ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {sp.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Text Alignment */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
              {t.textAlignLabel}
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => onUpdateSettings({ ...settings, textAlign: 'left' as TextAlignment })}
                className={`flex-1 py-2 px-3 rounded border text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  settings.textAlign === 'left'
                    ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <AlignLeft className="w-4 h-4" />
                <span>{t.alignLeft}</span>
              </button>
              <button
                onClick={() => onUpdateSettings({ ...settings, textAlign: 'justify' as TextAlignment })}
                className={`flex-1 py-2 px-3 rounded border text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  settings.textAlign === 'justify'
                    ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <AlignJustify className="w-4 h-4" />
                <span>{t.alignJustify}</span>
              </button>
            </div>
          </div>

          {/* Live Preview Sample Box */}
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <span className="block text-[11px] font-mono text-slate-500 uppercase tracking-wider mb-2">
              {lang === 'de' ? 'Vorschau der Prüfungstext-Formatierung:' : 'Exam Text Formatting Preview:'}
            </span>
            <div
              className={`p-3 bg-white rounded border border-slate-200 text-slate-900 ${
                settings.fontSize === 'sm' ? 'text-sm' : settings.fontSize === 'base' ? 'text-base' : settings.fontSize === 'lg' ? 'text-lg' : 'text-xl'
              } ${
                settings.lineSpacing === 'compact' ? 'leading-snug' : settings.lineSpacing === 'normal' ? 'leading-relaxed' : settings.lineSpacing === 'relaxed' ? 'leading-loose' : 'leading-[2.2]'
              } ${settings.textAlign === 'justify' ? 'text-justify' : 'text-left'} ${
                settings.fontFamily === 'serif' ? 'font-serif' : settings.fontFamily === 'mono' ? 'font-mono' : 'font-sans'
              }`}
            >
              {t.typographyPreviewSample}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};
