import React, { useState, useRef } from 'react';
import {
  ExamModel,
  SpaceLineConfig,
  DEFAULT_SPACE_LINE_CONFIG,
} from '../../types/lesenExam';
import { Language } from '../../utils/lesen/i18n';
import { AppThemeConfig } from '../../utils/lesen/theme';
import {
  generateLesenCandidatePdfBlob,
  generateLesenBlankAnswerSheetPdfBlob,
  generateLesenSolutionsPdfBlob,
  generateLesenCompendiumPdfBlob,
} from '../../utils/lesen/nativePdfExport';
import {
  exportExamToDocx,
  exportBlankAnswerSheetToDocx,
  exportAnswerKeyToDocx,
} from '../../utils/lesen/docxExport';
import {
  exportSingleExamZip,
  exportLesenBatchZip,
  generateExamSummaryText,
  generateExamMarkdown,
  LesenBatchExportType,
} from '../../utils/lesen/zipExport';
import { downloadBlob } from '../../utils/lesen/pdfExport';
import {
  Download,
  FileText,
  FileCheck,
  Archive,
  Layers,
  CheckCircle2,
  ClipboardCheck,
  Code,
  FileCode,
  Copy,
  Check,
  Upload,
  Database,
  Printer,
  BookOpen,
  Loader2,
  Sliders,
  Package,
  FolderArchive,
  AlertCircle,
} from 'lucide-react';

interface DownloadHubViewProps {
  exams: ExamModel[];
  selectedExam: ExamModel;
  onSelectExamId: (id: string) => void;
  onUpdateExam: (updated: ExamModel) => void;
  onRestoreExams: (restored: ExamModel[]) => void;
  onOpenDownloadModal: (exam: ExamModel) => void;
  onPrint: () => void;
  lang: Language;
  darkMode: boolean;
  themeConfig: AppThemeConfig;
}

type HubTab = 'catalog' | 'batch' | 'active' | 'backup';

