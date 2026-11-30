import React, { useEffect, useRef, useState } from 'react';

interface RuledModelAnswerBoxProps {
  text: string;
  label?: string;
  subjectOrHeader?: string;
  minRows?: number;
  extraBlankRows?: number;
  className?: string;
}

/**
 * Authentic Goethe/telc A1 Schreiben "Antwortbogen" ruled answer box
 * matching the official numbered-gutter straight-lined response grid.
 */
export const RuledModelAnswerBox: React.FC<RuledModelAnswerBoxProps> = ({
  text,
  label,
  subjectOrHeader,
  minRows = 8,
  extraBlankRows = 1,
  className = '',
}) => {
  const textRef = useRef<HTMLDivElement>(null);
  const cleanText = text.trim();

  // Initial row estimate before DOM measurement
  const estimateRows = () => {
    const rawLines = cleanText ? cleanText.split(/\r?\n/) : [];
    const est = rawLines.reduce(
      (sum, line) => sum + Math.max(1, Math.ceil(line.trim().length / 72)),
      0
    );
    return Math.max(minRows, est + extraBlankRows);
  };

  const [totalRows, setTotalRows] = useState<number>(estimateRows);

  useEffect(() => {
    const el = textRef.current;
    if (!el) return;

    const recalcRows = () => {
      const rect = el.getBoundingClientRect();
      if (rect.height <= 0) return;
      const lineCount = Math.max(1, Math.round(rect.height / 28));
      setTotalRows(Math.max(minRows, lineCount + extraBlankRows));
    };

    recalcRows();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(recalcRows);
      observer.observe(el);
      return () => observer.disconnect();
    }
  }, [cleanText, minRows, extraBlankRows]);

  return (
    <div className={`w-full ${className}`}>
      {/* Caption bar above the ruled answer sheet matching official exam booklet */}
      {(label || subjectOrHeader) && (
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5 px-0.5">
          {label && (
            <span className="text-[11px] sm:text-xs font-extrabold text-slate-900 tracking-wide uppercase font-sans">
              {label}
            </span>
          )}
          {subjectOrHeader && (
            <span className="text-[11px] font-semibold text-slate-600 font-sans">
              {subjectOrHeader}
            </span>
          )}
        </div>
      )}

      {/* Outer crisp dark navy/slate rectangle */}
      <div className="w-full border-2 border-slate-900 bg-white overflow-hidden shadow-2xs">
        <div className="flex w-full items-stretch bg-white">
          {/* Left numbered vertical gutter outside writing lines */}
          <div className="w-9 sm:w-10 shrink-0 bg-slate-50 border-r-2 border-slate-900 flex flex-col select-none">
            {Array.from({ length: totalRows }).map((_, idx) => (
              <div
                key={idx}
                className={`h-[28px] leading-[28px] text-[11px] font-sans font-semibold text-slate-500 flex items-center justify-center ${
                  idx < totalRows - 1 ? 'border-b border-slate-300' : ''
                }`}
              >
                {idx + 1}
              </div>
            ))}
          </div>

          {/* Right ruled straight-line writing area */}
          <div
            className="flex-1 min-w-0 relative bg-white px-3 sm:px-4"
            style={{
              minHeight: `${totalRows * 28}px`,
              backgroundImage:
                'repeating-linear-gradient(to bottom, transparent 0px, transparent 27px, #94a3b8 27px, #94a3b8 28px)',
              backgroundSize: '100% 28px',
            }}
          >
            {/* Mask the bottommost 1px line at totalRows * 28 so it doesn't double up with outer border-2 */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[1px] bg-white"
              aria-hidden="true"
            />
            <div
              ref={textRef}
              className="text-[13.5px] sm:text-[14px] text-slate-900 font-sans whitespace-pre-line break-words select-text"
              style={{ lineHeight: '28px' }}
            >
              {cleanText}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
