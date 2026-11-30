import React, { useState } from 'react';
import {
  Language,
  Teil1FormScore,
  Teil2LetterScore,
  CandidateDetails,
  PointScore3,
  CommDesignScore1,
} from '../../types/schreibenExam';
import { getTranslation } from '../../data/schreiben/translations';
import {
  teil1FormCriteria,
  teil2Criteria,
  calculateA1SchreibenRaw,
  scaleA1BaseTo25Points,
  getGradeLabel,
} from '../../data/schreiben/rubricCriteria';
import { Award, AlertTriangle, CheckCircle, Calculator, FileCheck, Printer, Download } from 'lucide-react';
import { generateNativeScoringGuidePdf } from '../../utils/schreiben/pdfGenerator';

interface ScoringGuideViewProps {
  lang: Language;
  candidateDetails: CandidateDetails;
  onPrint: () => void;
}

export const ScoringGuideView: React.FC<ScoringGuideViewProps> = ({
  lang,
  candidateDetails,
  onPrint,
}) => {
  const t = getTranslation(lang);
  const isDe = lang === 'de';

  const [teil1Score, setTeil1Score] = useState<Teil1FormScore>({
    field1: true,
    field2: true,
    field3: true,
    field4: true,
    field5: false,
    comment: '4 von 5 Formularfeldern korrekt und eindeutig ausgefüllt.',
  });

  const [teil2Score, setTeil2Score] = useState<Teil2LetterScore>({
    point1: 3,
    point2: 3,
    point3: 1.5,
    commDesign: 1,
    comment: 'Alle 3 Inhaltspunkte verständlich bearbeitet. Passende Anrede und Grußformel.',
  });

  const [evaluatorNumber, setEvaluatorNumber] = useState('PR-A1-04');
  const [evaluatorName, setEvaluatorName] = useState('Prüfer/-in Start Deutsch 1');

  const teil1Count = [
    teil1Score.field1,
    teil1Score.field2,
    teil1Score.field3,
    teil1Score.field4,
    teil1Score.field5,
  ].filter(Boolean).length;

  const allContentZero =
    teil2Score.point1 === 0 && teil2Score.point2 === 0 && teil2Score.point3 === 0;

  const rawTeil2 = allContentZero
    ? 0
    : teil2Score.point1 + teil2Score.point2 + teil2Score.point3 + teil2Score.commDesign;

  const totalRaw = calculateA1SchreibenRaw(
    teil1Count,
    teil2Score.point1,
    teil2Score.point2,
    teil2Score.point3,
    teil2Score.commDesign
  );
  const scaledScore = scaleA1BaseTo25Points(totalRaw);
  const gradeInfo = getGradeLabel(scaledScore, lang);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 print:p-0 print:max-w-none">
      {/* Top Banner Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 mb-6 bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
        <div>
          <span className="text-xs uppercase tracking-wider text-slate-500 font-semibold block">
            {isDe ? 'Offizieller A1 Prüfungsleitfaden' : 'Official A1 Examination Guidelines'}
          </span>
          <h1 className="text-xl font-bold text-slate-900">{t.rubricTitle}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => generateNativeScoringGuidePdf(candidateDetails, lang)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer transition-colors shadow-xs"
          >
            <Download className="w-3.5 h-3.5 text-amber-400" />
            <span>{isDe ? 'PDF Bewertungsraster' : 'Download Rubric PDF'}</span>
          </button>
          <button
            onClick={onPrint}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-xs font-semibold cursor-pointer transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{t.printPaper}</span>
          </button>
        </div>
      </div>

      {/* Summary Score Card */}
      <div className="border border-slate-300 rounded-xl bg-white p-6 mb-8 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-slate-900 text-white flex items-center justify-center">
              <Calculator className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="text-xs text-slate-500 uppercase tracking-wider font-semibold">
                {t.evaluatorSheetTitle}
              </div>
              <div className="text-base font-bold text-slate-900">
                {candidateDetails.lastName ? `${candidateDetails.lastName}, ${candidateDetails.firstName}` : 'Kandidat/-in'}
                {candidateDetails.ptnNumber && (
                  <span className="text-xs font-mono text-slate-500 ml-2">({candidateDetails.ptnNumber})</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-right tabular-nums">
            <div>
              <div className="text-xs text-slate-500 uppercase font-semibold">{isDe ? 'Rohpunkte' : 'Base Marks'}</div>
              <div className="text-xl font-bold text-slate-700 font-mono">
                {totalRaw} <span className="text-xs font-normal text-slate-500">/ 15</span>
              </div>
            </div>

            <div>
              <div className="text-xs text-slate-500 uppercase font-semibold">{t.totalScore}</div>
              <div className="text-3xl font-extrabold text-slate-900 font-mono">
                {scaledScore.toFixed(1)} <span className="text-sm font-normal text-slate-500">/ 25 P.</span>
              </div>
            </div>

            <div className={`px-4 py-2 rounded-lg border font-bold text-sm flex items-center gap-1.5 ${
              gradeInfo.passed ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-rose-50 border-rose-300 text-rose-800'
            }`}>
              {gradeInfo.passed ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
              <span>{gradeInfo.passed ? t.passed : t.failed}</span>
            </div>
          </div>
        </div>

        {/* Task by task indicators */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 text-xs tabular-nums">
          <div className="p-3 bg-slate-50 rounded border border-slate-200 flex justify-between items-center">
            <div>
              <div className="font-semibold text-slate-700">Teil 1: Formular ausfüllen</div>
              <div className="text-slate-500">Max. 5 Rohpunkte</div>
            </div>
            <div className="text-base font-bold font-mono text-slate-900">{teil1Count} / 5</div>
          </div>

          <div className="p-3 bg-slate-50 rounded border border-slate-200 flex justify-between items-center">
            <div>
              <div className="font-semibold text-slate-700">Teil 2: Kurze E-Mail (~30 W.)</div>
              <div className="text-slate-500">Max. 10 Rohpunkte</div>
            </div>
            <div className="text-base font-bold font-mono text-slate-900">{rawTeil2} / 10</div>
          </div>

          <div className="p-3 bg-slate-900 text-white rounded flex justify-between items-center">
            <div>
              <div className="font-semibold">{t.resultGrade}</div>
              <div className="text-[11px] text-slate-300">{gradeInfo.label}</div>
            </div>
            <Award className="w-5 h-5 text-amber-400 shrink-0" />
          </div>
        </div>

        <div className={`mt-4 text-xs rounded p-3 flex items-start gap-2 border ${
          allContentZero
            ? 'bg-rose-50 border-rose-300 text-rose-900 font-semibold'
            : 'bg-amber-50/80 border-amber-200/80 text-slate-700'
        }`}>
          <AlertTriangle className={`w-4 h-4 shrink-0 mt-0.5 ${allContentZero ? 'text-rose-600' : 'text-amber-700'}`} />
          <p>{t.rubricRuleWarning}</p>
        </div>
      </div>

      {/* INTERACTIVE BEWERTUNGSBOGEN */}
      <div className="border border-slate-300 rounded-xl bg-white p-6 mb-8 shadow-xs space-y-6">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <FileCheck className="w-5 h-5 text-slate-700" />
          <span>{isDe ? 'Interaktiver A1-Bewertungsbogen für Prüfende' : 'Interactive A1 Examiner Scoring Sheet'}</span>
        </h2>

        {/* TEIL 1 FORMULAR SCORING */}
        <div className="p-4 border border-slate-200 rounded-lg bg-slate-50/50 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-slate-900 text-sm">
              {isDe ? teil1FormCriteria.titleDe : teil1FormCriteria.titleEn}
            </h3>
            <span className="font-mono text-xs font-bold bg-slate-200 px-2.5 py-0.5 rounded text-slate-900 tabular-nums">
              {teil1Count} / 5 Rohp.
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 text-xs">
            {(['field1', 'field2', 'field3', 'field4', 'field5'] as const).map((key, idx) => {
              const isCorrect = teil1Score[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTeil1Score({ ...teil1Score, [key]: !isCorrect })}
                  className={`p-3 rounded-lg border-2 font-bold text-center cursor-pointer transition-all tabular-nums ${
                    isCorrect
                      ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  <div className="font-mono text-xs">{isDe ? `Feld ${idx + 1}` : `Field ${idx + 1}`}</div>
                  <div className="text-sm mt-0.5">{isCorrect ? '1 P. ✓' : '0 P. ✗'}</div>
                </button>
              );
            })}
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              {t.evaluatorComments} (Teil 1):
            </label>
            <input
              type="text"
              value={teil1Score.comment}
              onChange={(e) => setTeil1Score({ ...teil1Score, comment: e.target.value })}
              className="w-full text-xs px-3 py-1.5 border border-slate-300 rounded bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>
        </div>

        {/* TEIL 2 EMAIL SCORING */}
        <div className="p-4 border border-slate-200 rounded-lg bg-slate-50/50 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-slate-900 text-sm">
              {isDe ? 'Teil 2: Kurze Mitteilung / E-Mail (max. 10 Rohpunkte)' : 'Part 2: Short Email / Message (max. 10 base marks)'}
            </h3>
            <span className="font-mono text-xs font-bold bg-slate-200 px-2.5 py-0.5 rounded text-slate-900 tabular-nums">
              {rawTeil2} / 10 Rohp.
            </span>
          </div>

          <div className="space-y-3 text-xs">
            {teil2Criteria.map((crit) => {
              const isComm = crit.id === 'commDesign';
              const currentValue = teil2Score[crit.id];
              return (
                <div
                  key={crit.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 bg-white rounded border border-slate-200"
                >
                  <div className="sm:w-1/2">
                    <div className="font-semibold text-slate-900">{isDe ? crit.titleDe : crit.titleEn}</div>
                    <div className="text-[11px] text-slate-500">{isDe ? crit.subtitleDe : crit.subtitleEn}</div>
                  </div>
                  <div className="flex items-center gap-1.5 tabular-nums">
                    {crit.levels.map((lvl) => {
                      const effectiveDisabled = isComm && allContentZero && lvl.score > 0;
                      const isSelected = !effectiveDisabled && currentValue === lvl.score;
                      return (
                        <button
                          key={lvl.score}
                          type="button"
                          disabled={effectiveDisabled}
                          onClick={() => {
                            if (isComm) {
                              setTeil2Score({ ...teil2Score, commDesign: lvl.score as CommDesignScore1 });
                            } else {
                              setTeil2Score({ ...teil2Score, [crit.id]: lvl.score as PointScore3 });
                            }
                          }}
                          className={`px-3 py-1.5 rounded text-center font-mono cursor-pointer transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                            isSelected
                              ? lvl.score === 0
                                ? 'bg-rose-600 text-white font-bold ring-2 ring-rose-500'
                                : 'bg-slate-900 text-white font-bold ring-2 ring-slate-900'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                          }`}
                        >
                          <div className="font-bold">{lvl.score} P.</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              {t.evaluatorComments} (Teil 2):
            </label>
            <input
              type="text"
              value={teil2Score.comment}
              onChange={(e) => setTeil2Score({ ...teil2Score, comment: e.target.value })}
              className="w-full text-xs px-3 py-1.5 border border-slate-300 rounded bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>
        </div>

        {/* Examiner Signature & Metadata */}
        <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-slate-500 font-medium mb-1">{t.evaluatorNumber}:</label>
            <input
              type="text"
              value={evaluatorNumber}
              onChange={(e) => setEvaluatorNumber(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-slate-300 rounded font-mono text-slate-800"
            />
          </div>
          <div>
            <label className="block text-slate-500 font-medium mb-1">{t.evaluatorName}:</label>
            <input
              type="text"
              value={evaluatorName}
              onChange={(e) => setEvaluatorName(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-slate-800"
            />
          </div>
        </div>
      </div>

      {/* DETAILED CRITERIA REFERENCE MATRIX */}
      <div className="border border-slate-300 rounded-xl bg-white p-6 shadow-xs avoid-break space-y-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900 mb-1">
            {isDe ? 'Vollständige A1 Kriterienmatrix (Goethe Start Deutsch 1 / telc A1)' : 'Full A1 Assessment Criteria Matrix (Goethe / telc)'}
          </h2>
          <p className="text-xs text-slate-600">{t.rubricSubtitle}</p>
        </div>

        {/* Teil 1 Criteria Card */}
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <div className="bg-slate-100 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">
              {isDe ? teil1FormCriteria.titleDe : teil1FormCriteria.titleEn}
            </h3>
            <span className="font-mono text-xs font-bold text-slate-700">1 Punkt / Feld</span>
          </div>
          <div className="p-4 text-xs text-slate-700 leading-relaxed">
            {isDe ? teil1FormCriteria.descriptionDe : teil1FormCriteria.descriptionEn}
          </div>
        </div>

        {/* Teil 2 Criteria Cards */}
        <div className="space-y-4">
          {teil2Criteria.map((criterion) => (
            <div key={criterion.id} className="border border-slate-200 rounded-lg overflow-hidden">
              <div className="bg-slate-100 px-4 py-2.5 border-b border-slate-200">
                <h3 className="font-bold text-slate-900 text-sm">
                  {isDe ? criterion.titleDe : criterion.titleEn}
                </h3>
                <p className="text-xs text-slate-600">
                  {isDe ? criterion.subtitleDe : criterion.subtitleEn}
                </p>
              </div>

              <div className="divide-y divide-slate-100">
                {criterion.levels.map((lvl) => (
                  <div key={lvl.score} className="p-3.5 flex flex-col sm:flex-row items-start gap-3 text-xs hover:bg-slate-50/50">
                    <div className="w-44 shrink-0 font-bold font-mono text-slate-900">
                      {isDe ? lvl.labelDe : lvl.labelEn}
                    </div>
                    <div className="text-slate-800 leading-relaxed">
                      {isDe ? lvl.descDe : lvl.descEn}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
