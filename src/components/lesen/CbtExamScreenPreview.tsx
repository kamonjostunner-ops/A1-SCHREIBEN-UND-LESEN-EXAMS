import React, { useState, useEffect } from 'react';
import { ExamModel } from '../../types/lesenExam';
import { Language } from '../../utils/lesen/i18n';
import { GermanTtsPlayer } from './GermanTtsPlayer';
import {
  Clock,
  Play,
  Pause,
  Bookmark,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface Props {
  exam: ExamModel;
  lang?: Language;
}

export const CbtExamScreenPreview: React.FC<Props> = ({ exam, lang = 'de' }) => {
  const [activeItemIndex, setActiveItemIndex] = useState<number>(1); // 1 to 15
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [flaggedItems, setFlaggedItems] = useState<Record<number, boolean>>({});
  const [fontSizeOffset, setFontSizeOffset] = useState<number>(0); // -1, 0, +1
  const [secondsRemaining, setSecondsRemaining] = useState<number>(25 * 60); // 25 min A1 Lesen
  const [timerRunning, setTimerRunning] = useState<boolean>(true);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (timerRunning && secondsRemaining > 0) {
      interval = setInterval(() => {
        setSecondsRemaining((s) => Math.max(0, s - 1));
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerRunning, secondsRemaining]);

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleSelectAnswer = (itemNum: number, answerVal: string) => {
    setUserAnswers((prev) => ({
      ...prev,
      [itemNum]: answerVal,
    }));
  };

  const toggleFlag = (itemNum: number) => {
    setFlaggedItems((prev) => ({
      ...prev,
      [itemNum]: !prev[itemNum],
    }));
  };

  // A1 Lesen Structure:
  // 1-5  -> Teil 1 (2 short messages/notes -> Richtig / Falsch)
  // 6-10 -> Teil 2 (5 situations matching Option a vs Option b)
  // 11-15 -> Teil 3 (5 public signs/notices -> Richtig / Falsch)
  const currentTeil: 1 | 2 | 3 =
    activeItemIndex <= 5 ? 1 : activeItemIndex <= 10 ? 2 : 3;

  const answeredCount = Object.keys(userAnswers).length;

  const baseFontClass =
    fontSizeOffset === 1
      ? 'text-sm leading-relaxed'
      : fontSizeOffset === -1
      ? 'text-[11px] leading-normal'
      : 'text-xs leading-relaxed';

  const activeT2Situation =
    currentTeil === 2 ? exam.teil2.situations.find((s) => s.number === activeItemIndex) : undefined;
  const activeT3Sign =
    currentTeil === 3 ? exam.teil3.items.find((i) => i.number === activeItemIndex) : undefined;

  return (
    <div className="w-full max-w-6xl mx-auto rounded-2xl border-2 border-slate-700 bg-slate-900 text-slate-100 shadow-2xl overflow-hidden font-sans flex flex-col min-h-[640px]">
      {/* 1. Official A1 CBT Top Status Bar */}
      <div className="bg-[#1e293b] border-b border-slate-700 px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs select-none">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-orange-600 text-white font-black font-mono flex items-center justify-center text-xs">
              A1
            </span>
            <div>
              <span className="font-bold text-white uppercase tracking-wider block text-[11px]">
                Goethe-Zertifikat A1 • Modul LESEN (CBT)
              </span>
              <span className="text-[10px] text-slate-400">
                {lang === 'en' ? 'Exam Set' : 'Prüfungssatz'} #{String(exam.examNumber).padStart(2, '0')}: {exam.title}
              </span>
            </div>
          </div>
        </div>

        {/* Timer */}
        <div className="flex items-center gap-2 bg-slate-950/70 border border-slate-700/80 px-3 py-1.5 rounded-xl font-mono tabular-nums">
          <Clock className="w-4 h-4 text-amber-400" />
          <span className="text-slate-400 text-[11px]">{lang === 'en' ? 'Remaining:' : 'Verbleibend:'}</span>
          <span
            className={`font-black text-sm ${
              secondsRemaining < 300 ? 'text-rose-400 animate-pulse' : 'text-emerald-400'
            }`}
          >
            {formatTimer(secondsRemaining)}
          </span>
          <button
            type="button"
            onClick={() => setTimerRunning(!timerRunning)}
            className="p-1 hover:bg-slate-800 text-slate-300 rounded cursor-pointer"
            title={timerRunning ? 'Pause' : 'Resume'}
          >
            {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 text-emerald-400 fill-current" />}
          </button>
        </div>

        {/* Right: Candidate ID & Font Resizer */}
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <span className="font-semibold text-slate-200 block text-[11px]">Mustermann, Anna</span>
            <span className="text-[10px] font-mono text-slate-400">PTN: 00482910</span>
          </div>

          <div className="flex items-center gap-1 bg-slate-800 border border-slate-700 rounded-lg p-1">
            <button
              type="button"
              onClick={() => setFontSizeOffset((o) => Math.max(-1, o - 1))}
              className={`px-1.5 py-0.5 rounded font-bold text-[10px] cursor-pointer ${
                fontSizeOffset === -1 ? 'bg-orange-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              A-
            </button>
            <button
              type="button"
              onClick={() => setFontSizeOffset(0)}
              className={`px-1.5 py-0.5 rounded font-bold text-[10px] cursor-pointer ${
                fontSizeOffset === 0 ? 'bg-orange-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              A
            </button>
            <button
              type="button"
              onClick={() => setFontSizeOffset((o) => Math.min(1, o + 1))}
              className={`px-1.5 py-0.5 rounded font-bold text-[10px] cursor-pointer ${
                fontSizeOffset === 1 ? 'bg-orange-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              A+
            </button>
          </div>
        </div>
      </div>

      {/* 2. Main Split Arena */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-800 bg-slate-950 overflow-hidden">
        {/* LEFT PANE: Reading Stimulus */}
        <div className="p-6 overflow-y-auto max-h-[540px] space-y-4 bg-slate-900/60">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400">
              {currentTeil === 1 && 'Teil 1 • Kurze Nachrichten (1–5)'}
              {currentTeil === 2 && 'Teil 2 • Anzeigen & Webseiten (6–10)'}
              {currentTeil === 3 && 'Teil 3 • Schilder & Hinweise (11–15)'}
            </span>
            {currentTeil === 1 && (
              <GermanTtsPlayer
                text={`${exam.teil1.message1.body} ${exam.teil1.message2.body}`}
                label="Audio"
              />
            )}
            {currentTeil === 3 && activeT3Sign && (
              <GermanTtsPlayer text={`${activeT3Sign.signTitle}. ${activeT3Sign.signBody}`} label="Audio" />
            )}
          </div>

          <div className={baseFontClass}>
            {currentTeil === 1 && (
              <div className="space-y-4">
                {[exam.teil1.message1, exam.teil1.message2].map((msg, idx) => (
                  <div key={idx} className="bg-slate-850 p-4 rounded-xl border border-slate-750 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pb-1 border-b border-slate-750">
                      <span className="font-bold text-amber-400">{msg.label}</span>
                      <span>{msg.subject}</span>
                    </div>
                    <div className="font-bold text-white">{msg.greeting}</div>
                    <p className="text-slate-200 leading-relaxed whitespace-pre-line">{msg.body}</p>
                    <div className="pt-1 font-bold text-white whitespace-pre-line">{msg.signoff}</div>
                  </div>
                ))}
              </div>
            )}

            {currentTeil === 2 && activeT2Situation && (
              <div className="space-y-3">
                <p className="text-xs text-slate-400">{exam.teil2.instruction}</p>
                {(['a', 'b'] as const).map((opt) => {
                  const box = opt === 'a' ? activeT2Situation.optionA : activeT2Situation.optionB;
                  return (
                    <div key={opt} className="p-4 rounded-xl bg-slate-850 border border-slate-750 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="px-2 py-0.5 rounded bg-orange-600 text-white font-mono font-bold text-xs uppercase">
                          {opt}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">{box.headerOrUrl}</span>
                      </div>
                      <h4 className="text-sm font-black text-white">{box.title}</h4>
                      <p className="text-slate-200 leading-relaxed">{box.body}</p>
                      {box.contactOrNote && (
                        <div className="text-[11px] font-mono text-slate-400 pt-1">{box.contactOrNote}</div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {currentTeil === 3 && activeT3Sign && (
              <div className="bg-slate-850 p-5 rounded-xl border-2 border-slate-700 space-y-2">
                <div className="text-[11px] font-mono uppercase text-amber-400 font-bold">
                  {activeT3Sign.locationLabel}
                </div>
                <h4 className="text-base font-black text-white">{activeT3Sign.signTitle}</h4>
                <p className="text-slate-200 leading-relaxed whitespace-pre-line">{activeT3Sign.signBody}</p>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANE: Question Card */}
        <div className="p-6 flex flex-col justify-between overflow-y-auto max-h-[540px] bg-slate-900">
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-orange-600 text-white font-mono font-black flex items-center justify-center text-sm shadow">
                  {activeItemIndex}
                </span>
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider tabular-nums">
                  {lang === 'en' ? `Item ${activeItemIndex} of 15` : `Aufgabe ${activeItemIndex} von 15`}
                </span>
              </div>

              <button
                type="button"
                onClick={() => toggleFlag(activeItemIndex)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  flaggedItems[activeItemIndex]
                    ? 'bg-amber-500 text-slate-950 font-bold shadow'
                    : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5 fill-current" />
                <span>{flaggedItems[activeItemIndex] ? 'Markiert' : 'Merken'}</span>
              </button>
            </div>

            {currentTeil === 1 && (() => {
              const item = exam.teil1.items.find((i) => i.number === activeItemIndex);
              if (!item) return null;
              const selectedAns = userAnswers[activeItemIndex];
              return (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-slate-850 border border-slate-750">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Aussage:</span>
                    <p className="text-sm font-semibold text-white leading-relaxed">{item.statement}</p>
                  </div>
                  <div className="space-y-2">
                    {(['Richtig', 'Falsch'] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleSelectAnswer(activeItemIndex, opt)}
                        className={`w-full p-3.5 rounded-xl border flex items-center gap-3 cursor-pointer transition-all text-left ${
                          selectedAns === opt
                            ? 'bg-orange-600/20 border-orange-500 text-white ring-1 ring-orange-500 shadow-md'
                            : 'bg-slate-850 border-slate-750 text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        <span className="font-bold text-sm">{opt}</span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}

            {currentTeil === 2 && activeT2Situation && (() => {
              const selectedAns = userAnswers[activeItemIndex];
              return (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-slate-850 border border-slate-750">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Situation:</span>
                    <p className="text-sm font-semibold text-white leading-relaxed">{activeT2Situation.situation}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {(['a', 'b'] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleSelectAnswer(activeItemIndex, opt)}
                        className={`p-3.5 rounded-xl border font-bold text-sm uppercase cursor-pointer transition-all ${
                          selectedAns === opt
                            ? 'bg-orange-600 border-orange-500 text-white shadow'
                            : 'bg-slate-850 border-slate-750 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        Option {opt.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}

            {currentTeil === 3 && activeT3Sign && (() => {
              const selectedAns = userAnswers[activeItemIndex];
              return (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-slate-850 border border-slate-750">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Aussage:</span>
                    <p className="text-sm font-semibold text-white leading-relaxed">{activeT3Sign.statement}</p>
                  </div>
                  <div className="space-y-2">
                    {(['Richtig', 'Falsch'] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleSelectAnswer(activeItemIndex, opt)}
                        className={`w-full p-3.5 rounded-xl border flex items-center gap-3 cursor-pointer transition-all text-left ${
                          selectedAns === opt
                            ? 'bg-orange-600/20 border-orange-500 text-white ring-1 ring-orange-500 shadow-md'
                            : 'bg-slate-850 border-slate-750 text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        <span className="font-bold text-sm">{opt}</span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Prev / Next */}
          <div className="pt-6 border-t border-slate-800 flex items-center justify-between mt-6">
            <button
              type="button"
              disabled={activeItemIndex <= 1}
              onClick={() => setActiveItemIndex((i) => Math.max(1, i - 1))}
              className="px-4 py-2 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-30 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Zurück</span>
            </button>

            <span className="text-xs text-slate-400 font-mono tabular-nums">
              Beantwortet: <strong className="text-emerald-400">{answeredCount}</strong> / 15
            </span>

            <button
              type="button"
              disabled={activeItemIndex >= 15}
              onClick={() => setActiveItemIndex((i) => Math.min(15, i + 1))}
              className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-30 cursor-pointer shadow"
            >
              <span>Weiter</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 3. Bottom 15-Item Navigation Dock */}
      <div className="bg-slate-900 border-t border-slate-800 p-4 space-y-2 select-none">
        <div className="flex flex-wrap items-center gap-1.5">
          {Array.from({ length: 15 }).map((_, idx) => {
            const num = idx + 1;
            const isCurrent = activeItemIndex === num;
            const isAnswered = !!userAnswers[num];
            const isFlagged = !!flaggedItems[num];

            return (
              <button
                key={num}
                type="button"
                onClick={() => setActiveItemIndex(num)}
                className={`w-7 h-7 rounded-lg font-mono font-bold text-xs flex items-center justify-center transition-all cursor-pointer relative ${
                  isCurrent
                    ? 'bg-orange-600 text-white ring-2 ring-orange-400 shadow-lg scale-105 z-10'
                    : isFlagged
                    ? 'bg-amber-500 text-slate-950 font-black'
                    : isAnswered
                    ? 'bg-emerald-700/80 text-white border border-emerald-500'
                    : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'
                }`}
              >
                {num}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
