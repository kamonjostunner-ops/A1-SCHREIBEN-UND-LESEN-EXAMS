import React, { useState } from 'react';
import {
  CandidateDetails,
  ExamSet,
  Language,
  ReadabilitySettings,
  FontFamily,
  FontSize,
  LineSpacing,
  TextAlignment,
} from '../../types/schreibenExam';
import {
  UserCheck,
  FileText,
  Type,
  AlignLeft,
  AlignJustify,
  Sliders,
  X,
} from 'lucide-react';

interface PreviewEditPanelProps {
  examSet: ExamSet;
  onUpdateExamSet: (updatedSet: ExamSet) => void;
  candidateDetails: CandidateDetails;
  onUpdateCandidate: (updatedCandidate: CandidateDetails) => void;
  settings: ReadabilitySettings;
  onUpdateSettings: (newSettings: ReadabilitySettings) => void;
  lang: Language;
  onClose?: () => void;
}

export const PreviewEditPanel: React.FC<PreviewEditPanelProps> = ({
  examSet,
  onUpdateExamSet,
  candidateDetails,
  onUpdateCandidate,
  settings,
  onUpdateSettings,
  lang,
  onClose,
}) => {
  const isDe = lang === 'de';

  const [activeTab, setActiveTab] = useState<'candidate' | 'prompts' | 'formatting'>('prompts');
  const [activeTaskTab, setActiveTaskTab] = useState<'teil1' | 'teil2'>('teil1');

  const handleCandidateChange = (field: keyof CandidateDetails, val: string) => {
    onUpdateCandidate({
      ...candidateDetails,
      [field]: val,
    });
  };

  const cloneSet = (): ExamSet => JSON.parse(JSON.stringify(examSet));

  // Teil 1 (Formular) handlers
  const handleTeil1Field = (key: 'formTitle' | 'formSubtitle' | 'scenario' | 'promptNotes', val: string) => {
    const updated = cloneSet();
    updated.tasks.teil1[key] = val;
    onUpdateExamSet(updated);
  };

  const handleTeil1ExampleChange = (key: 'label' | 'value', val: string) => {
    const updated = cloneSet();
    updated.tasks.teil1.exampleField[key] = val;
    onUpdateExamSet(updated);
  };

  const handleTeil1FormRowChange = (idx: number, key: 'label' | 'hint', val: string) => {
    const updated = cloneSet();
    if (updated.tasks.teil1.fields[idx]) {
      updated.tasks.teil1.fields[idx][key] = val;
      onUpdateExamSet(updated);
    }
  };

  // Teil 2 (Short Email ~30w) handlers
  const handleTeil2Field = (key: 'recipient' | 'scenario' | 'promptNotes', val: string) => {
    const updated = cloneSet();
    updated.tasks.teil2[key] = val;
    onUpdateExamSet(updated);
  };

  const handleTeil2RegisterChange = (val: 'informell' | 'formell') => {
    const updated = cloneSet();
    updated.tasks.teil2.register = val;
    onUpdateExamSet(updated);
  };

  const handleTeil2BulletChange = (idx: number, val: string) => {
    const updated = cloneSet();
    updated.tasks.teil2.bullets[idx] = val;
    onUpdateExamSet(updated);
  };

  return (
    <div className="bg-slate-900 border-2 border-slate-700 rounded-2xl shadow-2xl text-slate-100 flex flex-col h-full overflow-hidden text-xs">
      {/* Header */}
      <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-500 text-slate-950 font-black flex items-center justify-center shadow-md">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-white">
              {isDe ? 'Inline-Editor für Vorschau' : 'Preview Inline Editor'}
            </h3>
            <p className="text-[11px] text-slate-400 font-mono">
              Satz {examSet.id} · {examSet.code}
            </p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Main Tab Navigation */}
      <div className="flex border-b border-slate-800 bg-slate-900/90 px-3 pt-2 gap-1 text-xs">
        <button
          onClick={() => setActiveTab('prompts')}
          className={`px-3 py-2 font-bold rounded-t-lg transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'prompts'
              ? 'bg-amber-500 text-slate-950 shadow-sm'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>{isDe ? 'Aufgaben-Texte' : 'Task Prompts'}</span>
        </button>
        <button
          onClick={() => setActiveTab('candidate')}
          className={`px-3 py-2 font-bold rounded-t-lg transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'candidate'
              ? 'bg-amber-500 text-slate-950 shadow-sm'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <UserCheck className="w-3.5 h-3.5" />
          <span>{isDe ? 'Kandidaten-Daten' : 'Candidate Details'}</span>
        </button>
        <button
          onClick={() => setActiveTab('formatting')}
          className={`px-3 py-2 font-bold rounded-t-lg transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'formatting'
              ? 'bg-amber-500 text-slate-950 shadow-sm'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Type className="w-3.5 h-3.5" />
          <span>{isDe ? 'Formatierung' : 'Formatting'}</span>
        </button>
      </div>

      {/* Content Body */}
      <div className="p-4 overflow-y-auto space-y-4 flex-1 max-h-[640px]">
        {activeTab === 'prompts' && (
          <div className="space-y-4">
            {/* 2 Task Sub-Tabs */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => setActiveTaskTab('teil1')}
                className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  activeTaskTab === 'teil1'
                    ? 'bg-amber-500 text-slate-950 shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {isDe ? 'Teil 1: Formular' : 'Part 1: Form'}
              </button>
              <button
                onClick={() => setActiveTaskTab('teil2')}
                className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  activeTaskTab === 'teil2'
                    ? 'bg-amber-500 text-slate-950 shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {isDe ? 'Teil 2: Kurze E-Mail' : 'Part 2: Short Email'}
              </button>
            </div>

            {/* TEIL 1 EDITOR */}
            {activeTaskTab === 'teil1' && (
              <div className="space-y-3 bg-slate-950/60 p-3.5 rounded-xl border border-slate-800">
                <div className="font-bold text-amber-400 flex items-center justify-between">
                  <span>{isDe ? 'Teil 1: Formular ausfüllen' : 'Part 1: Form Completion'}</span>
                  <span className="text-[10px] text-slate-400 font-mono">5 Felder · 5 Rohp.</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-0.5">
                      {isDe ? 'Formulartitel' : 'Form Title'}
                    </label>
                    <input
                      type="text"
                      value={examSet.tasks.teil1.formTitle}
                      onChange={(e) => handleTeil1Field('formTitle', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-0.5">
                      {isDe ? 'Untertitel' : 'Form Subtitle'}
                    </label>
                    <input
                      type="text"
                      value={examSet.tasks.teil1.formSubtitle || ''}
                      onChange={(e) => handleTeil1Field('formSubtitle', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-300 block">
                    {isDe ? 'Ausgangssituation / Angaben' : 'Scenario & Details'}
                  </label>
                  <textarea
                    rows={3}
                    value={examSet.tasks.teil1.scenario}
                    onChange={(e) => handleTeil1Field('scenario', e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-100 outline-none focus:border-amber-400"
                  />
                </div>

                <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800 space-y-2">
                  <span className="text-[10px] font-bold uppercase text-amber-300 block">
                    {isDe ? 'Beispielzeile (0)' : 'Example Row (0)'}
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={examSet.tasks.teil1.exampleField.label}
                      onChange={(e) => handleTeil1ExampleChange('label', e.target.value)}
                      placeholder="Label"
                      className="bg-slate-850 border border-slate-700 rounded px-2 py-1 text-xs text-slate-100 outline-none"
                    />
                    <input
                      type="text"
                      value={examSet.tasks.teil1.exampleField.value}
                      onChange={(e) => handleTeil1ExampleChange('value', e.target.value)}
                      placeholder="Beispielwert"
                      className="bg-slate-850 border border-slate-700 rounded px-2 py-1 text-xs text-slate-100 outline-none font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <label className="text-[11px] font-bold text-slate-300 block">
                    {isDe ? '5 Formularfelder (1–5)' : '5 Form Fields (1–5)'}
                  </label>
                  {examSet.tasks.teil1.fields.map((f, idx) => (
                    <div key={f.number} className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-300 font-bold font-mono text-[10px] flex items-center justify-center shrink-0">
                        {f.number}
                      </span>
                      <input
                        type="text"
                        value={f.label}
                        onChange={(e) => handleTeil1FormRowChange(idx, 'label', e.target.value)}
                        className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-100 outline-none focus:border-amber-400"
                      />
                      <input
                        type="text"
                        value={f.hint || ''}
                        onChange={(e) => handleTeil1FormRowChange(idx, 'hint', e.target.value)}
                        placeholder={isDe ? 'Hinweis' : 'Hint'}
                        className="w-28 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-slate-300 outline-none focus:border-amber-400"
                      />
                    </div>
                  ))}
                </div>

                <div className="space-y-1 pt-1">
                  <label className="text-[11px] font-bold text-slate-300 block">
                    {isDe ? 'Prüfungshinweis / Anweisung' : 'Prompt Notes'}
                  </label>
                  <input
                    type="text"
                    value={examSet.tasks.teil1.promptNotes}
                    onChange={(e) => handleTeil1Field('promptNotes', e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 outline-none focus:border-amber-400"
                  />
                </div>
              </div>
            )}

            {/* TEIL 2 EDITOR */}
            {activeTaskTab === 'teil2' && (
              <div className="space-y-3 bg-slate-950/60 p-3.5 rounded-xl border border-slate-800">
                <div className="font-bold text-amber-400 flex items-center justify-between">
                  <span>{isDe ? 'Teil 2: Kurze E-Mail / Brief' : 'Part 2: Short Email / Letter'}</span>
                  <span className="text-[10px] text-slate-400 font-mono">ca. 30 Wörter · 10 Rohp.</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-0.5">
                      {isDe ? 'Empfänger/-in' : 'Recipient'}
                    </label>
                    <input
                      type="text"
                      value={examSet.tasks.teil2.recipient}
                      onChange={(e) => handleTeil2Field('recipient', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-0.5">
                      {isDe ? 'Anredeform (Register)' : 'Register'}
                    </label>
                    <div className="grid grid-cols-2 gap-1">
                      {(['informell', 'formell'] as const).map((reg) => (
                        <button
                          key={reg}
                          type="button"
                          onClick={() => handleTeil2RegisterChange(reg)}
                          className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border cursor-pointer ${
                            examSet.tasks.teil2.register === reg
                              ? 'bg-amber-500 text-slate-950 border-amber-400'
                              : 'bg-slate-900 text-slate-300 border-slate-700'
                          }`}
                        >
                          {reg === 'informell' ? 'Du (Informell)' : 'Sie (Formell)'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-300 block">
                    {isDe ? 'Ausgangssituation / Szenario' : 'Scenario Context'}
                  </label>
                  <textarea
                    rows={3}
                    value={examSet.tasks.teil2.scenario}
                    onChange={(e) => handleTeil2Field('scenario', e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-100 outline-none focus:border-amber-400"
                  />
                </div>

                <div className="space-y-2 pt-1">
                  <label className="text-[11px] font-bold text-slate-300 block">
                    {isDe ? '3 Geforderte Inhaltspunkte' : '3 Guided Bullet Points'}
                  </label>
                  {examSet.tasks.teil2.bullets.map((bullet, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-300 font-bold font-mono text-[10px] flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <input
                        type="text"
                        value={bullet}
                        onChange={(e) => handleTeil2BulletChange(idx, e.target.value)}
                        className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 outline-none focus:border-amber-400"
                      />
                    </div>
                  ))}
                </div>

                <div className="space-y-1 pt-1">
                  <label className="text-[11px] font-bold text-slate-300 block">
                    {isDe ? 'Prüfungshinweis / Anweisung' : 'Prompt Notes'}
                  </label>
                  <input
                    type="text"
                    value={examSet.tasks.teil2.promptNotes}
                    onChange={(e) => handleTeil2Field('promptNotes', e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 outline-none focus:border-amber-400"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CANDIDATE DETAILS */}
        {activeTab === 'candidate' && (
          <div className="space-y-3 bg-slate-950/60 p-3.5 rounded-xl border border-slate-800">
            <div className="font-bold text-amber-400 flex items-center justify-between pb-1 border-b border-slate-800">
              <span>{isDe ? 'Kandidatendaten (Deckblatt & Kopfzeile)' : 'Candidate Details'}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-0.5">Nachname</label>
                <input
                  type="text"
                  value={candidateDetails.lastName}
                  onChange={(e) => handleCandidateChange('lastName', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white outline-none focus:border-amber-400 font-bold"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-0.5">Vorname</label>
                <input
                  type="text"
                  value={candidateDetails.firstName}
                  onChange={(e) => handleCandidateChange('firstName', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white outline-none focus:border-amber-400 font-bold"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-0.5">Geburtsdatum</label>
                <input
                  type="text"
                  value={candidateDetails.birthDate}
                  onChange={(e) => handleCandidateChange('birthDate', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white outline-none focus:border-amber-400 font-mono"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-0.5">PTN-Nummer</label>
                <input
                  type="text"
                  value={candidateDetails.ptnNumber}
                  onChange={(e) => handleCandidateChange('ptnNumber', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white outline-none focus:border-amber-400 font-mono"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-0.5">Institution / Zentrum</label>
                <input
                  type="text"
                  value={candidateDetails.institution}
                  onChange={(e) => handleCandidateChange('institution', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-0.5">Ort</label>
                <input
                  type="text"
                  value={candidateDetails.city}
                  onChange={(e) => handleCandidateChange('city', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white outline-none focus:border-amber-400"
                />
              </div>
              <div className="col-span-2">
                <label className="text-[10px] font-bold text-slate-400 block mb-0.5">Prüfungsdatum</label>
                <input
                  type="text"
                  value={candidateDetails.examDate}
                  onChange={(e) => handleCandidateChange('examDate', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white outline-none focus:border-amber-400 font-mono"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: TYPOGRAPHY & FORMATTING */}
        {activeTab === 'formatting' && (
          <div className="space-y-3 bg-slate-950/60 p-3.5 rounded-xl border border-slate-800">
            <div className="font-bold text-amber-400 flex items-center justify-between pb-1 border-b border-slate-800">
              <span>{isDe ? 'Typografie & Layout-Werkzeuge' : 'Typography & Layout'}</span>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-300 block">
                {isDe ? 'Schriftart (Font Family)' : 'Font Family'}
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'sans', label: 'Grotesk (Sans)' },
                  { id: 'serif', label: 'Antiqua (Serif)' },
                  { id: 'mono', label: 'Mono' },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => onUpdateSettings({ ...settings, fontFamily: f.id as FontFamily })}
                    className={`py-1.5 px-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                      settings.fontFamily === f.id
                        ? 'bg-amber-500 text-slate-950 font-bold border-amber-400 shadow'
                        : 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-300 block">
                {isDe ? 'Schriftgröße' : 'Font Size'}
              </label>
              <div className="grid grid-cols-4 gap-1">
                {[
                  { id: 'sm', label: isDe ? 'Kompakt' : 'Compact' },
                  { id: 'base', label: 'Normal' },
                  { id: 'lg', label: isDe ? 'Groß' : 'Large' },
                  { id: 'xl', label: isDe ? 'Sehr groß' : 'XL' },
                ].map((s) => (
                  <button
                    key={s.id}
                    onClick={() => onUpdateSettings({ ...settings, fontSize: s.id as FontSize })}
                    className={`py-1.5 px-1 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors text-center ${
                      settings.fontSize === s.id
                        ? 'bg-amber-500 text-slate-950 font-bold border-amber-400 shadow'
                        : 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-300 block">
                {isDe ? 'Zeilenabstand' : 'Line Spacing'}
              </label>
              <div className="grid grid-cols-4 gap-1">
                {[
                  { id: 'compact', label: isDe ? 'Eng' : 'Tight' },
                  { id: 'normal', label: 'Normal' },
                  { id: 'relaxed', label: isDe ? 'Locker' : 'Relaxed' },
                  { id: 'loose', label: isDe ? 'Weit' : 'Loose' },
                ].map((sp) => (
                  <button
                    key={sp.id}
                    onClick={() => onUpdateSettings({ ...settings, lineSpacing: sp.id as LineSpacing })}
                    className={`py-1.5 px-1 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors text-center ${
                      settings.lineSpacing === sp.id
                        ? 'bg-amber-500 text-slate-950 font-bold border-amber-400 shadow'
                        : 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800'
                    }`}
                  >
                    {sp.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-300 block">
                {isDe ? 'Textausrichtung' : 'Text Alignment'}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => onUpdateSettings({ ...settings, textAlign: 'left' as TextAlignment })}
                  className={`py-1.5 px-3 rounded-lg border text-xs font-semibold cursor-pointer transition-colors flex items-center justify-center gap-1.5 ${
                    settings.textAlign === 'left'
                      ? 'bg-amber-500 text-slate-950 font-bold border-amber-400 shadow'
                      : 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800'
                  }`}
                >
                  <AlignLeft className="w-3.5 h-3.5" />
                  <span>{isDe ? 'Linksbündig' : 'Left'}</span>
                </button>
                <button
                  onClick={() => onUpdateSettings({ ...settings, textAlign: 'justify' as TextAlignment })}
                  className={`py-1.5 px-3 rounded-lg border text-xs font-semibold cursor-pointer transition-colors flex items-center justify-center gap-1.5 ${
                    settings.textAlign === 'justify'
                      ? 'bg-amber-500 text-slate-950 font-bold border-amber-400 shadow'
                      : 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800'
                  }`}
                >
                  <AlignJustify className="w-3.5 h-3.5" />
                  <span>{isDe ? 'Blocksatz' : 'Justify'}</span>
                </button>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-300 font-semibold">
                {isDe ? 'Schreiblinien auf Antwortbögen' : 'Ruled lines on answer sheets'}
              </span>
              <input
                type="checkbox"
                checked={settings.showRuledLines}
                onChange={(e) => onUpdateSettings({ ...settings, showRuledLines: e.target.checked })}
                className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
