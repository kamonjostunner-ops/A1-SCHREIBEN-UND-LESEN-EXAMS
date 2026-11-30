import React, { useState, useEffect } from 'react';
import { ExamModel } from '../../../types/lesenExam';
import { Language } from '../../../utils/lesen/i18n';
import {
  Monitor,
  Clock,
  Flag,
  ZoomIn,
  ZoomOut,
  Highlighter,
  Sun,
  Moon,
  Contrast,
} from 'lucide-react';

interface Props {
  exam: ExamModel;
  lang?: Language;
}

export const DigitalExamPreview: React.FC<Props> = ({ exam, lang = 'de' }) => {
  const [activeTeil, setActiveTeil] = useState<1 | 2 | 3>(1);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [flaggedItems, setFlaggedItems] = useState<Record<number, boolean>>({});
  const [timeLeft, setTimeLeft] = useState<number>(25 * 60); // 25 minutes
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(true);
  const [fontSizeOffset, setFontSizeOffset] = useState<number>(0);
  const [digitalTheme, setDigitalTheme] = useState<'light' | 'dark' | 'high-contrast'>('light');
  const [highlighterActive, setHighlighterActive] = useState<boolean>(false);

  const isEn = lang === 'en';

  useEffect(() => {
    if (!isTimerRunning) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const answeredCount = Object.keys(userAnswers).length;

  const handleSelectAnswer = (itemNumber: number, answer: string) => {
    setUserAnswers((prev) => ({
      ...prev,
      [itemNumber]: answer,
    }));
  };

  const toggleFlag = (itemNumber: number) => {
    setFlaggedItems((prev) => ({
      ...prev,
      [itemNumber]: !prev[itemNumber],
    }));
  };

  const getItemTeil = (itemNum: number): 1 | 2 | 3 => {
    if (itemNum <= 5) return 1;
    if (itemNum <= 10) return 2;
    return 3;
  };

  const themeClasses = {
    light: 'bg-slate-100 text-slate-900 border-slate-300',
    dark: 'bg-slate-950 text-slate-100 border-slate-800',
    'high-contrast': 'bg-black text-yellow-300 border-yellow-500',
  }[digitalTheme];

  const contentBgClass = {
    light: 'bg-white text-slate-900 border-slate-200 shadow-sm',
    dark: 'bg-slate-900 text-slate-100 border-slate-800 shadow-sm',
    'high-contrast': 'bg-black text-yellow-300 border-yellow-500',
  }[digitalTheme];

  return (
    <div className={`w-full max-w-6xl mx-auto rounded-xl border shadow-2xl overflow-hidden transition-colors ${themeClasses}`}>
      {/* DIGITAL EXAM TERMINAL TOP BAR */}
      <header className="px-5 py-3 border-b flex flex-wrap items-center justify-between gap-3 bg-slate-900 text-white">
        <div className="flex items-center gap-3">
          <div className="p-1.5 bg-sky-500/20 text-sky-400 rounded-lg border border-sky-500/30">
            <Monitor className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-sm tracking-wide">
                GOETHE-ZERTIFIKAT A1 DIGITAL
              </span>
              <span className="text-[10px] px-2 py-0.5 bg-sky-950 text-sky-300 border border-sky-700 rounded-full font-bold">
                Alternative 3
              </span>
            </div>
            <div className="text-[11px] text-slate-400">
              {isEn ? 'Candidate Terminal' : 'Kandidaten-Terminal'} • {isEn ? `Set #${String(exam.examNumber).padStart(2, '0')}` : `Satz #${String(exam.examNumber).padStart(2, '0')}`} • {isEn ? 'Module READING (25 Min.)' : 'Modul LESEN (25 Min.)'}
            </div>
          </div>
        </div>

        {/* Center: Live Exam Timer */}
        <div className="flex items-center gap-3 bg-slate-950/80 px-3 py-1.5 rounded-lg border border-slate-800">
          <Clock className={`w-4 h-4 ${timeLeft < 300 ? 'text-rose-400 animate-pulse' : 'text-amber-400'}`} />
          <div className="text-right">
            <div className="text-[10px] uppercase font-bold text-slate-400">
              {isEn ? 'Time Remaining' : 'Verbleibende Zeit'}
            </div>
            <div className={`font-mono text-base font-black tabular-nums ${timeLeft < 300 ? 'text-rose-400' : 'text-white'}`}>
              {formatTimer(timeLeft)}
            </div>
          </div>
          <button
            onClick={() => setIsTimerRunning(!isTimerRunning)}
            className="text-[10px] px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 ml-1 cursor-pointer"
          >
            {isTimerRunning ? 'Pause' : (isEn ? 'Resume' : 'Start')}
          </button>
        </div>

        {/* Right Tools */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-slate-800 rounded-lg border border-slate-700 p-0.5">
            <button
              onClick={() => setFontSizeOffset((prev) => Math.max(-2, prev - 1))}
              title={isEn ? 'Decrease Font' : 'Schrift verkleinern'}
              className="p-1 text-slate-300 hover:text-white cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono px-1.5 text-slate-300">
              {fontSizeOffset === 0 ? '100%' : `${100 + fontSizeOffset * 10}%`}
            </span>
            <button
              onClick={() => setFontSizeOffset((prev) => Math.min(4, prev + 1))}
              title={isEn ? 'Increase Font' : 'Schrift vergrößern'}
              className="p-1 text-slate-300 hover:text-white cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={() => setHighlighterActive(!highlighterActive)}
            className={`px-2.5 py-1 text-xs rounded-lg border flex items-center gap-1.5 transition-colors cursor-pointer ${
              highlighterActive
                ? 'bg-yellow-400 text-slate-950 font-bold border-yellow-300 shadow'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
            }`}
          >
            <Highlighter className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isEn ? 'Highlighter' : 'Textmarker'}</span>
          </button>

          <div className="flex items-center bg-slate-800 rounded-lg border border-slate-700 p-0.5">
            <button
              onClick={() => setDigitalTheme('light')}
              className={`p-1.5 rounded cursor-pointer ${digitalTheme === 'light' ? 'bg-slate-700 text-amber-400' : 'text-slate-400'}`}
            >
              <Sun className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setDigitalTheme('dark')}
              className={`p-1.5 rounded cursor-pointer ${digitalTheme === 'dark' ? 'bg-slate-700 text-sky-400' : 'text-slate-400'}`}
            >
              <Moon className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setDigitalTheme('high-contrast')}
              className={`p-1.5 rounded cursor-pointer ${digitalTheme === 'high-contrast' ? 'bg-yellow-500 text-black' : 'text-slate-400'}`}
            >
              <Contrast className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* TEIL SELECTOR HEADER */}
      <div className="px-5 py-2.5 bg-slate-800/90 border-b border-slate-700/80 flex items-center justify-between overflow-x-auto gap-2">
        <div className="flex items-center gap-1">
          {([1, 2, 3] as const).map((teilNum) => {
            const startNum = teilNum === 1 ? 1 : teilNum === 2 ? 6 : 11;
            const teilAnswered = Array.from({ length: 5 }, (_, i) => startNum + i).filter(
              (n) => userAnswers[n] !== undefined
            ).length;

            return (
              <button
                key={teilNum}
                onClick={() => setActiveTeil(teilNum)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                  activeTeil === teilNum
                    ? 'bg-sky-600 text-white shadow'
                    : 'text-slate-300 hover:bg-slate-700/60'
                }`}
              >
                <span>{isEn ? `Part ${teilNum}` : `Teil ${teilNum}`} ({startNum}–{startNum + 4})</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                    activeTeil === teilNum ? 'bg-sky-800 text-sky-100' : 'bg-slate-700 text-slate-400'
                  }`}
                >
                  {teilAnswered}/5
                </span>
              </button>
            );
          })}
        </div>

        <div className="text-xs font-semibold text-slate-300 flex items-center gap-2">
          <span>{isEn ? 'Progress:' : 'Fortschritt:'}</span>
          <span className="font-mono text-amber-400 font-bold">{answeredCount} / 15 {isEn ? 'solved' : 'gelöst'}</span>
          <span className="text-[10px] text-slate-400">({isEn ? 'Pass mark: 9/15 (15/25 pts)' : 'Bestehensgrenze: 9/15 (15/25 Pkt)'})</span>
        </div>
      </div>

      {/* MAIN TWO-PANE EXAM DISPLAY */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[540px]">
        {/* LEFT PANE */}
        <div
          className={`lg:col-span-6 p-6 overflow-y-auto max-h-[620px] border-b lg:border-b-0 lg:border-r border-slate-300/40 ${
            fontSizeOffset === -2 ? 'text-xs' : fontSizeOffset === -1 ? 'text-[13px]' : fontSizeOffset === 1 ? 'text-base' : fontSizeOffset >= 2 ? 'text-lg' : 'text-sm'
          } ${highlighterActive ? 'cursor-text select-text selection:bg-yellow-300 selection:text-black' : ''}`}
        >
          {activeTeil === 1 && (
            <div className="space-y-4">
              <p className="italic text-xs opacity-80">{exam.teil1.instruction}</p>
              {[exam.teil1.message1, exam.teil1.message2].map((msg, idx) => (
                <div key={idx} className={`p-4 rounded-lg border ${contentBgClass} space-y-2`}>
                  <div className="flex justify-between text-[11px] font-mono opacity-75 border-b pb-1">
                    <span>{msg.label}</span>
                    <span>{msg.sender} → {msg.recipient}</span>
                  </div>
                  <div className="font-bold">{msg.greeting}</div>
                  {msg.body.split('\n\n').map((para, i) => (
                    <p key={i} className="leading-relaxed text-justify">
                      {para}
                    </p>
                  ))}
                  <div className="font-semibold pt-1 whitespace-pre-line">{msg.signoff}</div>
                </div>
              ))}
            </div>
          )}

          {activeTeil === 2 && (
            <div className="space-y-4">
              <p className="italic text-xs opacity-80">{exam.teil2.instruction}</p>
              <div className={`p-4 rounded-lg border ${contentBgClass} text-xs space-y-2`}>
                <div className="font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                  {isEn ? 'Part 2 Overview' : 'Hinweis zu Teil 2'}
                </div>
                <p>
                  {isEn
                    ? 'Compare Option a and Option b carefully for each everyday situation (items 6–10) on the right.'
                    : 'Vergleichen Sie für jede Alltagssituation (Aufgaben 6–10) die beiden Angebote Option a und Option b rechts.'}
                </p>
              </div>
              <div className={`p-4 rounded-lg border ${contentBgClass} space-y-2 text-xs`}>
                <div className="font-bold">0 Beispiel: {exam.teil2.beispiel.situation}</div>
                <div className="grid grid-cols-1 gap-2">
                  <div className="p-2 border rounded opacity-85">
                    <strong>a) {exam.teil2.beispiel.optionA.title}</strong> ({exam.teil2.beispiel.optionA.headerOrUrl}) — {exam.teil2.beispiel.optionA.body}
                  </div>
                  <div className="p-2 border rounded opacity-85">
                    <strong>b) {exam.teil2.beispiel.optionB.title}</strong> ({exam.teil2.beispiel.optionB.headerOrUrl}) — {exam.teil2.beispiel.optionB.body}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTeil === 3 && (
            <div className="space-y-4">
              <p className="italic text-xs opacity-80">{exam.teil3.instruction}</p>
              {exam.teil3.items.map((item) => (
                <div key={item.id} className={`p-4 rounded-lg border-2 ${contentBgClass} space-y-1.5`}>
                  <div className="flex justify-between text-[11px] font-mono opacity-75">
                    <span>{isEn ? `Sign ${item.number}` : `Schild ${item.number}`}</span>
                    <span>{item.locationLabel}</span>
                  </div>
                  <div className="font-black text-sm uppercase">{item.signTitle}</div>
                  <p className="text-xs whitespace-pre-line">{item.signBody}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT PANE */}
        <div className="lg:col-span-6 p-6 overflow-y-auto max-h-[620px] space-y-4">
          <div className="flex items-center justify-between border-b pb-2">
            <h4 className="font-black text-xs uppercase tracking-wider">
              {isEn ? `Questions for Part ${activeTeil}` : `Aufgaben für Teil ${activeTeil}`}
            </h4>
            <span className="text-[10px] text-slate-400">
              {isEn ? 'Click to select the desired option' : 'Klicken Sie zur Auswahl auf die gewünschte Option'}
            </span>
          </div>

          {activeTeil === 1 &&
            exam.teil1.items.map((item) => {
              const selected = userAnswers[item.number];
              const isFlagged = flaggedItems[item.number];
              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-xl border transition-all ${
                    selected ? 'border-sky-500/80 ring-1 ring-sky-500/20' : 'border-slate-300/60 dark:border-slate-800'
                  } ${contentBgClass}`}
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <span className="w-6 h-6 rounded-full bg-sky-500/20 text-sky-600 dark:text-sky-400 font-mono text-xs font-black flex items-center justify-center">
                      {item.number}
                    </span>
                    <p className="flex-1 text-xs font-semibold leading-relaxed">{item.statement}</p>
                    <button
                      onClick={() => toggleFlag(item.number)}
                      className={`p-1.5 rounded cursor-pointer transition-colors ${
                        isFlagged ? 'text-amber-500 bg-amber-500/20' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Flag className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pl-9">
                    {(['Richtig', 'Falsch'] as const).map((choice) => (
                      <button
                        key={choice}
                        onClick={() => handleSelectAnswer(item.number, choice)}
                        className={`py-2 px-3 rounded-lg text-xs font-bold border transition-all cursor-pointer text-center ${
                          selected === choice
                            ? 'bg-sky-600 text-white border-sky-600 shadow'
                            : 'border-slate-300 dark:border-slate-700 hover:border-sky-400'
                        }`}
                      >
                        {choice}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}

          {activeTeil === 2 &&
            exam.teil2.situations.map((sit) => {
              const selected = userAnswers[sit.number];
              const isFlagged = flaggedItems[sit.number];
              return (
                <div key={sit.id} className={`p-4 rounded-xl border ${contentBgClass} space-y-2.5`}>
                  <div className="flex items-start justify-between gap-2">
                    <span className="w-6 h-6 rounded-full bg-sky-500/20 text-sky-600 dark:text-sky-400 font-mono text-xs font-black flex items-center justify-center">
                      {sit.number}
                    </span>
                    <p className="flex-1 text-xs font-bold leading-relaxed">{sit.situation}</p>
                    <button
                      onClick={() => toggleFlag(sit.number)}
                      className={`p-1 rounded cursor-pointer ${isFlagged ? 'text-amber-500 bg-amber-500/20' : 'text-slate-400'}`}
                    >
                      <Flag className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-8">
                    {(['a', 'b'] as const).map((opt) => {
                      const card = opt === 'a' ? sit.optionA : sit.optionB;
                      return (
                        <button
                          key={opt}
                          onClick={() => handleSelectAnswer(sit.number, opt)}
                          className={`text-left p-2.5 rounded-lg text-xs border transition-all cursor-pointer space-y-1 ${
                            selected === opt
                              ? 'bg-sky-600 text-white border-sky-600 shadow'
                              : 'border-slate-300 dark:border-slate-700 hover:border-sky-400'
                          }`}
                        >
                          <div className="font-mono font-bold text-[10px] opacity-80">
                            Option {opt} · {card.headerOrUrl}
                          </div>
                          <div className="font-bold">{card.title}</div>
                          <div className="text-[11px] opacity-90">{card.body}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

          {activeTeil === 3 &&
            exam.teil3.items.map((item) => {
              const selected = userAnswers[item.number];
              const isFlagged = flaggedItems[item.number];
              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-xl border transition-all ${
                    selected ? 'border-sky-500/80 ring-1 ring-sky-500/20' : 'border-slate-300/60 dark:border-slate-800'
                  } ${contentBgClass}`}
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <span className="w-6 h-6 rounded-full bg-sky-500/20 text-sky-600 dark:text-sky-400 font-mono text-xs font-black flex items-center justify-center">
                      {item.number}
                    </span>
                    <p className="flex-1 text-xs font-semibold leading-relaxed">{item.statement}</p>
                    <button
                      onClick={() => toggleFlag(item.number)}
                      className={`p-1.5 rounded cursor-pointer transition-colors ${
                        isFlagged ? 'text-amber-500 bg-amber-500/20' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Flag className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pl-9">
                    {(['Richtig', 'Falsch'] as const).map((choice) => (
                      <button
                        key={choice}
                        onClick={() => handleSelectAnswer(item.number, choice)}
                        className={`py-2 px-3 rounded-lg text-xs font-bold border transition-all cursor-pointer text-center ${
                          selected === choice
                            ? 'bg-sky-600 text-white border-sky-600 shadow'
                            : 'border-slate-300 dark:border-slate-700 hover:border-sky-400'
                        }`}
                      >
                        {choice}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* BOTTOM QUESTION NAVIGATOR DOCK (1 - 15 JUMP MATRIX) */}
      <footer className="p-4 bg-slate-900 border-t border-slate-800 text-slate-300">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <span>{isEn ? 'Question Navigator:' : 'Aufgaben-Navigator:'}</span>
            <span className="text-[10px] text-slate-400 font-normal">
              {isEn ? '(Click any question number to jump directly to it)' : '(Klicken Sie auf eine Aufgabennummer, um direkt dorthin zu springen)'}
            </span>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-emerald-500" />
              <span>{isEn ? 'Answered' : 'Beantwortet'} ({answeredCount})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-amber-500" />
              <span>{isEn ? 'Flagged' : 'Markiert'} ({Object.values(flaggedItems).filter(Boolean).length})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-slate-700" />
              <span>{isEn ? 'Unanswered' : 'Offen'} ({15 - answeredCount})</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-5 sm:grid-cols-15 gap-1.5 pt-1">
          {Array.from({ length: 15 }, (_, i) => i + 1).map((num) => {
            const isAnswered = userAnswers[num] !== undefined;
            const isFlagged = flaggedItems[num];
            return (
              <button
                key={num}
                onClick={() => setActiveTeil(getItemTeil(num))}
                className={`h-7 rounded text-xs font-bold font-mono transition-all relative flex items-center justify-center cursor-pointer ${
                  isFlagged
                    ? 'bg-amber-500 text-slate-950 font-black shadow ring-1 ring-amber-300'
                    : isAnswered
                    ? 'bg-emerald-600 text-white font-black shadow'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
                }`}
              >
                {num}
                {isFlagged && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-rose-500" />
                )}
              </button>
            );
          })}
        </div>
      </footer>
    </div>
  );
};
