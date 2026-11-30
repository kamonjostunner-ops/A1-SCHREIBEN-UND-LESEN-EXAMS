import React, { useState } from 'react';
import { ExamModel } from '../../types/lesenExam';
import { Language } from '../../utils/lesen/i18n';
import { LineNumberedText } from '../../utils/lesen/lineNumbering';
import { GermanTtsPlayer } from './GermanTtsPlayer';
import {
  Columns,
  BookOpen,
  CheckCircle2,
  FileSearch,
  Eye,
  EyeOff,
} from 'lucide-react';

interface Props {
  exam: ExamModel;
  lang?: Language;
  darkMode?: boolean;
}

export const TeacherSplitPreview: React.FC<Props> = ({
  exam,
  lang = 'de',
}) => {
  const [activeTeil, setActiveTeil] = useState<1 | 2 | 3>(1);
  const [revealSolutions, setRevealSolutions] = useState<boolean>(true);
  const [showEvidence, setShowEvidence] = useState<boolean>(true);

  const { styleConfig } = exam;
  const showLineNumbers = styleConfig.spaceLines?.showLineNumbers ?? true;
  const interval = styleConfig.spaceLines?.lineNumbersInterval || 5;

  return (
    <div className="w-full max-w-6xl mx-auto rounded-2xl border border-slate-700 bg-white text-slate-900 shadow-2xl overflow-hidden font-sans">
      {/* Top Teacher Toolbar */}
      <div className="bg-slate-900 text-white p-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-500 text-slate-950 font-bold">
            <Columns className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400">
                {lang === 'en' ? 'Alternative 2: Teacher Split-Screen' : 'Alternative 2: Lehrer-Korrekturansicht'}
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                Dual-Column Mode
              </span>
            </div>
            <h3 className="text-sm font-bold text-white">
              {exam.title} • {lang === 'en' ? 'Side-by-Side Reading & Evidence Citations' : 'Synoptische Gegenüberstellung von Text & Textbelegen'}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setRevealSolutions(!revealSolutions)}
            className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            {revealSolutions ? <EyeOff className="w-3.5 h-3.5 text-amber-400" /> : <Eye className="w-3.5 h-3.5 text-emerald-400" />}
            <span>{revealSolutions ? (lang === 'en' ? 'Hide Keys' : 'Lösungen verbergen') : (lang === 'en' ? 'Show Keys' : 'Lösungen aufdecken')}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowEvidence(!showEvidence)}
            className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <FileSearch className="w-3.5 h-3.5 text-orange-400" />
            <span>{showEvidence ? (lang === 'en' ? 'Citations On' : 'Textbelege ein') : (lang === 'en' ? 'Citations Off' : 'Textbelege aus')}</span>
          </button>
        </div>
      </div>

      {/* Teil Tabs Navigation */}
      <div className="bg-slate-100 border-b border-slate-300 px-4 py-2 flex items-center gap-2 overflow-x-auto text-xs">
        <span className="text-neutral-500 font-bold uppercase tracking-wider text-[11px] mr-1">
          Prüfungsteil:
        </span>
        {[
          { num: 1 as const, label: 'Teil 1 (E-Mails • 1–5)', points: '5 Pkt.' },
          { num: 2 as const, label: 'Teil 2 (Web/Anzeigen a/b • 6–10)', points: '5 Pkt.' },
          { num: 3 as const, label: 'Teil 3 (Schilder • 11–15)', points: '5 Pkt.' },
        ].map((t) => (
          <button
            key={t.num}
            onClick={() => setActiveTeil(t.num)}
            className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTeil === t.num
                ? 'bg-orange-600 text-white shadow'
                : 'bg-white hover:bg-neutral-50 text-neutral-700 border border-neutral-300'
            }`}
          >
            <span>{t.label}</span>
            <span className={`text-[10px] px-1 rounded ${activeTeil === t.num ? 'bg-orange-700 text-white' : 'bg-neutral-100 text-neutral-500'}`}>
              {t.points}
            </span>
          </button>
        ))}
      </div>

      {/* Split Dual-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[600px]">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-7 p-6 border-b lg:border-b-0 lg:border-r border-slate-300 bg-neutral-50/60 overflow-y-auto max-h-[720px] space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-300 pb-2">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-orange-600" />
              <h4 className="font-black text-xs uppercase tracking-wider text-neutral-800">
                Lesetext &amp; Stimulus (Originaltext)
              </h4>
            </div>
            {activeTeil === 1 && (
              <GermanTtsPlayer
                text={`${exam.teil1.message1.greeting} ${exam.teil1.message1.body} ${exam.teil1.message2.greeting} ${exam.teil1.message2.body}`}
                label="Vorlesen"
              />
            )}
            {activeTeil === 2 && (
              <GermanTtsPlayer
                text={exam.teil2.situations.map((s) => `${s.situation}. Option a: ${s.optionA.title} ${s.optionA.body}. Option b: ${s.optionB.title} ${s.optionB.body}`).join('. ')}
                label="Vorlesen"
              />
            )}
            {activeTeil === 3 && (
              <GermanTtsPlayer
                text={exam.teil3.items.map((i) => `${i.locationLabel}: ${i.signTitle}. ${i.signBody}`).join('. ')}
                label="Vorlesen"
              />
            )}
          </div>

          {/* TEIL 1 STIMULUS */}
          {activeTeil === 1 && (
            <div className="space-y-4">
              {[exam.teil1.message1, exam.teil1.message2].map((msg, idx) => (
                <div key={idx} className="p-3 bg-white rounded-lg border border-neutral-300 shadow-sm text-xs">
                  <div className="text-[11px] font-mono text-neutral-500 pb-1 border-b border-neutral-200 flex justify-between">
                    <span>{msg.label} • Betreff: {msg.subject}</span>
                    <span>{msg.sender} → {msg.recipient}</span>
                  </div>
                  <div className="pt-2 font-bold">{msg.greeting}</div>
                  <LineNumberedText
                    text={msg.body}
                    showLineNumbers={showLineNumbers}
                    interval={interval}
                    className="mt-2 text-xs text-neutral-800"
                  />
                  <div className="pt-2 font-bold whitespace-pre-line">{msg.signoff}</div>
                </div>
              ))}
            </div>
          )}

          {/* TEIL 2 STIMULUS */}
          {activeTeil === 2 && (
            <div className="space-y-3">
              <div className="text-xs font-bold text-neutral-700">
                5 Alltagssituationen mit jeweils zwei Angeboten (Option a vs. Option b):
              </div>
              {exam.teil2.situations.map((sit) => (
                <div key={sit.id} className="p-3 bg-white rounded-lg border border-neutral-300 shadow-sm space-y-2 text-xs">
                  <div className="font-bold text-neutral-900">
                    {sit.number}. {sit.situation}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className={`p-2 rounded border ${revealSolutions && sit.correctAnswer === 'a' ? 'border-emerald-500 bg-emerald-50/60' : 'border-neutral-200 bg-neutral-50'}`}>
                      <div className="text-[10px] font-mono text-neutral-500">a) {sit.optionA.headerOrUrl}</div>
                      <div className="font-bold text-neutral-900">{sit.optionA.title}</div>
                      <p className="text-[11px] text-neutral-700">{sit.optionA.body}</p>
                    </div>
                    <div className={`p-2 rounded border ${revealSolutions && sit.correctAnswer === 'b' ? 'border-emerald-500 bg-emerald-50/60' : 'border-neutral-200 bg-neutral-50'}`}>
                      <div className="text-[10px] font-mono text-neutral-500">b) {sit.optionB.headerOrUrl}</div>
                      <div className="font-bold text-neutral-900">{sit.optionB.title}</div>
                      <p className="text-[11px] text-neutral-700">{sit.optionB.body}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TEIL 3 STIMULUS */}
          {activeTeil === 3 && (
            <div className="space-y-3">
              <div className="text-xs font-bold text-neutral-700">
                5 öffentliche Schilder und Hinweise (Aufgaben 11–15):
              </div>
              {exam.teil3.items.map((item) => (
                <div key={item.id} className="p-3 bg-white rounded-lg border-2 border-neutral-800 shadow-sm text-xs space-y-1">
                  <div className="flex justify-between text-[10px] font-mono text-neutral-500">
                    <span>Aufgabe {item.number}</span>
                    <span>Ort: {item.locationLabel}</span>
                  </div>
                  <div className="font-black uppercase text-neutral-900">{item.signTitle}</div>
                  <p className="whitespace-pre-line text-neutral-800">{item.signBody}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-5 p-6 bg-white overflow-y-auto max-h-[720px] space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-300 pb-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <h4 className="font-black text-xs uppercase tracking-wider text-neutral-800">
                Aufgaben &amp; Prüfer-Textbelege
              </h4>
            </div>
            <span className="text-[11px] font-mono font-bold text-orange-600">
              1 Rohpunkt / Aufgabe
            </span>
          </div>

          {activeTeil === 1 && (
            <div className="space-y-3">
              {exam.teil1.items.map((it) => (
                <div key={it.id} className="p-3 rounded-lg border border-neutral-200 bg-neutral-50/70 space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-full bg-neutral-900 text-white font-mono text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                        {it.number}
                      </span>
                      <span className="font-semibold text-neutral-900 leading-snug">{it.statement}</span>
                    </div>

                    {revealSolutions && (
                      <span
                        className={`px-2 py-0.5 rounded font-mono font-bold text-xs flex-shrink-0 ${
                          it.correctAnswer === 'Richtig'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-amber-100 text-amber-800 border border-amber-300'
                        }`}
                      >
                        {it.correctAnswer}
                      </span>
                    )}
                  </div>

                  {showEvidence && (
                    <div className="p-2 bg-white rounded border border-neutral-200 space-y-0.5 text-[11px]">
                      <div className="flex items-center gap-1 font-bold text-orange-700">
                        <FileSearch className="w-3 h-3" />
                        <span>Textbeleg: {it.textReference || 'Nachricht 1 / 2'}</span>
                      </div>
                      <p className="text-neutral-600 italic">
                        {it.justification || (it.correctAnswer === 'Richtig' ? 'Wird im Text genauso geschildert.' : 'Widerspricht den Angaben im Text.')}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {activeTeil === 2 && (
            <div className="space-y-3">
              {exam.teil2.situations.map((sit) => (
                <div key={sit.id} className="p-3 rounded-lg border border-neutral-200 bg-neutral-50/70 space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-full bg-neutral-900 text-white font-mono text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                        {sit.number}
                      </span>
                      <span className="font-semibold text-neutral-900 leading-snug">{sit.situation}</span>
                    </div>
                    {revealSolutions && (
                      <span className="px-2 py-0.5 rounded font-mono font-black text-xs bg-orange-100 text-orange-800 border border-orange-300 flex-shrink-0">
                        Option [{sit.correctAnswer}]
                      </span>
                    )}
                  </div>

                  {showEvidence && (
                    <div className="p-2 bg-white rounded border border-neutral-200 space-y-0.5 text-[11px] ml-7">
                      <div className="flex items-center gap-1 font-bold text-orange-700">
                        <FileSearch className="w-3 h-3" />
                        <span>Beleg: {sit.textReference || `Option ${sit.correctAnswer}`}</span>
                      </div>
                      <p className="text-neutral-600 italic">
                        {sit.justification || `Option [${sit.correctAnswer}] erfüllt alle Anforderungen der Situation.`}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {activeTeil === 3 && (
            <div className="space-y-3">
              {exam.teil3.items.map((it) => (
                <div key={it.id} className="p-3 rounded-lg border border-neutral-200 bg-neutral-50/70 space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-full bg-neutral-900 text-white font-mono text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                        {it.number}
                      </span>
                      <span className="font-semibold text-neutral-900 leading-snug">{it.statement}</span>
                    </div>

                    {revealSolutions && (
                      <span
                        className={`px-2 py-0.5 rounded font-mono font-bold text-xs flex-shrink-0 ${
                          it.correctAnswer === 'Richtig'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-amber-100 text-amber-800 border border-amber-300'
                        }`}
                      >
                        {it.correctAnswer}
                      </span>
                    )}
                  </div>

                  {showEvidence && (
                    <div className="p-2 bg-white rounded border border-neutral-200 space-y-0.5 text-[11px] ml-7">
                      <div className="flex items-center gap-1 font-bold text-orange-700">
                        <FileSearch className="w-3 h-3" />
                        <span>Textbeleg: {it.textReference || it.locationLabel}</span>
                      </div>
                      <p className="text-neutral-600 italic">
                        {it.justification || (it.correctAnswer === 'Richtig' ? 'Information steht direkt auf dem Schild.' : 'Schild weist auf das Gegenteil hin.')}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
