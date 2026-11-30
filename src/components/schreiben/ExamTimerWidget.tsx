import React, { useState, useEffect, useRef } from 'react';
import { Clock, Play, Pause, RotateCcw, Volume2, VolumeX, ChevronDown, ChevronUp } from 'lucide-react';
import { Language } from '../../types/schreibenExam';

interface ExamTimerWidgetProps {
  lang: Language;
}

export const ExamTimerWidget: React.FC<ExamTimerWidgetProps> = ({ lang }) => {
  const isDe = lang === 'de';
  const TOTAL_SECONDS = 20 * 60; // Official A1 Writing duration: 20 minutes (1200 seconds)

  const [secondsLeft, setSecondsLeft] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('a1_exam_timer_seconds');
      const parsed = saved ? Number(saved) : TOTAL_SECONDS;
      return parsed >= 0 && parsed <= TOTAL_SECONDS ? parsed : TOTAL_SECONDS;
    } catch {
      return TOTAL_SECONDS;
    }
  });

  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isMinimized, setIsMinimized] = useState<boolean>(true);
  const audioContextRef = useRef<AudioContext | null>(null);

  const playAlertChime = (toneCount: number = 2) => {
    if (isMuted) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioContextRef.current) {
        audioContextRef.current = new AudioCtx();
      }
      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      for (let i = 0; i < toneCount; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(i % 2 === 0 ? 587.33 : 880, ctx.currentTime + i * 0.25);
        gain.gain.setValueAtTime(0.2, ctx.currentTime + i * 0.25);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.25 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.25);
        osc.stop(ctx.currentTime + i * 0.25 + 0.4);
      }
    } catch (e) {
      console.warn('Audio chime unsupported or blocked', e);
    }
  };

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (isRunning && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => {
          const next = prev - 1;
          try {
            localStorage.setItem('a1_exam_timer_seconds', String(next));
          } catch {
            // ignore
          }

          if (next === 300) {
            playAlertChime(2); // 5m remaining
          } else if (next === 120) {
            playAlertChime(3); // 2m remaining
          } else if (next === 0) {
            playAlertChime(4);
            setIsRunning(false);
          }

          return next;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, secondsLeft]);

  const handleTogglePlay = () => {
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(TOTAL_SECONDS);
    try {
      localStorage.setItem('a1_exam_timer_seconds', String(TOTAL_SECONDS));
    } catch {
      // ignore
    }
  };

  const handleAddFiveMinutes = () => {
    setSecondsLeft((prev) => Math.min(TOTAL_SECONDS + 900, prev + 300));
  };

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const progressPercent = Math.min(100, Math.max(0, ((TOTAL_SECONDS - secondsLeft) / TOTAL_SECONDS) * 100));

  // Teil 1 (~8 min -> 1200 to 720), Teil 2 (~12 min -> 720 to 0)
  const currentTeilPhase =
    secondsLeft > 720
      ? { teil: 'Teil 1', name: isDe ? 'Formular (5 Felder)' : 'Form (5 Fields)', target: '8 Min.' }
      : { teil: 'Teil 2', name: isDe ? 'Kurze E-Mail' : 'Short Email', target: '12 Min.' };

  const isLowTime = secondsLeft <= 300 && secondsLeft > 0;
  const isCriticalTime = secondsLeft <= 120 && secondsLeft > 0;

  return (
    <div className="no-print font-sans">
      {isMinimized ? (
        <button
          onClick={() => setIsMinimized(false)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition-all shadow-md cursor-pointer select-none active:scale-95 tabular-nums ${
            isCriticalTime
              ? 'bg-rose-600 text-white border-rose-400 animate-pulse'
              : isLowTime
              ? 'bg-amber-600 text-white border-amber-400'
              : isRunning
              ? 'bg-slate-900 text-emerald-400 border-slate-700'
              : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
          }`}
          title={isDe ? 'Prüfungs-Timer öffnen (20 Min.)' : 'Open Exam Timer (20 min)'}
        >
          <Clock className={`w-3.5 h-3.5 ${isRunning ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }} />
          <span>{formattedTime}</span>
          <span className="text-[10px] px-1 py-0.2 rounded bg-black/30 font-bold">
            {currentTeilPhase.teil}
          </span>
          <ChevronDown className="w-3.5 h-3.5 opacity-60" />
        </button>
      ) : (
        <div className="fixed bottom-16 right-4 sm:bottom-20 sm:right-6 z-50 w-72 sm:w-80 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl p-4 text-white animate-in zoom-in-95 duration-150">
          <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-black tracking-wider uppercase font-mono">
                {isDe ? 'A1 Prüfungs-Timer (20m)' : 'A1 Exam Timer (20m)'}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsMuted(!isMuted)}
                className="p-1 rounded text-slate-400 hover:text-white cursor-pointer"
                title={isMuted ? (isDe ? 'Ton aktivieren' : 'Unmute') : (isDe ? 'Ton stummschalten' : 'Mute')}
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={() => setIsMinimized(true)}
                className="p-1 rounded text-slate-400 hover:text-white cursor-pointer"
                title={isDe ? 'Minimieren' : 'Minimize'}
              >
                <ChevronUp className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="text-center py-2">
            <div
              className={`font-mono font-black text-4xl sm:text-5xl tracking-tight transition-colors tabular-nums ${
                isCriticalTime
                  ? 'text-rose-400 animate-pulse'
                  : isLowTime
                  ? 'text-amber-400'
                  : 'text-white'
              }`}
            >
              {formattedTime}
            </div>
            <div className="text-[11px] font-mono text-slate-400 mt-1 flex items-center justify-center gap-1.5">
              <span>{isDe ? 'Empfohlen:' : 'Pacing:'}</span>
              <span className="font-bold text-amber-400">{currentTeilPhase.teil}</span>
              <span>({currentTeilPhase.target})</span>
            </div>
          </div>

          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden my-3">
            <div
              className={`h-full transition-all duration-300 ${
                isCriticalTime ? 'bg-rose-500' : isLowTime ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="grid grid-cols-2 gap-1.5 text-[10px] font-mono text-center text-slate-400 mb-3">
            <div className={`p-1.5 rounded ${secondsLeft > 720 ? 'bg-amber-500/20 text-amber-300 font-bold' : ''}`}>
              Teil 1: Formular (8m)
            </div>
            <div className={`p-1.5 rounded ${secondsLeft <= 720 ? 'bg-amber-500/20 text-amber-300 font-bold' : ''}`}>
              Teil 2: E-Mail (12m)
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800">
            <button
              onClick={handleTogglePlay}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-black cursor-pointer transition-all shadow-md active:scale-95 ${
                isRunning
                  ? 'bg-amber-500 hover:bg-amber-600 text-slate-950'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white'
              }`}
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
              <span>{isRunning ? (isDe ? 'Pause' : 'Pause') : (isDe ? 'Starten' : 'Start')}</span>
            </button>

            <button
              onClick={handleAddFiveMinutes}
              className="px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono font-bold cursor-pointer transition-colors"
              title={isDe ? '+5 Minuten hinzufügen' : '+5 Minutes'}
            >
              +5m
            </button>

            <button
              onClick={handleReset}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white cursor-pointer transition-colors"
              title={isDe ? 'Zurücksetzen auf 20:00' : 'Reset to 20:00'}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
