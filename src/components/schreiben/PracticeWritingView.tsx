import React, { useState, useEffect } from 'react';
import { CandidateAnswers, ExamSet, Language } from '../../types/schreibenExam';
import { getTranslation } from '../../data/schreiben/translations';
import { PenTool, CheckCircle2, AlertCircle, Eye, EyeOff, Save, Trash2, ArrowRight, ClipboardList } from 'lucide-react';
import { RuledModelAnswerBox } from './RuledModelAnswerBox';

interface PracticeWritingViewProps {
  examSet: ExamSet;
  lang: Language;
  onOpenRubric: () => void;
}

const loadPracticeDrafts = (key: string): CandidateAnswers => {
  try {
    const saved = localStorage.getItem(key);
    const parsed = saved ? JSON.parse(saved) : null;
    if (parsed && typeof parsed === 'object') {
      return {
        teil1Form:
          parsed.teil1Form && typeof parsed.teil1Form === 'object' && !Array.isArray(parsed.teil1Form)
            ? parsed.teil1Form
            : {},
        teil2Text: typeof parsed.teil2Text === 'string' ? parsed.teil2Text : '',
      };
    }
  } catch {
    // ignore corrupt storage
  }
  return { teil1Form: {}, teil2Text: '' };
};

export const PracticeWritingView: React.FC<PracticeWritingViewProps> = ({
  examSet,
  lang,
  onOpenRubric,
}) => {
  const t = getTranslation(lang);
  const isDe = lang === 'de';
  const [activeTab, setActiveTab] = useState<'teil1' | 'teil2'>('teil1');

  const storageKey = `a1_schreiben_practice_${examSet.id}`;
  const [drafts, setDrafts] = useState<CandidateAnswers>(() => loadPracticeDrafts(storageKey));
  const [showModelComparison, setShowModelComparison] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    setDrafts(loadPracticeDrafts(storageKey));
    setSaveSuccess(false);
    setConfirmClear(false);
  }, [storageKey]);

  const countWords = (str: string): number => {
    if (!str.trim()) return 0;
    return str.trim().split(/\s+/).filter(Boolean).length;
  };

  const filledFieldsCount = [1, 2, 3, 4, 5].filter((n) => Boolean(drafts.teil1Form?.[n]?.trim())).length;
  const wordCount = countWords(drafts.teil2Text);

  const targets = { min: 20, target: 30, max: 45 };
  const isOptimal = wordCount >= targets.min && wordCount <= targets.max;
  const isTooShort = wordCount < targets.min && wordCount > 0;
  const isTooLong = wordCount > targets.max;

  const persistDrafts = (next: CandidateAnswers) => {
    setDrafts(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch (e) {
      console.warn('Storage failed', e);
    }
  };

  const handleFormFieldChange = (fieldNum: number, val: string) => {
    persistDrafts({
      ...drafts,
      teil1Form: {
        ...drafts.teil1Form,
        [fieldNum]: val,
      },
    });
  };

  const handleTextChange = (val: string) => {
    persistDrafts({
      ...drafts,
      teil2Text: val,
    });
  };

  const handleClearCurrent = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3500);
      return;
    }
    if (activeTab === 'teil1') {
      persistDrafts({ ...drafts, teil1Form: {} });
    } else {
      persistDrafts({ ...drafts, teil2Text: '' });
    }
    setConfirmClear(false);
  };

  const handleManualSave = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(drafts));
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    } catch (e) {
      console.warn('Manual save failed', e);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
        <div>
          <span className="text-xs uppercase tracking-wider text-slate-500 font-semibold block">
            {t.set} {examSet.id} · {t.practiceModeTitle}
          </span>
          <h1 className="text-xl font-bold text-slate-900">
            {examSet.title[lang]}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowModelComparison(!showModelComparison)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium cursor-pointer transition-colors"
          >
            {showModelComparison ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showModelComparison ? t.hideComparison : t.checkAgainstModel}</span>
          </button>

          <button
            onClick={onOpenRubric}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            <span>{t.rubricEvaluation}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Task Selector Tabs (2 Parts for A1) */}
      <div className="flex flex-wrap items-center gap-2 mb-6 border-b border-slate-200 pb-3">
        <button
          onClick={() => {
            setActiveTab('teil1');
            setConfirmClear(false);
          }}
          className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center gap-2 ${
            activeTab === 'teil1'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <ClipboardList className="w-3.5 h-3.5" />
          <span>{isDe ? 'Teil 1: Formular (5 Felder)' : 'Part 1: Form (5 Fields)'}</span>
          <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
            activeTab === 'teil1' ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-600'
          }`}>
            {filledFieldsCount}/5
          </span>
        </button>

        <button
          onClick={() => {
            setActiveTab('teil2');
            setConfirmClear(false);
          }}
          className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center gap-2 ${
            activeTab === 'teil2'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <PenTool className="w-3.5 h-3.5" />
          <span>{isDe ? 'Teil 2: Kurze E-Mail (~30 Wörter)' : 'Part 2: Short Email (~30 words)'}</span>
          <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
            activeTab === 'teil2' ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-600'
          }`}>
            {wordCount} W.
          </span>
        </button>
      </div>

      {/* Active Task Prompt Summary */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 mb-6 text-xs text-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
          <div className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
            {activeTab === 'teil1' ? t.teil1Title : t.teil2Title}
          </div>
          <span className="font-mono text-[10px] text-slate-500 font-semibold">
            {activeTab === 'teil1' ? t.teil1Meta : t.teil2Meta}
          </span>
        </div>

        <p className="font-medium text-slate-900 mb-2 leading-relaxed">
          {activeTab === 'teil1' ? examSet.tasks.teil1.scenario : examSet.tasks.teil2.scenario}
        </p>

        {activeTab === 'teil2' && (
          <div className="bg-white p-3 rounded border border-slate-200 mt-2 space-y-1.5">
            <div className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
              {t.bulletPointsToCover} ({t.recipientLabel}: {examSet.tasks.teil2.recipient})
            </div>
            <ul className="list-disc list-inside space-y-1 text-slate-800 font-medium">
              {examSet.tasks.teil2.bullets.map((b, idx) => (
                <li key={idx}>{b}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Main Workspace */}
      <div className={`grid gap-6 ${showModelComparison ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'}`}>
        {activeTab === 'teil1' ? (
          /* TEIL 1: FORMULAR INPUTS */
          <div className="bg-white border border-slate-300 rounded-xl p-5 shadow-xs flex flex-col">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
              <div>
                <h2 className="text-sm font-bold text-slate-900">{examSet.tasks.teil1.formTitle}</h2>
                {examSet.tasks.teil1.formSubtitle && (
                  <p className="text-[11px] text-slate-500">{examSet.tasks.teil1.formSubtitle}</p>
                )}
              </div>
              <span className={`font-mono px-2 py-0.5 rounded text-xs font-bold ${
                filledFieldsCount === 5 ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
              }`}>
                {filledFieldsCount} / 5 {isDe ? 'Felder' : 'Fields'}
              </span>
            </div>

            <div className="border-2 border-slate-900 rounded-md overflow-hidden divide-y divide-slate-200">
              {/* Example Row (0) */}
              <div className="bg-slate-100 px-3 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                  <span className="font-mono bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded">(0)</span>
                  <span>{examSet.tasks.teil1.exampleField.label}</span>
                </div>
                <div className="font-mono text-xs font-bold text-slate-900 bg-white px-2.5 py-1 rounded border border-slate-300">
                  {examSet.tasks.teil1.exampleField.value} <span className="text-slate-400 font-normal">({isDe ? 'Beispiel' : 'Example'})</span>
                </div>
              </div>

              {/* Fields 1-5 */}
              {examSet.tasks.teil1.fields.map((field) => (
                <div key={field.number} className="px-3 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white">
                  <div className="sm:w-1/2">
                    <label className="flex items-center gap-2 text-xs font-bold text-slate-900">
                      <span className="font-mono bg-slate-900 text-white px-1.5 py-0.5 rounded text-[11px]">
                        {field.number}
                      </span>
                      <span>{field.label}</span>
                    </label>
                    {field.hint && (
                      <p className="text-[11px] text-slate-500 mt-0.5 pl-7">{field.hint}</p>
                    )}
                  </div>
                  <div className="sm:w-1/2">
                    <input
                      type="text"
                      value={drafts.teil1Form?.[field.number] || ''}
                      onChange={(e) => handleFormFieldChange(field.number, e.target.value)}
                      placeholder={isDe ? `Feld ${field.number} ausfüllen...` : `Fill field ${field.number}...`}
                      className="w-full px-3 py-1.5 rounded border border-slate-300 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 text-sm font-mono text-slate-900 outline-none bg-slate-50 focus:bg-white transition-colors"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-3 mt-4 border-t border-slate-100 text-xs">
              <span className="text-slate-500">{examSet.tasks.teil1.promptNotes}</span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={handleClearCurrent}
                  className={`px-2 py-1 rounded cursor-pointer flex items-center gap-1 transition-colors ${
                    confirmClear ? 'bg-rose-600 text-white font-bold' : 'text-slate-400 hover:text-rose-600'
                  }`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {confirmClear && <span>{isDe ? 'Bestätigen' : 'Confirm'}</span>}
                </button>
                <button
                  onClick={handleManualSave}
                  className="flex items-center gap-1 px-3 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium cursor-pointer transition-colors"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saveSuccess ? t.saved : t.save}</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* TEIL 2: RULED EMAIL EDITOR */
          <div className="bg-white border border-slate-300 rounded-xl p-5 shadow-xs flex flex-col">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <PenTool className="w-4 h-4 text-slate-700" />
                <h2 className="text-sm font-bold text-slate-900">{t.yourDraft}</h2>
              </div>

              <div className="flex items-center gap-2 text-xs font-mono">
                <span className="text-slate-500 font-sans font-medium">{t.wordCountProgress}</span>
                <span className={`px-2 py-0.5 rounded font-bold tabular-nums ${
                  isOptimal
                    ? 'bg-emerald-100 text-emerald-800'
                    : isTooShort
                    ? 'bg-amber-100 text-amber-800'
                    : isTooLong
                    ? 'bg-rose-100 text-rose-800'
                    : 'bg-slate-100 text-slate-700'
                }`}>
                  {wordCount} / ~{targets.target}
                </span>
              </div>
            </div>

            <div className="flex w-full border border-slate-300 rounded-lg overflow-hidden bg-white shadow-xs">
              <div className="w-10 sm:w-11 shrink-0 bg-slate-50 border-r border-slate-200 py-0 flex flex-col select-none">
                {Array.from({ length: Math.max(12, (drafts.teil2Text ? drafts.teil2Text.split('\n').length : 0) + 2) }).map((_, i) => (
                  <div
                    key={i}
                    className="h-[28px] leading-[28px] text-[11px] font-mono font-semibold text-slate-400 flex items-center justify-center border-b border-slate-100"
                  >
                    {i + 1}
                  </div>
                ))}
              </div>

              <textarea
                value={drafts.teil2Text}
                onChange={(e) => handleTextChange(e.target.value)}
                placeholder={
                  examSet.tasks.teil2.register === 'formell'
                    ? 'Sehr geehrte Damen und Herren,\n\nich möchte ...'
                    : 'Hallo ..., \n\nam Samstag ...'
                }
                className="w-full flex-1 min-h-[336px] px-4 py-0 text-sm font-sans leading-[28px] border-none outline-none focus:ring-0 bg-transparent text-slate-900 resize-y bg-[linear-gradient(transparent,transparent_27px,#f1f5f9_27px,#f1f5f9_28px)] bg-[length:100%_28px]"
                style={{ lineHeight: '28px', paddingTop: '0px' }}
              />
            </div>

            <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-100 text-xs">
              <div className="flex items-center gap-1.5 text-slate-500">
                {isOptimal && (
                  <span className="flex items-center gap-1 text-emerald-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {isDe ? 'Optimale A1-Wortanzahl erreicht!' : 'Optimal A1 word count reached!'}
                  </span>
                )}
                {isTooShort && (
                  <span className="flex items-center gap-1 text-amber-700">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {isDe ? `Noch etwas kurz: Ziel sind ca. ${targets.target} Wörter.` : `Too short: Target ~${targets.target} words.`}
                  </span>
                )}
                {isTooLong && (
                  <span className="flex items-center gap-1 text-rose-700">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {isDe ? 'Etwas lang: Kurz und klar bleiben (~30 W.).' : 'Slightly long: Keep it brief (~30 w.).'}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleClearCurrent}
                  className={`px-2 py-1 rounded cursor-pointer flex items-center gap-1 transition-colors ${
                    confirmClear ? 'bg-rose-600 text-white font-bold' : 'text-slate-400 hover:text-rose-600'
                  }`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {confirmClear && <span>{isDe ? 'Bestätigen' : 'Confirm'}</span>}
                </button>
                <button
                  onClick={handleManualSave}
                  className="flex items-center gap-1 px-3 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium cursor-pointer transition-colors"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saveSuccess ? t.saved : t.save}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Side-by-side Model Comparison */}
        {showModelComparison && (
          <div className="bg-slate-50 border border-slate-300 rounded-xl p-5 shadow-xs flex flex-col">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <h2 className="text-sm font-bold text-slate-900">
                  {t.modelAnswerHeading}
                </h2>
              </div>
              <span className="font-mono text-xs text-slate-600 font-semibold bg-white px-2 py-0.5 rounded border border-slate-200">
                {activeTab === 'teil1'
                  ? '5 / 5 Rohp.'
                  : `${examSet.modelAnswers.teil2.wordCount} ${t.words} · 10 / 10 Rohp.`}
              </span>
            </div>

            {activeTab === 'teil1' ? (
              <div className="border border-slate-300 rounded-lg overflow-hidden bg-white divide-y divide-slate-200">
                {examSet.tasks.teil1.fields.map((f) => (
                  <div key={f.number} className="px-3 py-2.5 flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-700">
                      ({f.number}) {f.label}
                    </span>
                    <span className="font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      {examSet.modelAnswers.teil1.formValues[f.number]}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex-1">
                <RuledModelAnswerBox
                  text={examSet.modelAnswers.teil2.text}
                  label="ANTWORTBOGEN TEIL 2 (Musterlösung):"
                  subjectOrHeader={examSet.modelAnswers.teil2.subjectOrHeader}
                  minRows={10}
                />
              </div>
            )}

            <div className="mt-3 p-2.5 rounded bg-emerald-50 border border-emerald-200 text-xs text-emerald-950">
              <strong>Tipp: </strong>
              {activeTab === 'teil1'
                ? examSet.modelAnswers.teil1.examinerNotes[lang]
                : examSet.modelAnswers.teil2.examinerNotes[lang]}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
