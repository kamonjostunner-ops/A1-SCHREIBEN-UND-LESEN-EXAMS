import React, { useState, useEffect } from 'react';
import { ExamModel } from '../../../types/lesenExam';
import { Language } from '../../../utils/lesen/i18n';
import {
  Maximize2,
  Minimize2,
  BookOpen,
  Play,
  Pause,
} from 'lucide-react';

interface Props {
  exam: ExamModel;
  lang?: Language;
}

export const AccessibleReaderPreview: React.FC<Props> = ({ exam, lang = 'de' }) => {
  const [activeTeil, setActiveTeil] = useState<1 | 2 | 3>(1);
  const [fontSize, setFontSize] = useState<number>(18);
  const [colorMode, setColorMode] = useState<'sepia' | 'white' | 'dark' | 'yellow-black'>('sepia');
  const [readingRulerEnabled, setReadingRulerEnabled] = useState<boolean>(true);
  const [rulerTop, setRulerTop] = useState<number>(150);
  const [isFocusMode, setIsFocusMode] = useState<boolean>(false);

  const isEn = lang === 'en';
  const [isPlayingTts, setIsPlayingTts] = useState<boolean>(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!readingRulerEnabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setRulerTop(e.clientY - rect.top);
  };

  const handleToggleTts = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (isPlayingTts) {
      window.speechSynthesis.cancel();
      setIsPlayingTts(false);
      return;
    }

    let textToRead = '';
    if (activeTeil === 1) {
      textToRead = `${exam.teil1.message1.greeting}. ${exam.teil1.message1.body}. ${exam.teil1.message1.signoff}. ${exam.teil1.message2.greeting}. ${exam.teil1.message2.body}. ${exam.teil1.message2.signoff}`;
    } else if (activeTeil === 2) {
      textToRead = exam.teil2.situations
        .map((s) => `Aufgabe ${s.number}: ${s.situation}. Option a: ${s.optionA.title}. ${s.optionA.body}. Option b: ${s.optionB.title}. ${s.optionB.body}`)
        .join('. ');
    } else {
      textToRead = exam.teil3.items
        .map((i) => `Aufgabe ${i.number}, ${i.locationLabel}: ${i.signTitle}. ${i.signBody}. Aussage: ${i.statement}`)
        .join('. ');
    }

    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = 'de-DE';
    utterance.rate = 0.9;
    utterance.onend = () => setIsPlayingTts(false);
    utterance.onerror = () => setIsPlayingTts(false);

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setIsPlayingTts(true);
  };

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [activeTeil]);

  const colorTheme = {
    sepia: {
      bg: 'bg-[#fbf0d9] text-[#2b2519] border-[#e2d4b7]',
      card: 'bg-[#f5e5c4] border-[#dfceaa] text-[#241f14]',
      border: 'border-[#dfceaa]',
    },
    white: {
      bg: 'bg-white text-neutral-900 border-neutral-300',
      card: 'bg-neutral-50 border-neutral-200 text-neutral-900',
      border: 'border-neutral-300',
    },
    dark: {
      bg: 'bg-slate-900 text-slate-100 border-slate-700',
      card: 'bg-slate-800 border-slate-700 text-slate-100',
      border: 'border-slate-700',
    },
    'yellow-black': {
      bg: 'bg-black text-yellow-300 border-yellow-500',
      card: 'bg-neutral-950 border-yellow-600 text-yellow-300',
      border: 'border-yellow-500',
    },
  }[colorMode];

  return (
    <div className={`w-full max-w-5xl mx-auto rounded-2xl border shadow-2xl p-6 sm:p-8 transition-colors font-sans ${colorTheme.bg}`}>
      {!isFocusMode && (
        <div className={`border-b pb-5 mb-6 space-y-4 ${colorTheme.border}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-amber-500/20 text-amber-500">
                <BookOpen className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-extrabold text-base flex items-center gap-2">
                  {isEn ? 'Accessible Large Print & Reading Focus (A1)' : 'Barrierefreier Großdruck & Lesefokus (A1)'}
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-500/30">
                    Alternative 4
                  </span>
                </h3>
                <p className="text-xs opacity-75">
                  {isEn
                    ? 'Designed for maximum legibility, A1 preparation, and accessibility needs.'
                    : 'Für maximale Lesbarkeit, A1-Prüfungsvorbereitung und Teilnehmende mit erhöhtem Lesekomfortbedarf.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleToggleTts}
                className="px-3 py-1.5 rounded-xl border flex items-center gap-2 text-xs font-bold transition-all shadow-sm cursor-pointer bg-amber-500 text-slate-950 hover:bg-amber-400"
              >
                {isPlayingTts ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isPlayingTts ? (isEn ? 'Stop Audio' : 'Audio stoppen') : (isEn ? 'Listen to German Text (TTS)' : 'Deutschen Text vorlesen (TTS)')}</span>
              </button>

              <button
                onClick={() => setIsFocusMode(true)}
                title={isEn ? 'Activate Focus Mode' : 'Fokus-Modus aktivieren'}
                className="p-2 rounded-xl border opacity-80 hover:opacity-100 cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 text-xs pt-2">
            <div className="flex items-center gap-1.5">
              <span className="font-bold opacity-75 text-[11px]">{isEn ? 'Color Contrast:' : 'Farbkontrast:'}</span>
              <button
                onClick={() => setColorMode('sepia')}
                className={`px-2.5 py-1 rounded-lg border font-semibold cursor-pointer ${
                  colorMode === 'sepia' ? 'ring-2 ring-amber-600 font-bold' : 'opacity-70'
                } bg-[#fbf0d9] text-[#2b2519] border-[#dfceaa]`}
              >
                {isEn ? 'Parchment' : 'Pergament'}
              </button>
              <button
                onClick={() => setColorMode('white')}
                className={`px-2.5 py-1 rounded-lg border font-semibold cursor-pointer ${
                  colorMode === 'white' ? 'ring-2 ring-indigo-600 font-bold' : 'opacity-70'
                } bg-white text-neutral-900 border-neutral-300`}
              >
                {isEn ? 'Pure White' : 'Klarweiß'}
              </button>
              <button
                onClick={() => setColorMode('dark')}
                className={`px-2.5 py-1 rounded-lg border font-semibold cursor-pointer ${
                  colorMode === 'dark' ? 'ring-2 ring-amber-400 font-bold' : 'opacity-70'
                } bg-slate-900 text-white border-slate-700`}
              >
                {isEn ? 'Dark Slate' : 'Dunkel'}
              </button>
              <button
                onClick={() => setColorMode('yellow-black')}
                className={`px-2.5 py-1 rounded-lg border font-semibold cursor-pointer ${
                  colorMode === 'yellow-black' ? 'ring-2 ring-yellow-400 font-bold' : 'opacity-70'
                } bg-black text-yellow-300 border-yellow-500`}
              >
                {isEn ? 'Yellow/Black' : 'Gelb / Schwarz'}
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <span className="font-bold opacity-75 text-[11px]">{isEn ? 'Font Size:' : 'Schriftgröße:'}</span>
                {[14, 16, 18, 20, 22].map((sz) => (
                  <button
                    key={sz}
                    onClick={() => setFontSize(sz)}
                    className={`px-2 py-0.5 rounded text-xs font-mono font-bold border cursor-pointer ${
                      fontSize === sz ? 'bg-amber-500 text-slate-950 font-black' : 'opacity-70'
                    }`}
                  >
                    {sz}pt
                  </button>
                ))}
              </div>

              <button
                onClick={() => setReadingRulerEnabled(!readingRulerEnabled)}
                className={`px-2.5 py-1 rounded-lg border font-semibold cursor-pointer transition-colors ${
                  readingRulerEnabled
                    ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/50'
                    : 'opacity-70'
                }`}
              >
                {isEn ? `Reading Ruler: ${readingRulerEnabled ? 'ON' : 'OFF'}` : `Lese-Lineal ${readingRulerEnabled ? 'an' : 'aus'}`}
              </button>
            </div>
          </div>
        </div>
      )}

      {isFocusMode && (
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-current opacity-80 text-xs">
          <span>{isEn ? 'Focus Mode Active • Distraction-free reading' : 'Fokus-Modus aktiv • Ablenkungsfreies Lesen'}</span>
          <button
            onClick={() => setIsFocusMode(false)}
            className="px-2.5 py-1 rounded border flex items-center gap-1 cursor-pointer font-bold"
          >
            <Minimize2 className="w-3.5 h-3.5" />
            <span>{isEn ? 'Exit Focus' : 'Fokus beenden'}</span>
          </button>
        </div>
      )}

      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
        {([1, 2, 3] as const).map((t) => (
          <button
            key={t}
            onClick={() => setActiveTeil(t)}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
              activeTeil === t
                ? 'bg-amber-500 text-slate-950 shadow-md font-black'
                : 'opacity-70 hover:opacity-100 border border-current'
            }`}
          >
            {isEn ? `Part ${t}` : `Teil ${t}`}
          </button>
        ))}
      </div>

      <div
        onMouseMove={handleMouseMove}
        className={`relative rounded-xl p-6 sm:p-8 border shadow-inner leading-relaxed ${colorTheme.card}`}
        style={{ fontSize: `${fontSize}px` }}
      >
        {readingRulerEnabled && (
          <div
            className="absolute left-0 right-0 pointer-events-none transition-all duration-75 border-y-2 border-amber-400/60 bg-amber-400/10 z-10"
            style={{
              top: `${Math.max(20, rulerTop - 25)}px`,
              height: '52px',
            }}
          />
        )}

        {activeTeil === 1 && (
          <article className="space-y-6">
            <div className="font-extrabold text-sm opacity-75 uppercase tracking-wider">
              {isEn ? 'Part 1: Two Short Messages (1–5)' : 'Teil 1: Zwei kurze Nachrichten (1–5)'}
            </div>
            {[exam.teil1.message1, exam.teil1.message2].map((msg, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-current space-y-3">
                <div className="text-xs font-mono opacity-75 border-b border-current pb-1">
                  {msg.label} · {msg.sender} → {msg.recipient} ({msg.subject})
                </div>
                <div className="font-bold">{msg.greeting}</div>
                {msg.body.split('\n\n').map((paragraph, i) => (
                  <p key={i} className="text-justify">
                    {paragraph}
                  </p>
                ))}
                <div className="font-bold pt-2 whitespace-pre-line">{msg.signoff}</div>
              </div>
            ))}
          </article>
        )}

        {activeTeil === 2 && (
          <article className="space-y-6">
            <div className="font-extrabold text-sm opacity-75 uppercase tracking-wider">
              {isEn ? 'Part 2: Situations & Offers a / b (6–10)' : 'Teil 2: Situationen & Angebote a / b (6–10)'}
            </div>
            <div className="space-y-4">
              {exam.teil2.situations.map((sit) => (
                <div key={sit.id} className="p-4 rounded-xl border border-current space-y-3">
                  <div className="font-bold">
                    {sit.number}. {sit.situation}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    <div className="p-3 rounded border border-current">
                      <div className="text-xs font-mono opacity-75">a) {sit.optionA.headerOrUrl}</div>
                      <div className="font-bold">{sit.optionA.title}</div>
                      <p className="mt-1">{sit.optionA.body}</p>
                    </div>
                    <div className="p-3 rounded border border-current">
                      <div className="text-xs font-mono opacity-75">b) {sit.optionB.headerOrUrl}</div>
                      <div className="font-bold">{sit.optionB.title}</div>
                      <p className="mt-1">{sit.optionB.body}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </article>
        )}

        {activeTeil === 3 && (
          <article className="space-y-6">
            <div className="font-extrabold text-sm opacity-75 uppercase tracking-wider">
              {isEn ? 'Part 3: Public Signs & Notices (11–15)' : 'Teil 3: Öffentliche Schilder & Hinweise (11–15)'}
            </div>
            <div className="space-y-4">
              {exam.teil3.items.map((item) => (
                <div key={item.id} className="p-4 rounded-xl border-2 border-current space-y-2">
                  <div className="text-xs font-mono opacity-75 flex justify-between">
                    <span>{isEn ? `Item ${item.number}` : `Aufgabe ${item.number}`}</span>
                    <span>{item.locationLabel}</span>
                  </div>
                  <div className="font-black uppercase">{item.signTitle}</div>
                  <p className="whitespace-pre-line">{item.signBody}</p>
                  <div className="pt-2 border-t border-current font-semibold">
                    {isEn ? 'Statement:' : 'Aussage:'} {item.statement}
                  </div>
                </div>
              ))}
            </div>
          </article>
        )}
      </div>
    </div>
  );
};
