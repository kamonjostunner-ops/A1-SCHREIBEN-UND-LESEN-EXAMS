import React, { useState, useEffect, useMemo } from 'react';
import { AppView, CandidateAnswers, CandidateDetails, Language, LanguageMode, ReadabilitySettings, Theme } from './types/schreibenExam';
import { examSets } from './data/schreiben/examSets';
import { translatedSchreibenSets } from './data/schreiben/translatedTasks';
import { Navigation } from './components/schreiben/Navigation';
import { ExamPaperView } from './components/schreiben/ExamPaperView';
import { OfficialAnswerSheet } from './components/schreiben/OfficialAnswerSheet';
import { ScoringGuideView } from './components/schreiben/ScoringGuideView';
import { ModelAnswersView } from './components/schreiben/ModelAnswersView';
import { PracticeWritingView } from './components/schreiben/PracticeWritingView';
import { SettingsModal } from './components/schreiben/SettingsModal';
import { SettingsView } from './components/schreiben/SettingsView';
import { PdfExportModal } from './components/schreiben/PdfExportModal';
import { DownloadHubView } from './components/schreiben/DownloadHubView';
import { QuestionsOnlyView } from './components/schreiben/QuestionsOnlyView';
import { DualExaminerCalculatorView } from './components/schreiben/DualExaminerCalculatorView';
import { CandidateAnalyticsView } from './components/schreiben/CandidateAnalyticsView';
import { TopZoomBar } from './components/schreiben/TopZoomBar';
import { triggerBrowserPrint } from './utils/schreiben/pdfGenerator';

interface Props {
  onSwitchModule?: (module: 'schreiben' | 'lesen') => void;
  langMode?: LanguageMode;
  onChangeLangMode?: (mode: LanguageMode) => void;
}