export const DownloadHubView: React.FC<DownloadHubViewProps> = ({
  exams,
  selectedExam,
  onSelectExamId,
  onUpdateExam,
  onRestoreExams,
  onOpenDownloadModal,
  onPrint,
  lang,
  darkMode,
  themeConfig,
}) => {
  const isEn = lang === 'en';
  const [activeTab, setActiveTab] = useState<HubTab>('catalog');
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [busyLabel, setBusyLabel] = useState<string>('');
  const [progress, setProgress] = useState<{ current: number; total: number; text: string } | null>(null);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);
  const [restoreStatus, setRestoreStatus] = useState<{ success: boolean; message: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const numStr = String(selectedExam.examNumber).padStart(2, '0');
  const spaceConfig: SpaceLineConfig =
    selectedExam.styleConfig?.spaceLines || DEFAULT_SPACE_LINE_CONFIG;

  const updateSpaceLines = (partial: Partial<SpaceLineConfig>) => {
    onUpdateExam({
      ...selectedExam,
      styleConfig: {
        ...selectedExam.styleConfig,
        spaceLines: {
          ...spaceConfig,
          ...partial,
        },
      },
    });
  };

  const runAction = async (key: string, label: string, fn: () => Promise<void> | void) => {
    setBusyKey(key);
    setBusyLabel(label);
    try {
      await fn();
    } catch (err) {
      console.error('Export action failed:', err);
    } finally {
      setBusyKey(null);
      setBusyLabel('');
      setProgress(null);
    }
  };

  const handleCandidatePdf = (exam: ExamModel) => {
    const n = String(exam.examNumber).padStart(2, '0');
    return runAction(`cand-pdf-${exam.id}`, `PDF Aufgabenheft ${n}`, () => {
      const blob = generateLesenCandidatePdfBlob(exam);
      downloadBlob(blob, `Goethe_A1_Lesen_Satz_${n}_Kandidatenheft.pdf`);
    });
  };

  const handleBlankSheetPdf = (exam: ExamModel) => {
    const n = String(exam.examNumber).padStart(2, '0');
    return runAction(`blank-pdf-${exam.id}`, `Blanko-Antwortbogen ${n} PDF`, () => {
      const blob = generateLesenBlankAnswerSheetPdfBlob(exam);
      downloadBlob(blob, `Goethe_A1_Lesen_Satz_${n}_Antwortbogen_Blanko.pdf`);
    });
  };

  const handleSolutionsPdf = (exam: ExamModel) => {
    const n = String(exam.examNumber).padStart(2, '0');
    return runAction(`sol-pdf-${exam.id}`, `Lösungen PDF ${n}`, () => {
      const blob = generateLesenSolutionsPdfBlob(exam);
      downloadBlob(blob, `Goethe_A1_Lesen_Satz_${n}_Loesungen.pdf`);
    });
  };

  const handleCandidateDocx = (exam: ExamModel) => {
    const n = String(exam.examNumber).padStart(2, '0');
    return runAction(`cand-docx-${exam.id}`, `Word Aufgabenheft ${n}`, async () => {
      const blob = await exportExamToDocx(exam);
      downloadBlob(blob, `Goethe_A1_Lesen_Satz_${n}_Kandidatenheft.docx`);
    });
  };

  const handleBlankSheetDocx = (exam: ExamModel) => {
    const n = String(exam.examNumber).padStart(2, '0');
    return runAction(`blank-docx-${exam.id}`, `Blanko-Antwortbogen ${n} DOCX`, async () => {
      const blob = await exportBlankAnswerSheetToDocx(exam);
      downloadBlob(blob, `Goethe_A1_Lesen_Satz_${n}_Antwortbogen_Blanko.docx`);
    });
  };

  const handleSolutionsDocx = (exam: ExamModel) => {
    const n = String(exam.examNumber).padStart(2, '0');
    return runAction(`sol-docx-${exam.id}`, `Lösungen DOCX ${n}`, async () => {
      const blob = await exportAnswerKeyToDocx(exam);
      downloadBlob(blob, `Goethe_A1_Lesen_Satz_${n}_Loesungen.docx`);
    });
  };

  const handleSingleZip = (exam: ExamModel) => {
    const n = String(exam.examNumber).padStart(2, '0');
    return runAction(`zip-${exam.id}`, `Satz ${n} Komplett-ZIP`, async () => {
      const blob = await exportSingleExamZip(exam, null, null, (pct, text) => {
        setProgress({ current: pct, total: 100, text });
      });
      downloadBlob(blob, `Goethe_A1_Lesen_Satz_${n}_Komplettpaket.zip`);
    });
  };

  const handleBatchZip = (type: LesenBatchExportType, title: string) => {
    return runAction(`batch-${type}`, title, async () => {
      await exportLesenBatchZip(exams, {
        type,
        onProgress: (current, total, text) => {
          setProgress({ current, total, text });
        },
      });
    });
  };

  const handleCompendiumPdf = () => {
    return runAction('compendium', '10-Sätze Gesamtkompendium PDF', () => {
      const blob = generateLesenCompendiumPdfBlob(exams);
      downloadBlob(blob, `Goethe_A1_Lesen_Gesamtkompendium_${exams.length}_Saetze.pdf`);
    });
  };

  const handleDownloadTxt = (exam: ExamModel) => {
    const n = String(exam.examNumber).padStart(2, '0');
    const blob = new Blob([generateExamSummaryText(exam)], { type: 'text/plain;charset=utf-8' });
    downloadBlob(blob, `Goethe_A1_Lesen_Satz_${n}_Uebersicht.txt`);
  };

  const handleDownloadMarkdown = (exam: ExamModel) => {
    const n = String(exam.examNumber).padStart(2, '0');
    const blob = new Blob([generateExamMarkdown(exam)], { type: 'text/markdown;charset=utf-8' });
    downloadBlob(blob, `Goethe_A1_Lesen_Satz_${n}_Aufbereitung.md`);
  };

  const handleDownloadJson = (exam: ExamModel) => {
    const n = String(exam.examNumber).padStart(2, '0');
    const blob = new Blob([JSON.stringify(exam, null, 2)], { type: 'application/json;charset=utf-8' });
    downloadBlob(blob, `Goethe_A1_Lesen_Satz_${n}_Daten.json`);
  };

  const handleDownloadAllPortfolioJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      module: 'Goethe-A1-Lesen',
      count: exams.length,
      exams,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    downloadBlob(blob, `Goethe_A1_Lesen_Portfolio_${exams.length}_Saetze.json`);
  };

  const handleCopyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopyFeedback(label);
      setTimeout(() => setCopyFeedback(null), 2500);
    });
  };

  const handleRestoreFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const raw = JSON.parse(String(ev.target?.result || ''));
        let incoming: ExamModel[] = [];
        if (Array.isArray(raw)) {
          incoming = raw;
        } else if (raw && Array.isArray(raw.exams)) {
          incoming = raw.exams;
        } else if (raw && raw.id && raw.teil1 && raw.teil2 && raw.teil3) {
          incoming = [raw as ExamModel];
        }

        const valid = incoming.filter(
          (item) =>
            item &&
            item.id &&
            item.teil1 &&
            item.teil1.message1 &&
            item.teil2 &&
            Array.isArray(item.teil2.situations) &&
            item.teil3 &&
            Array.isArray(item.teil3.items)
        );

        if (valid.length === 0) {
          setRestoreStatus({
            success: false,
            message: isEn ? 'Invalid A1 Lesen JSON structure.' : 'Ungültiges A1-Modul-Lesen JSON-Format.',
          });
        } else {
          const mergedMap = new Map<string, ExamModel>();
          exams.forEach((ex) => mergedMap.set(ex.id, ex));
          valid.forEach((ex) => mergedMap.set(ex.id, ex));
          const merged = Array.from(mergedMap.values()).sort((a, b) => a.examNumber - b.examNumber);
          onRestoreExams(merged);
          onSelectExamId(valid[0].id);
          setRestoreStatus({
            success: true,
            message: isEn
              ? `Successfully imported ${valid.length} exam set(s)!`
              : `${valid.length} Modellsatz/Modellsätze erfolgreich importiert!`,
          });
        }
      } catch {
        setRestoreStatus({
          success: false,
          message: isEn ? 'Could not parse JSON file.' : 'JSON-Datei konnte nicht gelesen werden.',
        });
      }
      setTimeout(() => setRestoreStatus(null), 4500);
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const cardBg = darkMode
    ? 'bg-slate-850/90 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900 shadow-sm';

  return (
    <div className="max-w-7xl mx-auto px-2 sm:px-4 py-4 space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/80 text-white rounded-2xl p-6 sm:p-8 shadow-2xl border border-slate-800 relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded bg-amber-500 text-slate-950 text-[11px] font-black uppercase tracking-wider">
                DOWNLOAD-ZENTRUM
              </span>
              <span className="text-xs font-mono text-amber-300">
                A1 Modul Lesen · Vektor-PDF, Word (.docx), Antwortbögen & ZIP
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              {isEn ? 'A1 Lesen Download Center & Batch Exporter' : 'A1 Lesen Download-Center & Batch-Export'}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              {isEn
                ? 'Export all 10 Start Deutsch 1 Lesen mock exams individually or as complete ZIP bundles — including 4-page DIN A4 PDFs, Blank Answer Sheets (1–15), Word (.docx), Solution Keys (25-point scale), Markdown, and a 10-Exam Master Compendium.'
                : 'Laden Sie alle 10 Start-Deutsch-1-Modellsätze einzeln oder als Komplettpaket herunter — als gestochen scharfe 4-seitige DIN-A4-PDFs, Blanko-Antwortbögen (1–15), editierbare Word-Dokumente (.docx), Prüfer-Lösungen (25er-Skala), Markdown oder als 10-Sätze-Gesamtkompendium.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              disabled={busyKey !== null}
              onClick={() => handleBatchZip('complete-all', 'Alle 10 Sätze Komplett-ZIP')}
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-black text-xs flex items-center gap-2 shadow-lg transition-all cursor-pointer"
            >
              {busyKey === 'batch-complete-all' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Archive className="w-4 h-4" />}
              <span>{isEn ? 'All 10 Sets Master ZIP' : 'Alle 10 Sätze Komplett-ZIP'}</span>
            </button>

            <button
              disabled={busyKey !== null}
              onClick={handleCompendiumPdf}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-50 text-white border border-white/20 font-bold text-xs flex items-center gap-2 transition-all cursor-pointer"
            >
              {busyKey === 'compendium' ? <Loader2 className="w-4 h-4 animate-spin text-amber-400" /> : <BookOpen className="w-4 h-4 text-amber-400" />}
              <span>{isEn ? '10-Set Compendium PDF' : '10-Sätze Kompendium PDF'}</span>
            </button>

            <button
              onClick={() => onOpenDownloadModal(selectedExam)}
              className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5 text-sky-400" />
              <span>{isEn ? `Quick Modal #${numStr}` : `Schnellmenü #${numStr}`}</span>
            </button>
          </div>
        </div>

        {(busyKey || progress) && (
          <div className="mt-5 p-3.5 rounded-xl bg-slate-950/75 border border-amber-500/40 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-amber-300 flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                {progress?.text || busyLabel}
              </span>
              {progress && (
                <span className="font-mono text-amber-400 font-bold tabular-nums">
                  {progress.current} / {progress.total}
                </span>
              )}
            </div>
            {progress && (
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-amber-500 transition-all duration-200"
                  style={{ width: `${Math.min(100, Math.round((progress.current / Math.max(1, progress.total)) * 100))}%` }}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className={`p-1.5 rounded-xl border flex flex-wrap gap-1.5 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
        {[
          {
            id: 'catalog' as const,
            icon: Layers,
            label: isEn ? `All ${exams.length} Individual Sets` : `Alle ${exams.length} Einzelsätze`,
          },
          {
            id: 'batch' as const,
            icon: FolderArchive,
            label: isEn ? '10-Set Batch ZIP & Compendium' : '10er-Batch ZIP & Kompendium',
          },
          {
            id: 'active' as const,
            icon: FileText,
            label: isEn ? `Active Set #${numStr} Formats & Layout` : `Satz #${numStr} Formate & Notizzeilen`,
          },
          {
            id: 'backup' as const,
            icon: Database,
            label: isEn ? 'JSON Backup & Import' : 'JSON Backup & Import',
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 min-w-[160px] py-2.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                active
                  ? 'bg-amber-500 text-slate-950 shadow font-black'
                  : darkMode
                  ? 'text-slate-400 hover:text-white hover:bg-slate-800'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: INDIVIDUAL 10 EXAMS CATALOG */}
      {activeTab === 'catalog' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {exams.map((exam) => {
            const n = String(exam.examNumber).padStart(2, '0');
            const isSelected = exam.id === selectedExam.id;

            return (
              <div
                key={exam.id}
                onClick={() => onSelectExamId(exam.id)}
                className={`rounded-2xl border-2 p-5 transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                  isSelected
                    ? `${themeConfig.accentBorder} ${darkMode ? 'bg-slate-800/95 ring-1 ring-amber-500/40' : 'bg-amber-50/40 ring-2 ring-amber-400'}`
                    : `${cardBg} hover:border-slate-600`
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-mono font-black px-2.5 py-0.5 rounded-lg border ${themeConfig.badgeBg}`}>
                        SATZ #{n}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                        {exam.status}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400">
                      {exam.candidateInfo.city || 'Berlin'} · 15 Items · 25 Min.
                    </span>
                  </div>

                  <h3 className={`text-base font-extrabold leading-snug ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                    {exam.title}
                  </h3>
                  <p className={`text-xs font-semibold mt-0.5 ${themeConfig.accentText}`}>{exam.theme}</p>

                  {/* 3-Teil Strip */}
                  <div className="grid grid-cols-3 gap-1.5 mt-3 text-[10px] font-mono text-center">
                    {[
                      { label: 'T1: 5 R/F', desc: 'E-Mails (1–5)' },
                      { label: 'T2: 5 a/b', desc: 'Anzeigen (6–10)' },
                      { label: 'T3: 5 R/F', desc: 'Schilder (11–15)' },
                    ].map((p) => (
                      <div
                        key={p.label}
                        className={`py-1.5 px-1.5 rounded border ${
                          darkMode ? 'bg-slate-900/90 border-slate-700/80 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      >
                        <div className="font-bold">{p.label}</div>
                        <div className="text-[9px] text-slate-400">{p.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick 1-click Exports */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 pt-3 border-t border-slate-700/50">
                  <button
                    disabled={busyKey !== null}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCandidatePdf(exam);
                    }}
                    className="py-1.5 px-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                    title={isEn ? 'Download Candidate PDF' : 'Kandidatenheft als PDF laden'}
                  >
                    <Download className="w-3 h-3" />
                    <span>PDF</span>
                  </button>

                  <button
                    disabled={busyKey !== null}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCandidateDocx(exam);
                    }}
                    className="py-1.5 px-2 rounded-lg bg-blue-500/15 hover:bg-blue-500/25 text-blue-300 border border-blue-500/30 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                    title={isEn ? 'Download Editable Word DOCX' : 'Editierbare Word-Datei (.docx) laden'}
                  >
                    <FileText className="w-3 h-3" />
                    <span>DOCX</span>
                  </button>

                  <button
                    disabled={busyKey !== null}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleBlankSheetPdf(exam);
                    }}
                    className="py-1.5 px-2 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                    title={isEn ? 'Blank Answer Sheet PDF' : 'Blanko Antwortbogen (PDF)'}
                  >
                    <ClipboardCheck className="w-3 h-3" />
                    <span>Bogen</span>
                  </button>

                  <button
                    disabled={busyKey !== null}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSolutionsPdf(exam);
                    }}
                    className="py-1.5 px-2 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                    title={isEn ? 'Solutions & Evidence Citations PDF' : 'Lösungsbogen & Belege (PDF)'}
                  >
                    <FileCheck className="w-3 h-3" />
                    <span>Lösung</span>
                  </button>

                  <button
                    disabled={busyKey !== null}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSingleZip(exam);
                    }}
                    className="col-span-2 sm:col-span-1 py-1.5 px-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                    title={isEn ? 'All 9 files for this exam as ZIP' : 'Komplettpaket (PDFs, DOCX, Bogen, Text, JSON)'}
                  >
                    <Archive className="w-3 h-3" />
                    <span>ZIP</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: 10-EXAMS BATCH & COMPENDIUM */}
      {activeTab === 'batch' && (
        <div className="space-y-5">
          <div className="p-6 rounded-2xl border-2 border-amber-500/50 bg-gradient-to-r from-amber-500/15 via-amber-500/5 to-transparent flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-amber-400" />
                <span className="text-xs font-black uppercase tracking-wider text-amber-400">
                  {isEn ? 'COMPLETE 10-SET A1 MASTER BUNDLE' : 'KOMPLETTARCHIV · ALLE 10 A1-PRÜFUNGSSÄTZE'}
                </span>
              </div>
              <h3 className={`text-lg font-extrabold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                {isEn
                  ? `All ${exams.length} A1 Lesen Exams · PDF + Blank Sheets + Solutions + Word (.docx) + Compendium`
                  : `Alle ${exams.length} A1-Modellsätze · Aufgabenhefte, Blanko-Bögen, Lösungen, Word & Kompendium`}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed max-w-2xl">
                {isEn
                  ? 'Generates a cleanly structured ZIP directory containing every 4-page vector PDF, Word .docx, Blank Answer Sheet, Markdown, Plaintext, JSON, plus a unified 150-item Master Solution Key (25-point scale).'
                  : 'Erzeugt ein sauber sortiertes ZIP-Archiv mit 8 Ordnern (PDF-Hefte, Blanko-Antwortbögen, Lösungs-PDFs, Word-.docx-Dateien, Markdown, TXT, JSON) inklusive Gesamtkompendium-PDF und 150-Aufgaben-Lösungsschlüssel.'}
              </p>
            </div>
            <button
              disabled={busyKey !== null}
              onClick={() => handleBatchZip('complete-all', 'Komplettarchiv aller 10 Sätze')}
              className="shrink-0 px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-black text-xs flex items-center gap-2 shadow-xl cursor-pointer"
            >
              <Archive className="w-4 h-4" />
              <span>{isEn ? 'Download Master ZIP' : 'Master-ZIP herunterladen'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                key: 'compendium-only' as const,
                badge: '1 PDF · ALLE 10 SÄTZE',
                title: isEn ? '10-Exam Master Compendium PDF' : '10-Sätze Gesamtkompendium (1 PDF)',
                desc: isEn
                  ? 'Single printable A4 PDF featuring cover index, compact 150-item Master Key, and all 10 full exam booklets.'
                  : 'Ein einziges druckfertiges A4-PDF mit Deckblatt, kompaktem 150-Items-Schlüssel und allen 10 Aufgabenheften.',
                icon: BookOpen,
                action: handleCompendiumPdf,
              },
              {
                key: 'candidate-pdfs-only' as const,
                badge: '10 PDFs',
                title: isEn ? '10 Candidate Booklets (PDF ZIP)' : '10 Aufgabenhefte als Vektor-PDF',
                desc: isEn
                  ? 'Clean print-ready 4-page candidate booklets for Sets 01–10 without solutions.'
                  : 'Alle 10 Kandidatenhefte (Satz 01–10, je 4 Seiten) ohne Lösungen als gestochen scharfe A4-PDFs im ZIP.',
                icon: FileText,
                action: () => handleBatchZip('candidate-pdfs-only', '10 PDF-Aufgabenhefte'),
              },
              {
                key: 'answer-sheets-only' as const,
                badge: '10 BLANKO PDFs',
                title: isEn ? '10 Blank Answer Sheets (ZIP)' : '10 Blanko-Antwortbögen (A1 1–15)',
                desc: isEn
                  ? 'Official A1 answer sheets (1–15) for classroom distribution across all 10 sets.'
                  : 'Alle 10 Blanko-Antwortbögen im offiziellen A1-Raster (1–15) für Kursräume & Simulationen.',
                icon: ClipboardCheck,
                action: () => handleBatchZip('answer-sheets-only', '10 Blanko-Antwortbögen'),
              },
              {
                key: 'solutions-pdfs-only' as const,
                badge: '10 LÖSUNGEN + KEY',
                title: isEn ? '10 Solution Sheets & Proof Keys (ZIP)' : '10 Lösungsbögen & Textbelege (PDF)',
                desc: isEn
                  ? 'Filled answer sheets, 25-point conversion scale, and text evidence citations for all 10 sets.'
                  : 'Ausgefüllte Prüferbögen mit Textbelegen, 25-Punkte-Umrechnungstabelle und Gesamtschlüssel-TXT.',
                icon: FileCheck,
                action: () => handleBatchZip('solutions-pdfs-only', '10 Lösungsbögen PDF'),
              },
              {
                key: 'docx-only' as const,
                badge: '30 WORD-DATEIEN',
                title: isEn ? 'All Editable Word Files (.docx ZIP)' : 'Alle 30 Word-Dokumente (.docx ZIP)',
                desc: isEn
                  ? '30 formatted Word files (Booklets, Blank Answer Sheets, Solution Keys for Sets 01–10).'
                  : 'Enthält 10 Aufgabenhefte, 10 Blanko-Antwortbögen und 10 Lösungsschlüssel als formatierte .docx.',
                icon: FileText,
                action: () => handleBatchZip('docx-only', '30 Word-Dateien (.docx)'),
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.key} className={`p-5 rounded-2xl border flex flex-col justify-between gap-4 ${cardBg}`}>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Icon className="w-5 h-5 text-amber-400" />
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-amber-300 border border-slate-700">
                        {item.badge}
                      </span>
                    </div>
                    <h4 className="font-bold text-sm">{item.title}</h4>
                    <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{item.desc}</p>
                  </div>
                  <button
                    disabled={busyKey !== null}
                    onClick={item.action}
                    className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-amber-500 text-white hover:text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-colors border border-slate-700 cursor-pointer disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Export Now' : 'Jetzt exportieren'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: ACTIVE EXAM DEEP EXPORTS & NOTE LINE SETTINGS */}
      {activeTab === 'active' && (
        <div className="space-y-5">
          <div className={`p-4 rounded-2xl border ${cardBg}`}>
            <div className="flex items-center justify-between mb-2.5 text-xs">
              <span className="font-bold">
                {isEn ? 'Select Exam Set (1–10):' : 'Aktiven Modellsatz auswählen:'}
              </span>
              <span className="font-mono text-amber-400 font-bold">
                #{numStr} · {selectedExam.title}
              </span>
            </div>
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
              {exams.map((ex) => {
                const n = String(ex.examNumber).padStart(2, '0');
                const active = ex.id === selectedExam.id;
                return (
                  <button
                    key={ex.id}
                    onClick={() => onSelectExamId(ex.id)}
                    className={`py-1.5 rounded-lg text-xs font-mono font-bold cursor-pointer transition-all ${
                      active
                        ? 'bg-amber-500 text-slate-950 font-black shadow'
                        : darkMode
                        ? 'bg-slate-900 text-slate-300 border border-slate-700 hover:bg-slate-800'
                        : 'bg-slate-100 text-slate-700 border border-slate-300 hover:bg-slate-200'
                    }`}
                  >
                    #{n}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className={`p-5 rounded-2xl border space-y-3 ${cardBg}`}>
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-rose-400">
                <FileText className="w-4 h-4" />
                <span>{isEn ? 'Candidate Exam Paper' : '1. Kandidatenheft (Teil 1–3)'}</span>
              </div>
              <p className="text-xs text-slate-400">
                {isEn
                  ? '4-page DIN A4 booklet with Cover, Parts 1–3 (15 items), and optional scratchpad lines.'
                  : 'Deckblatt, Kandidatenbox, alle 3 A1-Leseteile (1–15) inkl. optionaler Notizzeilen.'}
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  disabled={busyKey !== null}
                  onClick={() => handleCandidatePdf(selectedExam)}
                  className="py-2 px-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>PDF A4</span>
                </button>
                <button
                  disabled={busyKey !== null}
                  onClick={() => handleCandidateDocx(selectedExam)}
                  className="py-2 px-3 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 text-blue-300 border border-blue-500/30 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Word .docx</span>
                </button>
              </div>
            </div>

            <div className={`p-5 rounded-2xl border space-y-3 ${cardBg}`}>
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-sky-400">
                <ClipboardCheck className="w-4 h-4" />
                <span>{isEn ? 'Blank Answer Sheet (1–15)' : '2. Blanko-Antwortbogen (A1)'}</span>
              </div>
              <p className="text-xs text-slate-400">
                {isEn
                  ? 'Empty 1-page answer grid for items 1–15 with 25-point examiner scoring box.'
                  : 'Leeres 1-seitiges Markierungsraster (1–15) inkl. 25-Punkte-Bewerterfeld.'}
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  disabled={busyKey !== null}
                  onClick={() => handleBlankSheetPdf(selectedExam)}
                  className="py-2 px-3 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>PDF A4</span>
                </button>
                <button
                  disabled={busyKey !== null}
                  onClick={() => handleBlankSheetDocx(selectedExam)}
                  className="py-2 px-3 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 text-blue-300 border border-blue-500/30 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Word .docx</span>
                </button>
              </div>
            </div>

            <div className={`p-5 rounded-2xl border space-y-3 ${cardBg}`}>
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>{isEn ? 'Solutions & Evidence Key' : '3. Lösungen & Textbelege'}</span>
              </div>
              <p className="text-xs text-slate-400">
                {isEn
                  ? 'Marked answer sheet, official 0–15 to 25-point conversion scale, and text citations.'
                  : 'Ausgefüllter Lösungsbogen, 25-Punkte-Umrechnungstabelle und Belegstellen.'}
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  disabled={busyKey !== null}
                  onClick={() => handleSolutionsPdf(selectedExam)}
                  className="py-2 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>PDF A4</span>
                </button>
                <button
                  disabled={busyKey !== null}
                  onClick={() => handleSolutionsDocx(selectedExam)}
                  className="py-2 px-3 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 text-blue-300 border border-blue-500/30 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Word .docx</span>
                </button>
              </div>
            </div>
          </div>

          <div className={`p-5 rounded-2xl border space-y-3 ${cardBg}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-amber-400" />
                <h4 className="text-sm font-bold">
                  {isEn ? 'PDF Watermark Customizer' : 'PDF-Wasserzeichen für Export konfigurieren'}
                </h4>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <span className="text-slate-400 block">{isEn ? 'PDF Watermark Text:' : 'PDF-Wasserzeichen:'}</span>
                <input
                  type="text"
                  placeholder="z.B. MUSTERSATZ A1"
                  value={spaceConfig.watermarkText || ''}
                  onChange={(e) => updateSpaceLines({ watermarkText: e.target.value })}
                  className={`w-full rounded-lg border px-2.5 py-1.5 text-xs font-mono outline-none focus:border-amber-400 ${
                    darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                />
              </div>
            </div>
          </div>

          <div className={`p-5 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${cardBg}`}>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => handleDownloadMarkdown(selectedExam)}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <FileCode className="w-3.5 h-3.5 text-amber-400" />
                <span>Markdown (.md)</span>
              </button>
              <button
                onClick={() => handleDownloadTxt(selectedExam)}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-cyan-400" />
                <span>Text (.txt)</span>
              </button>
              <button
                onClick={() => handleDownloadJson(selectedExam)}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Code className="w-3.5 h-3.5 text-purple-400" />
                <span>JSON</span>
              </button>
              <button
                onClick={() => handleCopyText(generateExamSummaryText(selectedExam), `Satz #${numStr} kopiert`)}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                {copyFeedback ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-emerald-400" />}
                <span>{copyFeedback || (isEn ? 'Copy Text' : 'Text kopieren')}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onPrint}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{isEn ? 'Print View' : 'Drucken'}</span>
              </button>
              <button
                disabled={busyKey !== null}
                onClick={() => handleSingleZip(selectedExam)}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer shadow"
              >
                <Archive className="w-3.5 h-3.5" />
                <span>{isEn ? `Set #${numStr} Full ZIP` : `Satz #${numStr} ZIP`}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: JSON PORTFOLIO BACKUP & IMPORT */}
      {activeTab === 'backup' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className={`p-6 rounded-2xl border space-y-4 ${cardBg}`}>
            <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
              <Database className="w-5 h-5" />
              <span>{isEn ? 'Export Full Portfolio Backup (JSON)' : 'Gesamt-Backup exportieren (JSON)'}</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {isEn
                ? `Save all ${exams.length} A1 exam sets including custom edits, theme settings, note lines, and answer keys as a single portable JSON file.`
                : `Sichert alle ${exams.length} A1-Modellsätze inklusive aller bearbeiteten Texte, Layout-Einstellungen und Lösungen als einzelne JSON-Sicherungsdatei.`}
            </p>
            <button
              onClick={handleDownloadAllPortfolioJson}
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{isEn ? 'Download Portfolio Backup (.json)' : 'Portfolio-Backup (.json) laden'}</span>
            </button>
          </div>

          <div className={`p-6 rounded-2xl border space-y-4 ${cardBg}`}>
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
              <Upload className="w-5 h-5" />
              <span>{isEn ? 'Import / Restore Exam Sets (JSON)' : 'Prüfungssätze importieren / wiederherstellen'}</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {isEn
                ? 'Load a single A1 ExamModel JSON file or a complete portfolio backup JSON to restore custom sets into this workspace.'
                : 'Laden Sie eine einzelne A1-Satz-JSON oder ein komplettes Portfolio-Backup hoch, um Sätze wiederherzustellen oder hinzuzufügen.'}
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleRestoreFile}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>{isEn ? 'Choose JSON File...' : 'JSON-Datei auswählen...'}</span>
            </button>

            {restoreStatus && (
              <div
                className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
                  restoreStatus.success
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                }`}
              >
                {restoreStatus.success ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                <span>{restoreStatus.message}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
