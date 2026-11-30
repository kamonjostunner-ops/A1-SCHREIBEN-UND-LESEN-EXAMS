import React, { useState } from 'react';
import { ExamModel } from '../../../types/lesenExam';
import { Language } from '../../../utils/lesen/i18n';
import { LineNumberedText } from '../../../utils/lesen/lineNumbering';
import { GermanTtsPlayer } from '../GermanTtsPlayer';
import {
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Bookmark,
  Layers,
} from 'lucide-react';

interface Props {
  exam: ExamModel;
  lang?: Language;
}

export const SplitScreenPreview: React.FC<Props> = ({ exam, lang = 'de' }) => {
  const [activeTeil, setActiveTeil] = useState<1 | 2 | 3>(1);
  const [showAnswers, setShowAnswers] = useState<boolean>(true);
  const [showEvidence, setShowEvidence] = useState<boolean>(true);
  const [showLineNumbers, setShowLineNumbers] = useState<boolean>(true);

  const isEn = lang === 'en';

  const teilTitles = {
    1: isEn ? 'Part 1: 2 Short Messages (Items 1–5)' : 'Teil 1: 2 Kurze Nachrichten (Aufgaben 1–5)',
    2: isEn ? 'Part 2: Situations & Ads a/b (Items 6–10)' : 'Teil 2: Situationen & Anzeigen a/b (Aufgaben 6–10)',
    3: isEn ? 'Part 3: Public Signs & Notices (Items 11–15)' : 'Teil 3: Schilder & Hinweise (Aufgaben 11–15)',
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-4">
      {/* Top Toolbar */}
      <div className="bg-slate-900 border border-slate-700/80 rounded-xl p-4 shadow-lg flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-lg border border-indigo-500/30">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              {isEn ? 'Teacher Split-Screen Studio (Synchronized Text & Citations)' : 'Dozenten Split-Screen Lektor (Zweispaltiger Text- & Belegmodus)'}
              <span className="text-[10px] px-2 py-0.5 bg-indigo-950 text-indigo-300 border border-indigo-700 rounded-full font-semibold">
                Alternative 2
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              {isEn
                ? 'Side-by-side synchronized view: Reading stimulus with line numbers on the left, A1 tasks with solutions & citations on the right.'
                : 'Synchrone Ansicht: A1-Lesetext mit Zeilennummern links, Aufgaben mit Musterlösung und Belegnachweis rechts.'}
            </p>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-2 text-xs">
          <button
            onClick={() => setShowAnswers(!showAnswers)}
            className={`px-3 py-1.5 rounded-lg border flex items-center gap-1.5 transition-colors cursor-pointer ${
              showAnswers
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 font-semibold'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
            }`}
          >
            {showAnswers ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>
              {showAnswers
                ? (isEn ? 'Solutions Shown' : 'Lösungen eingeblendet')
                : (isEn ? 'Solutions Hidden (Student Mode)' : 'Lösungen ausgeblendet (Schüler)')}
            </span>
          </button>

          <button
            onClick={() => setShowEvidence(!showEvidence)}
            disabled={!showAnswers}
            className={`px-3 py-1.5 rounded-lg border flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 ${
              showEvidence && showAnswers
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 font-semibold'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>{isEn ? 'Text Citations (Proof)' : 'Textbelege (Zitate)'}</span>
          </button>

          <button
            onClick={() => setShowLineNumbers(!showLineNumbers)}
            className={`px-3 py-1.5 rounded-lg border flex items-center gap-1.5 transition-colors cursor-pointer ${
              showLineNumbers
                ? 'bg-blue-500/20 text-blue-300 border-blue-500/50 font-semibold'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
            }`}
          >
            <span>{isEn ? 'Line Numbers (L. 5, 10...)' : 'Zeilennummer (Z. 5, 10...)'}</span>
          </button>
        </div>
      </div>

      {/* Teil Tabs Navigation */}
      <div className="flex items-center gap-1.5 bg-slate-800/90 p-1.5 rounded-xl border border-slate-700 overflow-x-auto">
        {([1, 2, 3] as const).map((teilNum) => (
          <button
            key={teilNum}
            onClick={() => setActiveTeil(teilNum)}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-2 ${
              activeTeil === teilNum
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-300 hover:bg-slate-700/60 hover:text-white'
            }`}
          >
            <span>{isEn ? `Part ${teilNum}` : `Teil ${teilNum}`}</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded ${
                activeTeil === teilNum ? 'bg-indigo-800 text-indigo-100' : 'bg-slate-700 text-slate-400'
              }`}
            >
              {isEn ? '5 Marks' : '5 Pkt'}
            </span>
          </button>
        ))}
      </div>

      {/* Two-Column Split Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-7 bg-white rounded-xl shadow-md border border-neutral-300 overflow-hidden text-neutral-900">
          <div className="bg-neutral-100 border-b border-neutral-300 px-5 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-600" />
              <h4 className="text-xs font-black uppercase tracking-wider text-neutral-800">
                {isEn ? 'Reading Stimulus / German Source Text' : 'Lesetext / Ausgangsmaterial'}
              </h4>
            </div>
            {activeTeil === 1 && (
              <GermanTtsPlayer
                text={`${exam.teil1.message1.greeting} ${exam.teil1.message1.body} ${exam.teil1.message2.greeting} ${exam.teil1.message2.body}`}
                label={isEn ? 'Read aloud' : 'Vorlesen'}
              />
            )}
            {activeTeil === 2 && (
              <GermanTtsPlayer
                text={exam.teil2.situations.map((s) => `${s.situation}. Option a: ${s.optionA.title}. ${s.optionA.body}. Option b: ${s.optionB.title}. ${s.optionB.body}`).join('\n')}
                label={isEn ? 'Read aloud' : 'Vorlesen'}
              />
            )}
            {activeTeil === 3 && (
              <GermanTtsPlayer
                text={exam.teil3.items.map((i) => `${i.locationLabel}: ${i.signTitle}. ${i.signBody}`).join('\n')}
                label={isEn ? 'Read aloud' : 'Vorlesen'}
              />
            )}
          </div>

          <div className="p-6 space-y-4">
            {activeTeil === 1 && (
              <div className="space-y-4">
                <div className="border border-neutral-200 bg-neutral-50/70 p-3 rounded-lg text-xs space-y-1">
                  <div className="font-semibold text-neutral-600">{isEn ? 'Instructions:' : 'Arbeitsanweisung:'}</div>
                  <div className="text-neutral-800 italic">{exam.teil1.instruction}</div>
                </div>

                {[exam.teil1.message1, exam.teil1.message2].map((msg, idx) => (
                  <div key={idx} className="border border-neutral-300 rounded-lg p-5 bg-white space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono text-neutral-500 border-b pb-1.5">
                      <span className="font-bold text-neutral-800">{msg.label}</span>
                      <span>{msg.sender} → {msg.recipient}</span>
                    </div>
                    <div className="font-bold text-neutral-900 text-sm">{msg.greeting}</div>
                    {showLineNumbers ? (
                      <LineNumberedText
                        text={msg.body}
                        interval={5}
                        className="text-sm leading-relaxed text-neutral-800"
                      />
                    ) : (
                      msg.body.split('\n\n').map((p, pIdx) => (
                        <p key={pIdx} className="text-sm leading-relaxed text-neutral-800 text-justify">
                          {p}
                        </p>
                      ))
                    )}
                    <div className="font-semibold text-neutral-800 text-sm pt-1 whitespace-pre-line">{msg.signoff}</div>
                  </div>
                ))}
              </div>
            )}

            {activeTeil === 2 && (
              <div className="space-y-4">
                <div className="border border-neutral-200 bg-neutral-50/70 p-3 rounded-lg text-xs space-y-1">
                  <div className="font-semibold text-neutral-600">{isEn ? 'Instructions:' : 'Arbeitsanweisung:'}</div>
                  <div className="text-neutral-800 italic">{exam.teil2.instruction}</div>
                </div>

                {exam.teil2.situations.map((sit) => (
                  <div key={sit.id} className="border border-neutral-300 rounded-lg p-4 bg-white space-y-2.5">
                    <div className="font-bold text-xs text-neutral-900">
                      {sit.number}. {sit.situation}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <div className={`p-3 rounded-lg border ${showAnswers && sit.correctAnswer === 'a' ? 'border-emerald-500 bg-emerald-50/50' : 'border-neutral-200 bg-neutral-50'}`}>
                        <div className="font-mono text-[10px] text-neutral-500 mb-1">a) {sit.optionA.headerOrUrl}</div>
                        <div className="font-bold text-neutral-900">{sit.optionA.title}</div>
                        <p className="text-neutral-700 mt-1">{sit.optionA.body}</p>
                      </div>
                      <div className={`p-3 rounded-lg border ${showAnswers && sit.correctAnswer === 'b' ? 'border-emerald-500 bg-emerald-50/50' : 'border-neutral-200 bg-neutral-50'}`}>
                        <div className="font-mono text-[10px] text-neutral-500 mb-1">b) {sit.optionB.headerOrUrl}</div>
                        <div className="font-bold text-neutral-900">{sit.optionB.title}</div>
                        <p className="text-neutral-700 mt-1">{sit.optionB.body}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTeil === 3 && (
              <div className="space-y-4">
                <div className="border border-neutral-200 bg-neutral-50/70 p-3 rounded-lg text-xs space-y-1">
                  <div className="font-semibold text-neutral-600">{isEn ? 'Public Signs & Notices:' : 'Schilder & Hinweise:'}</div>
                  <div className="text-neutral-800 italic">{exam.teil3.instruction}</div>
                </div>

                <div className="space-y-3">
                  {exam.teil3.items.map((item) => (
                    <div key={item.id} className="border-2 border-neutral-800 rounded-lg p-4 bg-white space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-mono text-neutral-500">
                        <span>{isEn ? `Item ${item.number}` : `Aufgabe ${item.number}`}</span>
                        <span>{item.locationLabel}</span>
                      </div>
                      <div className="font-black text-sm uppercase text-neutral-900">{item.signTitle}</div>
                      <p className="text-xs text-neutral-800 whitespace-pre-line">{item.signBody}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-700 rounded-xl shadow-md p-5 text-slate-100 space-y-4">
          <div className="border-b border-slate-700 pb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                {isEn ? 'Questions, Solutions & Proof Citations' : 'Aufgaben, Lösungen & Belege'}
              </h4>
            </div>
            <span className="text-[11px] font-mono bg-slate-800 text-slate-400 px-2 py-0.5 rounded border border-slate-700">
              {teilTitles[activeTeil].split(':')[0]}
            </span>
          </div>

          {activeTeil === 1 && (
            <div className="space-y-3.5">
              <div className="p-3 rounded-lg bg-slate-800/80 border border-slate-700 text-xs space-y-1">
                <div className="flex items-center justify-between text-slate-400 font-mono text-[10px]">
                  <span>{isEn ? 'Worked Example 0' : 'Beispiel 0'}</span>
                  <span className="text-amber-400 font-bold">{exam.teil1.beispiel.answer}</span>
                </div>
                <div className="text-slate-200">{exam.teil1.beispiel.statement}</div>
              </div>

              {exam.teil1.items.map((item) => (
                <div key={item.id} className="p-3.5 rounded-lg bg-slate-800/90 border border-slate-700 space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono font-bold text-amber-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-700">
                      {item.number}
                    </span>
                    <span className="flex-1 text-slate-200 font-medium leading-snug">{item.statement}</span>
                    {showAnswers && (
                      <span
                        className={`px-2 py-0.5 rounded font-black text-xs uppercase ${
                          item.correctAnswer === 'Richtig'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                        }`}
                      >
                        {item.correctAnswer}
                      </span>
                    )}
                  </div>
                  {showAnswers && showEvidence && (item.textReference || item.justification) && (
                    <div className="bg-slate-950/80 rounded p-2.5 border border-slate-700/60 text-[11px] space-y-1">
                      {item.textReference && (
                        <div className="text-amber-300/90 font-mono flex items-center gap-1.5">
                          <Bookmark className="w-3 h-3 text-amber-400" />
                          <span>{isEn ? 'Proof Citation:' : 'Beleg:'} {item.textReference}</span>
                        </div>
                      )}
                      {item.justification && <div className="text-slate-300 italic">{item.justification}</div>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {activeTeil === 2 && (
            <div className="space-y-3.5">
              <div className="p-3 rounded-lg bg-slate-800/80 border border-slate-700 text-xs space-y-1">
                <div className="flex items-center justify-between text-slate-400 font-mono text-[10px]">
                  <span>{isEn ? 'Worked Example 0' : 'Beispiel 0'}</span>
                  <span className="text-amber-400 font-bold">Option {exam.teil2.beispiel.answer}</span>
                </div>
                <div className="text-slate-200">{exam.teil2.beispiel.situation}</div>
              </div>

              {exam.teil2.situations.map((sit) => (
                <div key={sit.id} className="p-3.5 rounded-lg bg-slate-800/90 border border-slate-700 space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono font-bold text-amber-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-700">
                      {sit.number}
                    </span>
                    <span className="flex-1 text-slate-200 leading-snug">{sit.situation}</span>
                    {showAnswers && (
                      <span className="font-mono font-black px-2.5 py-0.5 rounded text-xs bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        Option [{sit.correctAnswer}]
                      </span>
                    )}
                  </div>
                  {showAnswers && showEvidence && (sit.textReference || sit.justification) && (
                    <div className="bg-slate-950/80 rounded p-2.5 border border-slate-700/60 text-[11px] space-y-1">
                      {sit.textReference && (
                        <div className="text-amber-300/90 font-mono">{isEn ? 'Proof Citation:' : 'Beleg:'} {sit.textReference}</div>
                      )}
                      {sit.justification && <div className="text-slate-300 italic">{sit.justification}</div>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {activeTeil === 3 && (
            <div className="space-y-3.5">
              <div className="p-3 rounded-lg bg-slate-800/80 border border-slate-700 text-xs space-y-1">
                <div className="flex items-center justify-between text-slate-400 font-mono text-[10px]">
                  <span>{isEn ? 'Worked Example 0' : 'Beispiel 0'}</span>
                  <span className="text-amber-400 font-bold">{exam.teil3.beispiel.answer}</span>
                </div>
                <div className="text-slate-200">{exam.teil3.beispiel.statement}</div>
              </div>

              {exam.teil3.items.map((item) => (
                <div key={item.id} className="p-3.5 rounded-lg bg-slate-800/90 border border-slate-700 space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono font-bold text-amber-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-700">
                      {item.number}
                    </span>
                    <span className="flex-1 text-slate-200 font-medium leading-snug">{item.statement}</span>
                    {showAnswers && (
                      <span
                        className={`px-2 py-0.5 rounded font-black text-xs uppercase ${
                          item.correctAnswer === 'Richtig'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                        }`}
                      >
                        {item.correctAnswer}
                      </span>
                    )}
                  </div>
                  {showAnswers && showEvidence && (item.textReference || item.justification) && (
                    <div className="bg-slate-950/80 rounded p-2.5 border border-slate-700/60 text-[11px] space-y-1">
                      {item.textReference && (
                        <div className="text-amber-300/90 font-mono">{isEn ? 'Proof Citation:' : 'Beleg:'} {item.textReference}</div>
                      )}
                      {item.justification && <div className="text-slate-300 italic">{item.justification}</div>}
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
