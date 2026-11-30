import React, { useState } from 'react';
import { ExamModel, SpaceLineConfig, DEFAULT_SPACE_LINE_CONFIG } from '../../types/lesenExam';
import { Language, translations } from '../../utils/lesen/i18n';
import {
  X,
  Download,
  FileText,
  FileCheck,
  Archive,
  Code,
  FileCode,
  Loader2,
  CheckCircle2,
  Sparkles,
  AlignJustify,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  BookOpen,
  ExternalLink,
} from 'lucide-react';

interface Props {
  exam: ExamModel;
  onClose: () => void;
  lang?: Language;
  allExams?: ExamModel[];
  onSelectExam?: (exam: ExamModel) => void;
  onDownloadAllZip?: () => Promise<void> | void;
  onDownloadCompendiumPdf?: () => Promise<void> | void;
  onDownloadZip: (exam: ExamModel) => Promise<void>;
  onDownloadCandidatePdf: (exam: ExamModel) => Promise<void>;
  onDownloadCandidateDocx: (exam: ExamModel) => Promise<void>;
  onDownloadBlankSheetPdf?: (exam: ExamModel) => Promise<void> | void;
  onDownloadBlankSheetDocx?: (exam: ExamModel) => Promise<void> | void;
  onDownloadSolutionsPdf: (exam: ExamModel) => Promise<void>;
  onDownloadSolutionsDocx: (exam: ExamModel) => Promise<void>;
  onDownloadTxt: (exam: ExamModel) => void;
  onDownloadMarkdown?: (exam: ExamModel) => void;
  onDownloadJson: (exam: ExamModel) => void;
  onUpdateExam?: (exam: ExamModel) => void;
  onOpenFullDownloadHub?: () => void;
}

