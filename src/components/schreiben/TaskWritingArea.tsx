import React from 'react';
import { Language } from '../../types/schreibenExam';
import { PenLine } from 'lucide-react';

interface TaskWritingAreaProps {
  taskNumber: 1 | 2;
  taskTitle?: string;
  targetWordCount: number;
  value: string;
  onChange: (newValue: string) => void;
  lang: Language;
  placeholder?: string;
}

export const TaskWritingArea: React.FC<TaskWritingAreaProps> = ({
  taskNumber,
  targetWordCount,
  value,
  onChange,
  lang,
  placeholder,
}) => {
  const isDe = lang === 'de';

  const words = value.trim() ? value.trim().split(/\s+/).filter(Boolean).length : 0;

  let statusBadge = {
    color: 'bg-slate-100 text-slate-800 border-slate-300',
    barColor: 'bg-slate-400',
    label: isDe ? 'Zu kurz' : 'Too short',
    percent: Math.min(100, Math.round((words / Math.max(1, targetWordCount)) * 100)),
  };

  if (words >= Math.round(targetWordCount * 0.67) && words <= Math.round(targetWordCount * 1.5)) {
    statusBadge = {
      color: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      barColor: 'bg-emerald-500',
      label: isDe ? 'Optimaler A1-Umfang ✓' : 'Ideal A1 length ✓',
      percent: Math.min(100, Math.round((words / Math.max(1, targetWordCount)) * 100)),
    };
  } else if (words >= Math.round(targetWordCount * 0.45) && words < Math.round(targetWordCount * 0.67)) {
    statusBadge = {
      color: 'bg-amber-100 text-amber-900 border-amber-300',
      barColor: 'bg-amber-500',
      label: isDe ? 'Fast im Zielbereich' : 'Approaching target',
      percent: Math.min(100, Math.round((words / Math.max(1, targetWordCount)) * 100)),
    };
  } else if (words > Math.round(targetWordCount * 1.5)) {
    statusBadge = {
      color: 'bg-amber-100 text-amber-900 border-amber-300',
      barColor: 'bg-amber-500',
      label: isDe ? 'Sehr ausführlich' : 'Very extensive',
      percent: 100,
    };
  }

  const baseLineCount = 12;
  const rawLines = value ? value.split('\n') : [];
  const newlineCount = rawLines.length;
  const approxWrapped = rawLines.reduce((acc, line) => acc + Math.max(1, Math.ceil(line.length / 65)), 0);
  const totalLines = Math.max(baseLineCount, newlineCount, approxWrapped);

  return (
    <div className="mt-5 w-full">
      <div className="border-t-2 border-slate-900 pt-3 pb-2 flex flex-wrap items-center justify-between text-slate-900 gap-2">
        <div className="flex items-center gap-2">
          <PenLine className="w-4 h-4 text-slate-800" />
          <span className="font-extrabold text-xs sm:text-sm uppercase tracking-wider font-mono">
            {`Antwortbogen · Reinschrift (Teil ${taskNumber})`}
          </span>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <div className="hidden sm:flex items-center gap-1.5 w-24 bg-slate-200 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${statusBadge.barColor}`}
              style={{ width: `${statusBadge.percent}%` }}
            />
          </div>

          <span className={`text-[10px] sm:text-[11px] font-bold border px-2 py-0.5 rounded-xs transition-colors tabular-nums ${statusBadge.color}`}>
            <span>{words}</span> / ~{targetWordCount} {isDe ? 'Wörter' : 'words'} ({statusBadge.label})
          </span>
        </div>
      </div>

      <div className="w-full border-2 border-slate-900 bg-white rounded-xs shadow-2xs overflow-hidden">
        <div className="bg-slate-100 border-b-2 border-slate-800 flex items-center justify-between text-[10px] font-mono text-slate-700">
          <div className="flex items-center">
            <span className="w-10 sm:w-11 py-1 text-center font-bold text-slate-500 uppercase border-r-2 border-slate-800 shrink-0">
              {isDe ? 'Nr.' : 'No.'}
            </span>
            <span className="px-3 py-1 font-bold tracking-wider uppercase text-slate-800">
              {isDe ? 'Offizielles Reinschriftfeld · Bitte leserlich schreiben' : 'Official Writing Field · Please write legibly'}
            </span>
          </div>
          <span className="hidden sm:inline pr-3 text-[9px] text-slate-500 font-medium">
            {isDe ? 'Nur Kugelschreiber (blau/schwarz)' : 'Ballpoint pen only (blue/black)'}
          </span>
        </div>

        <div className="flex w-full items-stretch relative bg-white">
          <div className="w-10 sm:w-11 shrink-0 bg-slate-50/90 border-r-2 border-slate-800 flex flex-col select-none py-0">
            {Array.from({ length: totalLines }).map((_, i) => (
              <div
                key={i}
                className="h-[28px] leading-[28px] text-[11px] font-mono font-semibold text-slate-400 flex items-center justify-center border-b border-slate-200/60"
              >
                {i + 1}
              </div>
            ))}
          </div>

          <div className="flex-1 relative bg-white overflow-hidden">
            <textarea
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={
                placeholder ||
                (isDe ? 'Schreiben Sie hier Ihre kurze E-Mail (ca. 30 Wörter)...' : 'Write your short email here (~30 words)...')
              }
              className="w-full bg-transparent resize-y border-none outline-none px-3 sm:px-4 py-0 m-0 text-sm sm:text-base text-slate-900 font-normal bg-[linear-gradient(transparent,transparent_27px,#e2e8f0_27px,#e2e8f0_28px)] bg-[length:100%_28px] leading-[28px]"
              style={{
                lineHeight: '28px',
                minHeight: `${totalLines * 28}px`,
                paddingTop: '0px',
              }}
            />
          </div>
        </div>

        <div className="bg-slate-50 px-3 py-1 border-t border-slate-200 flex items-center justify-between text-[9px] font-mono text-slate-400">
          <span>Goethe / telc Zertifikat A1 (Start Deutsch 1) · Modul Schreiben</span>
          <span>{isDe ? 'Ende des Reinschriftfelds' : 'End of response field'}</span>
        </div>
      </div>
    </div>
  );
};
