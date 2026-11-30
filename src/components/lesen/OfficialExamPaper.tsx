import React from 'react';
import { ExamModel, DEFAULT_SPACE_LINE_CONFIG } from '../../types/lesenExam';
import { Language, translations } from '../../utils/lesen/i18n';
import { BookOpen } from 'lucide-react';
import { LineNumberedText } from '../../utils/lesen/lineNumbering';

interface Props {
  exam: ExamModel;
  isEditable?: boolean;
  onUpdateExam?: (updated: ExamModel) => void;
  currentPageFilter?: number | 'all'; // 1 to 4 or 'all'
  lang?: Language;
}

export const OfficialExamPaper: React.FC<Props> = ({
  exam,
  isEditable = false,
  currentPageFilter = 'all',
  lang = 'de',
}) => {
  const t = translations[lang];

  const { styleConfig } = exam;
  const spaceLines = styleConfig.spaceLines || DEFAULT_SPACE_LINE_CONFIG;
  const fontFamilyClass = {
    'Source Sans 3': 'font-["Source_Sans_3",sans-serif]',
    'Open Sans': 'font-["Open_Sans",sans-serif]',
    'Merriweather': 'font-["Merriweather",serif]',
    'Arial': 'font-[Arial,sans-serif]',
    'Georgia': 'font-[Georgia,serif]',
  }[styleConfig.fontFamily] || 'font-sans';

  const marginClass = {
    normal: 'p-8 md:p-12',
    narrow: 'p-5 md:p-8',
    wide: 'p-10 md:p-16',
  }[styleConfig.marginPreset || 'normal'];

  const HeaderBar: React.FC<{ left: string; middle: string; right: string }> = ({
    left,
    middle,
    right,
  }) => (
    <div
      className="w-full py-1.5 px-4 mb-6 flex items-center justify-between text-xs font-bold uppercase tracking-wider border-b border-t"
      style={{
        backgroundColor: styleConfig.headerBarColor || '#d9d9d9',
        color: styleConfig.headerTextColor || '#111827',
        borderColor: '#9ca3af',
      }}
    >
      <span className="w-1/3 text-left font-bold">{left}</span>
      <span className="w-1/3 text-center tracking-widest">{middle}</span>
      <span className="w-1/3 text-right">{right}</span>
    </div>
  );

  const PageFooter: React.FC<{ pageNumber: number }> = ({ pageNumber }) => (
    <div className="mt-auto pt-6 flex items-center justify-between text-xs text-neutral-500 border-t border-neutral-200">
      <span className="font-mono text-[10px]">Goethe-Zertifikat A1: Start Deutsch 1 / telc A1 • Modul Lesen</span>
      <span className="font-serif">Seite {pageNumber} von 4</span>
    </div>
  );

  const WatermarkOverlay: React.FC = () => {
    if (!spaceLines?.watermarkText) return null;
    return (
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden z-0 select-none opacity-[0.06] print:opacity-[0.08]">
        <span className="text-8xl font-black uppercase tracking-widest text-neutral-900 -rotate-45 whitespace-nowrap">
          {spaceLines.watermarkText}
        </span>
      </div>
    );
  };

  const shouldRenderPage = (pageNo: number) => {
    return currentPageFilter === 'all' || currentPageFilter === pageNo;
  };

  const renderMessageCard = (msg: ExamModel['teil1']['message1'], idx: number) => (
    <div key={idx} className="border border-neutral-400 rounded-lg shadow-sm bg-neutral-100 overflow-hidden mb-4">
      <div className="bg-neutral-200 border-b border-neutral-300 px-3 py-1.5 flex items-center justify-between text-[11px] text-neutral-700 font-semibold">
        <span>{msg.label}</span>
        <span className="text-[10px] font-mono text-neutral-500">
          Von: {msg.sender} → An: {msg.recipient}
        </span>
      </div>
      <div className="bg-neutral-50 border-b border-neutral-300 px-4 py-1.5 text-xs flex items-center gap-2">
        <span className="font-bold text-neutral-500 uppercase text-[10px]">Betreff:</span>
        <span className="font-semibold text-neutral-800">{msg.subject}</span>
      </div>
      <div className="p-4 bg-white text-xs leading-relaxed text-neutral-800 space-y-2 font-normal">
        <div className="font-bold">{msg.greeting}</div>
        {spaceLines.showLineNumbers ? (
          <LineNumberedText
            text={msg.body}
            showLineNumbers={true}
            interval={spaceLines.lineNumbersInterval || 5}
            lineHeight={spaceLines.textLineHeight || 1.45}
          />
        ) : (
          msg.body.split('\n\n').map((paragraph, pIdx) => (
            <p key={pIdx} className="text-justify">
              {paragraph}
            </p>
          ))
        )}
        <div className="pt-1 font-bold whitespace-pre-line">{msg.signoff}</div>
      </div>
    </div>
  );

  return (
    <div
      className={`official-exam-container mx-auto text-neutral-900 bg-white shadow-2xl transition-all ${fontFamilyClass}`}
      style={{
        fontSize: `${styleConfig.baseFontSizePt || 10}pt`,
        lineHeight: styleConfig.lineHeight || 1.45,
        maxWidth: '850px',
      }}
    >
      {/* PAGE 1: COVER & CANDIDATE DETAILS */}
      {shouldRenderPage(1) && (
        <section data-exam-page="1" className={`a4-page min-h-[1120px] flex flex-col relative ${marginClass} border-b-8 border-neutral-300 print:border-none print:min-h-screen print:p-8`}>
          <WatermarkOverlay />
          <HeaderBar left="START DEUTSCH 1 (A1)" middle="LESEN" right="KANDIDATENBLÄTTER" />

          {/* Logos Header */}
          <div className="flex items-center justify-between pb-6 border-b border-neutral-200">
            <div className="flex items-center gap-4">
              <div className="border-2 border-orange-500 text-orange-600 font-extrabold px-3 py-1 text-xl tracking-tighter">
                telc
              </div>
              <div className="text-[11px] leading-tight text-neutral-500 uppercase font-semibold">
                Start Deutsch 1<br />A1 Standardformat
              </div>
            </div>
            <div className="text-center">
              <div className="text-[10px] tracking-widest text-neutral-400 font-bold uppercase">Gemeinsam entwickelt</div>
              <div className="text-xs font-semibold text-neutral-700">GOETHE-INSTITUT & TELC</div>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-base font-black tracking-tight text-neutral-900">GOETHE</div>
                <div className="text-sm font-bold tracking-widest text-neutral-800 -mt-1">INSTITUT</div>
              </div>
              <div className="w-8 h-8 rounded-full border-4 border-lime-600 flex items-center justify-center">
                <div className="w-3 h-3 rounded-full bg-lime-600"></div>
              </div>
            </div>
          </div>

          {/* Main Title Block */}
          <div className="my-8 text-center">
            <div className="text-orange-500 text-5xl font-black tracking-tight mb-2">A1</div>
            <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 uppercase">
              Goethe-Zertifikat A1: Start Deutsch 1
            </h1>
            <p className="text-lg font-bold text-neutral-600 mt-1 uppercase tracking-wide">
              Übungssatz {exam.candidateInfo.examType} • Kandidatenblätter
            </p>
            {/* CEFR Scale Badge */}
            <div className="inline-flex items-center gap-1 mt-4 p-1 bg-neutral-100 border border-neutral-300 rounded text-xs font-mono">
              <span className="px-3 py-0.5 bg-orange-500 text-white font-bold rounded shadow-sm">A1</span>
              <span className="px-2 py-0.5 text-neutral-400">A2</span>
              <span className="px-2 py-0.5 text-neutral-400">B1</span>
              <span className="px-2 py-0.5 text-neutral-400">B2</span>
              <span className="px-2 py-0.5 text-neutral-400">C1</span>
              <span className="px-2 py-0.5 text-neutral-400">C2</span>
            </div>
          </div>

          {/* Candidate Form & Marking Instructions */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6 border-2 border-neutral-800 rounded bg-neutral-50/50 mb-8">
            <div className="md:col-span-7 space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-neutral-600 uppercase mb-1">
                  Nachname, Vorname
                </label>
                <div className="h-7 border-b-2 border-neutral-900 bg-white/70 px-2 flex items-center text-sm font-medium">
                  {isEditable ? (
                    <input type="text" className="w-full bg-transparent outline-none" />
                  ) : (
                    <span>&nbsp;</span>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-neutral-600 uppercase mb-1">
                  Institution, Ort
                </label>
                <div className="h-7 border-b-2 border-neutral-900 bg-white/70 px-2 flex items-center text-sm">
                  {isEditable ? (
                    <input type="text" className="w-full bg-transparent outline-none" />
                  ) : (
                    <span>{exam.candidateInfo.institution}, {exam.candidateInfo.city}</span>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="block text-[10px] font-semibold text-neutral-600 uppercase mb-1">
                    Geburtsdatum (TT.MM.JJJJ)
                  </label>
                  <div className="flex gap-1">
                    {[' ', ' '].map((_, i) => (
                      <span key={`d-${i}`} className="w-5 h-6 border border-neutral-800 bg-white flex items-center justify-center font-mono text-xs"></span>
                    ))}
                    <span className="self-end pb-1 font-bold">.</span>
                    {[' ', ' '].map((_, i) => (
                      <span key={`m-${i}`} className="w-5 h-6 border border-neutral-800 bg-white flex items-center justify-center font-mono text-xs"></span>
                    ))}
                    <span className="self-end pb-1 font-bold">.</span>
                    {[' ', ' ', ' ', ' '].map((_, i) => (
                      <span key={`y-${i}`} className="w-5 h-6 border border-neutral-800 bg-white flex items-center justify-center font-mono text-xs"></span>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-neutral-600 uppercase mb-1">
                    PTN-Nummer
                  </label>
                  <div className="flex gap-0.5">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <span key={`ptn-${i}`} className="w-4 h-6 border border-neutral-800 bg-white flex items-center justify-center font-mono text-[10px]"></span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-6 pt-2">
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-neutral-900 bg-white flex items-center justify-center font-bold text-xs">
                    {exam.candidateInfo.examType === 'Erwachsene' ? '☒' : ''}
                  </span>
                  <span className="font-semibold text-neutral-800">
                    A Start Deutsch 1 (Erw.)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-neutral-900 bg-white flex items-center justify-center font-bold text-xs">
                    {exam.candidateInfo.examType === 'Jugendliche' ? '☒' : ''}
                  </span>
                  <span className="font-semibold text-neutral-800">
                    B Fit in Deutsch 1 (Jug.)
                  </span>
                </div>
              </div>
            </div>

            <div className="md:col-span-5 border border-neutral-400 p-3 bg-white text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-neutral-900">
                <span>Markieren Sie so:</span>
                <span className="w-5 h-5 border-2 border-neutral-900 flex items-center justify-center font-black text-sm">☒</span>
              </div>
              <div className="text-[11px] text-neutral-500 flex items-center gap-2">
                <span>NICHT so:</span>
                <span className="line-through">✓</span>
                <span className="line-through">✗</span>
                <span className="line-through">◯</span>
                <span className="line-through">●</span>
              </div>
              <hr className="border-neutral-200" />
              <div className="text-[11px] text-neutral-700 leading-tight">
                <strong>Füllen Sie zur Korrektur das Feld aus:</strong>
                <div className="inline-block w-4 h-4 bg-neutral-900 ml-2 align-middle"></div>
              </div>
              <div className="text-[11px] text-neutral-700 leading-tight">
                <strong>Markieren Sie das richtige Feld neu:</strong>
                <div className="inline-block w-4 h-4 border-2 border-neutral-900 font-bold text-center leading-3 ml-2 align-middle">☒</div>
              </div>
            </div>
          </div>

          {/* Introductory Instructions */}
          <div className="bg-neutral-100 p-6 border-l-4 border-orange-500 rounded text-xs space-y-3">
            <h3 className="font-bold text-sm text-neutral-900">Kandidatenblätter: Modul Lesen (ca. 25 Minuten • 15 Aufgaben • 25 Punkte)</h3>
            <p>
              Das Modul <strong>Lesen</strong> hat drei Teile: <strong>Teil 1</strong> (zwei kurze Nachrichten, Aufgaben 1–5),{' '}
              <strong>Teil 2</strong> (Alltagssituationen &amp; Webseiten/Anzeigen, Aufgaben 6–10) und{' '}
              <strong>Teil 3</strong> (öffentliche Schilder &amp; Hinweise, Aufgaben 11–15).
            </p>
            <p>
              Für jede Aufgabe gibt es nur eine richtige Lösung. Vergessen Sie bitte nicht, Ihre Lösungen innerhalb der Prüfungszeit auf den <strong>Antwortbogen</strong> zu übertragen.
            </p>
            <p className="text-neutral-500 italic">
              Hilfsmittel wie Wörterbücher oder Mobiltelefone sind während der Prüfung nicht erlaubt.
            </p>
          </div>
          <PageFooter pageNumber={1} />
        </section>
      )}

      {/* PAGE 2: TEIL 1 (Items 1 - 5) */}
      {shouldRenderPage(2) && (
        <section data-exam-page="2" className={`a4-page min-h-[1120px] flex flex-col relative ${marginClass} border-b-8 border-neutral-300 print:border-none print:min-h-screen print:p-8`}>
          <WatermarkOverlay />
          <HeaderBar left="START DEUTSCH 1 (A1)" middle="LESEN • TEIL 1" right="KANDIDATENBLÄTTER" />
          <div className="mb-4">
            <div className="flex items-baseline justify-between mb-1">
              <h2 className="text-lg font-extrabold text-neutral-900">Teil 1 (Aufgaben 1–5)</h2>
              <span className="text-xs font-bold text-neutral-600">Arbeitszeit: ca. {exam.teil1.workTimeMinutes} Minuten</span>
            </div>
            <p className="text-xs text-neutral-700 italic">{exam.teil1.instruction}</p>
          </div>

          {lang === 'en' && (
            <div className="no-print mb-4 p-3 bg-amber-50 border border-amber-300 rounded-lg text-xs text-amber-950 flex items-start gap-2.5 shadow-sm">
              <BookOpen className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-amber-900 mb-0.5">Part 1 Guide (approx. 8 min • 5 marks)</div>
                <div>{t.teil1Guide}</div>
              </div>
            </div>
          )}

          {/* Two short messages */}
          {renderMessageCard(exam.teil1.message1, 1)}
          {renderMessageCard(exam.teil1.message2, 2)}

          {/* Worked Example (Beispiel 0) */}
          <div className="p-3 bg-neutral-100 border border-neutral-300 rounded mb-3 text-xs flex items-center justify-between">
            <div className="flex items-start gap-2">
              <span className="font-extrabold text-neutral-900">0</span>
              <span className="text-neutral-800 font-medium">Beispiel: {exam.teil1.beispiel.statement}</span>
            </div>
            <div className="flex items-center gap-4 text-xs font-bold pl-4 shrink-0">
              <div className="flex items-center gap-1.5">
                <span className={`w-5 h-5 border-2 border-neutral-900 bg-white flex items-center justify-center font-bold ${exam.teil1.beispiel.answer === 'Richtig' ? 'text-black' : 'text-transparent'}`}>
                  {exam.teil1.beispiel.answer === 'Richtig' ? '☒' : ''}
                </span>
                <span>Richtig</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className={`w-5 h-5 border-2 border-neutral-900 bg-white flex items-center justify-center font-bold ${exam.teil1.beispiel.answer === 'Falsch' ? 'text-black' : 'text-transparent'}`}>
                  {exam.teil1.beispiel.answer === 'Falsch' ? '☒' : ''}
                </span>
                <span>Falsch</span>
              </div>
            </div>
          </div>

          {/* Statements 1 to 5 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: `${spaceLines.itemSpacingRem || 0.6}rem` }}>
            {exam.teil1.items.map((item) => (
              <div key={item.id} className={`p-2.5 ${spaceLines.showItemDividers ? 'border-b border-neutral-200' : ''} flex items-center justify-between text-xs hover:bg-neutral-50`}>
                <div className="flex items-start gap-3 max-w-[70%]">
                  <span className="font-extrabold text-neutral-900 min-w-[18px]">{item.number}</span>
                  <span className="text-neutral-900">{item.statement}</span>
                </div>
                <div className="flex items-center gap-4 font-bold text-xs shrink-0">
                  <div className="flex items-center gap-1.5">
                    <span className="w-5 h-5 border-2 border-neutral-900 bg-white"></span>
                    <span className="text-neutral-700">Richtig</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-5 h-5 border-2 border-neutral-900 bg-white"></span>
                    <span className="text-neutral-700">Falsch</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <PageFooter pageNumber={2} />
        </section>
      )}

      {/* PAGE 3: TEIL 2 (Situations 6 - 10, Option a vs Option b) */}
      {shouldRenderPage(3) && (
        <section data-exam-page="3" className={`a4-page min-h-[1120px] flex flex-col relative ${marginClass} border-b-8 border-neutral-300 print:border-none print:min-h-screen print:p-8`}>
          <WatermarkOverlay />
          <HeaderBar left="START DEUTSCH 1 (A1)" middle="LESEN • TEIL 2" right="KANDIDATENBLÄTTER" />
          <div className="mb-4">
            <div className="flex items-baseline justify-between mb-1">
              <h2 className="text-lg font-extrabold text-neutral-900">Teil 2 (Aufgaben 6–10)</h2>
              <span className="text-xs font-bold text-neutral-600">Arbeitszeit: ca. {exam.teil2.workTimeMinutes} Minuten</span>
            </div>
            <p className="text-xs text-neutral-700 italic">{exam.teil2.instruction}</p>
          </div>

          {lang === 'en' && (
            <div className="no-print mb-4 p-3 bg-amber-50 border border-amber-300 rounded-lg text-xs text-amber-950 flex items-start gap-2.5 shadow-sm">
              <BookOpen className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-amber-900 mb-0.5">Part 2 Guide (approx. 9 min • 5 marks)</div>
                <div>{t.teil2Guide}</div>
              </div>
            </div>
          )}

          {/* Worked Example 0 */}
          <div className="p-3 bg-neutral-100 border border-neutral-400 rounded mb-4 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-black mr-2">0 Beispiel:</span>
                <span className="font-semibold text-neutral-900">{exam.teil2.beispiel.situation}</span>
              </div>
              <div className="flex items-center gap-3 font-bold shrink-0">
                <span className="flex items-center gap-1">
                  <span className="w-4 h-4 border-2 border-neutral-900 bg-white flex items-center justify-center text-[10px]">
                    {exam.teil2.beispiel.answer === 'a' ? '☒' : ''}
                  </span>
                  <span>a</span>
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-4 h-4 border-2 border-neutral-900 bg-white flex items-center justify-center text-[10px]">
                    {exam.teil2.beispiel.answer === 'b' ? '☒' : ''}
                  </span>
                  <span>b</span>
                </span>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <div className="p-2 bg-white border border-neutral-300 rounded">
                <div className="text-[10px] font-mono text-neutral-500">a) {exam.teil2.beispiel.optionA.headerOrUrl}</div>
                <div className="font-bold text-neutral-900">{exam.teil2.beispiel.optionA.title}</div>
                <div className="text-[11px] text-neutral-700">{exam.teil2.beispiel.optionA.body}</div>
              </div>
              <div className="p-2 bg-white border border-neutral-300 rounded">
                <div className="text-[10px] font-mono text-neutral-500">b) {exam.teil2.beispiel.optionB.headerOrUrl}</div>
                <div className="font-bold text-neutral-900">{exam.teil2.beispiel.optionB.title}</div>
                <div className="text-[11px] text-neutral-700">{exam.teil2.beispiel.optionB.body}</div>
              </div>
            </div>
          </div>

          {/* Situations 6 - 10 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: `${spaceLines.itemSpacingRem || 0.75}rem` }}>
            {exam.teil2.situations.map((sit) => (
              <div key={sit.id} className="p-3 border border-neutral-300 rounded bg-neutral-50/40 text-xs space-y-2 print:break-inside-avoid">
                <div className="flex items-start justify-between gap-3">
                  <div className="font-bold text-neutral-900">
                    <span className="inline-block min-w-[22px] font-black">{sit.number}</span>
                    {sit.situation}
                  </div>
                  <div className="flex items-center gap-3 font-bold shrink-0">
                    <span className="flex items-center gap-1">
                      <span className="w-4 h-4 border-2 border-neutral-900 bg-white"></span>
                      <span>a</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-4 h-4 border-2 border-neutral-900 bg-white"></span>
                      <span>b</span>
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <div className="p-2.5 bg-white border border-neutral-300 rounded shadow-[1px_1px_0px_#e5e7eb]">
                    <div className="flex items-center justify-between text-[10px] font-mono text-neutral-500 border-b border-neutral-200 pb-0.5 mb-1">
                      <span className="font-black text-neutral-900">Option a</span>
                      <span className="truncate">{sit.optionA.headerOrUrl}</span>
                    </div>
                    <div className="font-extrabold text-neutral-900 text-xs">{sit.optionA.title}</div>
                    <p className="text-[11px] text-neutral-700 leading-snug mt-0.5">{sit.optionA.body}</p>
                    {sit.optionA.contactOrNote && (
                      <div className="text-[10px] text-neutral-500 mt-1 font-mono">{sit.optionA.contactOrNote}</div>
                    )}
                  </div>
                  <div className="p-2.5 bg-white border border-neutral-300 rounded shadow-[1px_1px_0px_#e5e7eb]">
                    <div className="flex items-center justify-between text-[10px] font-mono text-neutral-500 border-b border-neutral-200 pb-0.5 mb-1">
                      <span className="font-black text-neutral-900">Option b</span>
                      <span className="truncate">{sit.optionB.headerOrUrl}</span>
                    </div>
                    <div className="font-extrabold text-neutral-900 text-xs">{sit.optionB.title}</div>
                    <p className="text-[11px] text-neutral-700 leading-snug mt-0.5">{sit.optionB.body}</p>
                    {sit.optionB.contactOrNote && (
                      <div className="text-[10px] text-neutral-500 mt-1 font-mono">{sit.optionB.contactOrNote}</div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <PageFooter pageNumber={3} />
        </section>
      )}

      {/* PAGE 4: TEIL 3 (Public Signs 11 - 15 -> Richtig / Falsch) */}
      {shouldRenderPage(4) && (
        <section data-exam-page="4" className={`a4-page min-h-[1120px] flex flex-col relative ${marginClass} border-b-8 border-neutral-300 print:border-none print:min-h-screen print:p-8`}>
          <WatermarkOverlay />
          <HeaderBar left="START DEUTSCH 1 (A1)" middle="LESEN • TEIL 3" right="KANDIDATENBLÄTTER" />
          <div className="mb-4">
            <div className="flex items-baseline justify-between mb-1">
              <h2 className="text-lg font-extrabold text-neutral-900">Teil 3 (Aufgaben 11–15)</h2>
              <span className="text-xs font-bold text-neutral-600">Arbeitszeit: ca. {exam.teil3.workTimeMinutes} Minuten</span>
            </div>
            <p className="text-xs text-neutral-700 italic">{exam.teil3.instruction}</p>
          </div>

          {lang === 'en' && (
            <div className="no-print mb-4 p-3 bg-amber-50 border border-amber-300 rounded-lg text-xs text-amber-950 flex items-start gap-2.5 shadow-sm">
              <BookOpen className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-amber-900 mb-0.5">Part 3 Guide (approx. 8 min • 5 marks)</div>
                <div>{t.teil3Guide}</div>
              </div>
            </div>
          )}

          {/* Worked Example 0 */}
          <div className="p-3 bg-neutral-100 border border-neutral-400 rounded mb-4 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-black text-neutral-900">0 Beispiel • Ort: {exam.teil3.beispiel.locationLabel}</span>
              <div className="flex items-center gap-3 font-bold">
                <span className="flex items-center gap-1">
                  <span className="w-4 h-4 border-2 border-neutral-900 bg-white flex items-center justify-center text-[10px]">
                    {exam.teil3.beispiel.answer === 'Richtig' ? '☒' : ''}
                  </span>
                  <span>Richtig</span>
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-4 h-4 border-2 border-neutral-900 bg-white flex items-center justify-center text-[10px]">
                    {exam.teil3.beispiel.answer === 'Falsch' ? '☒' : ''}
                  </span>
                  <span>Falsch</span>
                </span>
              </div>
            </div>
            <div className="border-2 border-neutral-800 bg-white p-2.5 rounded text-center">
              <div className="font-black uppercase text-xs tracking-wider">{exam.teil3.beispiel.signTitle}</div>
              <div className="text-[11px] whitespace-pre-line text-neutral-800 mt-0.5">{exam.teil3.beispiel.signBody}</div>
            </div>
            <div className="font-medium text-neutral-900">Aussage: {exam.teil3.beispiel.statement}</div>
          </div>

          {/* Signs 11 - 15 */}
          <div className="space-y-4">
            {exam.teil3.items.map((item) => (
              <div key={item.id} className="p-3 border border-neutral-300 rounded bg-neutral-50/40 text-xs space-y-2 print:break-inside-avoid">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-neutral-900">
                    Aufgabe {item.number} <span className="font-normal text-neutral-600">({item.locationLabel})</span>
                  </span>
                  <div className="flex items-center gap-4 font-bold shrink-0">
                    <span className="flex items-center gap-1.5">
                      <span className="w-5 h-5 border-2 border-neutral-900 bg-white"></span>
                      <span>Richtig</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-5 h-5 border-2 border-neutral-900 bg-white"></span>
                      <span>Falsch</span>
                    </span>
                  </div>
                </div>
                <div className="border-2 border-neutral-900 bg-white p-3 rounded text-center shadow-sm">
                  <div className="font-black uppercase tracking-wide text-neutral-900">{item.signTitle}</div>
                  <div className="text-[11px] whitespace-pre-line text-neutral-800 mt-1 leading-snug">{item.signBody}</div>
                </div>
                <div className="font-semibold text-neutral-900 pt-0.5">
                  {item.number}. {item.statement}
                </div>
              </div>
            ))}
          </div>
          <PageFooter pageNumber={4} />
        </section>
      )}
    </div>
  );
};
