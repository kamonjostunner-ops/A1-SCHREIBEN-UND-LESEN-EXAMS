import React, { useState } from 'react';
import {
  ExamModel,
  Teil1Item,
  Teil2Situation,
  Teil3SignItem,
  SpaceLineConfig,
  DEFAULT_SPACE_LINE_CONFIG,
} from '../../types/lesenExam';
import { Language } from '../../utils/lesen/i18n';
import { B1LinterPanel } from './B1LinterPanel';
import { KeyDistributionWidget } from './KeyDistributionWidget';
import { GermanTtsPlayer } from './GermanTtsPlayer';
import { ProctorProtocolModal } from './ProctorProtocolModal';
import {
  Shuffle,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Mail,
  LayoutGrid,
  ShieldAlert,
  FileText,
  AlignJustify,
  Settings,
  BookOpen,
  Hash,
  Award,
  Layers,
} from 'lucide-react';

interface Props {
  exam: ExamModel;
  onUpdateExam: (updated: ExamModel) => void;
  lang?: Language;
}

export const ExamEditor: React.FC<Props> = ({ exam, onUpdateExam, lang = 'de' }) => {
  const [activeTab, setActiveTab] = useState<
    'teil1' | 'teil2' | 'teil3' | 'spaceLines' | 'settings' | 'meta'
  >('teil1');

  const [showProctorModal, setShowProctorModal] = useState<boolean>(false);
  const [expandedEvidence, setExpandedEvidence] = useState<Record<string, boolean>>({});

  const cloneExam = (): ExamModel => JSON.parse(JSON.stringify(exam));

  const toggleEvidence = (itemId: string) => {
    setExpandedEvidence((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }));
  };

  const updateTeil1Items = (items: Teil1Item[]) => {
    const renumbered = items.map((it, idx) => ({ ...it, number: idx + 1 }));
    const cloned = cloneExam();
    cloned.teil1.items = renumbered;
    onUpdateExam(cloned);
  };

  const updateTeil2Situations = (situations: Teil2Situation[]) => {
    const renumbered = situations.map((s, idx) => ({ ...s, number: 6 + idx }));
    const cloned = cloneExam();
    cloned.teil2.situations = renumbered;
    onUpdateExam(cloned);
  };

  const updateTeil3Items = (items: Teil3SignItem[]) => {
    const renumbered = items.map((it, idx) => ({ ...it, number: 11 + idx }));
    const cloned = cloneExam();
    cloned.teil3.items = renumbered;
    onUpdateExam(cloned);
  };

  const shuffleTeil1 = () => {
    const shuffled = [...exam.teil1.items].sort(() => Math.random() - 0.5);
    updateTeil1Items(shuffled);
  };

  const shuffleTeil2 = () => {
    const shuffled = [...exam.teil2.situations].sort(() => Math.random() - 0.5);
    updateTeil2Situations(shuffled);
  };

  const shuffleTeil3 = () => {
    const shuffled = [...exam.teil3.items].sort(() => Math.random() - 0.5);
    updateTeil3Items(shuffled);
  };

  const currentSpaceLines: SpaceLineConfig = exam.styleConfig?.spaceLines || DEFAULT_SPACE_LINE_CONFIG;

  const updateSpaceLines = (partial: Partial<SpaceLineConfig>) => {
    const cloned = cloneExam();
    cloned.styleConfig = {
      ...cloned.styleConfig,
      spaceLines: {
        ...currentSpaceLines,
        ...partial,
      },
    };
    onUpdateExam(cloned);
  };

  return (
    <div className="space-y-6">
      <KeyDistributionWidget exam={exam} onUpdateExam={onUpdateExam} lang={lang} />

      <div className="bg-slate-800 border border-slate-700 rounded-2xl shadow-xl overflow-hidden text-slate-200">
        {/* Tab Navigation */}
        <div className="flex items-center gap-1 p-2 bg-slate-900 border-b border-slate-700 overflow-x-auto text-xs font-bold scrollbar-thin">
          <button
            onClick={() => setActiveTab('teil1')}
            className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'teil1'
                ? 'bg-amber-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Mail className="w-4 h-4" />
            {lang === 'en' ? 'Part 1 (1–5)' : 'Teil 1 (1–5 E-Mails)'}
          </button>
          <button
            onClick={() => setActiveTab('teil2')}
            className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'teil2'
                ? 'bg-amber-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            {lang === 'en' ? 'Part 2 (6–10 a/b)' : 'Teil 2 (6–10 a/b)'}
          </button>
          <button
            onClick={() => setActiveTab('teil3')}
            className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'teil3'
                ? 'bg-amber-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            {lang === 'en' ? 'Part 3 (11–15 Signs)' : 'Teil 3 (11–15 Schilder)'}
          </button>
          <button
            onClick={() => setActiveTab('spaceLines')}
            className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'spaceLines'
                ? 'bg-amber-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <AlignJustify className="w-4 h-4" />
            {lang === 'en' ? 'Lines & Scratchpad' : 'Zeilennummer & Notizzeilen'}
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-amber-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Settings className="w-4 h-4" />
            {lang === 'en' ? 'Lesen Settings' : 'Lesen Einstellungen'}
          </button>
          <button
            onClick={() => setActiveTab('meta')}
            className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'meta'
                ? 'bg-amber-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <FileText className="w-4 h-4" />
            {lang === 'en' ? 'Header & Metadata' : 'Kopfzeile & Metadaten'}
          </button>
        </div>

        {/* Editor Body */}
        <div className="p-6">
          {/* TEIL 1 TAB */}
          {activeTab === 'teil1' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700 pb-3">
                <div>
                  <h3 className="font-bold text-white text-base">Teil 1: Zwei kurze E-Mails / Nachrichten (Richtig/Falsch)</h3>
                  <p className="text-xs text-slate-400">Aufgaben 1 bis 5 (Arbeitszeit: ca. {exam.teil1.workTimeMinutes} Minuten · 5 Rohpunkte)</p>
                </div>
                <div className="flex items-center gap-2">
                  <GermanTtsPlayer
                    text={`${exam.teil1.message1.greeting} ${exam.teil1.message1.body} ${exam.teil1.message2.greeting} ${exam.teil1.message2.body}`}
                    label="Beide Texte vorlesen"
                  />
                  <button
                    onClick={shuffleTeil1}
                    className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-xs font-semibold rounded-lg flex items-center gap-1.5 text-slate-200 cursor-pointer shadow-sm"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    Aufgaben mischen
                  </button>
                </div>
              </div>

              {/* Message 1 & Message 2 Editors */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {(['message1', 'message2'] as const).map((msgKey, mIdx) => {
                  const msg = exam.teil1[msgKey];
                  return (
                    <div key={msgKey} className="p-4 bg-slate-900 border border-slate-700 rounded-xl space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-amber-400 uppercase">{msg.label}</span>
                        <GermanTtsPlayer text={`${msg.greeting} ${msg.body}`} label={`Text ${mIdx + 1}`} />
                      </div>

                      <B1LinterPanel
                        text={msg.body}
                        targetType={msgKey === 'message1' ? 'teil1_msg1' : 'teil1_msg2'}
                        title={`GER A1-Linter: ${msg.label} (Ziel: 35–85 Wörter)`}
                        lang={lang}
                      />

                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={msg.sender}
                          onChange={(e) => {
                            const cloned = cloneExam();
                            cloned.teil1[msgKey].sender = e.target.value;
                            onUpdateExam(cloned);
                          }}
                          className="bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                          placeholder="Absender"
                        />
                        <input
                          type="text"
                          value={msg.subject}
                          onChange={(e) => {
                            const cloned = cloneExam();
                            cloned.teil1[msgKey].subject = e.target.value;
                            onUpdateExam(cloned);
                          }}
                          className="bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                          placeholder="Betreff"
                        />
                      </div>

                      <input
                        type="text"
                        value={msg.greeting}
                        onChange={(e) => {
                          const cloned = cloneExam();
                          cloned.teil1[msgKey].greeting = e.target.value;
                          onUpdateExam(cloned);
                        }}
                        className="w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                        placeholder="Anrede"
                      />

                      <textarea
                        rows={5}
                        value={msg.body}
                        onChange={(e) => {
                          const cloned = cloneExam();
                          cloned.teil1[msgKey].body = e.target.value;
                          onUpdateExam(cloned);
                        }}
                        className="w-full bg-slate-800 border border-slate-700 rounded p-2.5 text-xs text-white font-mono leading-relaxed"
                      />

                      <input
                        type="text"
                        value={msg.signoff}
                        onChange={(e) => {
                          const cloned = cloneExam();
                          cloned.teil1[msgKey].signoff = e.target.value;
                          onUpdateExam(cloned);
                        }}
                        className="w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                        placeholder="Grußformel"
                      />
                    </div>
                  );
                })}
              </div>

              {/* Beispiel 0 */}
              <div className="p-3 bg-slate-900/80 border border-slate-700 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-amber-400 uppercase">Beispiel (0)</span>
                  <span className="text-[10px] text-slate-400 italic">Offizielles Musterbeispiel</span>
                </div>
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={exam.teil1.beispiel.statement}
                    onChange={(e) => {
                      const cloned = cloneExam();
                      cloned.teil1.beispiel.statement = e.target.value;
                      onUpdateExam(cloned);
                    }}
                    className="flex-1 bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                  />
                  <select
                    value={exam.teil1.beispiel.answer}
                    onChange={(e) => {
                      const cloned = cloneExam();
                      cloned.teil1.beispiel.answer = e.target.value as 'Richtig' | 'Falsch';
                      onUpdateExam(cloned);
                    }}
                    className="bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white font-bold"
                  >
                    <option value="Richtig">Richtig</option>
                    <option value="Falsch">Falsch</option>
                  </select>
                </div>
              </div>

              {/* Items 1 - 5 */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-300">Aufgaben 1 bis {exam.teil1.items.length}</label>
                  <button
                    onClick={() => {
                      const newItems = [
                        ...exam.teil1.items,
                        {
                          id: `t1-${Date.now()}`,
                          number: exam.teil1.items.length + 1,
                          statement: 'Neue A1-Aussage...',
                          correctAnswer: 'Richtig' as const,
                          textReference: 'Nachricht 1',
                          justification: 'Bestätigt im Text.',
                        },
                      ];
                      updateTeil1Items(newItems);
                    }}
                    className="px-2.5 py-1 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-[11px] rounded flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Aufgabe hinzufügen
                  </button>
                </div>

                {exam.teil1.items.map((item, idx) => (
                  <div key={item.id} className="p-3 bg-slate-900 border border-slate-700 rounded-lg space-y-2">
                    <div className="flex items-center gap-3">
                      <span className="w-6 font-bold text-amber-400 font-mono text-center">{item.number}</span>
                      <input
                        type="text"
                        value={item.statement}
                        onChange={(e) => {
                          const updated = [...exam.teil1.items];
                          updated[idx].statement = e.target.value;
                          updateTeil1Items(updated);
                        }}
                        className="flex-1 bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                      />
                      <select
                        value={item.correctAnswer}
                        onChange={(e) => {
                          const updated = [...exam.teil1.items];
                          updated[idx].correctAnswer = e.target.value as 'Richtig' | 'Falsch';
                          updateTeil1Items(updated);
                        }}
                        className="bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-xs text-white font-bold"
                      >
                        <option value="Richtig">Richtig</option>
                        <option value="Falsch">Falsch</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => toggleEvidence(item.id)}
                        className={`px-2 py-1 rounded text-[11px] font-mono font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                          expandedEvidence[item.id]
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        <BookOpen className="w-3 h-3" />
                        <span>Beleg</span>
                      </button>
                      <div className="flex items-center gap-1">
                        <button
                          disabled={idx === 0}
                          onClick={() => {
                            const copy = [...exam.teil1.items];
                            [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                            updateTeil1Items(copy);
                          }}
                          className="p-1 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ChevronUp className="w-4 h-4" />
                        </button>
                        <button
                          disabled={idx === exam.teil1.items.length - 1}
                          onClick={() => {
                            const copy = [...exam.teil1.items];
                            [copy[idx + 1], copy[idx]] = [copy[idx], copy[idx + 1]];
                            updateTeil1Items(copy);
                          }}
                          className="p-1 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ChevronDown className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => updateTeil1Items(exam.teil1.items.filter((_, i) => i !== idx))}
                          className="p-1 text-rose-400 hover:text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {expandedEvidence[item.id] && (
                      <div className="p-2.5 bg-slate-800/80 rounded border border-amber-500/30 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <div>
                          <label className="block text-[10px] text-amber-300 font-bold mb-0.5">Textbeleg</label>
                          <input
                            type="text"
                            value={item.textReference || ''}
                            onChange={(e) => {
                              const updated = [...exam.teil1.items];
                              updated[idx].textReference = e.target.value;
                              updateTeil1Items(updated);
                            }}
                            className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-amber-300 font-bold mb-0.5">Prüferbegründung</label>
                          <input
                            type="text"
                            value={item.justification || ''}
                            onChange={(e) => {
                              const updated = [...exam.teil1.items];
                              updated[idx].justification = e.target.value;
                              updateTeil1Items(updated);
                            }}
                            className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-white"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TEIL 2 TAB */}
          {activeTab === 'teil2' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700 pb-3">
                <div>
                  <h3 className="font-bold text-white text-base">Teil 2: Alltagssituationen & Option a / Option b</h3>
                  <p className="text-xs text-slate-400">Aufgaben 6 bis 10 (Arbeitszeit: ca. {exam.teil2.workTimeMinutes} Minuten · 5 Rohpunkte)</p>
                </div>
                <button
                  onClick={shuffleTeil2}
                  className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-xs font-semibold rounded-lg flex items-center gap-1.5 text-slate-200 cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Situationen mischen</span>
                </button>
              </div>

              {/* Beispiel 0 */}
              <div className="p-4 bg-slate-900/80 border border-slate-700 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-amber-400 uppercase">Beispiel (0)</span>
                  <select
                    value={exam.teil2.beispiel.answer}
                    onChange={(e) => {
                      const cloned = cloneExam();
                      cloned.teil2.beispiel.answer = e.target.value as 'a' | 'b';
                      onUpdateExam(cloned);
                    }}
                    className="bg-slate-800 border border-slate-700 rounded px-2 py-1 text-xs font-bold text-amber-400 uppercase"
                  >
                    <option value="a">Option A</option>
                    <option value="b">Option B</option>
                  </select>
                </div>
                <input
                  type="text"
                  value={exam.teil2.beispiel.situation}
                  onChange={(e) => {
                    const cloned = cloneExam();
                    cloned.teil2.beispiel.situation = e.target.value;
                    onUpdateExam(cloned);
                  }}
                  className="w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                />
              </div>

              {/* Situations 6 - 10 */}
              <div className="space-y-4">
                {exam.teil2.situations.map((sit, idx) => (
                  <div key={sit.id} className="p-4 bg-slate-900 border border-slate-700 rounded-xl space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-bold text-amber-400 text-xs font-mono">Aufgabe {sit.number}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-slate-400">Richtige Option:</span>
                        <select
                          value={sit.correctAnswer}
                          onChange={(e) => {
                            const cloned = cloneExam();
                            cloned.teil2.situations[idx].correctAnswer = e.target.value as 'a' | 'b';
                            onUpdateExam(cloned);
                          }}
                          className="bg-slate-800 border border-slate-700 rounded px-2.5 py-1 text-xs font-bold text-amber-400 uppercase"
                        >
                          <option value="a">a</option>
                          <option value="b">b</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => toggleEvidence(sit.id)}
                          className={`px-2 py-1 rounded text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer ${
                            expandedEvidence[sit.id] ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          <BookOpen className="w-3 h-3" />
                          <span>Beleg</span>
                        </button>
                      </div>
                    </div>

                    <input
                      type="text"
                      value={sit.situation}
                      onChange={(e) => {
                        const cloned = cloneExam();
                        cloned.teil2.situations[idx].situation = e.target.value;
                        onUpdateExam(cloned);
                      }}
                      className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-1.5 text-xs text-white font-semibold"
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {(['optionA', 'optionB'] as const).map((optKey) => {
                        const opt = sit[optKey];
                        const letter = optKey === 'optionA' ? 'a' : 'b';
                        const isCorrect = sit.correctAnswer === letter;
                        return (
                          <div
                            key={optKey}
                            className={`p-3 rounded-lg border space-y-2 ${
                              isCorrect ? 'bg-emerald-950/20 border-emerald-500/40' : 'bg-slate-800/60 border-slate-700'
                            }`}
                          >
                            <div className="flex items-center justify-between text-[11px] font-bold">
                              <span className={isCorrect ? 'text-emerald-400' : 'text-slate-400'}>
                                Option {letter.toUpperCase()} {isCorrect ? '(Lösung)' : ''}
                              </span>
                            </div>
                            <input
                              type="text"
                              value={opt.title}
                              onChange={(e) => {
                                const cloned = cloneExam();
                                cloned.teil2.situations[idx][optKey].title = e.target.value;
                                onUpdateExam(cloned);
                              }}
                              className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-white font-bold"
                              placeholder="Titel"
                            />
                            <input
                              type="text"
                              value={opt.headerOrUrl}
                              onChange={(e) => {
                                const cloned = cloneExam();
                                cloned.teil2.situations[idx][optKey].headerOrUrl = e.target.value;
                                onUpdateExam(cloned);
                              }}
                              className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-amber-300 font-mono"
                              placeholder="URL / Ort / Kontakt"
                            />
                            <textarea
                              rows={3}
                              value={opt.body}
                              onChange={(e) => {
                                const cloned = cloneExam();
                                cloned.teil2.situations[idx][optKey].body = e.target.value;
                                onUpdateExam(cloned);
                              }}
                              className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-xs text-slate-200"
                            />
                          </div>
                        );
                      })}
                    </div>

                    {expandedEvidence[sit.id] && (
                      <div className="p-2.5 bg-slate-800/80 rounded border border-amber-500/30 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <div>
                          <label className="block text-[10px] text-amber-300 font-bold mb-0.5">Textbeleg</label>
                          <input
                            type="text"
                            value={sit.textReference || ''}
                            onChange={(e) => {
                              const cloned = cloneExam();
                              cloned.teil2.situations[idx].textReference = e.target.value;
                              onUpdateExam(cloned);
                            }}
                            className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-amber-300 font-bold mb-0.5">Prüferbegründung</label>
                          <input
                            type="text"
                            value={sit.justification || ''}
                            onChange={(e) => {
                              const cloned = cloneExam();
                              cloned.teil2.situations[idx].justification = e.target.value;
                              onUpdateExam(cloned);
                            }}
                            className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-white"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TEIL 3 TAB */}
          {activeTab === 'teil3' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700 pb-3">
                <div>
                  <h3 className="font-bold text-white text-base">Teil 3: Öffentliche Schilder & Hinweise (Richtig / Falsch)</h3>
                  <p className="text-xs text-slate-400">Aufgaben 11 bis 15 (Arbeitszeit: ca. {exam.teil3.workTimeMinutes} Minuten · 5 Rohpunkte)</p>
                </div>
                <button
                  onClick={shuffleTeil3}
                  className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-xs font-semibold rounded-lg flex items-center gap-1.5 text-slate-200 cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Schilder mischen</span>
                </button>
              </div>

              {/* Beispiel 0 */}
              <div className="p-4 bg-slate-900/80 border border-slate-700 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-amber-400 uppercase">Beispiel (0) — {exam.teil3.beispiel.locationLabel}</span>
                  <select
                    value={exam.teil3.beispiel.answer}
                    onChange={(e) => {
                      const cloned = cloneExam();
                      cloned.teil3.beispiel.answer = e.target.value as 'Richtig' | 'Falsch';
                      onUpdateExam(cloned);
                    }}
                    className="bg-slate-800 border border-slate-700 rounded px-2 py-1 text-xs font-bold text-white"
                  >
                    <option value="Richtig">Richtig</option>
                    <option value="Falsch">Falsch</option>
                  </select>
                </div>
                <input
                  type="text"
                  value={exam.teil3.beispiel.statement}
                  onChange={(e) => {
                    const cloned = cloneExam();
                    cloned.teil3.beispiel.statement = e.target.value;
                    onUpdateExam(cloned);
                  }}
                  className="w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                />
              </div>

              {/* Items 11 - 15 */}
              <div className="space-y-4">
                {exam.teil3.items.map((item, idx) => (
                  <div key={item.id} className="p-4 bg-slate-900 border border-slate-700 rounded-xl space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-bold text-amber-400 text-xs font-mono">Aufgabe {item.number}</span>
                      <div className="flex items-center gap-2">
                        <GermanTtsPlayer text={`${item.signTitle}. ${item.signBody}`} label="Schild vorlesen" />
                        <select
                          value={item.correctAnswer}
                          onChange={(e) => {
                            const updated = [...exam.teil3.items];
                            updated[idx].correctAnswer = e.target.value as 'Richtig' | 'Falsch';
                            updateTeil3Items(updated);
                          }}
                          className="bg-slate-800 border border-slate-700 rounded px-2.5 py-1 text-xs font-bold text-white"
                        >
                          <option value="Richtig">Richtig</option>
                          <option value="Falsch">Falsch</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => toggleEvidence(item.id)}
                          className={`px-2 py-1 rounded text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer ${
                            expandedEvidence[item.id] ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          <BookOpen className="w-3 h-3" />
                          <span>Beleg</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={item.locationLabel}
                        onChange={(e) => {
                          const updated = [...exam.teil3.items];
                          updated[idx].locationLabel = e.target.value;
                          updateTeil3Items(updated);
                        }}
                        className="bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-slate-300"
                        placeholder="Ort (z.B. Supermarkt)"
                      />
                      <input
                        type="text"
                        value={item.signTitle}
                        onChange={(e) => {
                          const updated = [...exam.teil3.items];
                          updated[idx].signTitle = e.target.value;
                          updateTeil3Items(updated);
                        }}
                        className="bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white font-bold"
                        placeholder="Schild-Überschrift"
                      />
                    </div>

                    <textarea
                      rows={3}
                      value={item.signBody}
                      onChange={(e) => {
                        const updated = [...exam.teil3.items];
                        updated[idx].signBody = e.target.value;
                        updateTeil3Items(updated);
                      }}
                      className="w-full bg-slate-800 border border-slate-700 rounded p-2.5 text-xs text-slate-200 font-mono"
                    />

                    <div>
                      <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Aussage ({item.number})</label>
                      <input
                        type="text"
                        value={item.statement}
                        onChange={(e) => {
                          const updated = [...exam.teil3.items];
                          updated[idx].statement = e.target.value;
                          updateTeil3Items(updated);
                        }}
                        className="w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white font-semibold"
                      />
                    </div>

                    {expandedEvidence[item.id] && (
                      <div className="p-2.5 bg-slate-800/80 rounded border border-amber-500/30 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <div>
                          <label className="block text-[10px] text-amber-300 font-bold mb-0.5">Textbeleg</label>
                          <input
                            type="text"
                            value={item.textReference || ''}
                            onChange={(e) => {
                              const updated = [...exam.teil3.items];
                              updated[idx].textReference = e.target.value;
                              updateTeil3Items(updated);
                            }}
                            className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-amber-300 font-bold mb-0.5">Prüferbegründung</label>
                          <input
                            type="text"
                            value={item.justification || ''}
                            onChange={(e) => {
                              const updated = [...exam.teil3.items];
                              updated[idx].justification = e.target.value;
                              updateTeil3Items(updated);
                            }}
                            className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-white"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SPACE LINES & LAYOUT TAB */}
          {activeTab === 'spaceLines' && (
            <div className="space-y-6 max-w-3xl">
              <div className="border-b border-slate-700 pb-3">
                <h3 className="font-bold text-white text-base">Zeilennummerierung & Notizzeilen</h3>
                <p className="text-xs text-slate-400">
                  Konfigurieren Sie Zeilennummern am Seitenrand, freie Notizzeilen und Wasserzeichen
                </p>
              </div>

              <div className="p-4 bg-slate-900/90 rounded-xl border border-slate-700 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Hash className="w-4 h-4 text-amber-400" />
                    <div>
                      <h4 className="font-bold text-white text-xs">Zeilennummerierung für Lesetexte</h4>
                      <p className="text-[11px] text-slate-400">
                        Zeigt Zeilennummern am Rand der E-Mails in Teil 1 an
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={currentSpaceLines.showLineNumbers ?? true}
                    onChange={(e) => updateSpaceLines({ showLineNumbers: e.target.checked })}
                    className="w-5 h-5 accent-amber-500 rounded cursor-pointer"
                  />
                </div>
              </div>

              <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-700 flex items-center justify-between">
                <div>
                  <span className="font-bold text-sm text-white">Freie Notizzeilen am Ende jedes Teils aktivieren</span>
                  <p className="text-xs text-slate-400">Erlaubt Kandidaten Notizen auf den Prüfungsblättern</p>
                </div>
                <input
                  type="checkbox"
                  checked={currentSpaceLines.showNoteLines}
                  onChange={(e) => updateSpaceLines({ showNoteLines: e.target.checked })}
                  className="w-5 h-5 accent-amber-500 rounded cursor-pointer"
                />
              </div>

              {currentSpaceLines.showNoteLines && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-slate-900/60 rounded-xl border border-slate-700">
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-slate-300">Zeilenanzahl</span>
                        <span className="font-mono text-amber-400 font-bold">{currentSpaceLines.linesCount || 4} Zeilen</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="8"
                        step="1"
                        value={currentSpaceLines.linesCount || 4}
                        onChange={(e) => updateSpaceLines({ linesCount: parseInt(e.target.value, 10) })}
                        className="w-full accent-amber-500 cursor-pointer"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-slate-300">Zeilenhöhe</span>
                        <span className="font-mono text-amber-400 font-bold">{currentSpaceLines.lineSpacingMm || 8} mm</span>
                      </div>
                      <input
                        type="range"
                        min="5"
                        max="14"
                        step="1"
                        value={currentSpaceLines.lineSpacingMm || 8}
                        onChange={(e) => updateSpaceLines({ lineSpacingMm: parseInt(e.target.value, 10) })}
                        className="w-full accent-amber-500 cursor-pointer"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <span className="block text-xs font-semibold text-slate-300">Linienstil</span>
                      <div className="grid grid-cols-3 gap-1">
                        {(['dotted', 'dashed', 'solid'] as const).map((style) => (
                          <button
                            key={style}
                            onClick={() => updateSpaceLines({ lineStyle: style })}
                            className={`py-1.5 text-xs rounded border transition-all cursor-pointer ${
                              currentSpaceLines.lineStyle === style
                                ? 'bg-amber-500 text-slate-950 font-bold border-amber-400'
                                : 'bg-slate-800 text-slate-300 border-slate-700'
                            }`}
                          >
                            {style === 'dotted' ? 'Gepunktet' : style === 'dashed' ? 'Gestrichelt' : 'Linie'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-700 space-y-3">
                    <span className="block text-xs font-bold text-slate-200">Notizzeilen nach Prüfungsteilen aktivieren:</span>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { key: 'includeInTeil1', label: 'Teil 1 (1–5)' },
                        { key: 'includeInTeil2', label: 'Teil 2 (6–10)' },
                        { key: 'includeInTeil3', label: 'Teil 3 (11–15)' },
                      ].map(({ key, label }) => {
                        const isChecked = (currentSpaceLines as any)[key] ?? true;
                        return (
                          <label
                            key={key}
                            className={`p-2.5 rounded-lg border flex items-center justify-between text-xs cursor-pointer transition-all ${
                              isChecked
                                ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                                : 'bg-slate-800 border-slate-700 text-slate-400'
                            }`}
                          >
                            <span className="font-semibold">{label}</span>
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={(e) => updateSpaceLines({ [key]: e.target.checked })}
                              className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                            />
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* LESEN SETTINGS TAB */}
          {activeTab === 'settings' && (
            <div className="space-y-6 max-w-3xl">
              <div className="border-b border-slate-700 pb-3 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-white text-base">Goethe- / telc-Zertifikat A1 Lesen Einstellungen</h3>
                  <p className="text-xs text-slate-400">
                    Prüfungszentrum-Metadaten, Layout-Presets, Antwortbogen-Stil und Aufsichts-Protokoll
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowProctorModal(true)}
                  className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md cursor-pointer transition-all"
                >
                  <FileText className="w-4 h-4" />
                  <span>Aufsichts-Protokoll drucken</span>
                </button>
              </div>

              <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 space-y-3">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-orange-500" />
                  <h4 className="font-bold text-white text-xs">Offizieller Layout-Standard (Prüfungsträger)</h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div
                    onClick={() => updateSpaceLines({ layoutStandard: 'goethe' })}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      (currentSpaceLines.layoutStandard || 'goethe') === 'goethe'
                        ? 'border-orange-500 bg-orange-500/10 text-white ring-1 ring-orange-500'
                        : 'border-slate-700 bg-slate-800/40 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <div className="font-bold text-xs text-white">Goethe-Institut Start Deutsch 1</div>
                    <div className="text-[11px] text-slate-400 mt-1">
                      Offizielles Goethe A1 Layout mit klaren Sektionsbalken und Ankreuzfeldern.
                    </div>
                  </div>

                  <div
                    onClick={() => updateSpaceLines({ layoutStandard: 'telc' })}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      currentSpaceLines.layoutStandard === 'telc'
                        ? 'border-orange-500 bg-orange-500/10 text-white ring-1 ring-orange-500'
                        : 'border-slate-700 bg-slate-800/40 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <div className="font-bold text-xs text-white">telc Deutsch A1</div>
                    <div className="text-[11px] text-slate-400 mt-1">
                      telc A1 Prüfungsformat (25 Min. Lesen, 15 Aufgaben, 25-Punkte-Wertung).
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 space-y-3">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-amber-400" />
                  <h4 className="font-bold text-white text-xs">Antwortbogen-Stil (Scan-Sheet A1)</h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => updateSpaceLines({ answerSheetStyle: 'checkboxes' })}
                    className={`p-3 rounded-lg border text-left cursor-pointer transition-all ${
                      (currentSpaceLines.answerSheetStyle || 'checkboxes') === 'checkboxes'
                        ? 'bg-amber-500 text-slate-950 font-bold border-amber-400 shadow'
                        : 'bg-slate-800 text-slate-300 border-slate-700'
                    }`}
                  >
                    <div className="text-xs font-bold">Standard Kästchen [ ☒ ]</div>
                    <div className="text-[10px] opacity-75">Offizieller A1-Antwortbogen mit Ankreuzfeldern</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSpaceLines({ answerSheetStyle: 'bubbles' })}
                    className={`p-3 rounded-lg border text-left cursor-pointer transition-all ${
                      currentSpaceLines.answerSheetStyle === 'bubbles'
                        ? 'bg-amber-500 text-slate-950 font-bold border-amber-400 shadow'
                        : 'bg-slate-800 text-slate-300 border-slate-700'
                    }`}
                  >
                    <div className="text-xs font-bold">OMR-Scan Bubble Raster ( ● )</div>
                    <div className="text-[10px] opacity-75">Optische Belegleser-Formatierung</div>
                  </button>
                </div>
              </div>

              <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-white">Bestehensgrenze Modul LESEN (Pass Mark):</span>
                  <span className="font-mono text-amber-400 font-bold tabular-nums">
                    {currentSpaceLines.passMarkPoints || 9} von 15 Rohpunkten (60 % = 15 / 25 Punkte)
                  </span>
                </div>
                <input
                  type="range"
                  min="6"
                  max="12"
                  step="1"
                  value={currentSpaceLines.passMarkPoints || 9}
                  onChange={(e) => updateSpaceLines({ passMarkPoints: parseInt(e.target.value, 10) })}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 space-y-3">
                <h4 className="font-bold text-white text-xs">Prüfungszentrum & Institutional Stamping</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="text-slate-400 text-[10px] block mb-1">Prüfungszentrum Name</label>
                    <input
                      type="text"
                      value={exam.candidateInfo.institution}
                      onChange={(e) => {
                        const cloned = cloneExam();
                        cloned.candidateInfo.institution = e.target.value;
                        onUpdateExam(cloned);
                      }}
                      className="w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 text-[10px] block mb-1">Center Code / Prüfstellen-ID</label>
                    <input
                      type="text"
                      value={exam.candidateInfo.centerCode || 'A1-BER-101'}
                      onChange={(e) => {
                        const cloned = cloneExam();
                        cloned.candidateInfo.centerCode = e.target.value;
                        onUpdateExam(cloned);
                      }}
                      className="w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 text-[10px] block mb-1">Name der Prüfungsaufsicht</label>
                    <input
                      type="text"
                      value={exam.candidateInfo.proctorName || ''}
                      onChange={(e) => {
                        const cloned = cloneExam();
                        cloned.candidateInfo.proctorName = e.target.value;
                        onUpdateExam(cloned);
                      }}
                      className="w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 text-[10px] block mb-1">Prüfungsraum / Datum</label>
                    <input
                      type="text"
                      value={exam.candidateInfo.roomNumber || ''}
                      onChange={(e) => {
                        const cloned = cloneExam();
                        cloned.candidateInfo.roomNumber = e.target.value;
                        onUpdateExam(cloned);
                      }}
                      className="w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* METADATA TAB */}
          {activeTab === 'meta' && (
            <div className="space-y-4 max-w-lg">
              <h3 className="font-bold text-white text-base">Metadaten & Deckblatt</h3>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Prüfungstitel</label>
                <input
                  type="text"
                  value={exam.title}
                  onChange={(e) => {
                    const cloned = cloneExam();
                    cloned.title = e.target.value;
                    onUpdateExam(cloned);
                  }}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Themenfeld</label>
                <input
                  type="text"
                  value={exam.theme}
                  onChange={(e) => {
                    const cloned = cloneExam();
                    cloned.theme = e.target.value;
                    onUpdateExam(cloned);
                  }}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Prüfungsinstitution</label>
                  <input
                    type="text"
                    value={exam.candidateInfo.institution}
                    onChange={(e) => {
                      const cloned = cloneExam();
                      cloned.candidateInfo.institution = e.target.value;
                      onUpdateExam(cloned);
                    }}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Prüfungsort / Stadt</label>
                  <input
                    type="text"
                    value={exam.candidateInfo.city}
                    onChange={(e) => {
                      const cloned = cloneExam();
                      cloned.candidateInfo.city = e.target.value;
                      onUpdateExam(cloned);
                    }}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {showProctorModal && (
        <ProctorProtocolModal
          exam={exam}
          onClose={() => setShowProctorModal(false)}
          lang={lang}
        />
      )}
    </div>
  );
};
