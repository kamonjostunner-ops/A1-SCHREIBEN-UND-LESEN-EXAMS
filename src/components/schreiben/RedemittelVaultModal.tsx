import React, { useState } from 'react';
import { redemittelList, redemittelCategories } from '../../data/schreiben/redemittelData';
import { Language } from '../../types/schreibenExam';
import {
  BookMarked,
  Search,
  Copy,
  Check,
  X,
  Sparkles,
  HelpCircle,
} from 'lucide-react';

interface RedemittelVaultModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  onInsertPhrase?: (phrase: string) => void;
}

export const RedemittelVaultModal: React.FC<RedemittelVaultModalProps> = ({
  isOpen,
  onClose,
  lang,
  onInsertPhrase,
}) => {
  const isDe = lang === 'de';
  const [activeTab, setActiveTab] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  if (!isOpen) return null;

  const handleCopy = (phrase: string, index: number) => {
    navigator.clipboard.writeText(phrase);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleInsert = (phrase: string) => {
    if (onInsertPhrase) {
      onInsertPhrase(phrase);
      onClose();
    }
  };

  const filteredPhrases = redemittelList.filter((item) => {
    if (activeTab === 'teil1' && item.taskType !== 'teil1') return false;
    if (activeTab === 'teil2' && item.taskType !== 'teil2') return false;
    if (activeTab === 'connectors' && !item.category.toLowerCase().includes('konnektor') && !item.category.toLowerCase().includes('zeit')) {
      return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchPhrase = item.phrase.toLowerCase().includes(q);
      const matchTrans = item.translation.toLowerCase().includes(q);
      const matchCat = item.category.toLowerCase().includes(q);
      const matchEx = item.usageExample?.toLowerCase().includes(q) || false;
      return matchPhrase || matchTrans || matchCat || matchEx;
    }

    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-4xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-900 dark:text-slate-100"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 p-4 sm:p-5 text-slate-950 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-950 text-amber-400 flex items-center justify-center shadow-md font-mono font-black">
              <BookMarked className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black tracking-tight">
                  {isDe ? 'A1 Redemittel-Schatzkiste & Satzbausteine' : 'A1 Redemittel Vault & Key Phrases'}
                </h2>
                <span className="text-[10px] font-mono font-bold bg-slate-950 text-white px-2 py-0.5 rounded-full">
                  CEFR A1
                </span>
              </div>
              <p className="text-xs text-amber-950 font-medium">
                {isDe
                  ? 'Wichtige Formularwörter (Teil 1) sowie Anreden, Fragen & Grüße für Teil 2 (ca. 30 Wörter)'
                  : 'Essential form vocabulary (Part 1) plus salutations, requests & closings for Part 2 (~30 words)'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-950/20 hover:bg-slate-950/40 text-slate-950 flex items-center justify-center cursor-pointer transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="p-3 sm:p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {redemittelCategories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveTab(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-all ${
                  activeTab === cat.id
                    ? 'bg-amber-500 text-slate-950 shadow-sm font-black'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {isDe ? cat.labelDe : cat.labelEn}
              </button>
            ))}
          </div>

          <div className="relative min-w-[200px] sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isDe ? 'A1-Redemittel suchen...' : 'Search A1 phrases...'}
              className="w-full pl-9 pr-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs focus:outline-hidden focus:ring-2 focus:ring-amber-500"
            />
          </div>
        </div>

        {/* List of Phrases */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">
          {filteredPhrases.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-sm">
              <HelpCircle className="w-8 h-8 mx-auto mb-2 text-slate-500 opacity-60" />
              {isDe ? 'Keine Redemittel gefunden für diese Suche.' : 'No phrases found for this query.'}
            </div>
          ) : (
            filteredPhrases.map((item, index) => {
              const isCopied = copiedIndex === index;
              return (
                <div
                  key={index}
                  className="p-3.5 sm:p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850 hover:border-amber-500/50 dark:hover:border-amber-500/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
                        {item.category}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {item.taskType === 'all' ? 'Allgemein' : item.taskType.toUpperCase()}
                      </span>
                    </div>

                    <div className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                      {item.phrase}
                    </div>

                    <div className="text-xs text-slate-500 dark:text-slate-400 italic">
                      {item.translation}
                    </div>

                    {item.usageExample && (
                      <div className="text-xs font-mono bg-white dark:bg-slate-900 p-2 rounded border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 mt-1.5 whitespace-pre-line">
                        <span className="text-amber-600 dark:text-amber-400 font-bold mr-1">Bsp:</span>
                        {item.usageExample}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    {onInsertPhrase && item.taskType !== 'teil1' && (
                      <button
                        onClick={() => handleInsert(item.phrase)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs cursor-pointer transition-all shadow-xs active:scale-95"
                        title={isDe ? 'In E-Mail (Teil 2) einfügen' : 'Insert into Part 2 email'}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{isDe ? 'Einfügen' : 'Insert'}</span>
                      </button>
                    )}

                    <button
                      onClick={() => handleCopy(item.phrase, index)}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        isCopied
                          ? 'bg-emerald-500 text-white shadow-xs'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                      }`}
                      title={isDe ? 'In Zwischenablage kopieren' : 'Copy to clipboard'}
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{isCopied ? (isDe ? 'Kopiert!' : 'Copied!') : isDe ? 'Kopieren' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 bg-slate-100 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-slate-700 dark:text-slate-300 tabular-nums">
              {filteredPhrases.length}
            </span>
            <span>{isDe ? 'A1-Redemittel verfügbar' : 'A1 phrases available'}</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-900 text-white dark:bg-slate-800 dark:text-slate-100 hover:bg-slate-800 text-xs font-bold cursor-pointer"
          >
            {isDe ? 'Schließen' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
