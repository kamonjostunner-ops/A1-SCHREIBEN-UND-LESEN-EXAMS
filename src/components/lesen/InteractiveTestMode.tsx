import React, { useState, useEffect } from 'react';
import { ExamModel } from '../../types/lesenExam';
import { convertRawToScaledScore, isPassingScore } from '../../utils/lesen/scoreConversion';
import { translations, Language } from '../../utils/lesen/i18n';
import { Clock, CheckCircle2, XCircle, RotateCcw, Award } from 'lucide-react';

interface Props {
  exam: ExamModel;
  onExit: () => void;
  lang?: Language;
}

export const InteractiveTestMode: React.FC<Props> = ({ exam, onExit, lang = 'de' }) => {
  const t = translations[lang];
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(25 * 60); // 25 min
  const [timerRunning] = useState(true);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [activeTeil, setActiveTeil] = useState<1 | 2 | 3>(1);

  useEffect(() => {
    if (!timerRunning || isSubmitted) return;
    const interval = setInterval(() => {
      setTimeLeftSeconds(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, isSubmitted]);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleSelectAnswer = (itemNumber: number, answer: string) => {
    if (isSubmitted) return;
    setAnswers(prev => ({
      ...prev,
      [itemNumber]: answer,
    }));
  };

  const calculateResults = () => {
    let rawScore = 0;
    const itemResults: Record<number, boolean> = {};

    exam.teil1.items.forEach(i => {
      const isCorrect = answers[i.number] === i.correctAnswer;
      itemResults[i.number] = isCorrect;
      if (isCorrect) rawScore++;
    });

    exam.teil2.situations.forEach(s => {
      const isCorrect = (answers[s.number] || '').toLowerCase() === s.correctAnswer.toLowerCase();
      itemResults[s.number] = isCorrect;
      if (isCorrect) rawScore++;
    });

    exam.teil3.items.forEach(i => {
      const isCorrect = answers[i.number] === i.correctAnswer;
      itemResults[i.number] = isCorrect;
      if (isCorrect) rawScore++;
    });

    const scaledScore = convertRawToScaledScore(rawScore);
    const passed = isPassingScore(rawScore);

    return { rawScore, scaledScore, passed, itemResults };
  };

  const results = isSubmitted ? calculateResults() : null;

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 text-slate-100">
      {/* Top Interactive Bar */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 mb-6 flex flex-wrap items-center justify-between gap-4 sticky top-16 z-30 shadow-lg">
        <div>
          <span className="text-xs font-mono text-amber-400 font-semibold tracking-wide">{t.interactiveBadge}</span>
          <h2 className="text-lg font-bold text-white">{exam.title}</h2>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-slate-900 border border-slate-700 px-3 py-1.5 rounded-lg font-mono text-sm tabular-nums" title={t.timeRemaining}>
            <Clock className="w-4 h-4 text-amber-400" />
            <span className={timeLeftSeconds < 300 ? 'text-red-400 font-bold animate-pulse' : 'text-slate-200'}>
              {formatTime(timeLeftSeconds)}
            </span>
          </div>

          {!isSubmitted ? (
            <button
              onClick={() => setIsSubmitted(true)}
              className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg transition-colors shadow cursor-pointer"
            >
              {t.submitExam}
            </button>
          ) : (
            <button
              onClick={() => {
                setIsSubmitted(false);
                setAnswers({});
                setTimeLeftSeconds(25 * 60);
              }}
              className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-medium rounded-lg flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t.restartExam}
            </button>
          )}

          <button
            onClick={onExit}
            className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-medium rounded-lg cursor-pointer"
          >
            {t.backToOverview}
          </button>
        </div>
      </div>

      {/* Results banner */}
      {isSubmitted && results && (
        <div className={`p-6 rounded-xl border mb-6 ${results.passed ? 'bg-emerald-950/60 border-emerald-600' : 'bg-rose-950/60 border-rose-600'}`}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 rounded-full flex items-center justify-center ${results.passed ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'}`}>
                <Award className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-xl font-bold">
                  {results.passed ? t.statusPassed : t.statusFailed}
                </h3>
                <p className="text-sm text-slate-300">{t.passCriteria}</p>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="text-center bg-slate-900/80 px-4 py-2 rounded-lg border border-slate-800">
                <div className="text-xs text-slate-400 uppercase">{t.totalScore}</div>
                <div className="text-2xl font-black font-mono tabular-nums text-white">
                  {results.rawScore} / 15
                </div>
              </div>
              <div className="text-center bg-slate-900/80 px-4 py-2 rounded-lg border border-slate-800">
                <div className="text-xs text-slate-400 uppercase">{t.scaledScore}</div>
                <div className={`text-2xl font-black font-mono tabular-nums ${results.passed ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {results.scaledScore} / 25
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Teil Navigation tabs */}
      <div className="flex items-center gap-1.5 bg-slate-800/80 p-1.5 rounded-lg border border-slate-700 mb-6 overflow-x-auto">
        {([1, 2, 3] as const).map(pNum => {
          const isActive = activeTeil === pNum;
          const tabLabel = lang === 'en' ? `Part ${pNum}` : `Teil ${pNum}`;
          return (
            <button
              key={pNum}
              onClick={() => setActiveTeil(pNum)}
              className={`px-4 py-2 text-xs font-bold rounded-md transition-all whitespace-nowrap cursor-pointer ${
                isActive ? 'bg-amber-500 text-slate-950 shadow' : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
              }`}
            >
              {tabLabel}
            </button>
          );
        })}
      </div>

      {/* Active Teil Interactive Body */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-xl">
        {activeTeil === 1 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-bold text-white mb-1">
                {lang === 'en' ? 'Part 1: Reading Short Messages (Items 1–5)' : 'Teil 1: Kurze Nachrichten lesen (Aufgaben 1–5)'}
              </h3>
              <p className="text-xs text-slate-400 italic mb-2">{exam.teil1.instruction}</p>
              {lang === 'en' && (
                <p className="text-xs text-amber-300/90 bg-amber-500/10 p-2 rounded border border-amber-500/20 mb-4">
                  💡 <strong>Guide:</strong> {t.teil1Guide}
                </p>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {[exam.teil1.message1, exam.teil1.message2].map((msg, idx) => (
                  <div key={idx} className="bg-slate-900 border border-slate-700 rounded-lg p-4 text-sm leading-relaxed text-slate-200 font-sans">
                    <div className="text-xs font-mono text-slate-400 border-b border-slate-700 pb-1.5 mb-2 flex justify-between">
                      <span>{msg.label}</span>
                      <span>{msg.sender} → {msg.recipient}</span>
                    </div>
                    <div className="font-bold text-amber-400 mb-1.5">{msg.greeting}</div>
                    {msg.body.split('\n\n').map((p, pIdx) => (
                      <p key={pIdx} className="mb-2 text-xs leading-relaxed">{p}</p>
                    ))}
                    <div className="font-bold text-amber-400 whitespace-pre-line mt-2 text-xs">{msg.signoff}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {exam.teil1.items.map(item => {
                const isSelected = answers[item.number];
                const isCorrect = results?.itemResults[item.number];
                return (
                  <div key={item.id} className="p-4 bg-slate-900/60 border border-slate-700 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-slate-800 border border-slate-600 flex items-center justify-center font-bold text-xs text-amber-400 shrink-0">
                        {item.number}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-slate-100">{item.statement}</p>
                        {isSubmitted && (
                          <p className="text-xs mt-1 text-slate-400">
                            {lang === 'en' ? 'Official Solution:' : 'Offizielle Lösung:'} <strong className="text-amber-400">{item.correctAnswer}</strong>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pl-9 sm:pl-0 shrink-0">
                      {(['Richtig', 'Falsch'] as const).map(choice => {
                        const displayChoice = choice === 'Richtig' ? t.trueOption : t.falseOption;
                        return (
                          <button
                            key={choice}
                            onClick={() => handleSelectAnswer(item.number, choice)}
                            className={`px-3 py-1.5 rounded text-xs font-bold border transition-all cursor-pointer ${
                              isSelected === choice
                                ? 'bg-amber-500 text-slate-950 border-amber-400 shadow'
                                : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-500'
                            }`}
                          >
                            {displayChoice}
                          </button>
                        );
                      })}
                      {isSubmitted && (
                        <div className="ml-2">
                          {isCorrect ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                          ) : (
                            <XCircle className="w-5 h-5 text-rose-400" />
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTeil === 2 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-bold text-white mb-1">
                {lang === 'en' ? 'Part 2: Matching Everyday Situations (Items 6–10)' : 'Teil 2: Alltagssituationen & Anzeigen (Aufgaben 6–10)'}
              </h3>
              <p className="text-xs text-slate-400 italic mb-2">{exam.teil2.instruction}</p>
              {lang === 'en' && (
                <p className="text-xs text-amber-300/90 bg-amber-500/10 p-2 rounded border border-amber-500/20 mb-2">
                  💡 <strong>Guide:</strong> {t.teil2Guide}
                </p>
              )}
            </div>

            <div className="space-y-4">
              {exam.teil2.situations.map(sit => {
                const selected = answers[sit.number] || '';
                const isCorrect = results?.itemResults[sit.number];
                return (
                  <div key={sit.id} className="p-4 bg-slate-900/70 border border-slate-700 rounded-lg space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-slate-100">
                        {sit.number}. {sit.situation}
                      </span>
                      {isSubmitted && (
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-xs text-slate-400">
                            {lang === 'en' ? 'Solution:' : 'Lösung:'} <strong className="text-amber-400">Option {sit.correctAnswer}</strong>
                          </span>
                          {isCorrect ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <XCircle className="w-4 h-4 text-rose-400" />}
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {(['a', 'b'] as const).map(opt => {
                        const card = opt === 'a' ? sit.optionA : sit.optionB;
                        const isPicked = selected.toLowerCase() === opt;
                        return (
                          <button
                            key={opt}
                            onClick={() => handleSelectAnswer(sit.number, opt)}
                            className={`text-left p-3 rounded-lg border transition-all cursor-pointer space-y-1 ${
                              isPicked
                                ? 'bg-amber-500/20 border-amber-400 text-white ring-1 ring-amber-400'
                                : 'bg-slate-800 border-slate-700 text-slate-300 hover:border-slate-500'
                            }`}
                          >
                            <div className="flex items-center justify-between text-[11px] font-mono text-amber-400">
                              <span className="font-black">Option {opt}</span>
                              <span className="text-slate-400">{card.headerOrUrl}</span>
                            </div>
                            <div className="font-bold text-xs text-white">{card.title}</div>
                            <div className="text-xs text-slate-300">{card.body}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTeil === 3 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-bold text-white mb-1">
                {lang === 'en' ? 'Part 3: Public Signs & Notices (Items 11–15)' : 'Teil 3: Öffentliche Schilder & Hinweise (Aufgaben 11–15)'}
              </h3>
              <p className="text-xs text-slate-400 italic mb-2">{exam.teil3.instruction}</p>
              {lang === 'en' && (
                <p className="text-xs text-amber-300/90 bg-amber-500/10 p-2 rounded border border-amber-500/20 mb-2">
                  💡 <strong>Guide:</strong> {t.teil3Guide}
                </p>
              )}
            </div>

            <div className="space-y-4">
              {exam.teil3.items.map(item => {
                const isSelected = answers[item.number];
                const isCorrect = results?.itemResults[item.number];
                return (
                  <div key={item.id} className="p-4 bg-slate-900/60 border border-slate-700 rounded-lg space-y-3">
                    <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                      <span>Aufgabe {item.number} · {item.locationLabel}</span>
                      {isSubmitted && (
                        <div className="flex items-center gap-2">
                          <span>{lang === 'en' ? 'Solution:' : 'Lösung:'} <strong className="text-amber-400">{item.correctAnswer}</strong></span>
                          {isCorrect ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <XCircle className="w-4 h-4 text-rose-400" />}
                        </div>
                      )}
                    </div>

                    <div className="p-3 bg-slate-950 border border-slate-600 rounded text-center">
                      <div className="font-black text-xs uppercase text-amber-300">{item.signTitle}</div>
                      <p className="text-xs text-slate-200 whitespace-pre-line mt-1">{item.signBody}</p>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <p className="text-sm font-medium text-slate-100">{item.statement}</p>
                      <div className="flex items-center gap-2 shrink-0">
                        {(['Richtig', 'Falsch'] as const).map(choice => {
                          const displayChoice = choice === 'Richtig' ? t.trueOption : t.falseOption;
                          return (
                            <button
                              key={choice}
                              onClick={() => handleSelectAnswer(item.number, choice)}
                              className={`px-3 py-1.5 rounded text-xs font-bold border transition-all cursor-pointer ${
                                isSelected === choice
                                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow'
                                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-500'
                              }`}
                            >
                              {displayChoice}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