export const ExamDownloadModal: React.FC<Props> = ({
  exam,
  onClose,
  lang = 'de',
  allExams,
  onSelectExam,
  onDownloadAllZip,
  onDownloadCompendiumPdf,
  onDownloadZip,
  onDownloadCandidatePdf,
  onDownloadCandidateDocx,
  onDownloadBlankSheetPdf,
  onDownloadBlankSheetDocx,
  onDownloadSolutionsPdf,
  onDownloadSolutionsDocx,
  onDownloadTxt,
  onDownloadMarkdown,
  onDownloadJson,
  onUpdateExam,
  onOpenFullDownloadHub,
}) => {
  const t = translations[lang];
  const [currentExam, setCurrentExam] = useState<ExamModel>(exam);
  const [showSpaceSettings, setShowSpaceSettings] = useState<boolean>(true);
  const [activeTask, setActiveTask] = useState<string | null>(null);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  const numStr = String(currentExam.examNumber).padStart(2, '0');
  const currentSpaceLines: SpaceLineConfig =
    currentExam.styleConfig?.spaceLines || DEFAULT_SPACE_LINE_CONFIG;

  const handleSelectDifferentExam = (newExam: ExamModel) => {
    setCurrentExam(newExam);
    onSelectExam?.(newExam);
  };

  const updateSpaceLines = (partial: Partial<SpaceLineConfig>) => {
    const updatedExam: ExamModel = {
      ...currentExam,
      styleConfig: {
        ...currentExam.styleConfig,
        spaceLines: {
          ...currentSpaceLines,
          ...partial,
        },
      },
    };
    setCurrentExam(updatedExam);
    onUpdateExam?.(updatedExam);
  };

  const executeDownload = async (taskName: string, action: () => Promise<void> | void) => {
    setActiveTask(taskName);
    setDownloadSuccess(null);
    try {
      await action();
      setDownloadSuccess(taskName);
      setTimeout(() => {
        setDownloadSuccess(null);
      }, 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setActiveTask(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto"
    >
      <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-850">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider">
                  {lang === 'en' ? `A1 Exam Set ${numStr}` : `A1 Modellsatz ${numStr}`}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  {currentExam.status}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  15 {lang === 'en' ? 'Items' : 'Aufgaben'} • 25 Min
                </span>
              </div>
              <h3 className="text-base font-bold text-white mt-0.5 leading-snug">
                {currentExam.title}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {allExams && allExams.length > 0 && (
            <div className="bg-slate-800/90 border border-slate-700 p-3 rounded-xl space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-300">
                  {lang === 'en' ? 'Select Exam Set (1–10):' : 'Prüfungssatz auswählen (1–10):'}
                </span>
                <span className="text-[11px] font-mono text-amber-400">
                  {lang === 'en' ? 'Set' : 'Satz'} {numStr} / {allExams.length}
                </span>
              </div>
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
                {allExams.map((ex) => {
                  const isSelected = ex.examNumber === currentExam.examNumber;
                  const eNum = String(ex.examNumber).padStart(2, '0');
                  return (
                    <button
                      key={ex.examNumber}
                      onClick={() => handleSelectDifferentExam(ex)}
                      className={`py-1.5 px-1 rounded text-center text-xs font-mono font-bold transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-amber-500 text-slate-950 shadow-md font-black scale-105 ring-2 ring-amber-400/50'
                          : 'bg-slate-900 text-slate-300 hover:bg-slate-750 hover:text-white border border-slate-750'
                      }`}
                      title={ex.title}
                    >
                      #{eNum}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {(onDownloadAllZip || onDownloadCompendiumPdf) && (
            <div className="bg-gradient-to-r from-amber-500/15 via-amber-500/10 to-orange-500/15 border-2 border-amber-500/40 p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <Archive className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-black text-amber-300 uppercase tracking-wider">
                    {lang === 'en' ? 'Batch of 10 A1 Exams' : '10 Sätze Batch-Download'}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-white">
                  {lang === 'en' ? 'All 10 Exam Sets Master Package' : 'Komplettpaket: Alle 10 A1-Modellsätze'}
                </h4>
                <p className="text-[11px] text-slate-300 leading-tight">
                  {lang === 'en'
                    ? 'Vector PDFs, Blank Scan Sheets, Solution Keys, Word (.docx), Compendium & Markdown.'
                    : 'Vektor-PDFs, Blanko-Bögen, Lösungen, Word (.docx), Gesamtkompendium & Markdown.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {onDownloadCompendiumPdf && (
                  <button
                    disabled={activeTask !== null}
                    onClick={() => executeDownload('compendium-pdf', () => onDownloadCompendiumPdf())}
                    className="px-3 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-amber-300 border border-amber-500/40 font-bold text-xs rounded-lg flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{lang === 'en' ? '10-Set PDF' : 'Kompendium PDF'}</span>
                  </button>
                )}
                {onDownloadAllZip && (
                  <button
                    disabled={activeTask !== null}
                    onClick={() => executeDownload('batch-all-zip', () => onDownloadAllZip())}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-black text-xs rounded-lg flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
                  >
                    {activeTask === 'batch-all-zip' ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>{lang === 'en' ? 'Packaging...' : 'Packe ZIP...'}</span>
                      </>
                    ) : (
                      <>
                        <Archive className="w-3.5 h-3.5 text-slate-950" />
                        <span>{lang === 'en' ? 'Download 10-Exams ZIP' : '10 Sätze ZIP'}</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          )}

          <p className="text-xs text-slate-300">{t.downloadModalSubtitle}</p>

          <div className="bg-slate-800/90 border border-slate-750 rounded-xl overflow-hidden shadow-lg">
            <button
              onClick={() => setShowSpaceSettings(!showSpaceSettings)}
              className="w-full p-3.5 flex items-center justify-between text-left hover:bg-slate-750 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center flex-shrink-0">
                  <AlignJustify className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">{t.downloadLayoutSettings}</span>
                    <span className="text-[10px] bg-amber-500/20 text-amber-300 font-mono px-1.5 py-0.2 rounded font-semibold">
                      {currentSpaceLines.showNoteLines
                        ? `${currentSpaceLines.linesCount} ${lang === 'en' ? 'Note Lines' : 'Notizzeilen'} (${currentSpaceLines.lineStyle})`
                        : lang === 'en'
                        ? 'Clean (No Note Lines)'
                        : 'Ohne Notizzeilen'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">{t.downloadLayoutDesc}</p>
                </div>
              </div>
              <div className="text-slate-400 ml-2">
                {showSpaceSettings ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </div>
            </button>

            {showSpaceSettings && (
              <div className="p-4 border-t border-slate-700/80 bg-slate-850 space-y-3.5 text-xs">
                <div className="space-y-1">
                  <span className="text-[11px] font-semibold text-slate-300">{t.spaceLinePresets}:</span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    <button
                      onClick={() => updateSpaceLines({ showNoteLines: false, linesCount: 0 })}
                      className={`p-1.5 rounded border text-center cursor-pointer transition-all ${
                        !currentSpaceLines.showNoteLines
                          ? 'bg-amber-500 text-slate-950 font-bold border-amber-400 shadow'
                          : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                      }`}
                    >
                      <div className="text-[10px] font-bold">Standard Clean</div>
                      <div className="text-[9px] opacity-75">Ohne Notizzeilen</div>
                    </button>
                    <button
                      onClick={() =>
                        updateSpaceLines({
                          showNoteLines: true,
                          linesCount: 4,
                          lineStyle: 'dotted',
                          lineSpacingMm: 8,
                        })
                      }
                      className={`p-1.5 rounded border text-center cursor-pointer transition-all ${
                        currentSpaceLines.showNoteLines &&
                        currentSpaceLines.lineStyle === 'dotted' &&
                        currentSpaceLines.linesCount === 4
                          ? 'bg-amber-500 text-slate-950 font-bold border-amber-400 shadow'
                          : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                      }`}
                    >
                      <div className="text-[10px] font-bold">4 Gepunktet</div>
                      <div className="text-[9px] opacity-75">Prüfungsstandard</div>
                    </button>
                    <button
                      onClick={() =>
                        updateSpaceLines({
                          showNoteLines: true,
                          linesCount: 6,
                          lineStyle: 'solid',
                          lineSpacingMm: 9,
                        })
                      }
                      className={`p-1.5 rounded border text-center cursor-pointer transition-all ${
                        currentSpaceLines.showNoteLines &&
                        currentSpaceLines.lineStyle === 'solid' &&
                        currentSpaceLines.linesCount === 6
                          ? 'bg-amber-500 text-slate-950 font-bold border-amber-400 shadow'
                          : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                      }`}
                    >
                      <div className="text-[10px] font-bold">6 Liniert</div>
                      <div className="text-[9px] opacity-75">Viel Schreibplatz</div>
                    </button>
                    <button
                      onClick={() =>
                        updateSpaceLines({
                          showNoteLines: true,
                          linesCount: 2,
                          lineStyle: 'dashed',
                          lineSpacingMm: 6,
                        })
                      }
                      className={`p-1.5 rounded border text-center cursor-pointer transition-all ${
                        currentSpaceLines.showNoteLines &&
                        currentSpaceLines.lineStyle === 'dashed' &&
                        currentSpaceLines.linesCount === 2
                          ? 'bg-amber-500 text-slate-950 font-bold border-amber-400 shadow'
                          : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                      }`}
                    >
                      <div className="text-[10px] font-bold">2 Kompakt</div>
                      <div className="text-[9px] opacity-75">Papiersparend</div>
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded bg-slate-900 border border-slate-750">
                  <span className="font-semibold text-slate-200 text-xs">{t.noteLinesToggle}</span>
                  <input
                    type="checkbox"
                    checked={currentSpaceLines.showNoteLines}
                    onChange={(e) => updateSpaceLines({ showNoteLines: e.target.checked })}
                    className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                  />
                </div>

                {currentSpaceLines.showNoteLines && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-slate-900/60 rounded-lg border border-slate-700/60">
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-300">{t.noteLinesCount}</span>
                        <span className="font-mono text-amber-400 font-bold">{currentSpaceLines.linesCount || 4}</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="8"
                        step="1"
                        value={currentSpaceLines.linesCount || 4}
                        onChange={(e) => updateSpaceLines({ linesCount: parseInt(e.target.value, 10) })}
                        className="w-full accent-amber-500 cursor-pointer"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-300">{t.noteLineSpacing}</span>
                        <span className="font-mono text-amber-400 font-bold">{currentSpaceLines.lineSpacingMm || 8} mm</span>
                      </div>
                      <input
                        type="range"
                        min="5"
                        max="14"
                        step="1"
                        value={currentSpaceLines.lineSpacingMm || 8}
                        onChange={(e) => updateSpaceLines({ lineSpacingMm: parseInt(e.target.value, 10) })}
                        className="w-full accent-amber-500 cursor-pointer"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="block text-[11px] text-slate-300 font-semibold">{t.noteLineStyle}</span>
                      <div className="grid grid-cols-3 gap-1">
                        {(['dotted', 'dashed', 'solid'] as const).map((style) => (
                          <button
                            key={style}
                            onClick={() => updateSpaceLines({ lineStyle: style })}
                            className={`py-1 text-[10px] rounded border transition-all cursor-pointer ${
                              currentSpaceLines.lineStyle === style
                                ? 'bg-amber-500 text-slate-950 font-bold border-amber-400'
                                : 'bg-slate-800 text-slate-300 border-slate-700'
                            }`}
                          >
                            {style === 'dotted' ? 'Punkt' : style === 'dashed' ? 'Strich' : 'Linie'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-300">{t.itemSpacing}</span>
                      <span className="font-mono text-amber-400 font-bold">{currentSpaceLines.itemSpacingRem || 1.0} rem</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="2.0"
                      step="0.25"
                      value={currentSpaceLines.itemSpacingRem || 1.0}
                      onChange={(e) => updateSpaceLines({ itemSpacingRem: parseFloat(e.target.value) })}
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="block text-[11px] text-slate-300 font-semibold">{t.watermarkInput}</span>
                    <input
                      type="text"
                      placeholder="z.B. A1 MUSTERSATZ"
                      value={currentSpaceLines.watermarkText || ''}
                      onChange={(e) => updateSpaceLines({ watermarkText: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-xs text-white outline-none focus:border-amber-400 font-mono"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="p-4 rounded-xl bg-gradient-to-r from-amber-500/15 via-amber-500/10 to-transparent border-2 border-amber-500/40 relative overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center font-bold flex-shrink-0 shadow-md">
                  <Archive className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-sm text-white">
                    <span>{t.downloadCardZipTitle}</span>
                    <span className="text-[10px] bg-amber-400/20 text-amber-300 px-1.5 py-0.2 rounded font-mono font-semibold">
                      ZIP
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">{t.downloadCardZipDesc}</p>
                </div>
              </div>
              <button
                disabled={activeTask !== null}
                onClick={() => executeDownload('zip', () => onDownloadZip(currentExam))}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg flex items-center justify-center gap-2 transition-all shadow-md flex-shrink-0 disabled:opacity-50 cursor-pointer"
              >
                {activeTask === 'zip' ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>{t.generating}</span>
                  </>
                ) : downloadSuccess === 'zip' ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-slate-950" />
                    <span>Fertig!</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" />
                    <span>{t.downloadBtn}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-amber-400" />
              <span>{t.candidatePaperSection}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/80 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-xs text-white">{t.downloadCandidatePdfTitle}</span>
                    <span className="text-[10px] font-mono bg-rose-500/20 text-rose-300 px-1.5 py-0.5 rounded font-bold">PDF</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-normal">{t.downloadCandidatePdfDesc}</p>
                </div>
                <button
                  disabled={activeTask !== null}
                  onClick={() => executeDownload('cand-pdf', () => onDownloadCandidatePdf(currentExam))}
                  className="mt-3 w-full py-1.5 px-3 bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {activeTask === 'cand-pdf' ? <Loader2 className="w-3 h-3 animate-spin text-amber-400" /> : <Download className="w-3 h-3 text-amber-400" />}
                  <span>{downloadSuccess === 'cand-pdf' ? 'Geladen!' : 'PDF laden'}</span>
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/80 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-xs text-white">{t.downloadCandidateDocxTitle}</span>
                    <span className="text-[10px] font-mono bg-blue-500/20 text-blue-300 px-1.5 py-0.5 rounded font-bold">DOCX</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-normal">{t.downloadCandidateDocxDesc}</p>
                </div>
                <button
                  disabled={activeTask !== null}
                  onClick={() => executeDownload('cand-docx', () => onDownloadCandidateDocx(currentExam))}
                  className="mt-3 w-full py-1.5 px-3 bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {activeTask === 'cand-docx' ? <Loader2 className="w-3 h-3 animate-spin text-blue-400" /> : <Download className="w-3 h-3 text-blue-400" />}
                  <span>{downloadSuccess === 'cand-docx' ? 'Geladen!' : 'DOCX laden'}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <FileCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>{t.solutionsSection}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/80 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-xs text-white">{t.downloadSolutionsPdfTitle}</span>
                    <span className="text-[10px] font-mono bg-rose-500/20 text-rose-300 px-1.5 py-0.5 rounded font-bold">PDF</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-normal">{t.downloadSolutionsPdfDesc}</p>
                </div>
                <button
                  disabled={activeTask !== null}
                  onClick={() => executeDownload('sol-pdf', () => onDownloadSolutionsPdf(currentExam))}
                  className="mt-3 w-full py-1.5 px-3 bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {activeTask === 'sol-pdf' ? <Loader2 className="w-3 h-3 animate-spin text-emerald-400" /> : <Download className="w-3 h-3 text-emerald-400" />}
                  <span>{downloadSuccess === 'sol-pdf' ? 'Geladen!' : 'Lösungen PDF'}</span>
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/80 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-xs text-white">{t.downloadSolutionsDocxTitle}</span>
                    <span className="text-[10px] font-mono bg-blue-500/20 text-blue-300 px-1.5 py-0.5 rounded font-bold">DOCX</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-normal">{t.downloadSolutionsDocxDesc}</p>
                </div>
                <button
                  disabled={activeTask !== null}
                  onClick={() => executeDownload('sol-docx', () => onDownloadSolutionsDocx(currentExam))}
                  className="mt-3 w-full py-1.5 px-3 bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {activeTask === 'sol-docx' ? <Loader2 className="w-3 h-3 animate-spin text-blue-400" /> : <Download className="w-3 h-3 text-blue-400" />}
                  <span>{downloadSuccess === 'sol-docx' ? 'Geladen!' : 'Lösungen DOCX'}</span>
                </button>
              </div>
            </div>
          </div>

          {(onDownloadBlankSheetPdf || onDownloadBlankSheetDocx) && (
            <div className="space-y-2 pt-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <ClipboardCheck className="w-3.5 h-3.5 text-sky-400" />
                <span>{lang === 'en' ? 'Official A1 Answer Sheet (1–15 — Blank)' : 'Offizieller Blanko-Antwortbogen A1 (1–15)'}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {onDownloadBlankSheetPdf && (
                  <button
                    disabled={activeTask !== null}
                    onClick={() => executeDownload('blank-pdf', () => onDownloadBlankSheetPdf(currentExam))}
                    className="p-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 flex items-center justify-between text-xs font-bold text-white cursor-pointer disabled:opacity-50"
                  >
                    <span className="flex items-center gap-2">
                      <ClipboardCheck className="w-4 h-4 text-sky-400" />
                      <span>{lang === 'en' ? 'Blank Answer Sheet' : 'Blanko Antwortbogen'}</span>
                    </span>
                    <span className="text-[10px] font-mono bg-rose-500/20 text-rose-300 px-1.5 py-0.5 rounded font-bold">PDF</span>
                  </button>
                )}
                {onDownloadBlankSheetDocx && (
                  <button
                    disabled={activeTask !== null}
                    onClick={() => executeDownload('blank-docx', () => onDownloadBlankSheetDocx(currentExam))}
                    className="p-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 flex items-center justify-between text-xs font-bold text-white cursor-pointer disabled:opacity-50"
                  >
                    <span className="flex items-center gap-2">
                      <ClipboardCheck className="w-4 h-4 text-blue-400" />
                      <span>{lang === 'en' ? 'Blank Answer Sheet' : 'Blanko Antwortbogen'}</span>
                    </span>
                    <span className="text-[10px] font-mono bg-blue-500/20 text-blue-300 px-1.5 py-0.5 rounded font-bold">DOCX</span>
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="pt-2 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {onDownloadMarkdown && (
              <div className="p-3 rounded-lg bg-slate-850 border border-slate-800 flex items-center justify-between">
                <div className="font-bold text-xs text-white flex items-center gap-1.5">
                  <FileCode className="w-3.5 h-3.5 text-amber-400" />
                  <span>Markdown</span>
                </div>
                <button
                  onClick={() => onDownloadMarkdown(currentExam)}
                  className="px-2.5 py-1 bg-slate-750 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded border border-slate-700 flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3 h-3 text-amber-400" />
                  <span>.MD</span>
                </button>
              </div>
            )}

            <div className="p-3 rounded-lg bg-slate-850 border border-slate-800 flex items-center justify-between">
              <div className="font-bold text-xs text-white flex items-center gap-1.5">
                <FileCode className="w-3.5 h-3.5 text-cyan-400" />
                <span>Text Key</span>
              </div>
              <button
                onClick={() => onDownloadTxt(currentExam)}
                className="px-2.5 py-1 bg-slate-750 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded border border-slate-700 flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3 h-3 text-cyan-400" />
                <span>.TXT</span>
              </button>
            </div>

            <div className="p-3 rounded-lg bg-slate-850 border border-slate-800 flex items-center justify-between">
              <div className="font-bold text-xs text-white flex items-center gap-1.5">
                <Code className="w-3.5 h-3.5 text-purple-400" />
                <span>JSON</span>
              </div>
              <button
                onClick={() => onDownloadJson(currentExam)}
                className="px-2.5 py-1 bg-slate-750 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded border border-slate-700 flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3 h-3 text-purple-400" />
                <span>.JSON</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-850/60 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Offizielles A1 Prüfungsformat (25 Min. • 3 Teile • 15 Aufgaben • 25 Punkte)</span>
          </div>
          <div className="flex items-center gap-2">
            {onOpenFullDownloadHub && (
              <button
                onClick={() => {
                  onClose();
                  onOpenFullDownloadHub();
                }}
                className="px-3 py-1.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 font-bold rounded-lg border border-amber-500/30 flex items-center gap-1.5 cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>{lang === 'en' ? 'Open Full Download Center' : 'Zum Download-Center'}</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-lg transition-colors border border-slate-700 cursor-pointer"
            >
              {t.closeBtn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
