import React, { useState } from 'react';
import { AnswerSheetMode, CandidateAnswers, CandidateDetails, ExamSet, Language } from '../../types/schreibenExam';
import { getTranslation } from '../../data/schreiben/translations';
import { exportElementToPdf } from '../../utils/schreiben/pdfGenerator';
import {
  Printer,
  Download,
  PenLine,
  Sparkles,
  Save,
  Trash2,
  FileText,
  ShieldCheck,
  FileCheck,
} from 'lucide-react';
import { exportCandidateEssayTranscript } from '../../utils/schreiben/fileDownloader';

interface OfficialAnswerSheetProps {
  examSet: ExamSet;
  candidateDetails: CandidateDetails;
  onUpdateCandidate?: (details: CandidateDetails) => void;
  answers: CandidateAnswers;
  onUpdateAnswers: (answers: CandidateAnswers) => void;
  lang: Language;
  onPrint: () => void;
  onDownloadPdf?: () => void;
}

export const OfficialAnswerSheet: React.FC<OfficialAnswerSheetProps> = ({
  examSet,
  candidateDetails,
  onUpdateCandidate,
  answers,
  onUpdateAnswers,
  lang,
  onPrint,
}) => {
  const t = getTranslation(lang);
  const isDe = lang === 'de';
  const [mode, setMode] = useState<AnswerSheetMode>('interactive');
  const [useHandwritingFont, setUseHandwritingFont] = useState(false);
  const [showWatermark, setShowWatermark] = useState(true);
  const [showExaminerCodes, setShowExaminerCodes] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const handleDownloadFilledPdf = async () => {
    setIsExporting(true);
    try {
      await exportElementToPdf('answer-sheet', examSet, candidateDetails, [examSet], lang, undefined, answers, false);
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadBlankPdf = async () => {
    setIsExporting(true);
    try {
      await exportElementToPdf('answer-sheet-blank', examSet, candidateDetails, [examSet], lang, undefined, answers, true);
    } finally {
      setIsExporting(false);
    }
  };

  const countWords = (text: string): number => {
    if (!text || !text.trim()) return 0;
    return text.trim().split(/\s+/).filter(Boolean).length;
  };

  const displayEmailText =
    mode === 'model'
      ? examSet.modelAnswers.teil2.text
      : mode === 'blank'
      ? ''
      : answers.teil2Text || '';

  const wordsTeil2 = countWords(displayEmailText);

  const handleFormFieldChange = (fieldNum: number, val: string) => {
    onUpdateAnswers({
      ...answers,
      teil1Form: {
        ...answers.teil1Form,
        [fieldNum]: val,
      },
    });
  };

  const handleEmailChange = (val: string) => {
    onUpdateAnswers({
      ...answers,
      teil2Text: val,
    });
  };

  const handleCandidateChange = (field: keyof CandidateDetails, val: string) => {
    if (onUpdateCandidate) {
      onUpdateCandidate({
        ...candidateDetails,
        [field]: val,
      });
    }
  };

  const handleSave = () => {
    try {
      localStorage.setItem(`a1_answers_${examSet.id}`, JSON.stringify(answers));
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2000);
    } catch (e) {
      console.warn('Save failed', e);
    }
  };

  const handleClear = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3500);
      return;
    }
    onUpdateAnswers({ teil1Form: {}, teil2Text: '' });
    setConfirmClear(false);
  };

  const writingFontClass = useHandwritingFont
    ? "font-['Caveat',cursive] text-lg text-blue-900 tracking-wide font-semibold leading-[28px]"
    : "font-['Plus_Jakarta_Sans',sans-serif] text-sm text-slate-900 leading-[28px]";

  const getWordBadge = (count: number, target: number = 30) => {
    const min = 20;
    const max = 45;
    if (count === 0) return 'bg-slate-100 text-slate-600 border-slate-200';
    if (count >= min && count <= max) return 'bg-emerald-100 text-emerald-800 border-emerald-300 font-bold';
    if (count < min) return 'bg-amber-100 text-amber-800 border-amber-300';
    return 'bg-purple-100 text-purple-800 border-purple-300';
  };

  const filledFieldsCount = [1, 2, 3, 4, 5].filter((n) => {
    if (mode === 'model') return Boolean(examSet.modelAnswers.teil1.formValues[n]);
    if (mode === 'blank') return false;
    return Boolean(answers.teil1Form?.[n]?.trim());
  }).length;

  const rawLines = displayEmailText ? displayEmailText.split('\n') : [];
  const newlineCount = rawLines.length;
  const approxWrappedLines = rawLines.reduce((acc, line) => acc + Math.max(1, Math.ceil(line.length / 65)), 0);
  const effectiveLines = Math.max(14, newlineCount, approxWrappedLines);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 print:p-0 print:max-w-none">
      {/* Control Bar */}
      <div className="no-print bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-xs mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-200">
          <div>
            <div className="text-xs uppercase tracking-wider text-slate-500 font-semibold flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-900" />
              <span>{t.answerSheetTitle}</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 mt-0.5">
              {t.answerSheetSubtitle} {examSet.id} ({examSet.code})
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleDownloadFilledPdf}
              disabled={isExporting}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer transition-colors shadow-xs"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              <span>{t.downloadFilledPdf}</span>
            </button>

            <button
              onClick={handleDownloadBlankPdf}
              disabled={isExporting}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-xs font-semibold cursor-pointer transition-colors"
            >
              <FileText className="w-3.5 h-3.5 text-slate-600" />
              <span>{t.downloadBlankPdf}</span>
            </button>

            <button
              onClick={() => exportCandidateEssayTranscript(examSet, candidateDetails, answers, lang, 'txt')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-200 text-xs font-semibold cursor-pointer transition-colors"
            >
              <FileCheck className="w-3.5 h-3.5 text-blue-700" />
              <span>{isDe ? 'Texte (.txt)' : 'Transcript (.txt)'}</span>
            </button>

            <button
              onClick={onPrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold cursor-pointer transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{t.printPaper}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 text-xs">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            <button
              onClick={() => setMode('interactive')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                mode === 'interactive' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <PenLine className="w-3.5 h-3.5" />
              <span>{t.typeOnLinesMode}</span>
            </button>
            <button
              onClick={() => setMode('blank')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                mode === 'blank' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{t.blankLinesMode}</span>
            </button>
            <button
              onClick={() => setMode('model')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                mode === 'model' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>{t.showModelMode}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-1.5 cursor-pointer text-slate-700">
              <input
                type="checkbox"
                checked={useHandwritingFont}
                onChange={(e) => setUseHandwritingFont(e.target.checked)}
                className="w-3.5 h-3.5 accent-slate-900 rounded"
              />
              <span className="font-medium">{t.handwritingFontLabel}</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer text-slate-700">
              <input
                type="checkbox"
                checked={showWatermark}
                onChange={(e) => setShowWatermark(e.target.checked)}
                className="w-3.5 h-3.5 accent-slate-900 rounded"
              />
              <span className="font-medium">{t.watermarkLabel}</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer text-slate-700">
              <input
                type="checkbox"
                checked={showExaminerCodes}
                onChange={(e) => setShowExaminerCodes(e.target.checked)}
                className="w-3.5 h-3.5 accent-slate-900 rounded"
              />
              <span className="font-medium">{t.examinerCodesLabel}</span>
            </label>

            {mode === 'interactive' && (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <button
                  onClick={handleSave}
                  className="flex items-center gap-1 px-3 py-1 rounded bg-slate-900 hover:bg-slate-800 text-white font-medium cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savedSuccess ? t.saved : t.save}</span>
                </button>
                <button
                  onClick={handleClear}
                  className={`px-2 py-1 rounded cursor-pointer flex items-center gap-1 transition-colors ${
                    confirmClear ? 'bg-rose-600 text-white font-bold' : 'text-slate-400 hover:text-rose-600'
                  }`}
                  title={t.clearAll}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {confirmClear && <span>{isDe ? 'Leeren?' : 'Clear?'}</span>}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* AUTHENTIC 2-PAGE A1 ANSWER BOOKLET (PAGE 1: CANDIDATE DETAILS + TEIL 1 FORMULAR, PAGE 2: TEIL 2 + MARKING TABLE) */}
      <div className="space-y-12 bg-transparent">
        {/* ======================= PAGE 1 ======================= */}
        <div className="bg-white border-2 border-slate-900 p-6 sm:p-8 rounded-sm shadow-md print:shadow-none print:border-black print:p-4 avoid-break relative">
          <div className="absolute top-1.5 left-1.5 w-3 h-3 bg-slate-900 print:bg-black" />
          <div className="absolute top-1.5 right-1.5 w-3 h-3 bg-slate-900 print:bg-black" />
          <div className="absolute bottom-1.5 left-1.5 w-3 h-3 bg-slate-900 print:bg-black" />
          <div className="absolute bottom-1.5 right-1.5 w-3 h-3 bg-slate-900 print:bg-black" />

          <div className="flex justify-between items-center pb-3 border-b-2 border-slate-900 mb-4">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg tracking-tight text-blue-900">start deutsch 1</span>
              <span className="text-[10px] text-slate-400 font-mono">A1-AntBoSA</span>
            </div>

            <div className="text-center">
              <span className="bg-slate-900 text-white px-4 py-0.5 rounded-sm font-bold text-xs font-mono uppercase tracking-widest">
                {isDe ? 'Zertifikat A1' : 'Certificate A1'}
              </span>
              <div className="text-xs font-extrabold tracking-widest uppercase mt-0.5">
                {isDe ? 'Schreiben · Antwortbogen' : 'Writing · Answer Sheet'}
              </div>
            </div>

            <div className="text-right flex items-center gap-2">
              <div className="flex flex-col text-right">
                <span className="font-extrabold text-xs tracking-tight">GOETHE</span>
                <span className="font-bold text-[10px] text-emerald-800 tracking-tight">INSTITUT</span>
              </div>
              <div className="w-6 h-6 rounded-full border-2 border-emerald-700 flex items-center justify-center p-0.5">
                <div className="w-3.5 h-3.5 rounded-full border border-emerald-700" />
              </div>
            </div>
          </div>

          {/* Candidate Details Box */}
          <div className="border-2 border-slate-800 p-3.5 mb-5 bg-slate-50/50 rounded-sm">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-600 pb-2 border-b border-slate-300 mb-3 flex items-center justify-between">
              <span>{t.candidateDetails}</span>
              <span className="text-slate-400 font-normal">{t.candidateDetailsSubtitle}</span>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">{t.lastName}</span>
                  <input
                    type="text"
                    value={candidateDetails.lastName}
                    onChange={(e) => handleCandidateChange('lastName', e.target.value)}
                    placeholder="MUSTERMANN"
                    className="w-full print:placeholder:text-transparent border-b-2 border-slate-800 bg-transparent py-0.5 font-mono text-sm font-bold text-slate-900 outline-none focus:border-blue-900"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">{t.firstName}</span>
                  <input
                    type="text"
                    value={candidateDetails.firstName}
                    onChange={(e) => handleCandidateChange('firstName', e.target.value)}
                    placeholder="MAXIMILIAN"
                    className="w-full print:placeholder:text-transparent border-b-2 border-slate-800 bg-transparent py-0.5 font-mono text-sm font-bold text-slate-900 outline-none focus:border-blue-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">{t.birthDate}</span>
                  <input
                    type="text"
                    value={candidateDetails.birthDate}
                    onChange={(e) => handleCandidateChange('birthDate', e.target.value)}
                    placeholder="15.03.1996"
                    className="w-full print:placeholder:text-transparent border-b-2 border-slate-800 bg-transparent py-0.5 font-mono text-xs font-bold text-slate-900 outline-none focus:border-blue-900"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">{t.ptnNumber}</span>
                  <input
                    type="text"
                    value={candidateDetails.ptnNumber}
                    onChange={(e) => handleCandidateChange('ptnNumber', e.target.value)}
                    placeholder="PTN-89412"
                    className="w-full print:placeholder:text-transparent border-b-2 border-slate-800 bg-transparent py-0.5 font-mono text-xs font-bold text-slate-900 outline-none focus:border-blue-900"
                  />
                </div>
                <div className="flex flex-col justify-end">
                  <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">{t.examStatus}</span>
                  <div className="border-b-2 border-slate-800 py-1 flex items-center justify-between text-[11px] font-mono">
                    <span className="font-bold text-slate-900">[  ] Start Deutsch 1</span>
                    <span className="text-slate-500">{examSet.code}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">{t.institution}</span>
                  <input
                    type="text"
                    value={candidateDetails.institution}
                    onChange={(e) => handleCandidateChange('institution', e.target.value)}
                    placeholder="Goethe-Institut"
                    className="w-full print:placeholder:text-transparent border-b-2 border-slate-800 bg-transparent py-0.5 text-xs font-medium text-slate-900 outline-none focus:border-blue-900"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">{t.city}</span>
                  <input
                    type="text"
                    value={candidateDetails.city}
                    onChange={(e) => handleCandidateChange('city', e.target.value)}
                    placeholder="München"
                    className="w-full print:placeholder:text-transparent border-b-2 border-slate-800 bg-transparent py-0.5 text-xs font-medium text-slate-900 outline-none focus:border-blue-900"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">{t.examDate}</span>
                  <input
                    type="text"
                    value={candidateDetails.examDate}
                    onChange={(e) => handleCandidateChange('examDate', e.target.value)}
                    placeholder={new Date().toLocaleDateString(isDe ? 'de-DE' : 'en-GB')}
                    className="w-full print:placeholder:text-transparent border-b-2 border-slate-800 bg-transparent py-0.5 font-mono text-xs font-bold text-slate-900 outline-none focus:border-blue-900"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Teil 1 Section: Formular */}
          <div className="bg-slate-100 p-3 rounded border border-slate-300 mb-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <strong className="text-slate-900">{t.teil1Title}</strong>
              <span className="text-[10px] font-mono text-slate-600 font-bold">
                {filledFieldsCount} / 5 {isDe ? 'Felder · max. 5 Rohp.' : 'Fields · max. 5 marks'}
              </span>
            </div>
            <p className="text-slate-700">{examSet.tasks.teil1.scenario}</p>
          </div>

          <div className="relative border-2 border-slate-900 bg-white overflow-hidden">
            {showWatermark && (
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center select-none overflow-hidden z-0">
                <span className="text-slate-200/40 font-black text-5xl sm:text-7xl tracking-[0.4em] transform -rotate-12 uppercase font-mono">
                  {isDe ? 'M U S T E R' : 'S A M P L E'}
                </span>
              </div>
            )}

            <div className="bg-slate-900 text-white px-4 py-2 text-xs font-bold uppercase tracking-wider font-mono flex items-center justify-between relative z-10">
              <span>{examSet.tasks.teil1.formTitle}</span>
              <span className="text-[10px] text-amber-300">TEIL 1 · FORMULAR</span>
            </div>

            <div className="divide-y divide-slate-300 relative z-10">
              {/* Example Row (0) */}
              <div className="bg-slate-100/90 px-4 py-2.5 flex items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-3 w-1/2">
                  <span className="font-mono font-bold text-slate-600 w-7">(0)</span>
                  <span className="font-bold text-slate-800">{examSet.tasks.teil1.exampleField.label}</span>
                </div>
                <div className="w-1/2 border-b border-dashed border-slate-400 pb-0.5 font-mono font-bold text-slate-900 italic">
                  {examSet.tasks.teil1.exampleField.value} <span className="text-[10px] text-slate-500 not-italic">({t.formExampleLabel})</span>
                </div>
              </div>

              {/* Numbered Fields 1-5 */}
              {examSet.tasks.teil1.fields.map((field) => {
                const valueToShow =
                  mode === 'model'
                    ? examSet.modelAnswers.teil1.formValues[field.number] || ''
                    : mode === 'blank'
                    ? ''
                    : answers.teil1Form?.[field.number] || '';

                return (
                  <div key={field.number} className="px-4 py-3 flex items-center justify-between gap-4 bg-white/90">
                    <div className="flex items-center gap-3 w-1/2">
                      <span className="font-mono font-black text-slate-900 bg-slate-100 border border-slate-300 px-1.5 py-0.5 rounded text-xs w-7 text-center">
                        {field.number}
                      </span>
                      <span className="text-xs font-bold text-slate-800">{field.label}</span>
                    </div>

                    <div className="w-1/2 flex items-center gap-2">
                      {mode === 'interactive' ? (
                        <input
                          type="text"
                          value={valueToShow}
                          onChange={(e) => handleFormFieldChange(field.number, e.target.value)}
                          placeholder={isDe ? 'Hier eintragen...' : 'Enter answer...'}
                          className={`w-full border-b-2 border-slate-800 bg-transparent py-0.5 px-1 outline-none focus:border-blue-900 print:placeholder:text-transparent ${
                            useHandwritingFont ? "font-['Caveat',cursive] text-lg text-blue-900 font-semibold" : 'font-mono text-sm font-bold text-slate-900'
                          }`}
                        />
                      ) : (
                        <div className={`w-full border-b-2 border-slate-800 min-h-[26px] py-0.5 px-1 ${
                          useHandwritingFont ? "font-['Caveat',cursive] text-lg text-blue-900 font-semibold" : 'font-mono text-sm font-bold text-slate-900'
                        }`}>
                          {valueToShow}
                        </div>
                      )}

                      {showExaminerCodes && (
                        <span className="font-mono text-[10px] text-slate-500 border border-slate-300 px-1.5 py-0.5 shrink-0">
                          [ /1]
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-slate-100 border-t border-slate-400 px-4 py-1.5 text-[10px] font-mono text-slate-600 flex justify-between relative z-10">
              <span>{t.endOfPart1}</span>
              <span>GOETHE / TELC A1 MODELLSATZ</span>
            </div>
          </div>

          <div className="mt-5 pt-2 border-t border-slate-300 flex justify-between items-center text-[10px] font-mono text-slate-500">
            <div>Start Deutsch 1 · A1-AntBoSA-Muster</div>
            <div className="font-bold text-slate-800">{t.pageLabel} 1 {t.ofLabel} 2</div>
          </div>
        </div>

        <div className="page-break" />

        {/* ======================= PAGE 2 ======================= */}
        <div className="bg-white border-2 border-slate-900 p-6 sm:p-8 rounded-sm shadow-md print:shadow-none print:border-black print:p-4 avoid-break relative">
          <div className="absolute top-1.5 left-1.5 w-3 h-3 bg-slate-900 print:bg-black" />
          <div className="absolute top-1.5 right-1.5 w-3 h-3 bg-slate-900 print:bg-black" />
          <div className="absolute bottom-1.5 left-1.5 w-3 h-3 bg-slate-900 print:bg-black" />
          <div className="absolute bottom-1.5 right-1.5 w-3 h-3 bg-slate-900 print:bg-black" />

          <div className="flex justify-between items-center pb-2 border-b border-slate-700 mb-4 text-xs font-mono">
            <span className="font-bold text-slate-900">Goethe-Zertifikat A1 / telc · {isDe ? 'Modul Schreiben' : 'Writing Module'}</span>
            <span className="text-slate-500">{candidateDetails.lastName || '______________'} · PTN: {candidateDetails.ptnNumber || '__________'}</span>
            <span className="font-bold text-slate-900">{t.pageLabel} 2 {t.ofLabel} 2</span>
          </div>

          {/* Teil 2 Prompt Banner */}
          <div className="bg-slate-100 p-2.5 rounded border border-slate-300 mb-3 text-xs flex justify-between items-center">
            <div>
              <strong className="text-slate-900">{t.teil2Title}: </strong>
              <span className="text-slate-700">{isDe ? 'An' : 'To'}: {examSet.tasks.teil2.recipient}</span>
            </div>
            <span className="text-[10px] font-mono text-slate-500 shrink-0 ml-3">ca. 30 {t.words}</span>
          </div>

          {/* Teil 2 Ruled Writing Block */}
          <div className="relative border-2 border-slate-800 bg-white shadow-2xs my-3 overflow-hidden">
            {showWatermark && (
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center select-none overflow-hidden z-0">
                <span className="text-slate-200/40 font-black text-5xl sm:text-7xl tracking-[0.4em] transform -rotate-12 uppercase font-mono">
                  {isDe ? 'M U S T E R' : 'S A M P L E'}
                </span>
              </div>
            )}

            <div className="flex border-b-2 border-slate-800 bg-slate-100 text-[10px] font-bold text-slate-700 justify-between items-center relative z-10">
              <div className="flex items-center">
                <div className="w-10 sm:w-12 py-1.5 text-center border-r-2 border-slate-800 font-mono text-slate-500 uppercase tracking-wider shrink-0 font-bold">
                  {isDe ? 'Nr.' : 'No.'}
                </div>
                <div className="px-3 py-1.5 uppercase tracking-wider font-mono">
                  {isDe ? 'Teil 2: Kurze E-Mail (Ziel: ca. 30 Wörter · max. 10 Rohpunkte)' : 'Part 2: Short Email (Target: approx. 30 words · max. 10 base marks)'}
                </div>
              </div>
              <div className="flex items-center gap-2 pr-2">
                <span className={`font-mono px-2 py-0.5 rounded border text-[11px] tabular-nums ${getWordBadge(wordsTeil2, 30)}`}>
                  {wordsTeil2} / ~30 {t.words}
                </span>
                {showExaminerCodes && (
                  <div className="w-12 sm:w-14 text-center font-mono text-[9px] text-slate-500 uppercase border-l-2 border-slate-800 py-1.5 shrink-0 font-bold">
                    {isDe ? 'Korr.' : 'Eval.'}
                  </div>
                )}
              </div>
            </div>

            <div className="flex w-full items-stretch relative z-10 bg-white">
              <div className="w-10 sm:w-12 shrink-0 bg-slate-50/90 border-r-2 border-slate-800 flex flex-col select-none py-0">
                {Array.from({ length: effectiveLines }).map((_, i) => (
                  <div
                    key={i}
                    className="h-[28px] leading-[28px] text-[11px] font-mono font-semibold text-slate-400 flex items-center justify-center border-b border-slate-200/60"
                  >
                    {i + 1}
                  </div>
                ))}
              </div>

              <div className="flex-1 relative bg-white overflow-hidden">
                {mode === 'interactive' ? (
                  <textarea
                    value={answers.teil2Text}
                    onChange={(e) => handleEmailChange(e.target.value)}
                    placeholder={isDe ? 'Liebe/r ..., \n\nam Samstag ...' : 'Write candidate email here...'}
                    className={`w-full bg-transparent resize-y border-none outline-none px-3 sm:px-4 py-0 m-0 ${writingFontClass} bg-[linear-gradient(transparent,transparent_27px,#cbd5e1_27px,#cbd5e1_28px)] bg-[length:100%_28px]`}
                    style={{
                      lineHeight: '28px',
                      minHeight: `${effectiveLines * 28}px`,
                      paddingTop: '0px',
                    }}
                  />
                ) : mode === 'model' ? (
                  <div
                    className={`w-full px-3 sm:px-4 py-0 bg-[linear-gradient(transparent,transparent_27px,#cbd5e1_27px,#cbd5e1_28px)] bg-[length:100%_28px] ${writingFontClass}`}
                    style={{ minHeight: `${effectiveLines * 28}px`, lineHeight: '28px' }}
                  >
                    <div className="whitespace-pre-line">{examSet.modelAnswers.teil2.text}</div>
                  </div>
                ) : (
                  <div className="w-full">
                    {Array.from({ length: effectiveLines }).map((_, i) => (
                      <div key={i} className="h-[28px] border-b border-slate-300 w-full" />
                    ))}
                  </div>
                )}
              </div>

              {showExaminerCodes && (
                <div className="w-12 sm:w-14 shrink-0 bg-slate-50/80 border-l-2 border-slate-800 flex flex-col items-center select-none py-0 text-[10px] font-mono text-slate-400">
                  {Array.from({ length: effectiveLines }).map((_, i) => (
                    <div
                      key={i}
                      className="h-[28px] leading-[28px] flex items-center justify-center w-full border-b border-slate-200/60 text-slate-300"
                    >
                      [ ]
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-slate-100 border-t border-slate-400 px-4 py-1.5 text-[10px] font-mono text-slate-600 flex justify-between">
              <span>{t.endOfPart2}</span>
              <span>GOETHE / TELC A1 MODELLSATZ</span>
            </div>
          </div>

          {/* OFFICIAL TWO-RATER A1 MARKING MATRIX */}
          <div className="mt-6 border-2 border-slate-900 bg-slate-50 p-4 rounded-sm">
            <div className="flex flex-wrap items-center justify-between pb-2 mb-3 border-b border-slate-300 gap-2">
              <span className="font-bold text-xs uppercase tracking-wider text-slate-900 font-mono">
                {t.officialMarkingTable}
              </span>
              <span className="text-xs font-bold font-mono bg-slate-900 text-white px-3 py-0.5 rounded-sm">
                {isDe ? 'Ergebnis' : 'Score'}: ____ / 15 Rohp. → ____ / 25 P.
              </span>
            </div>

            <div className="overflow-x-auto mb-3">
              <table className="w-full text-left border-collapse border border-slate-300 text-[11px] font-mono">
                <thead>
                  <tr className="bg-slate-200 font-bold text-slate-800">
                    <th className="p-1.5 border border-slate-300">{isDe ? 'Teilaufgabe' : 'Task'}</th>
                    <th className="p-1.5 border border-slate-300">{isDe ? 'Einzelkriterien (A1)' : 'A1 Criteria'}</th>
                    <th className="p-1.5 border border-slate-300 text-center">{t.examiner1Label}</th>
                    <th className="p-1.5 border border-slate-300 text-center">{t.examiner2Label}</th>
                    <th className="p-1.5 border border-slate-300 text-center">{t.finalScoreLabel}</th>
                  </tr>
                </thead>
                <tbody className="bg-white">
                  <tr>
                    <td className="p-1.5 font-bold border border-slate-300">Teil 1 (max. 5 Rohp.)</td>
                    <td className="p-1.5 border border-slate-300 text-slate-600">
                      F1 [ ]  F2 [ ]  F3 [ ]  F4 [ ]  F5 [ ] (je 1 P.)
                    </td>
                    <td className="p-1.5 border border-slate-300 text-center">____ / 5</td>
                    <td className="p-1.5 border border-slate-300 text-center">____ / 5</td>
                    <td className="p-1.5 border border-slate-300 text-center font-bold">____ / 5</td>
                  </tr>
                  <tr>
                    <td className="p-1.5 font-bold border border-slate-300">Teil 2 (max. 10 Rohp.)</td>
                    <td className="p-1.5 border border-slate-300 text-slate-600">
                      P1 [ /3]  P2 [ /3]  P3 [ /3]  Gestaltung [ /1]
                    </td>
                    <td className="p-1.5 border border-slate-300 text-center">____ / 10</td>
                    <td className="p-1.5 border border-slate-300 text-center">____ / 10</td>
                    <td className="p-1.5 border border-slate-300 text-center font-bold">____ / 10</td>
                  </tr>
                  <tr className="bg-slate-100 font-bold">
                    <td colSpan={2} className="p-1.5 border border-slate-300">
                      {isDe ? 'GESAMT (Rohpunkte / 15 → Skaliert / 25 P. · Bestehen: ab 15 P.)' : 'TOTAL (Base / 15 → Scaled / 25 pts · Pass: 15+ pts)'}
                    </td>
                    <td className="p-1.5 border border-slate-300 text-center">____ / 15</td>
                    <td className="p-1.5 border border-slate-300 text-center">____ / 15</td>
                    <td className="p-1.5 border border-slate-300 text-center text-slate-900 bg-slate-200">____ / 25 P.</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between text-[11px] font-mono py-1.5 px-2 bg-white border border-slate-300 rounded mb-3">
              <span className="font-bold text-slate-900">
                {isDe ? 'PRÜFUNGSSTATUS:' : 'EXAM STATUS:'}
              </span>
              <span className="flex items-center gap-4">
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" className="w-3.5 h-3.5 accent-slate-900" />
                  <span className="font-bold text-emerald-800">{t.passCheckboxLabel}</span>
                </label>
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" className="w-3.5 h-3.5 accent-slate-900" />
                  <span className="font-bold text-rose-800">{t.failCheckboxLabel}</span>
                </label>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] font-mono pt-2 border-t border-slate-200 text-slate-600">
              <div>{t.examiner1Signature}</div>
              <div>{t.examiner2Signature}</div>
            </div>
          </div>

          <div className="mt-6 pt-2 border-t border-slate-300 flex justify-between items-center text-[10px] font-mono text-slate-500">
            <div>Start Deutsch 1 · A1-AntBoSA-Muster</div>
            <div className="font-bold text-slate-800">{t.pageLabel} 2 {t.ofLabel} 2</div>
          </div>
        </div>
      </div>
    </div>
  );
};
