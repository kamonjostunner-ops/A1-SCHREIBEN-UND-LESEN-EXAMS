import React, { useState } from 'react';
import { ExamModel } from '../../types/lesenExam';
import { Language } from '../../utils/lesen/i18n';
import {
  CheckCircle2,
  AlertTriangle,
  Info,
  Scale,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface Props {
  exam: ExamModel;
  onUpdateExam?: (updated: ExamModel) => void;
  lang?: Language;
}

export const KeyDistributionWidget: React.FC<Props> = ({
  exam,
  lang = 'de',
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(true);

  // 1. Teil 1 (Items 1-5): Richtig vs Falsch
  const t1Richtig = exam.teil1.items.filter((i) => i.correctAnswer === 'Richtig').length;
  const t1Falsch = exam.teil1.items.filter((i) => i.correctAnswer === 'Falsch').length;
  const t1IsBalanced = (t1Richtig === 3 && t1Falsch === 2) || (t1Richtig === 2 && t1Falsch === 3);

  // 2. Teil 2 (Items 6-10): a vs b
  const t2A = exam.teil2.situations.filter((s) => s.correctAnswer === 'a').length;
  const t2B = exam.teil2.situations.filter((s) => s.correctAnswer === 'b').length;
  const t2IsBalanced = (t2A === 3 && t2B === 2) || (t2A === 2 && t2B === 3);

  // 3. Teil 3 (Items 11-15): Richtig vs Falsch
  const t3Richtig = exam.teil3.items.filter((i) => i.correctAnswer === 'Richtig').length;
  const t3Falsch = exam.teil3.items.filter((i) => i.correctAnswer === 'Falsch').length;
  const t3IsBalanced = (t3Richtig === 3 && t3Falsch === 2) || (t3Richtig === 2 && t3Falsch === 3);

  const balanceIssues: string[] = [];
  if (!t1IsBalanced) {
    balanceIssues.push(
      lang === 'en'
        ? `Part 1 ratio skewed (${t1Richtig} Richtig : ${t1Falsch} Falsch; aim for 3:2 or 2:3)`
        : `Teil 1 Verhältnis unausgewogen (${t1Richtig} R : ${t1Falsch} F; Ziel: 3:2 oder 2:3)`
    );
  }
  if (!t2IsBalanced) {
    balanceIssues.push(
      lang === 'en'
        ? `Part 2 option ratio skewed (a:${t2A} vs b:${t2B}; aim for 3:2 or 2:3)`
        : `Teil 2 Auswahl unausgewogen (a:${t2A} vs. b:${t2B}; Ziel: 3:2 oder 2:3)`
    );
  }
  if (!t3IsBalanced) {
    balanceIssues.push(
      lang === 'en'
        ? `Part 3 ratio skewed (${t3Richtig} Richtig : ${t3Falsch} Falsch; aim for 3:2 or 2:3)`
        : `Teil 3 Verhältnis unausgewogen (${t3Richtig} R : ${t3Falsch} F; Ziel: 3:2 oder 2:3)`
    );
  }

  const isFullyBalanced = balanceIssues.length === 0;

  return (
    <div className="bg-slate-900 border border-slate-700/80 rounded-xl overflow-hidden shadow-lg text-xs">
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        className="px-4 py-2.5 bg-slate-800/90 border-b border-slate-700 flex items-center justify-between cursor-pointer select-none hover:bg-slate-800"
      >
        <div className="flex items-center gap-2">
          <Scale className={`w-4 h-4 ${isFullyBalanced ? 'text-emerald-400' : 'text-amber-400'}`} />
          <span className="font-bold text-slate-100">
            {lang === 'en' ? 'Answer Key Distribution & Balance Monitor' : 'Lösungsschlüssel-Balance & A1-Prüfungsmonitor'}
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-700 text-slate-300 font-semibold">
            15 Items (25 Pts)
          </span>
        </div>

        <div className="flex items-center gap-3">
          {isFullyBalanced ? (
            <span className="text-emerald-400 flex items-center gap-1 font-bold text-[11px]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'Perfect Balance' : 'Optimal balanciert'}</span>
            </span>
          ) : (
            <span className="text-amber-400 flex items-center gap-1 font-bold text-[11px]">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>
                {balanceIssues.length} {lang === 'en' ? 'Hints' : 'Hinweise'}
              </span>
            </span>
          )}
          {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </div>
      </div>

      {isExpanded && (
        <div className="p-4 space-y-4 bg-slate-900/60">
          {/* Grid of 3 A1 parts */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Teil 1 */}
            <div className="p-3 bg-slate-800/60 rounded-lg border border-slate-700/60 space-y-1.5">
              <div className="flex justify-between items-center text-slate-400 font-bold text-[10px] uppercase">
                <span>Teil 1 (1–5)</span>
                <span className={t1IsBalanced ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                  {t1IsBalanced ? '✓ OK' : '⚠ Skewed'}
                </span>
              </div>
              <div className="flex items-center gap-3 font-mono text-xs">
                <span className="text-slate-200">R: <strong className="text-emerald-400">{t1Richtig}</strong></span>
                <span className="text-slate-500">|</span>
                <span className="text-slate-200">F: <strong className="text-amber-400">{t1Falsch}</strong></span>
              </div>
              <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden flex">
                <div style={{ width: `${(t1Richtig / 5) * 100}%` }} className="bg-emerald-500 h-full" />
                <div style={{ width: `${(t1Falsch / 5) * 100}%` }} className="bg-amber-500 h-full" />
              </div>
              <div className="text-[10px] text-slate-400 italic">Ziel: 3:2 / 2:3 (Richtig/Falsch)</div>
            </div>

            {/* Teil 2 */}
            <div className="p-3 bg-slate-800/60 rounded-lg border border-slate-700/60 space-y-1.5">
              <div className="flex justify-between items-center text-slate-400 font-bold text-[10px] uppercase">
                <span>Teil 2 (6–10)</span>
                <span className={t2IsBalanced ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                  {t2IsBalanced ? '✓ OK' : '⚠ Skewed'}
                </span>
              </div>
              <div className="flex items-center gap-3 font-mono text-xs">
                <span>a: <strong className="text-cyan-400">{t2A}</strong></span>
                <span className="text-slate-500">|</span>
                <span>b: <strong className="text-indigo-400">{t2B}</strong></span>
              </div>
              <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden flex">
                <div style={{ width: `${(t2A / 5) * 100}%` }} className="bg-cyan-500 h-full" />
                <div style={{ width: `${(t2B / 5) * 100}%` }} className="bg-indigo-500 h-full" />
              </div>
              <div className="text-[10px] text-slate-400 italic">Ziel: 3:2 / 2:3 (Option a/b)</div>
            </div>

            {/* Teil 3 */}
            <div className="p-3 bg-slate-800/60 rounded-lg border border-slate-700/60 space-y-1.5">
              <div className="flex justify-between items-center text-slate-400 font-bold text-[10px] uppercase">
                <span>Teil 3 (11–15)</span>
                <span className={t3IsBalanced ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                  {t3IsBalanced ? '✓ OK' : '⚠ Skewed'}
                </span>
              </div>
              <div className="flex items-center gap-3 font-mono text-xs">
                <span className="text-slate-200">R: <strong className="text-emerald-400">{t3Richtig}</strong></span>
                <span className="text-slate-500">|</span>
                <span className="text-slate-200">F: <strong className="text-amber-400">{t3Falsch}</strong></span>
              </div>
              <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden flex">
                <div style={{ width: `${(t3Richtig / 5) * 100}%` }} className="bg-emerald-500 h-full" />
                <div style={{ width: `${(t3Falsch / 5) * 100}%` }} className="bg-amber-500 h-full" />
              </div>
              <div className="text-[10px] text-slate-400 italic">Ziel: 3:2 / 2:3 (Schilder R/F)</div>
            </div>
          </div>

          {balanceIssues.length > 0 ? (
            <div className="p-2.5 bg-amber-950/40 border border-amber-600/40 rounded-lg space-y-1">
              <div className="flex items-center gap-1.5 text-amber-300 font-bold text-[11px]">
                <Info className="w-3.5 h-3.5" />
                <span>{lang === 'en' ? 'Psychometric Balancing Suggestions' : 'Testkonstruktions-Hinweise'}:</span>
              </div>
              <ul className="list-disc list-inside space-y-0.5 text-amber-200/90 text-[11px]">
                {balanceIssues.map((issue, idx) => (
                  <li key={idx}>{issue}</li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="p-2.5 bg-emerald-950/30 border border-emerald-600/30 rounded-lg flex items-center gap-2 text-emerald-300 text-[11px]">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
              <span>
                {lang === 'en'
                  ? 'The answer key for all 15 A1 items follows Start Deutsch 1 / telc A1 psychometric distribution guidelines without systematic response bias.'
                  : 'Der Lösungsschlüssel aller 15 Aufgaben entspricht den offiziellen Start-Deutsch-1-Vorgaben (Goethe / telc A1) ohne Antwortverzerrung.'}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