export function AppSchreiben({ langMode, onChangeLangMode }: Props) {
  const [activeSetId, setActiveSetId] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem('a1_schreiben_active_set'));
      if (Number.isInteger(saved) && examSets.some((s) => s.id === saved)) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 1;
  });

  const handleSelectSet = (nextId: number) => {
    const valid = examSets.find((s) => s.id === nextId);
    const resolvedId = valid ? valid.id : examSets[0].id;
    setActiveSetId(resolvedId);
    try {
      localStorage.setItem('a1_schreiben_active_set', String(resolvedId));
    } catch {
      // ignore storage errors
    }
  };

  const [currentView, setCurrentView] = useState<AppView>('exam');

  const [internalLangMode, setInternalLangMode] = useState<LanguageMode>(() => {
    try {
      const saved = localStorage.getItem('a1_language_mode');
      if (saved === 'de' || saved === 'en_ui' || saved === 'en_full') return saved;
      const legacy = localStorage.getItem('a1_exam_lang');
      return legacy === 'en' ? 'en_ui' : 'de';
    } catch {
      return 'de';
    }
  });

  const currentLangMode: LanguageMode = langMode || internalLangMode;
  const lang: Language = currentLangMode === 'de' ? 'de' : 'en';

  const handleSetLangMode = (newMode: LanguageMode) => {
    setInternalLangMode(newMode);
    try {
      localStorage.setItem('a1_language_mode', newMode);
      localStorage.setItem('a1_exam_lang', newMode === 'de' ? 'de' : 'en');
    } catch (e) {
      console.warn(e);
    }
    if (onChangeLangMode) {
      onChangeLangMode(newMode);
    }
  };

  const handleToggleLanguage = () => {
    const next: LanguageMode = currentLangMode === 'de' ? 'en_ui' : 'de';
    handleSetLangMode(next);
  };

  const [theme, setTheme] = useState<Theme>('goethe');

  const [zoomLevel, setZoomLevel] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('a1_exam_zoom_level');
      const val = Number(saved);
      return val >= 65 && val <= 160 ? val : 100;
    } catch {
      return 100;
    }
  });

  const handleZoomChange = (nextZoom: number) => {
    const clamped = Math.max(65, Math.min(160, nextZoom));
    setZoomLevel(clamped);
    try {
      localStorage.setItem('a1_exam_zoom_level', String(clamped));
    } catch (e) {
      console.warn('Failed saving zoom preference', e);
    }
  };

  const [candidateDetails, setCandidateDetails] = useState<CandidateDetails>({
    lastName: '',
    firstName: '',
    birthDate: '',
    ptnNumber: '',
    institution: '',
    city: '',
    examDate: '',
    signature: '',
  });

  const [candidateAnswers, setCandidateAnswers] = useState<Record<number, CandidateAnswers>>(() => {
    try {
      const saved = localStorage.getItem('a1_all_candidate_answers');
      const parsed = saved ? JSON.parse(saved) : null;
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  });

  const rawActiveAns = candidateAnswers?.[activeSetId];
  const activeAnswers: CandidateAnswers = {
    teil1Form:
      rawActiveAns?.teil1Form && typeof rawActiveAns.teil1Form === 'object' && !Array.isArray(rawActiveAns.teil1Form)
        ? rawActiveAns.teil1Form
        : {},
    teil2Text: typeof rawActiveAns?.teil2Text === 'string' ? rawActiveAns.teil2Text : '',
  };

  const handleUpdateAnswers = (updated: CandidateAnswers) => {
    const nextAnswers = {
      ...candidateAnswers,
      [activeSetId]: updated,
    };
    setCandidateAnswers(nextAnswers);
    try {
      localStorage.setItem('a1_all_candidate_answers', JSON.stringify(nextAnswers));
    } catch (e) {
      console.warn('Storage failed', e);
    }
  };

  const [readabilitySettings, setReadabilitySettings] = useState<ReadabilitySettings>({
    fontSize: 'base',
    lineSpacing: 'normal',
    textAlign: 'left',
    fontFamily: 'sans',
    showRuledLines: true,
    showWordCounter: true,
  });

  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Resolves the active set: when Option B is selected (en_full), translates the A1 tasks into English
  const rawSet = examSets.find((s) => s.id === activeSetId) || examSets[0];
  const activeSet = useMemo(() => {
    if (currentLangMode === 'en_full') {
      const trans = translatedSchreibenSets[rawSet.id];
      if (trans) {
        return {
          ...rawSet,
          tasks: {
            teil1: trans.teil1,
            teil2: trans.teil2,
          },
        };
      }
    }
    return rawSet;
  }, [rawSet, currentLangMode]);

  const handlePrint = () => {
    triggerBrowserPrint();
  };

  return (
    <div className="min-h-screen flex flex-col selection:bg-slate-200">
      <TopZoomBar
        zoom={zoomLevel}
        onZoomChange={handleZoomChange}
        lang={lang}
      />

      <div
        id="scalable-app-interface"
        style={zoomLevel !== 100 ? { zoom: `${zoomLevel}%` } : undefined}
        className="flex-1 flex flex-col origin-top transition-all duration-100"
      >
        <Navigation
          currentView={currentView}
          onSelectView={setCurrentView}
          examSets={examSets}
          activeSetId={activeSetId}
          onSelectSet={handleSelectSet}
          lang={lang}
          onToggleLang={handleToggleLanguage}
          langMode={currentLangMode}
          onChangeLangMode={handleSetLangMode}
          theme={theme}
          onSelectTheme={setTheme}
          onOpenSettings={() => setCurrentView('settings')}
          onOpenExportModal={() => setIsExportModalOpen(true)}
          answers={activeAnswers}
          allAnswers={candidateAnswers}
        />

        <main className="flex-1 pb-24 sm:pb-20">
          {currentView === 'exam' && (
            <ExamPaperView
              examSet={activeSet}
              candidateDetails={candidateDetails}
              onUpdateCandidate={setCandidateDetails}
              answers={activeAnswers}
              onUpdateAnswers={handleUpdateAnswers}
              onSelectView={setCurrentView}
              lang={lang}
              settings={readabilitySettings}
              onPrint={handlePrint}
              onOpenExport={() => setIsExportModalOpen(true)}
              onOpenPractice={() => setCurrentView('practice')}
            />
          )}

          {currentView === 'questions' && (
            <QuestionsOnlyView
              examSet={activeSet}
              lang={lang}
              settings={readabilitySettings}
              onSelectView={setCurrentView}
              onOpenExport={() => setIsExportModalOpen(true)}
              allExamSets={examSets}
              activeSetId={activeSetId}
              onSelectSet={handleSelectSet}
            />
          )}

          {currentView === 'answersheet' && (
            <OfficialAnswerSheet
              examSet={activeSet}
              candidateDetails={candidateDetails}
              onUpdateCandidate={setCandidateDetails}
              answers={activeAnswers}
              onUpdateAnswers={handleUpdateAnswers}
              lang={lang}
              onPrint={handlePrint}
              onDownloadPdf={() => setIsExportModalOpen(true)}
            />
          )}

          {currentView === 'rubric' && (
            <ScoringGuideView
              lang={lang}
              candidateDetails={candidateDetails}
              onPrint={handlePrint}
            />
          )}

          {currentView === 'answers' && (
            <ModelAnswersView
              examSet={activeSet}
              lang={lang}
              onPrint={handlePrint}
              onOpenPractice={() => setCurrentView('practice')}
            />
          )}

          {currentView === 'practice' && (
            <PracticeWritingView
              examSet={activeSet}
              lang={lang}
              onOpenRubric={() => setCurrentView('rubric')}
            />
          )}

          {currentView === 'settings' && (
            <SettingsView
              settings={readabilitySettings}
              onUpdateSettings={setReadabilitySettings}
              theme={theme}
              onSelectTheme={setTheme}
              lang={lang}
              onToggleLang={handleToggleLanguage}
              langMode={currentLangMode}
              onChangeLangMode={handleSetLangMode}
              candidateDetails={candidateDetails}
              onUpdateCandidate={setCandidateDetails}
              onOpenExportModal={() => setIsExportModalOpen(true)}
              zoom={zoomLevel}
              onZoomChange={handleZoomChange}
              onClearAnswers={() => {
                setCandidateAnswers({});
                try {
                  localStorage.removeItem('a1_all_candidate_answers');
                } catch (e) {
                  console.warn(e);
                }
              }}
            />
          )}

          {currentView === 'download' && (
            <DownloadHubView
              examSet={rawSet}
              allSets={examSets}
              candidate={candidateDetails}
              answers={activeAnswers}
              allAnswers={candidateAnswers}
              onRestoreBackup={(data) => {
                if (data.answers) {
                  setCandidateAnswers(data.answers);
                  try {
                    localStorage.setItem('a1_all_candidate_answers', JSON.stringify(data.answers));
                  } catch (e) {
                    console.warn(e);
                  }
                }
                if (data.candidate) {
                  setCandidateDetails(data.candidate);
                }
              }}
              lang={lang}
              onOpenModal={() => setIsExportModalOpen(true)}
              onSelectSet={handleSelectSet}
            />
          )}

          {currentView === 'calculator' && (
            <DualExaminerCalculatorView
              lang={lang}
              candidateDetails={candidateDetails}
              onPrint={handlePrint}
            />
          )}

          {currentView === 'analytics' && (
            <CandidateAnalyticsView
              examSets={examSets}
              activeSetId={activeSetId}
              onSelectSet={handleSelectSet}
              allAnswers={candidateAnswers}
              onClearAllAnswers={() => {
                setCandidateAnswers({});
                try {
                  localStorage.removeItem('a1_all_candidate_answers');
                } catch (e) {
                  console.warn(e);
                }
              }}
              lang={lang}
              onOpenExamView={() => setCurrentView('exam')}
            />
          )}
        </main>

        <footer className="no-print border-t border-slate-200 pt-6 pb-20 sm:pb-16 text-center text-xs text-slate-500 bg-white">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p>
              Goethe-Zertifikat A1 (Start Deutsch 1) / telc Deutsch A1 Prüfungsvorbereitung – Modul Schreiben (CEFR A1)
            </p>
            <div className="flex items-center gap-4 font-mono text-[11px] text-slate-400">
              <span>10 Prüfungssätze</span>
              <span>•</span>
              <span>20 Min. · 15 Rohpunkte → 25 Punkte</span>
            </div>
          </div>
        </footer>
      </div>

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={readabilitySettings}
        onUpdateSettings={setReadabilitySettings}
        theme={theme}
        onSelectTheme={setTheme}
        lang={lang}
        onToggleLang={handleToggleLanguage}
        langMode={currentLangMode}
        onChangeLangMode={handleSetLangMode}
      />

      <PdfExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        examSet={rawSet}
        allSets={examSets}
        candidate={candidateDetails}
        answers={activeAnswers}
        allAnswers={candidateAnswers}
        onRestoreBackup={(data) => {
          if (data.answers) {
            setCandidateAnswers(data.answers);
            try {
              localStorage.setItem('a1_all_candidate_answers', JSON.stringify(data.answers));
            } catch (e) {
              console.warn(e);
            }
          }
          if (data.candidate) {
            setCandidateDetails(data.candidate);
          }
        }}
        lang={lang}
      />
    </div>
  );
}
