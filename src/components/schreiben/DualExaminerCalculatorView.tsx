import React, { useState } from 'react';
import { PointScore3, CommDesignScore1, Language, CandidateDetails } from '../../types/schreibenExam';
import {
  calculateA1SchreibenRaw,
  scaleA1BaseTo25Points,
  getGradeLabel,
} from '../../data/schreiben/rubricCriteria';
import {
  Calculator,
  Award,
  AlertTriangle,
  Printer,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';

interface DualExaminerCalculatorViewProps {
  lang: Language;
  candidateDetails: CandidateDetails;
  onPrint: () => void;
}

interface A1RaterScores {
  fields: [boolean, boolean, boolean, boolean, boolean];
  p1: PointScore3;
  p2: PointScore3;
  p3: PointScore3;
  commDesign: CommDesignScore1;
}

const defaultRater1: A1RaterScores = {
  fields: [true, true, true, true, false],
  p1: 3,
  p2: 3,
  p3: 1.5,
  commDesign: 1,
};

const defaultRater2: A1RaterScores = {
  fields: [true, true, true, true, true],
  p1: 3,
  p2: 1.5,
  p3: 1.5,
  commDesign: 1,
};

export const DualExaminerCalculatorView: React.FC<DualExaminerCalculatorViewProps> = ({
  lang,
  candidateDetails,
  onPrint,
}) => {
  const isDe = lang === 'de';

  const [rater1, setRater1] = useState<A1RaterScores>(defaultRater1);
  const [rater2, setRater2] = useState<A1RaterScores>(defaultRater2);

  const summarize = (scores: A1RaterScores) => {
    const t1 = scores.fields.filter(Boolean).length;
    const allZero = scores.p1 === 0 && scores.p2 === 0 && scores.p3 === 0;
    const t2 = allZero ? 0 : scores.p1 + scores.p2 + scores.p3 + scores.commDesign;
    const raw = calculateA1SchreibenRaw(t1, scores.p1, scores.p2, scores.p3, scores.commDesign);
    const scaled = scaleA1BaseTo25Points(raw);
    return { t1, t2, raw, scaled, allZero };
  };

  const r1 = summarize(rater1);
  const r2 = summarize(rater2);

  const rawDiff = Math.abs(r1.raw - r2.raw);
  const scaledDiff = Math.abs(r1.scaled - r2.scaled);
  const hasDiscrepancy = rawDiff > 1.5 || scaledDiff > 2.5;

  const consensusScaled = Math.round(((r1.scaled + r2.scaled) / 2) * 2) / 2;
  const consensusRaw = Math.round(((r1.raw + r2.raw) / 2) * 2) / 2;
  const gradeInfo = getGradeLabel(consensusScaled, lang);

  const toggleField = (
    setter: React.Dispatch<React.SetStateAction<A1RaterScores>>,
    current: A1RaterScores,
    idx: number
  ) => {
    const nextFields = [...current.fields] as [boolean, boolean, boolean, boolean, boolean];
    nextFields[idx] = !nextFields[idx];
    setter({ ...current, fields: nextFields });
  };

  const renderPoint3Buttons = (
    val: PointScore3,
    onChange: (next: PointScore3) => void
  ) => {
    const opts: PointScore3[] = [3, 1.5, 0];
    return (
      <div className="flex items-center gap-1 tabular-nums">
        {opts.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            className={`px-2.5 py-1 rounded text-xs font-mono font-bold transition-all cursor-pointer ${
              val === opt
                ? opt === 0
                  ? 'bg-rose-600 text-white ring-2 ring-rose-400'
                  : 'bg-slate-900 text-amber-400 ring-2 ring-amber-400'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    );
  };

  const renderCommDesignButtons = (
    val: CommDesignScore1,
    allZero: boolean,
    onChange: (next: CommDesignScore1) => void
  ) => {
    const opts: CommDesignScore1[] = [1, 0.5, 0];
    return (
      <div className="flex items-center gap-1 tabular-nums">
        {opts.map((opt) => {
          const disabled = allZero && opt > 0;
          const selected = !disabled && (allZero ? opt === 0 : val === opt);
          return (
            <button
              key={opt}
              type="button"
              disabled={disabled}
              onClick={() => onChange(opt)}
              className={`px-2.5 py-1 rounded text-xs font-mono font-bold transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                selected
                  ? opt === 0
                    ? 'bg-rose-600 text-white ring-2 ring-rose-400'
                    : 'bg-slate-900 text-amber-400 ring-2 ring-amber-400'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-2 sm:px-4 py-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-amber-500 text-slate-950 font-black flex items-center justify-center text-lg shadow-md">
            <Calculator className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
                {isDe ? 'A1 Doppelprüfer-Bewertungsrechner' : 'A1 Dual-Examiner Scoring Calculator'}
              </h1>
              <span className="text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full">
                15 Rohp. → 25 P.
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {isDe
                ? `Kandidat: ${candidateDetails.lastName || 'Muster'}, ${candidateDetails.firstName || 'A1'} · Erst- & Zweitkorrektur mit automatischer Umrechnung auf 25 Punkte`
                : `Candidate: ${candidateDetails.lastName || 'Sample'}, ${candidateDetails.firstName || 'A1'} · Rater 1 & Rater 2 with automatic 25-point scaling`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setRater1(defaultRater1);
              setRater2(defaultRater2);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isDe ? 'Zurücksetzen' : 'Reset'}</span>
          </button>
          <button
            onClick={onPrint}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-white text-slate-900 text-xs font-bold cursor-pointer transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{isDe ? 'Drucken' : 'Print'}</span>
          </button>
        </div>
      </div>

      {/* Summary Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 tabular-nums">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[11px] font-mono font-bold text-slate-500 uppercase">
              {isDe ? 'Erstkorrektur (Prüfer 1)' : 'Rater 1 (First Examiner)'}
            </div>
            <div className="text-2xl font-black font-mono text-slate-900 mt-1">
              {r1.scaled.toFixed(1)} <span className="text-sm font-normal text-slate-400">/ 25 P.</span>
            </div>
            <div className="text-[10px] font-mono text-slate-500 mt-0.5">
              {r1.raw} / 15 Rohp. (T1: {r1.t1}/5 · T2: {r1.t2}/10)
            </div>
          </div>
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-700 font-mono">
            P1
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[11px] font-mono font-bold text-slate-500 uppercase">
              {isDe ? 'Zweitkorrektur (Prüfer 2)' : 'Rater 2 (Second Examiner)'}
            </div>
            <div className="text-2xl font-black font-mono text-slate-900 mt-1">
              {r2.scaled.toFixed(1)} <span className="text-sm font-normal text-slate-400">/ 25 P.</span>
            </div>
            <div className="text-[10px] font-mono text-slate-500 mt-0.5">
              {r2.raw} / 15 Rohp. (T1: {r2.t1}/5 · T2: {r2.t2}/10)
            </div>
          </div>
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-700 font-mono">
            P2
          </div>
        </div>

        <div className={`p-4 rounded-xl border shadow-sm flex items-center justify-between ${
          gradeInfo.passed ? 'bg-emerald-50 border-emerald-300' : 'bg-rose-50 border-rose-300'
        }`}>
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase text-slate-700">
              <Award className="w-4 h-4 text-amber-600" />
              <span>{isDe ? 'Konsensergebnis' : 'Consensus Score'}</span>
            </div>
            <div className="text-2xl font-black font-mono text-slate-900 mt-1">
              {consensusScaled.toFixed(1)} <span className="text-sm font-normal text-slate-500">/ 25 P.</span>
            </div>
            <div className="text-xs font-bold mt-0.5 flex items-center gap-1.5">
              <span className={gradeInfo.passed ? 'text-emerald-700' : 'text-rose-700'}>
                {gradeInfo.passed ? (isDe ? 'BESTANDEN' : 'PASSED') : isDe ? 'NICHT BESTANDEN' : 'FAILED'}
              </span>
              <span className="text-slate-400">·</span>
              <span className="text-slate-600 font-mono text-[11px]">{consensusRaw} / 15 Rohp.</span>
            </div>
          </div>

          <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-sm font-mono ${
            gradeInfo.passed ? 'bg-emerald-600 text-white shadow-md' : 'bg-rose-600 text-white shadow-md'
          }`}>
            {Math.round((consensusScaled / 25) * 100)}%
          </div>
        </div>
      </div>

      {/* Discrepancy Alert */}
      {hasDiscrepancy && (
        <div className="bg-amber-50 border-2 border-amber-400 p-4 rounded-xl flex items-start gap-3 text-amber-950">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <div className="font-extrabold text-sm text-amber-900">
              {isDe ? 'Diskrepanz erkannt (> 1,5 Rohpunkte / > 2,5 Punkte)' : 'Discrepancy Detected (> 1.5 Raw / > 2.5 Scaled Points)'}
            </div>
            <p>
              {isDe
                ? `Prüfer 1 (${r1.scaled.toFixed(1)} P.) und Prüfer 2 (${r2.scaled.toFixed(1)} P.) weichen um ${scaledDiff.toFixed(1)} Punkte voneinander ab. Eine Konsensberatung wird empfohlen.`
                : `Rater 1 (${r1.scaled.toFixed(1)} pts) and Rater 2 (${r2.scaled.toFixed(1)} pts) differ by ${scaledDiff.toFixed(1)} points. Conferring to reach consensus is recommended.`}
            </p>
          </div>
        </div>
      )}

      {/* Scoring Matrix: Teil 1 & Teil 2 */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-slate-700" />
            <h2 className="font-extrabold text-sm text-slate-900 uppercase tracking-wide">
              {isDe ? 'A1 Kriterienbewertung nach Prüfungsteilen' : 'A1 Criteria Evaluation by Part'}
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-500">
            Teil 1 (5 Rohp.) + Teil 2 (10 Rohp.) = 15 Rohp. → 25 P.
          </span>
        </div>

        {/* TEIL 1: FORMULAR */}
        <div className="p-5 border-b border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded bg-slate-900 text-white font-mono font-black text-xs flex items-center justify-center">
                1
              </span>
              <div>
                <h3 className="font-extrabold text-sm text-slate-900">Teil 1: Formular ausfüllen (max. 5 Rohpunkte)</h3>
                <p className="text-[11px] text-slate-500">5 nummerierte Felder à 1 Punkt (inhaltlich richtig und verständlich)</p>
              </div>
            </div>
            <div className="text-right font-mono text-xs tabular-nums">
              <span className="font-bold text-slate-900">P1: {r1.t1}/5</span> | <span className="font-bold text-slate-900">P2: {r2.t1}/5</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { title: isDe ? 'Prüfer 1 (Erstkorrektor)' : 'Rater 1', state: rater1, setter: setRater1, score: r1.t1 },
              { title: isDe ? 'Prüfer 2 (Zweitkorrektor)' : 'Rater 2', state: rater2, setter: setRater2, score: r2.t1 },
            ].map((rater, rIdx) => (
              <div key={rIdx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                <div className="font-bold text-xs text-slate-700 border-b border-slate-200 pb-1 flex justify-between tabular-nums">
                  <span>{rater.title}</span>
                  <span className="font-mono text-slate-900">{rater.score} / 5 Rohp.</span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {rater.state.fields.map((ok, fIdx) => (
                    <button
                      key={fIdx}
                      type="button"
                      onClick={() => toggleField(rater.setter, rater.state, fIdx)}
                      className={`py-2 px-1 rounded-lg border text-xs font-mono font-bold cursor-pointer transition-all tabular-nums ${
                        ok
                          ? 'bg-emerald-600 text-white border-emerald-700'
                          : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      <div>F{fIdx + 1}</div>
                      <div className="text-[10px]">{ok ? '1 P.' : '0 P.'}</div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* TEIL 2: KURZE E-MAIL */}
        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded bg-slate-900 text-white font-mono font-black text-xs flex items-center justify-center">
                2
              </span>
              <div>
                <h3 className="font-extrabold text-sm text-slate-900">Teil 2: Kurze E-Mail / Mitteilung (max. 10 Rohpunkte)</h3>
                <p className="text-[11px] text-slate-500">3 Inhaltspunkte (3 | 1,5 | 0) + Kommunikative Gestaltung (1 | 0,5 | 0)</p>
              </div>
            </div>
            <div className="text-right font-mono text-xs tabular-nums">
              <span className="font-bold text-slate-900">P1: {r1.t2}/10</span> | <span className="font-bold text-slate-900">P2: {r2.t2}/10</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { title: isDe ? 'Prüfer 1 (Erstkorrektor)' : 'Rater 1', state: rater1, setter: setRater1, info: r1 },
              { title: isDe ? 'Prüfer 2 (Zweitkorrektor)' : 'Rater 2', state: rater2, setter: setRater2, info: r2 },
            ].map((rater, rIdx) => (
              <div key={rIdx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                <div className="font-bold text-xs text-slate-700 border-b border-slate-200 pb-1 flex justify-between tabular-nums">
                  <span>{rater.title}</span>
                  <span className="font-mono text-slate-900">{rater.info.t2} / 10 Rohp.</span>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-medium">{isDe ? 'Inhaltspunkt 1' : 'Content Point 1'}</span>
                    {renderPoint3Buttons(rater.state.p1, (val) => rater.setter({ ...rater.state, p1: val }))}
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-medium">{isDe ? 'Inhaltspunkt 2' : 'Content Point 2'}</span>
                    {renderPoint3Buttons(rater.state.p2, (val) => rater.setter({ ...rater.state, p2: val }))}
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-medium">{isDe ? 'Inhaltspunkt 3' : 'Content Point 3'}</span>
                    {renderPoint3Buttons(rater.state.p3, (val) => rater.setter({ ...rater.state, p3: val }))}
                  </div>
                  <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200">
                    <span className="text-slate-700 font-semibold">{isDe ? 'Kommunikative Gestaltung' : 'Comm. Design'}</span>
                    {renderCommDesignButtons(rater.state.commDesign, rater.info.allZero, (val) =>
                      rater.setter({ ...rater.state, commDesign: val })
                    )}
                  </div>
                  {rater.info.allZero && (
                    <div className="text-[10px] text-rose-700 font-semibold">
                      {isDe ? 'Alle 3 Inhaltspunkte = 0 → Gestaltung automatisch 0.' : 'All 3 content points = 0 → Design forced to 0.'}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
