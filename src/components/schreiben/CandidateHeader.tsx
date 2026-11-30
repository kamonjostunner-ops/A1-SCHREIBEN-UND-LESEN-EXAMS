import React, { useState } from 'react';
import { CandidateDetails, Language } from '../../types/schreibenExam';
import { getTranslation } from '../../data/schreiben/translations';
import { Sparkles, RotateCcw, Edit3, Eye } from 'lucide-react';

interface CandidateHeaderProps {
  details: CandidateDetails;
  onChange: (details: CandidateDetails) => void;
  lang: Language;
  examCode: string;
}

export const CandidateHeader: React.FC<CandidateHeaderProps> = ({
  details,
  onChange,
  lang,
  examCode,
}) => {
  const t = getTranslation(lang);
  const [isEditing, setIsEditing] = useState(false);
  const [examType, setExamType] = useState<'erw' | 'jug'>('erw');
  const [examVariant, setExamVariant] = useState<'A' | 'B'>('A');

  const fillSampleData = () => {
    onChange({
      lastName: lang === 'de' ? 'Mustermann' : 'Smith',
      firstName: lang === 'de' ? 'Maximilian' : 'Alexander',
      birthDate: '15.03.1996',
      ptnNumber: 'PTN-89412',
      institution: lang === 'de' ? 'Goethe-Institut München' : 'Goethe-Institut London',
      city: lang === 'de' ? 'München' : 'London',
      examDate: new Date().toLocaleDateString(lang === 'de' ? 'de-DE' : 'en-GB'),
      signature: lang === 'de' ? 'M. Mustermann' : 'A. Smith',
    });
  };

  const clearData = () => {
    onChange({
      lastName: '',
      firstName: '',
      birthDate: '',
      ptnNumber: '',
      institution: '',
      city: '',
      examDate: '',
      signature: '',
    });
  };

  const handleChange = (field: keyof CandidateDetails, value: string) => {
    onChange({
      ...details,
      [field]: value,
    });
  };

  return (
    <div className="border-2 border-slate-900 bg-white p-4 sm:p-6 mb-8 text-slate-900 relative shadow-xs print:border-black print:p-3 print:mb-4">
      <div className="absolute top-1 left-1 w-2.5 h-2.5 bg-slate-900 print:bg-black" />
      <div className="absolute top-1 right-1 w-2.5 h-2.5 bg-slate-900 print:bg-black" />
      <div className="absolute bottom-1 left-1 w-2.5 h-2.5 bg-slate-900 print:bg-black" />
      <div className="absolute bottom-1 right-1 w-2.5 h-2.5 bg-slate-900 print:bg-black" />

      {/* Top Institutional Header Lockup */}
      <div className="flex flex-wrap items-center justify-between pb-3 mb-4 border-b-2 border-slate-900 gap-4 pt-1">
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5 font-bold tracking-tight text-xl text-slate-900">
              <span className="font-extrabold text-xl tracking-tighter text-blue-900">start deutsch 1</span>
            </div>
            <div className="text-[9px] uppercase tracking-wider text-slate-500 font-semibold leading-tight">
              telc Deutsch A1 · Prüfungsstandard
            </div>
          </div>
          <div className="h-8 w-px bg-slate-300 hidden sm:block" />
          <div className="hidden sm:flex flex-col text-[8px] text-slate-500 font-medium leading-tight">
            <span>COMMON EUROPEAN FRAMEWORK</span>
            <span>CEFR LEVEL A1</span>
          </div>
        </div>

        <div className="flex flex-col items-center">
          <div className="bg-slate-900 text-white px-5 py-1 rounded-sm font-bold text-xs tracking-wider uppercase font-mono shadow-xs">
            Zertifikat A1
          </div>
          <div className="text-xs font-extrabold tracking-widest text-slate-900 uppercase mt-1">
            Modul Schreiben (20 Min.)
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex flex-col items-end">
            <svg className="w-16 h-5" viewBox="0 0 100 24">
              <rect x="2" y="2" width="2" height="20" fill="#0f172a" />
              <rect x="6" y="2" width="4" height="20" fill="#0f172a" />
              <rect x="12" y="2" width="1" height="20" fill="#0f172a" />
              <rect x="15" y="2" width="3" height="20" fill="#0f172a" />
              <rect x="20" y="2" width="5" height="20" fill="#0f172a" />
              <rect x="27" y="2" width="2" height="20" fill="#0f172a" />
              <rect x="31" y="2" width="1" height="20" fill="#0f172a" />
              <rect x="34" y="2" width="4" height="20" fill="#0f172a" />
              <rect x="40" y="2" width="2" height="20" fill="#0f172a" />
              <rect x="44" y="2" width="3" height="20" fill="#0f172a" />
              <rect x="49" y="2" width="5" height="20" fill="#0f172a" />
              <rect x="56" y="2" width="2" height="20" fill="#0f172a" />
              <rect x="60" y="2" width="3" height="20" fill="#0f172a" />
              <rect x="65" y="2" width="1" height="20" fill="#0f172a" />
              <rect x="68" y="2" width="4" height="20" fill="#0f172a" />
              <rect x="74" y="2" width="2" height="20" fill="#0f172a" />
              <rect x="78" y="2" width="5" height="20" fill="#0f172a" />
              <rect x="85" y="2" width="2" height="20" fill="#0f172a" />
              <rect x="89" y="2" width="3" height="20" fill="#0f172a" />
              <rect x="94" y="2" width="2" height="20" fill="#0f172a" />
            </svg>
            <span className="text-[8px] font-mono text-slate-500">A1-AntBoSA</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full border-2 border-emerald-700 flex items-center justify-center p-0.5">
              <div className="w-5 h-5 rounded-full border-2 border-emerald-700" />
            </div>
            <div className="flex flex-col text-left">
              <span className="font-extrabold text-xs text-slate-900 tracking-tight leading-none">GOETHE</span>
              <span className="font-bold text-[10px] text-emerald-800 tracking-tight leading-none mt-0.5">INSTITUT</span>
            </div>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between pb-3 mb-4 border-b border-slate-200 text-xs no-print gap-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsEditing(!isEditing)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded font-medium cursor-pointer transition-colors ${
              isEditing ? 'bg-slate-900 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
            }`}
          >
            {isEditing ? <Eye className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
            <span>{isEditing ? t.previewMode : t.editMode}</span>
          </button>

          <button
            onClick={fillSampleData}
            className="flex items-center gap-1.5 px-3 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors font-medium cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>{t.sampleCandidateFill}</span>
          </button>

          <button
            onClick={clearData}
            className="flex items-center gap-1.5 px-3 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors font-medium cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.clearCandidateDetails}</span>
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-2">
            <span className="text-slate-500 font-sans font-medium">{t.examStatus}:</span>
            <label className="flex items-center gap-1 cursor-pointer">
              <input
                type="radio"
                name="examtype"
                checked={examType === 'erw'}
                onChange={() => setExamType('erw')}
                className="w-3.5 h-3.5 accent-slate-900"
              />
              <span className="font-semibold text-slate-800">{t.adultExam}</span>
            </label>
            <label className="flex items-center gap-1 cursor-pointer">
              <input
                type="radio"
                name="examtype"
                checked={examType === 'jug'}
                onChange={() => setExamType('jug')}
                className="w-3.5 h-3.5 accent-slate-900"
              />
              <span className="text-slate-700">{t.youthExam}</span>
            </label>
          </div>

          <div className="flex items-center gap-1">
            <span className="text-slate-500 font-sans font-medium">{t.variantLabel}:</span>
            <button
              onClick={() => setExamVariant('A')}
              className={`px-2 py-0.5 rounded border text-[11px] font-bold cursor-pointer ${
                examVariant === 'A' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700'
              }`}
            >
              A
            </button>
            <button
              onClick={() => setExamVariant('B')}
              className={`px-2 py-0.5 rounded border text-[11px] font-bold cursor-pointer ${
                examVariant === 'B' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700'
              }`}
            >
              B
            </button>
          </div>
        </div>
      </div>

      {/* Candidate Details Grid */}
      <div className="border-2 border-slate-900 p-4 sm:p-5 bg-slate-50/40 rounded-sm">
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-300">
          <div className="flex items-center gap-2">
            <span className="font-bold text-xs uppercase tracking-wider text-slate-900 font-mono">
              {t.candidateDetails}
            </span>
          </div>
          <span className="text-[10px] font-mono text-slate-500">
            {t.candidateDetailsSubtitle}
          </span>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <div className="flex flex-col">
              <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-0.5">
                {t.lastName}
              </label>
              <input
                type="text"
                value={details.lastName}
                onChange={(e) => handleChange('lastName', e.target.value)}
                placeholder={lang === 'de' ? 'Hier Nachname eintragen...' : 'Enter surname here...'}
                className="print:placeholder:text-transparent w-full border-b-2 border-slate-800 bg-transparent py-1 px-1 font-mono text-sm font-bold text-slate-900 outline-none focus:border-b-2 focus:border-blue-900 transition-colors"
              />
            </div>

            <div className="flex flex-col">
              <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-0.5">
                {t.firstName}
              </label>
              <input
                type="text"
                value={details.firstName}
                onChange={(e) => handleChange('firstName', e.target.value)}
                placeholder={lang === 'de' ? 'Hier Vorname eintragen...' : 'Enter first name here...'}
                className="print:placeholder:text-transparent w-full border-b-2 border-slate-800 bg-transparent py-1 px-1 font-mono text-sm font-bold text-slate-900 outline-none focus:border-b-2 focus:border-blue-900 transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            <div className="flex flex-col">
              <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-0.5">
                {t.birthDate}
              </label>
              <input
                type="text"
                value={details.birthDate}
                onChange={(e) => handleChange('birthDate', e.target.value)}
                placeholder="15.03.1996"
                className="print:placeholder:text-transparent w-full border-b-2 border-slate-800 bg-transparent py-1 px-1 font-mono text-sm font-bold text-slate-900 outline-none focus:border-b-2 focus:border-blue-900 transition-colors"
              />
            </div>

            <div className="flex flex-col">
              <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-0.5">
                {t.ptnNumber}
              </label>
              <input
                type="text"
                value={details.ptnNumber}
                onChange={(e) => handleChange('ptnNumber', e.target.value)}
                placeholder="PTN-89412"
                className="print:placeholder:text-transparent w-full border-b-2 border-slate-800 bg-transparent py-1 px-1 font-mono text-sm font-bold text-slate-900 outline-none focus:border-b-2 focus:border-blue-900 transition-colors"
              />
            </div>

            <div className="flex flex-col justify-end">
              <div className="text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                {t.examStatus} & {t.variantLabel}
              </div>
              <div className="border-b-2 border-slate-800 pb-1.5 flex items-center justify-between text-xs font-mono">
                <span className="font-bold text-slate-900">[X] {examType === 'erw' ? t.adultExam : t.youthExam}</span>
                <span className="font-bold bg-slate-900 text-white px-2 py-0.2 rounded text-[10px]">
                  {examVariant}
                </span>
                <span className="text-[10px] text-slate-500">{examCode}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            <div className="flex flex-col">
              <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-0.5">
                {t.institution}
              </label>
              <input
                type="text"
                value={details.institution}
                onChange={(e) => handleChange('institution', e.target.value)}
                placeholder={lang === 'de' ? 'z.B. Goethe-Institut' : 'e.g. Goethe-Institut'}
                className="print:placeholder:text-transparent w-full border-b-2 border-slate-800 bg-transparent py-1 px-1 text-sm font-medium text-slate-900 outline-none focus:border-b-2 focus:border-blue-900 transition-colors"
              />
            </div>

            <div className="flex flex-col">
              <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-0.5">
                {t.city}
              </label>
              <input
                type="text"
                value={details.city}
                onChange={(e) => handleChange('city', e.target.value)}
                placeholder={lang === 'de' ? 'z.B. München' : 'e.g. London'}
                className="print:placeholder:text-transparent w-full border-b-2 border-slate-800 bg-transparent py-1 px-1 text-sm font-medium text-slate-900 outline-none focus:border-b-2 focus:border-blue-900 transition-colors"
              />
            </div>

            <div className="flex flex-col">
              <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-0.5">
                {t.examDate}
              </label>
              <input
                type="text"
                value={details.examDate}
                onChange={(e) => handleChange('examDate', e.target.value)}
                placeholder={new Date().toLocaleDateString(lang === 'de' ? 'de-DE' : 'en-GB')}
                className="print:placeholder:text-transparent w-full border-b-2 border-slate-800 bg-transparent py-1 px-1 font-mono text-sm font-bold text-slate-900 outline-none focus:border-b-2 focus:border-blue-900 transition-colors"
              />
            </div>
          </div>

          <div className="flex flex-col pt-1">
            <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-0.5">
              {t.signature}
            </label>
            <input
              type="text"
              value={details.signature}
              onChange={(e) => handleChange('signature', e.target.value)}
              placeholder={lang === 'de' ? 'Hier unterschreiben...' : 'Sign here...'}
              className="print:placeholder:text-transparent w-full border-b-2 border-slate-800 bg-transparent py-1 px-1 font-serif italic text-base text-slate-900 outline-none focus:border-b-2 focus:border-blue-900 transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Official Instructions bar */}
      <div className="mt-3 pt-2 flex flex-wrap items-center justify-between text-[11px] text-slate-600 border-t border-slate-200 gap-2">
        <div>
          <strong className="text-slate-900">{t.instructionsHeader}: </strong>
          <span>{t.instructionsText}</span>
        </div>
        <div className="font-mono text-[10px] text-slate-400 shrink-0">
          Start Deutsch 1 · {examCode}
        </div>
      </div>
    </div>
  );
};
