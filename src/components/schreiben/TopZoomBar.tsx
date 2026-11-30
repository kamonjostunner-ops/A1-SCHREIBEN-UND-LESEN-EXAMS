import React, { useState, useEffect } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Minimize2,
  ChevronUp,
  ChevronDown,
  SlidersHorizontal,
} from 'lucide-react';
import { Language } from '../../types/schreibenExam';
import { getTranslation } from '../../data/schreiben/translations';

interface TopZoomBarProps {
  zoom: number;
  onZoomChange: (newZoom: number) => void;
  lang: Language;
}

export const TopZoomBar: React.FC<TopZoomBarProps> = ({
  zoom,
  onZoomChange,
  lang,
}) => {
  const t = getTranslation(lang);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('a1_exam_zoom_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }

      if (e.altKey && (e.key === '+' || e.key === '=')) {
        e.preventDefault();
        onZoomChange(Math.min(160, zoom + 5));
      } else if (e.altKey && (e.key === '-' || e.key === '_')) {
        e.preventDefault();
        onZoomChange(Math.max(65, zoom - 5));
      } else if (e.altKey && e.key === '0') {
        e.preventDefault();
        onZoomChange(100);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [zoom, onZoomChange]);

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (err) {
      console.warn('Fullscreen request failed:', err);
    }
  };

  const handleToggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('a1_exam_zoom_collapsed', String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const presets = [75, 85, 100, 115, 130, 150];

  return (
    <div className="w-full no-print bg-slate-900 text-slate-100 border-b border-slate-800 shadow-md relative z-20">
      {isCollapsed ? (
        <div className="max-w-7xl mx-auto px-4 h-8 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <ZoomIn className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-semibold text-slate-300 text-[11px]">
              {t.zoomSectionTitle}:
            </span>
            <span className="font-mono text-xs font-bold text-amber-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
              {zoom}%
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onZoomChange(Math.max(65, zoom - 5))}
              disabled={zoom <= 65}
              className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-40 cursor-pointer text-[11px] font-mono"
              title={t.zoomOut}
            >
              -
            </button>
            <button
              onClick={() => onZoomChange(100)}
              disabled={zoom === 100}
              className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-40 cursor-pointer text-[11px]"
              title={t.zoomReset}
            >
              100%
            </button>
            <button
              onClick={() => onZoomChange(Math.min(160, zoom + 5))}
              disabled={zoom >= 160}
              className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-40 cursor-pointer text-[11px] font-mono"
              title={t.zoomIn}
            >
              +
            </button>
            <div className="h-3 w-px bg-slate-700 mx-1" />
            <button
              onClick={handleToggleCollapse}
              className="flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-amber-400 cursor-pointer text-[11px] font-medium transition-colors"
              title={t.zoomExpand}
            >
              <SlidersHorizontal className="w-3 h-3" />
              <span>{t.zoomExpand}</span>
              <ChevronDown className="w-3 h-3" />
            </button>
          </div>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-1.5 sm:py-2">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-md bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                <ZoomIn className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xs sm:text-sm text-white tracking-tight">
                    {t.zoomSectionTitle}
                  </span>
                  <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded border ${
                    zoom === 100
                      ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60'
                      : 'bg-amber-950/80 text-amber-300 border-amber-700/60'
                  }`}>
                    {zoom}%
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 hidden md:block">
                  {t.zoomSubtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <div className="flex items-center bg-slate-800 rounded-md border border-slate-700 p-0.5">
                <button
                  onClick={() => onZoomChange(Math.max(65, zoom - 5))}
                  disabled={zoom <= 65}
                  className="p-1 sm:px-2 sm:py-1 rounded hover:bg-slate-700 text-slate-200 disabled:opacity-40 cursor-pointer transition-colors flex items-center gap-1 text-xs font-semibold"
                  title={`${t.zoomOut} (Alt + -)`}
                  aria-label={t.zoomOut}
                >
                  <ZoomOut className="w-3.5 h-3.5 text-slate-400" />
                  <span className="hidden sm:inline font-mono text-[11px]">-5%</span>
                </button>

                <div className="px-2 hidden sm:flex items-center gap-2">
                  <input
                    type="range"
                    min="65"
                    max="160"
                    step="5"
                    value={zoom}
                    onChange={(e) => onZoomChange(Number(e.target.value))}
                    className="w-20 lg:w-28 h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
                    title={`${t.zoomLevelLabel}: ${zoom}%`}
                  />
                </div>

                <button
                  onClick={() => onZoomChange(Math.min(160, zoom + 5))}
                  disabled={zoom >= 160}
                  className="p-1 sm:px-2 sm:py-1 rounded hover:bg-slate-700 text-slate-200 disabled:opacity-40 cursor-pointer transition-colors flex items-center gap-1 text-xs font-semibold"
                  title={`${t.zoomIn} (Alt + +)`}
                  aria-label={t.zoomIn}
                >
                  <span className="hidden sm:inline font-mono text-[11px]">+5%</span>
                  <ZoomIn className="w-3.5 h-3.5 text-slate-400" />
                </button>
              </div>

              <div className="hidden lg:flex items-center gap-1 bg-slate-800/80 p-0.5 rounded-md border border-slate-700">
                {presets.map((preset) => {
                  const isActive = zoom === preset;
                  return (
                    <button
                      key={preset}
                      onClick={() => onZoomChange(preset)}
                      className={`px-2 py-0.5 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                          : 'text-slate-300 hover:text-white hover:bg-slate-700'
                      }`}
                    >
                      {preset}%
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => onZoomChange(100)}
                disabled={zoom === 100}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors border ${
                  zoom === 100
                    ? 'border-transparent text-slate-500 opacity-60 cursor-not-allowed'
                    : 'bg-slate-800 hover:bg-slate-700 text-amber-400 border-amber-500/30'
                }`}
                title={`${t.zoomReset} (Alt + 0)`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden md:inline text-[11px]">{t.zoomReset}</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                onClick={handleToggleFullscreen}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium cursor-pointer transition-colors"
                title={isFullscreen ? t.exitFullscreen : t.fullscreen}
              >
                {isFullscreen ? (
                  <Minimize2 className="w-3.5 h-3.5 text-amber-400" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5 text-slate-300" />
                )}
                <span className="hidden sm:inline text-[11px]">
                  {isFullscreen ? t.exitFullscreen : t.fullscreen}
                </span>
              </button>

              <span className="hidden xl:inline text-[10px] text-slate-400 bg-slate-800/60 px-2 py-1 rounded border border-slate-700/60 font-mono">
                {t.zoomShortcutsHint}
              </span>

              <button
                onClick={handleToggleCollapse}
                className="p-1 sm:px-2 sm:py-1 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white cursor-pointer transition-colors"
                title={t.zoomCollapse}
                aria-label={t.zoomCollapse}
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
