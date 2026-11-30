import React, { useState } from 'react';
import { ExamModel } from '../../types/lesenExam';
import { OFFICIAL_A1_CONVERSION_TABLE } from '../../utils/lesen/scoreConversion';
import { Language } from '../../utils/lesen/i18n';
import { BookOpen, ChevronDown, ChevronUp, FileSearch } from 'lucide-react';

interface Props {
  exam: ExamModel;
  lang?: Language;
}

export const AnswerKeyPaper: React.FC<Props> = ({ exam, lang = 'de' }) => {
  const { styleConfig } = exam;
  const [showDetailedEvidence, setShowDetailedEvidence] = useState<boolean>(true);

  const getFallbackEvidence = (partNum: number, answer: string): { textRef: string; explanation: string } => {
    switch (partNum) {
      case 1:
        return {
          textRef: 'Nachricht / E-Mail',
          explanation:
            answer === 'Richtig'
              ? 'Aussage stimmt mit den Angaben in der kurzen Nachricht überein.'
              : 'Angabe im Text widerspricht der Aussage.',
        };
      case 2:
        return {
          textRef: `Option [${answer.toLowerCase()}]`,
          explanation: `Angebot [${answer.toLowerCase()}] passt genau zu Zeit, Ort oder Wunsch in der Situation.`,
        };
      case 3:
        return {
          textRef: 'Öffentliches Schild',
          explanation:
            answer === 'Richtig'
              ? 'Die Aussage gibt den Hinweis auf dem Schild korrekt wieder.'
              : 'Der Text auf dem Schild besagt das Gegenteil.',
        };
      default:
        return { textRef: 'Textbeleg', explanation: 'Offizielle A1-Lösung.' };
    }
  };

  return (
    <div
      className="answer-key-container mx-auto text-neutral-900 bg-white shadow-2xl p-8 md:p-12 print:p-6"
      style={{
        maxWidth: '850px',
        fontSize: '10pt',
      }}
      data-exam-page="solutions-1"
    >
      {/* Top Header Bar */}
      <div
        className="w-full py-1.5 px-4 mb-6 flex items-center justify-between text-xs font-bold uppercase tracking-wider border-b border-t"
        style={{
          backgroundColor: styleConfig.headerBarColor || '#d9d9d9',
          color: styleConfig.headerTextColor || '#111827',
          borderColor: '#9ca3af',
        }}
      >
        <span className="w-1/3 text-left">START DEUTSCH 1 (A1)</span>
        <span className="w-1/3 text-center tracking-widest font-black">
          LESEN LÖSUNGEN
        </span>
        <span className="w-1/3 text-right">PRÜFERBLÄTTER</span>
      </div>

      {/* Header with Title & Metadata */}
      <div className="flex items-start justify-between border-b-2 border-neutral-900 pb-4 mb-6">
        <div>
          <span className="text-xs font-mono text-neutral-400">Prüfungsbogen-ID: {exam.id}</span>
          <h1 className="text-2xl font-black uppercase tracking-tight text-neutral-900">
            Offizielle Prüferlösungen
          </h1>
          <p className="text-xs font-semibold text-neutral-600">
            {exam.title} • Modul LESEN (15 Rohpunkte = 25 Ergebnispunkte)
          </p>
          <div className="flex items-center gap-3 text-[11px] font-mono text-neutral-500 mt-1">
            <span>Zentrum: {exam.candidateInfo.institution || 'Goethe-Institut'}</span>
            <span>•</span>
            <span>Ort: {exam.candidateInfo.city || 'Berlin'}</span>
            <span>•</span>
            <span>Code: {exam.candidateInfo.centerCode || 'A1-BER-1001'}</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs font-black text-orange-600 tracking-wider">GOETHE-ZERTIFIKAT A1</div>
          <div className="text-[11px] font-bold text-neutral-600">START DEUTSCH 1 • TELC A1</div>
          <div className="text-[10px] text-neutral-400 mt-1 font-mono">Modellsatz 2026</div>
        </div>
      </div>

      {/* Toggle Bar for Rich Evidence Key */}
      <div className="no-print mb-6 p-3 bg-slate-100 border border-slate-300 rounded-xl flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <FileSearch className="w-4 h-4 text-orange-600" />
          <span className="font-bold text-neutral-800">
            {lang === 'en' ? 'Evidence & Text Reference Citations (Textbelege)' : 'Textbelege & Lehrer-Begründungen (Rich Teacher Key)'}
          </span>
        </div>
        <button
          onClick={() => setShowDetailedEvidence(!showDetailedEvidence)}
          className="px-3 py-1 bg-white hover:bg-neutral-50 text-neutral-800 border border-neutral-300 font-bold rounded-lg flex items-center gap-1.5 shadow-sm cursor-pointer"
        >
          <span>
            {showDetailedEvidence
              ? (lang === 'en' ? 'Hide Proof Citations' : 'Textbelege einklappen')
              : (lang === 'en' ? 'Show Proof Citations' : 'Textbelege anzeigen')}
          </span>
          {showDetailedEvidence ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* OFFICIAL FILLED-IN SCAN-SHEET (ANTWORTBOGEN MOCK) */}
      <div className="border-2 border-neutral-900 p-5 rounded bg-neutral-50/50 mb-8">
        <div className="flex items-center justify-between border-b border-neutral-300 pb-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-neutral-900 text-white font-mono font-bold text-xs flex items-center justify-center">
              A1-L
            </div>
            <div>
              <div className="text-sm font-black tracking-tight uppercase">Start Deutsch 1 • Zertifikat A1</div>
              <div className="text-xs font-bold text-neutral-500 uppercase">
                {lang === 'en' ? 'Reading • Optical Answer Sheet (Key)' : 'Lesen • Antwortbogen (Muster)'}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono">
            <div>MOD: <span className="border border-neutral-800 px-1 font-bold">A1</span></div>
            <div>{exam.candidateInfo.examType === 'Erwachsene' ? 'A ☒ Erw.' : 'B ☒ Jug.'}</div>
          </div>
        </div>

        {/* 3-Column Scan sheet grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {/* Teil 1 */}
          <div className="border border-neutral-300 p-3 bg-white rounded">
            <div className="font-extrabold text-[11px] bg-neutral-200 px-2 py-0.5 mb-2 uppercase">
              Teil 1 (1–5 • R / F)
            </div>
            <div className="space-y-1.5 pl-1">
              {exam.teil1.items.map(item => (
                <div key={item.id} className="flex items-center justify-between py-0.5 border-b border-neutral-100">
                  <span className="font-bold w-6">{item.number}</span>
                  <div className="flex items-center gap-4 font-mono text-xs">
                    <span className="flex items-center gap-1">
                      <span className={`w-4 h-4 border border-neutral-800 flex items-center justify-center font-bold ${item.correctAnswer === 'Richtig' ? 'bg-neutral-900 text-white' : 'bg-white'}`}>
                        {item.correctAnswer === 'Richtig' ? '☒' : ''}
                      </span>
                      <span className="text-[10px]">R</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <span className={`w-4 h-4 border border-neutral-800 flex items-center justify-center font-bold ${item.correctAnswer === 'Falsch' ? 'bg-neutral-900 text-white' : 'bg-white'}`}>
                        {item.correctAnswer === 'Falsch' ? '☒' : ''}
                      </span>
                      <span className="text-[10px]">F</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Teil 2 */}
          <div className="border border-neutral-300 p-3 bg-white rounded">
            <div className="font-extrabold text-[11px] bg-neutral-200 px-2 py-0.5 mb-2 uppercase">
              Teil 2 (6–10 • a / b)
            </div>
            <div className="space-y-1.5 pl-1">
              {exam.teil2.situations.map(sit => (
                <div key={sit.id} className="flex items-center justify-between py-0.5 border-b border-neutral-100">
                  <span className="font-bold w-6">{sit.number}</span>
                  <div className="flex items-center gap-4 font-mono text-xs">
                    {(['a', 'b'] as const).map(opt => (
                      <span key={opt} className="flex items-center gap-1">
                        <span className={`w-4 h-4 border border-neutral-800 flex items-center justify-center font-bold ${sit.correctAnswer === opt ? 'bg-neutral-900 text-white' : 'bg-white'}`}>
                          {sit.correctAnswer === opt ? '☒' : ''}
                        </span>
                        <span className="text-[10px]">{opt}</span>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Teil 3 */}
          <div className="border border-neutral-300 p-3 bg-white rounded">
            <div className="font-extrabold text-[11px] bg-neutral-200 px-2 py-0.5 mb-2 uppercase">
              Teil 3 (11–15 • R / F)
            </div>
            <div className="space-y-1.5 pl-1">
              {exam.teil3.items.map(item => (
                <div key={item.id} className="flex items-center justify-between py-0.5 border-b border-neutral-100">
                  <span className="font-bold w-6">{item.number}</span>
                  <div className="flex items-center gap-4 font-mono text-xs">
                    <span className="flex items-center gap-1">
                      <span className={`w-4 h-4 border border-neutral-800 flex items-center justify-center font-bold ${item.correctAnswer === 'Richtig' ? 'bg-neutral-900 text-white' : 'bg-white'}`}>
                        {item.correctAnswer === 'Richtig' ? '☒' : ''}
                      </span>
                      <span className="text-[10px]">R</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <span className={`w-4 h-4 border border-neutral-800 flex items-center justify-center font-bold ${item.correctAnswer === 'Falsch' ? 'bg-neutral-900 text-white' : 'bg-white'}`}>
                        {item.correctAnswer === 'Falsch' ? '☒' : ''}
                      </span>
                      <span className="text-[10px]">F</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Scan Sheet Scoring and Signature Block */}
        <div className="mt-6 pt-4 border-t-2 border-neutral-900 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center gap-6">
            <div className="border-2 border-neutral-900 p-2 bg-white text-center">
              <div className="text-[10px] uppercase font-bold text-neutral-500">
                {lang === 'en' ? 'Raw Score (Parts 1–3)' : 'Rohpunkte (Teile 1–3)'}
              </div>
              <div className="text-xl font-black font-mono tabular-nums">15 / 15</div>
            </div>
            <div className="border-2 border-neutral-900 p-2 bg-neutral-900 text-white text-center">
              <div className="text-[10px] uppercase font-bold text-neutral-300">
                {lang === 'en' ? 'Scaled Score (25-pt scale)' : 'Ergebnispunkte (25er-Skala)'}
              </div>
              <div className="text-xl font-black font-mono tabular-nums">25 / 25</div>
            </div>
          </div>
          <div className="flex items-center justify-between text-[10px] font-mono text-neutral-600">
            <div>
              <div className="border-b border-neutral-400 w-28 h-5"></div>
              <span>{lang === 'en' ? 'Examiner 1 Signature' : 'Unterschrift Prüfer 1'}</span>
            </div>
            <div>
              <div className="border-b border-neutral-400 w-28 h-5"></div>
              <span>{lang === 'en' ? 'Examiner 2 Signature' : 'Unterschrift Prüfer 2'}</span>
            </div>
            <div>
              <div className="border-b border-neutral-400 w-20 h-5"></div>
              <span>{lang === 'en' ? 'Date' : 'Datum'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* COMPACT SOLUTIONS SUMMARY TABLE */}
      <div className="mb-8">
        <h2 className="text-sm font-black uppercase tracking-wider text-neutral-900 mb-3 border-b border-neutral-300 pb-1">
          {lang === 'en' ? 'Compact Solutions Key: Questions 1 to 15' : 'Kompakte Lösungen: Aufgaben 1 bis 15'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="border border-neutral-300 p-3 bg-neutral-50 rounded">
            <div className="font-bold text-[11px] text-neutral-700 border-b pb-1 mb-1">Teil 1 (1–5)</div>
            <div className="text-[10px] text-neutral-500">0: {exam.teil1.beispiel.answer}</div>
            {exam.teil1.items.map(i => (
              <div key={i.id} className="flex justify-between py-0.5">
                <span className="font-bold">{i.number}:</span>
                <span className="font-mono font-bold text-neutral-900">{i.correctAnswer}</span>
              </div>
            ))}
          </div>

          <div className="border border-neutral-300 p-3 bg-neutral-50 rounded">
            <div className="font-bold text-[11px] text-neutral-700 border-b pb-1 mb-1">Teil 2 (6–10)</div>
            <div className="text-[10px] text-neutral-500">0: {exam.teil2.beispiel.answer}</div>
            {exam.teil2.situations.map(s => (
              <div key={s.id} className="flex justify-between py-0.5">
                <span className="font-bold">{s.number}:</span>
                <span className="font-mono font-bold text-neutral-900">Option {s.correctAnswer}</span>
              </div>
            ))}
          </div>

          <div className="border border-neutral-300 p-3 bg-neutral-50 rounded">
            <div className="font-bold text-[11px] text-neutral-700 border-b pb-1 mb-1">Teil 3 (11–15)</div>
            <div className="text-[10px] text-neutral-500">0: {exam.teil3.beispiel.answer}</div>
            {exam.teil3.items.map(i => (
              <div key={i.id} className="flex justify-between py-0.5">
                <span className="font-bold">{i.number}:</span>
                <span className="font-mono font-bold text-neutral-900">{i.correctAnswer}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* DETAILED EVIDENCE & TEXTBELEGE SECTION (TEACHER KEY) */}
      {showDetailedEvidence && (
        <div className="mb-8 border border-neutral-300 rounded-xl p-4 bg-neutral-50/70 space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-200 pb-2">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-orange-600" />
              <h3 className="text-xs font-black uppercase tracking-wider text-neutral-900">
                Ausführliche Textbelege & Begründungen (15 Aufgaben)
              </h3>
            </div>
            <span className="text-[10px] font-mono text-neutral-500">
              Prüferkommentar & Zitate
            </span>
          </div>

          <div className="space-y-3 text-xs">
            {/* Teil 1 */}
            <div className="p-3 bg-white rounded border border-neutral-200 space-y-2">
              <span className="font-bold text-[11px] text-neutral-800 uppercase block border-b pb-1">
                Teil 1: Kurze Nachrichten / E-Mails (1–5)
              </span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {exam.teil1.items.map(it => {
                  const ev = getFallbackEvidence(1, it.correctAnswer);
                  return (
                    <div key={it.id} className="p-2 bg-neutral-50 rounded border border-neutral-100 text-[11px]">
                      <div className="flex items-center justify-between font-bold mb-1">
                        <span>Aufgabe {it.number}: <strong className="text-orange-600">{it.correctAnswer}</strong></span>
                        <span className="text-[10px] font-mono text-neutral-500">{it.textReference || ev.textRef}</span>
                      </div>
                      <p className="text-neutral-700 italic">„{it.statement}“</p>
                      <p className="text-neutral-600 text-[10px] mt-1 pt-1 border-t border-neutral-200">
                        {it.justification || ev.explanation}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Teil 2 */}
            <div className="p-3 bg-white rounded border border-neutral-200 space-y-2">
              <span className="font-bold text-[11px] text-neutral-800 uppercase block border-b pb-1">
                Teil 2: Anzeigen & Webseiten (6–10)
              </span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {exam.teil2.situations.map(sit => {
                  const ev = getFallbackEvidence(2, sit.correctAnswer);
                  return (
                    <div key={sit.id} className="p-2 bg-neutral-50 rounded border border-neutral-100 text-[11px]">
                      <div className="flex items-center justify-between font-bold mb-1">
                        <span>Aufgabe {sit.number}: <strong className="text-orange-600">Option [{sit.correctAnswer}]</strong></span>
                        <span className="text-[10px] font-mono text-neutral-500">{sit.textReference || ev.textRef}</span>
                      </div>
                      <p className="text-neutral-800 font-medium">{sit.situation}</p>
                      <p className="text-neutral-600 text-[10px] mt-1 pt-1 border-t border-neutral-200">
                        {sit.justification || ev.explanation}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Teil 3 */}
            <div className="p-3 bg-white rounded border border-neutral-200 space-y-2">
              <span className="font-bold text-[11px] text-neutral-800 uppercase block border-b pb-1">
                Teil 3: Öffentliche Schilder & Hinweise (11–15)
              </span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {exam.teil3.items.map(it => {
                  const ev = getFallbackEvidence(3, it.correctAnswer);
                  return (
                    <div key={it.id} className="p-2 bg-neutral-50 rounded border border-neutral-100 text-[11px]">
                      <div className="flex items-center justify-between font-bold mb-1">
                        <span>Aufgabe {it.number} ({it.locationLabel}): <strong className="text-orange-600">{it.correctAnswer}</strong></span>
                        <span className="text-[10px] font-mono text-neutral-500">{it.textReference || ev.textRef}</span>
                      </div>
                      <p className="text-neutral-700 italic">„{it.statement}“</p>
                      <p className="text-neutral-600 text-[10px] mt-1 pt-1 border-t border-neutral-200">
                        {it.justification || ev.explanation}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* OFFICIAL SCORING CONVERSION TABLE (UMRECHNUNGSTABELLE) */}
      <div className="border border-neutral-400 p-4 rounded bg-white">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-black uppercase tracking-wider text-neutral-900">
            {lang === 'en' ? 'Official Score Conversion Table: Reading A1 (15 Marks → 25 Points)' : 'Offizielle Umrechnungstabelle Modul Lesen A1 (15 Rohpunkte → 25 Punkte)'}
          </h3>
          <span className="text-[11px] font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded border border-orange-200">
            {lang === 'en' ? 'Pass Mark: 15 Points (min. 9 / 15 raw items = 60%)' : 'Bestehensgrenze: 15 Punkte (mind. 9 / 15 Rohpunkte = 60%)'}
          </span>
        </div>
        <div className="overflow-x-auto text-[10px] font-mono tabular-nums">
          <table className="w-full text-center border-collapse border border-neutral-300">
            <tbody>
              <tr className="bg-neutral-100 font-bold border-b border-neutral-300">
                <td className="p-1 border-r border-neutral-300 text-left font-sans">{lang === 'en' ? 'Raw Marks' : 'Rohpunkte'}</td>
                {OFFICIAL_A1_CONVERSION_TABLE.map(r => (
                  <td key={r.raw} className={`p-1 border-r border-neutral-300 ${r.raw === 9 ? 'bg-amber-100 font-extrabold' : ''}`}>{r.raw}</td>
                ))}
              </tr>
              <tr>
                <td className="p-1 border-r border-neutral-300 text-left font-sans font-bold">{lang === 'en' ? 'Scaled Pts' : 'Ergebnispkt'}</td>
                {OFFICIAL_A1_CONVERSION_TABLE.map(r => (
                  <td key={r.raw} className={`p-1 border-r border-neutral-300 ${r.raw === 9 ? 'bg-amber-100 font-extrabold' : ''}`}>{r.scaled}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
