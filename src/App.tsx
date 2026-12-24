import { useCallback, useEffect, useMemo, useState } from 'react';
import { TopBar, type ActiveTab } from './components/TopBar';
import { BottomNav } from './components/BottomNav';
import { EditorView } from './components/EditorView';
import { Arena } from './components/Arena';
import { MistakeVaultView } from './components/MistakeVaultView';
import { JsonView } from './components/JsonView';
import { HistoryView } from './components/HistoryView';
import { ProfileView } from './components/ProfileView';
import { TranslatorView } from './components/TranslatorView';
import { CreateHubView } from './components/CreateHubView';
import { FirstLaunchIntro } from './components/FirstLaunchIntro';
import { ThemeShopView } from './components/ThemeShopView';
import learningCoinImg from './assets/images/metodist_learning_coin_1798031503426.jpg';
import { UI_STRINGS } from './data/i18n';
import {
  KNOWLEDGE_WALLPAPERS,
  isKnowledgeWallpaperUnlocked,
  type AppLocale,
  type KnowledgeWallpaper,
} from './data/knowledgeWallpapers';
import { SUPPORTED_LOCALES } from './data/translations';
import { useLanguage } from './features/i18n/LanguageContext';
import { SAMPLE_DOCUMENTS } from './data/samples';
import {
  SEED_CHUNKS,
  SEED_QUESTIONS,
  SEED_SAMPLE_DOCUMENT,
} from './data/seedStudyData';
import type {
  EvaluationResult,
  GenerationOptions,
  GroundingReport,
  LanguageCode,
  QuizPayload,
  QuizQuestion,
  SampleDocument,
  SavedQuizSet,
  UploadedAttachment,
} from './types/quiz';
import type {
  ArenaMode,
  GradingResult,
  ImageQualityReport,
  QuestionItem,
} from './features/quiz-engine/types';
import {
  EXTENDED_BIOLOGY_ITEMS,
  toQuestionItems,
} from './features/quiz-engine/adapter';
import {
  clearMistakeVault,
  loadMistakeVault,
  recordAttemptInVault,
  removeFromMistakeVault,
  type VaultEntry,
} from './features/quiz-engine/mistakeVault';
import {
  splitMarkedDocumentIntoChunks,
  type DocumentChunk,
} from './features/ingestion/chunks';
import { detectImportKind } from './features/ingestion/importBatch';
import {
  getWallpaperById,
  type UserProfileData,
} from './features/profile/profileAndWallpaper';
import {
  evaluateWallpaperUnlocks,
  loadUserProfile,
  saveUserProfile,
  selectWallpaper,
} from './features/profile/profileStorage';
import {
  loadOnboardingState,
  saveOnboardingPreferences,
  type OnboardingState,
} from './features/profile/onboarding';
import {
  completeFirstLaunchIntro,
  loadIntroState,
  markLocaleChosen,
  resetFirstLaunchIntro,
  type FirstLaunchIntroState,
} from './features/onboarding/firstLaunchIntro';
import {
  activateTheme,
  calculateAttemptCoins,
  earnCoins,
  getDefaultWalletState,
  getThemeById,
  loadWallet,
  purchaseTheme,
  type ThemeWalletState,
} from './features/theme/themeShop';
import { inspectImageQuality } from './features/quiz-engine/imageQuality';
import {
  hasAdjacentDuplicateTopics,
  interleaveTopics,
  verifySourceGrounding,
} from './utils/quizLogic';
import {
  applyFontGlobally,
  loadSavedFontId,
  type HandwritingFontId,
} from './features/fonts/fontCatalog';
import {
  buildStudyPackFromQuestions,
  type GeneratedStudyPack,
  type GenerationSelection,
} from './features/study-pack/studyPack';

const HISTORY_STORAGE_KEY = 'metodist_saved_sets_v1';
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Faylni o‘qib bo‘lmadi.'));
      }
    };
    reader.onerror = () => reject(new Error('Faylni o‘qishda xatolik yuz berdi.'));
    reader.readAsDataURL(file);
  });
}

function loadSavedHistory(): SavedQuizSet[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedQuizSet[]) : [];
  } catch {
    return [];
  }
}

function gradingToEvaluationResult(result: GradingResult): EvaluationResult {
  return {
    question_id: result.questionId,
    mode: result.mode,
    verdict: result.verdict,
    score: result.score,
    feedback_short: result.feedbackShort,
    matched_points: result.matchedPoints,
    missing_points: result.missingPoints,
    citation: {
      file_name: result.citation.fileName,
      page_or_slide: result.citation.pageOrSlide,
      excerpt: result.citation.excerpt,
    },
    next_hint: result.nextHint,
  };
}

export default function App() {
  const initialSample = SAMPLE_DOCUMENTS[0];

  const { locale: appLocale, setLocale: setAppLocale, t } = useLanguage();
  const uiLanguage: LanguageCode =
    appLocale === 'ky' ? 'ru' : appLocale;
  const [activeTab, setActiveTab] = useState<ActiveTab>('editor');
  const [arenaInitialMode, setArenaInitialMode] = useState<ArenaMode>('mixed');

  const [sourceLabel, setSourceLabel] = useState(initialSample.sourceLabel);
  const [sourceText, setSourceText] = useState(initialSample.sourceText);
  const [attachment, setAttachment] = useState<UploadedAttachment | null>(null);
  const [imageQuality, setImageQuality] = useState<ImageQualityReport | null>(
    null,
  );
  const [isExtractingFile, setIsExtractingFile] = useState(false);

  const [options, setOptions] = useState<GenerationOptions>({
    questionCount: 6,
    mcqRatio: 50,
    difficulty: 'mixed',
    language: 'uz',
  });

  const [selection, setSelection] = useState<GenerationSelection>({
    mode: 'both',
    testSubtype: 'mixed',
    questionCount: 6,
    includeKeyPoints: true,
    includeKeyDates: true,
  });

  const [activeFontId, setActiveFontId] = useState<HandwritingFontId>(() =>
    typeof window !== 'undefined' ? loadSavedFontId() : 'robot',
  );

  const [payload, setPayload] = useState<QuizPayload>(initialSample.quiz);
  const [studyPack, setStudyPack] = useState<GeneratedStudyPack>(() =>
    buildStudyPackFromQuestions(
      initialSample.quiz.questions,
      initialSample.sourceLabel,
      initialSample.sourceText,
      {
        mode: 'both',
        testSubtype: 'mixed',
        questionCount: 6,
        includeKeyPoints: true,
        includeKeyDates: true,
      },
    ),
  );
  const [grounding, setGrounding] = useState<GroundingReport | undefined>(() =>
    verifySourceGrounding(initialSample.quiz.questions, initialSample.sourceText),
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [evaluations, setEvaluations] = useState<
    Record<string, EvaluationResult>
  >({});
  const [mistakeVault, setMistakeVault] = useState<VaultEntry[]>(() =>
    typeof window !== 'undefined' ? loadMistakeVault() : [],
  );
  const [history, setHistory] = useState<SavedQuizSet[]>(() =>
    typeof window !== 'undefined' ? loadSavedHistory() : [],
  );
  const [userProfile, setUserProfile] = useState<UserProfileData>(() =>
    typeof window !== 'undefined'
      ? evaluateWallpaperUnlocks(loadUserProfile())
      : loadUserProfile(),
  );
  const [onboarding, setOnboarding] = useState<OnboardingState>(() =>
    typeof window !== 'undefined'
      ? loadOnboardingState()
      : loadOnboardingState(),
  );
  const [introState, setIntroState] = useState<FirstLaunchIntroState>(() =>
    typeof window !== 'undefined'
      ? loadIntroState()
      : { localeSelected: true, introCompleted: true, locale: 'tg' },
  );
  const [wallet, setWallet] = useState<ThemeWalletState>(() =>
    typeof window !== 'undefined' ? loadWallet() : getDefaultWalletState(),
  );
  const [coinToast, setCoinToast] = useState<{
    id: number;
    amount: number;
    bonus: boolean;
  } | null>(null);

  const activeTheme = useMemo(
    () => getThemeById(wallet.activeThemeId),
    [wallet.activeThemeId],
  );

  const activeWallpaper = useMemo(
    () => getWallpaperById(userProfile.activeWallpaperId),
    [userProfile.activeWallpaperId],
  );
  const activeKnowledgeWp = useMemo(
    () =>
      KNOWLEDGE_WALLPAPERS.find((w) => w.id === userProfile.activeWallpaperId) ??
      null,
    [userProfile.activeWallpaperId],
  );
  const themeRootStyle = useMemo(() => {
    const wpAlpha = activeKnowledgeWp
      ? activeKnowledgeWp.cardSurfaceAlpha
      : activeWallpaper.cardSurfaceAlpha;
    return {
      '--card-surface-alpha': String(wpAlpha),
      '--app-bg': activeTheme.backgroundCss,
      '--app-pattern': activeTheme.patternCss ?? 'none',
      '--glass-bg': activeTheme.glassBg,
      '--glass-soft-bg': activeTheme.glassSoftBg,
      '--glass-border': activeTheme.glassBorder,
      '--glass-highlight': activeTheme.glassHighlight,
      '--btn-primary-bg': activeTheme.primaryBtnBg,
      '--btn-primary-text': activeTheme.primaryBtnText,
      '--btn-primary-glow': activeTheme.primaryGlow,
      '--primary-glow': activeTheme.primaryGlow,
      '--accent-hex': activeTheme.accentHex,
      '--ink-primary': activeTheme.inkPrimary,
      '--ink-secondary': activeTheme.inkSecondary,
      '--ink-subtle': activeTheme.inkSubtle,
      '--input-bg': activeTheme.inputBg,
      '--input-border': activeTheme.inputBorder,
      '--progress-bg': activeTheme.progressBg,
    } as React.CSSProperties;
  }, [activeKnowledgeWp, activeTheme, activeWallpaper]);

  const dailyProgressPct = useMemo(() => {
    const goal = Math.max(1, userProfile.dailyGoalQuestions || 10);
    return Math.min(100, Math.round((userProfile.totalAnswered / goal) * 100));
  }, [userProfile.dailyGoalQuestions, userProfile.totalAnswered]);

  useEffect(() => {
    if (!coinToast) return;
    const timer = window.setTimeout(() => setCoinToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [coinToast]);

  const strings = UI_STRINGS[uiLanguage];

  const topicViolations = useMemo(
    () => hasAdjacentDuplicateTopics(payload.questions),
    [payload.questions],
  );

  const studyChunks = useMemo<DocumentChunk[]>(() => {
    if (sourceLabel === SEED_SAMPLE_DOCUMENT.sourceLabel) {
      return SEED_CHUNKS;
    }
    return splitMarkedDocumentIntoChunks(sourceLabel || 'MATN', sourceText, {
      lowQuality: imageQuality?.isLowQuality,
    });
  }, [imageQuality?.isLowQuality, sourceLabel, sourceText]);

  // Preserve exact multi-file seed citations on the seed sample, and merge extended items on biology sample.
  const arenaItems = useMemo<QuestionItem[]>(() => {
    if (sourceLabel === SEED_SAMPLE_DOCUMENT.sourceLabel) {
      return SEED_QUESTIONS;
    }
    const baseItems = toQuestionItems(payload.questions, sourceLabel || 'MATN');
    if (sourceLabel === initialSample.sourceLabel) {
      return [...baseItems, ...EXTENDED_BIOLOGY_ITEMS];
    }
    return baseItems;
  }, [initialSample.sourceLabel, payload.questions, sourceLabel]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [activeTab]);

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore quota errors
    }
  }, [history]);

  const handleSelectFont = useCallback((fontId: HandwritingFontId) => {
    const applied = applyFontGlobally(fontId);
    setActiveFontId(applied.id);
  }, []);

  const handleChangeSelection = useCallback(
    (next: GenerationSelection) => {
      setSelection(next);
      // Immediately reflect strict mode/subtype/extras filtering on the active preview study pack
      setStudyPack(
        buildStudyPackFromQuestions(
          payload.questions,
          sourceLabel || 'MATN',
          sourceText,
          next,
        ),
      );
    },
    [payload.questions, sourceLabel, sourceText],
  );

  const handleLoadSample = useCallback(
    (sample: SampleDocument) => {
      setErrorMessage(null);
      setAttachment(null);
      setImageQuality(null);
      setSourceLabel(sample.sourceLabel);
      setSourceText(sample.sourceText);
      const ordered = interleaveTopics(sample.quiz.questions);
      setPayload({ questions: ordered });
      setStudyPack(
        buildStudyPackFromQuestions(
          ordered,
          sample.sourceLabel,
          sample.sourceText,
          selection,
        ),
      );
      setGrounding(verifySourceGrounding(ordered, sample.sourceText));
      setEvaluations({});
    },
    [selection],
  );

  const handleFileSelected = useCallback(async (file: File) => {
    setErrorMessage(null);
    setImageQuality(null);

    if (file.size > MAX_UPLOAD_BYTES) {
      setErrorMessage('Fayl hajmi 15 MB dan oshmasligi kerak.');
      return;
    }

    const detectedKind = detectImportKind(file);

    if (detectedKind === 'text') {
      try {
        const text = await file.text();
        setSourceText(text);
        setSourceLabel(file.name);
        setAttachment(null);
      } catch {
        setErrorMessage('Matn faylini o‘qib bo‘lmadi.');
      }
      return;
    }

    if (detectedKind === 'docx' || detectedKind === 'pptx') {
      setIsExtractingFile(true);
      try {
        const base64Data = await readFileAsBase64(file);
        const response = await fetch('/api/extract-document', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fileName: file.name, base64Data }),
        });
        const data = (await response.json()) as { text?: string; error?: string };
        if (!response.ok || !data.text) {
          throw new Error(data.error || 'Hujjatdan matn ajratib bo‘lmadi.');
        }
        setSourceText(data.text);
        setSourceLabel(file.name);
        setAttachment(null);
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : 'Faylni qayta ishlashda xatolik.',
        );
      } finally {
        setIsExtractingFile(false);
      }
      return;
    }

    if (detectedKind === 'pdf' || detectedKind === 'image') {
      try {
        const base64Data = await readFileAsBase64(file);
        const mimeType =
          file.type || (detectedKind === 'pdf' ? 'application/pdf' : 'image/png');
        const kind = detectedKind;
        setAttachment({
          name: file.name,
          mimeType,
          sizeBytes: file.size,
          base64Data,
          kind,
        });
        setSourceLabel(file.name);

        if (kind === 'image') {
          const quality = await inspectImageQuality(base64Data);
          setImageQuality(quality);
        }
      } catch {
        setErrorMessage('PDF yoki rasm faylini o‘qishda xatolik.');
      }
      return;
    }

    setErrorMessage(
      'Qo‘llab-quvvatlanadigan formatlar: PDF, DOCX, PPTX, TXT, MD, PNG, JPG, WEBP.',
    );
  }, []);

  const handleGenerate = useCallback(async () => {
    setErrorMessage(null);
    if (!sourceText.trim() && !attachment) {
      setErrorMessage(strings.emptySourceError);
      setActiveTab('editor');
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetch('/api/generate-study-pack', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceText: sourceText.trim(),
          attachment: attachment
            ? {
                name: attachment.name,
                mimeType: attachment.mimeType,
                base64Data: attachment.base64Data,
              }
            : null,
          selection: {
            ...selection,
            questionCount: options.questionCount,
          },
          language: options.language,
        }),
      });

      const data = (await response.json()) as {
        studyPack?: GeneratedStudyPack;
        error?: string;
      };

      if (!response.ok || !data.studyPack) {
        throw new Error(data.error || 'Materialni yaratishda xatolik yuz berdi.');
      }

      setStudyPack(data.studyPack);

      // Keep Arena / History payload synced when tests or Q&A exist
      const derivedQuestions: QuizQuestion[] = [];
      const letters = ['A', 'B', 'C', 'D'] as const;
      data.studyPack.tests.forEach((tItem, idx) => {
        const tupleOpts = [
          { id: 'A' as const, text: tItem.options[0] ?? '—' },
          { id: 'B' as const, text: tItem.options[1] ?? '—' },
          { id: 'C' as const, text: tItem.options[2] ?? '—' },
          { id: 'D' as const, text: tItem.options[3] ?? '—' },
        ] as [
          { id: 'A'; text: string },
          { id: 'B'; text: string },
          { id: 'C'; text: string },
          { id: 'D'; text: string },
        ];
        const primaryIdx = Math.min(3, Math.max(0, tItem.correctIndexes[0] ?? 0));
        derivedQuestions.push({
          id: `q_t_${idx + 1}`,
          type: 'mcq',
          topic: tItem.subtype === 'multiple_choice' ? 'Ko‘p javobli' : 'Test',
          difficulty: options.difficulty === 'mixed' ? 'medium' : options.difficulty,
          question: tItem.question,
          options: tupleOpts,
          correct_option_id: letters[primaryIdx] ?? 'A',
          explanation: tItem.sourceRef
            ? `Manba: ${tItem.sourceRef}`
            : 'Manba asosida tuzilgan test.',
          source_chunk: tItem.sourceRef || sourceLabel || 'MATN',
          page_or_slide: null,
        });
      });
      data.studyPack.qaList.forEach((qa, idx) => {
        derivedQuestions.push({
          id: `q_qa_${idx + 1}`,
          type: 'open_qa',
          topic: 'Savol-javob',
          difficulty: options.difficulty === 'mixed' ? 'medium' : options.difficulty,
          question: qa.question,
          key_points:
            qa.keyPoints && qa.keyPoints.length > 0 ? qa.keyPoints : [qa.answer.slice(0, 120)],
          source_chunk: qa.answer,
          page_or_slide: null,
        });
      });

      if (derivedQuestions.length > 0) {
        const nextPayload = { questions: interleaveTopics(derivedQuestions) };
        const nextGrounding = verifySourceGrounding(nextPayload.questions, sourceText.trim());
        setPayload(nextPayload);
        setGrounding(nextGrounding);
        setEvaluations({});

        const newEntry: SavedQuizSet = {
          id: `set_${Date.now()}`,
          title: sourceLabel || strings.brand,
          createdAt: new Date().toISOString(),
          language: options.language,
          sourceLabel: sourceLabel || 'MATN',
          sourceText: sourceText.trim(),
          payload: nextPayload,
          grounding: nextGrounding,
        };
        setHistory((prev) => [newEntry, ...prev].slice(0, 20));
      }

      setActiveTab('editor');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Server bilan aloqa xatosi.',
      );
      setActiveTab('editor');
    } finally {
      setIsGenerating(false);
    }
  }, [
    attachment,
    options.difficulty,
    options.language,
    options.questionCount,
    selection,
    sourceLabel,
    sourceText,
    strings.brand,
    strings.emptySourceError,
  ]);

  const handleArenaGraded = useCallback(
    (question: QuestionItem, result: GradingResult) => {
      const wasInVault = mistakeVault.some(
        (entry) => entry.question.id === question.id,
      );
      setEvaluations((prev) => ({
        ...prev,
        [question.id]: gradingToEvaluationResult(result),
      }));
      const nextVault = recordAttemptInVault(question, result);
      setMistakeVault(nextVault);

      const graduatedFromVault = wasInVault && result.verdict === 'correct';
      const earnedAmount = calculateAttemptCoins({
        mode: result.mode,
        verdict: result.verdict,
        clearedFromVault: graduatedFromVault,
      });
      if (earnedAmount > 0) {
        setWallet((prev) => earnCoins(prev, earnedAmount));
        setCoinToast({
          id: Date.now(),
          amount: earnedAmount,
          bonus: graduatedFromVault,
        });
      }

      setUserProfile((prev) =>
        evaluateWallpaperUnlocks({
          ...prev,
          totalAnswered: prev.totalAnswered + 1,
          totalCorrect:
            prev.totalCorrect + (result.verdict === 'correct' ? 1 : 0),
          vaultClearedCount:
            prev.vaultClearedCount + (graduatedFromVault ? 1 : 0),
        }),
      );
      setOnboarding((prev) =>
        saveOnboardingPreferences({
          sampleCompletedCount: prev.sampleCompletedCount + 1,
        }),
      );
    },
    [mistakeVault],
  );

  const handleBuyTheme = useCallback(
    (themeId: string) => {
      const res = purchaseTheme(wallet, themeId);
      if (res.ok) {
        setWallet(res.wallet);
      }
      return { ok: res.ok, reason: res.reason };
    },
    [wallet],
  );

  const handleActivateTheme = useCallback(
    (themeId: string) => {
      setWallet((prev) => activateTheme(prev, themeId));
    },
    [],
  );

  const handleUpdateOnboarding = useCallback(
    (patch: Partial<OnboardingState>, markCompleted = false) => {
      setOnboarding(saveOnboardingPreferences(patch, markCompleted));
    },
    [],
  );

  const handleSaveProfile = useCallback((next: UserProfileData) => {
    setUserProfile(evaluateWallpaperUnlocks(saveUserProfile(next)));
  }, []);

  const handleSelectWallpaper = useCallback((wallpaperId: string) => {
    const res = selectWallpaper(wallpaperId);
    if (res.ok) {
      setUserProfile(res.profile);
    }
    return { ok: res.ok, reason: res.reason };
  }, []);

  const handleSelectKnowledgeWallpaper = useCallback(
    (wp: KnowledgeWallpaper) => {
      const accuracyPct =
        userProfile.totalAnswered > 0
          ? Math.round(
              (userProfile.totalCorrect / userProfile.totalAnswered) * 100,
            )
          : 0;
      if (
        !isKnowledgeWallpaperUnlocked(
          wp,
          accuracyPct,
          userProfile.totalAnswered,
        )
      ) {
        return { ok: false, reason: t('wallpaper_locked') };
      }
      const nextUnlocked = new Set(userProfile.unlockedWallpaperIds);
      nextUnlocked.add(wp.id);
      const updated = saveUserProfile({
        ...userProfile,
        activeWallpaperId: wp.id,
        unlockedWallpaperIds: Array.from(nextUnlocked),
      });
      setUserProfile(updated);
      return { ok: true };
    },
    [t, userProfile],
  );

  const handleFixTopicOrder = useCallback(() => {
    setPayload((prev) => ({ questions: interleaveTopics(prev.questions) }));
  }, []);

  const handleAddManualQuestion = useCallback(
    (newQuestion: QuizQuestion) => {
      const merged = interleaveTopics([...payload.questions, newQuestion]);
      setPayload({ questions: merged });
      setGrounding(verifySourceGrounding(merged, sourceText));
    },
    [payload.questions, sourceText],
  );

  const handleOpenSavedSet = useCallback((item: SavedQuizSet) => {
    setSourceLabel(item.sourceLabel);
    setSourceText(item.sourceText);
    setAttachment(null);
    setImageQuality(null);
    setPayload(item.payload);
    setGrounding(
      item.grounding ??
        (item.sourceText
          ? verifySourceGrounding(item.payload.questions, item.sourceText)
          : undefined),
    );
    setEvaluations({});
    setArenaInitialMode('mixed');
    setActiveTab('arena');
  }, []);

  const handleDeleteSavedSet = useCallback((id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return (
    <div
      data-theme-tone={activeTheme.tone}
      data-active-theme={activeTheme.id}
      style={themeRootStyle}
      className="app-glass-root flex min-h-screen flex-col ink-primary transition-colors duration-300"
    >
      {/* Subtle 4-pointed sparkles & bokeh glows matching bright glassmorphic aesthetic */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -left-16 top-20 h-64 w-64 rounded-full bg-white/20 blur-3xl" />
        <div className="absolute -right-20 top-44 h-72 w-72 rounded-full bg-cyan-200/25 blur-3xl" />
        <div className="absolute left-1/4 bottom-24 h-56 w-56 rounded-full bg-amber-200/18 blur-3xl" />
        <svg className="sparkle-float absolute left-[5%] top-[18%] h-5 w-5 text-white/80" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0L14.6 9.4L24 12L14.6 14.6L12 24L9.4 14.6L0 12L9.4 9.4L12 0Z" />
        </svg>
        <svg className="sparkle-float absolute right-[6%] top-[24%] h-4 w-4 text-amber-200/90" style={{ animationDelay: '1.1s' }} viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0L14.6 9.4L24 12L14.6 14.6L12 24L9.4 14.6L0 12L9.4 9.4L12 0Z" />
        </svg>
        <svg className="sparkle-float absolute left-[3%] top-[52%] h-6 w-6 text-amber-200/85" style={{ animationDelay: '0.6s' }} viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0L14.6 9.4L24 12L14.6 14.6L12 24L9.4 14.6L0 12L9.4 9.4L12 0Z" />
        </svg>
        <svg className="sparkle-float absolute right-[4%] bottom-[28%] h-5 w-5 text-white/75" style={{ animationDelay: '1.8s' }} viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0L14.6 9.4L24 12L14.6 14.6L12 24L9.4 14.6L0 12L9.4 9.4L12 0Z" />
        </svg>
      </div>

      <TopBar
        strings={strings}
        appLocale={appLocale}
        activeTab={activeTab}
        mistakeCount={mistakeVault.length}
        coinBalance={wallet.balance}
        streakDays={Math.max(1, userProfile.streakDays || 0)}
        dailyProgressPct={dailyProgressPct}
        onSelectTab={(tab) => {
          if (tab === 'arena') {
            setArenaInitialMode('mixed');
          }
          setActiveTab(tab);
        }}
        onPrimaryGenerate={handleGenerate}
        isGenerating={isGenerating}
      />

      {coinToast ? (
        <div
          key={coinToast.id}
          role="status"
          data-testid="coin-reward-toast"
          className="fixed bottom-24 right-5 z-50 coin-capsule flex items-center gap-2 rounded-full px-4 py-2 text-sm font-extrabold text-[#0F172A] shadow-2xl"
        >
          <img
            src={learningCoinImg}
            alt=""
            referrerPolicy="no-referrer"
            className="h-6 w-6 rounded-full object-cover scale-110"
          />
          <span className="tabular-nums">+{coinToast.amount}</span>
          {coinToast.bonus ? (
            <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-[11px] font-bold text-white">
              +Vault
            </span>
          ) : null}
        </div>
      ) : null}

      <main className="relative z-10 mx-auto w-full max-w-[1040px] flex-1 px-3.5 py-5 pb-10 sm:px-6 lg:py-7">
        {activeTab === 'editor' ? (
          <EditorView
            strings={strings}
            appLocale={appLocale}
            uiLanguage={uiLanguage}
            sourceLabel={sourceLabel}
            sourceText={sourceText}
            onChangeSourceText={(val) => {
              setSourceText(val);
              if (errorMessage) setErrorMessage(null);
            }}
            onChangeSourceLabel={setSourceLabel}
            studyChunks={studyChunks}
            attachment={attachment}
            imageQuality={imageQuality}
            onChangeAttachment={(next) => {
              setAttachment(next);
              if (!next) setImageQuality(null);
            }}
            onFileSelected={handleFileSelected}
            isExtractingFile={isExtractingFile}
            options={options}
            onChangeOptions={setOptions}
            selection={selection}
            onChangeSelection={handleChangeSelection}
            studyPack={studyPack}
            onLoadSample={handleLoadSample}
            onGenerate={handleGenerate}
            isGenerating={isGenerating}
            errorMessage={errorMessage}
            questions={payload.questions}
            grounding={grounding}
            topicViolations={topicViolations}
            onFixTopicOrder={handleFixTopicOrder}
            onOpenQuiz={() => {
              setArenaInitialMode('mixed');
              setActiveTab('arena');
            }}
          />
        ) : null}

        {activeTab === 'arena' ? (
          <Arena
            items={arenaItems}
            mistakeItems={mistakeVault.map((entry) => entry.question)}
            language={options.language}
            initialMode={arenaInitialMode}
            onboarding={onboarding}
            onUpdateOnboarding={handleUpdateOnboarding}
            onGraded={handleArenaGraded}
            onOpenMistakeVault={() => setActiveTab('mistakes')}
          />
        ) : null}

        {activeTab === 'mistakes' ? (
          <MistakeVaultView
            entries={mistakeVault}
            onStartRetrySession={() => {
              setArenaInitialMode('mistake_vault');
              setActiveTab('arena');
            }}
            onRemoveEntry={(id) => setMistakeVault(removeFromMistakeVault(id))}
            onClearAll={() => setMistakeVault(clearMistakeVault())}
          />
        ) : null}

        {activeTab === 'json' ? (
          <JsonView
            strings={strings}
            payload={payload}
            evaluations={Object.values(evaluations)}
            grounding={grounding}
            topicViolations={topicViolations}
          />
        ) : null}

        {activeTab === 'history' ? (
          <HistoryView
            strings={strings}
            items={history}
            onOpen={handleOpenSavedSet}
            onDelete={handleDeleteSavedSet}
          />
        ) : null}

        {activeTab === 'translate' ? (
          <TranslatorView locale={appLocale} />
        ) : null}

        {activeTab === 'shop' ? (
          <ThemeShopView
            locale={appLocale}
            wallet={wallet}
            onBuyTheme={handleBuyTheme}
            onActivateTheme={handleActivateTheme}
            onGoToArena={() => {
              setArenaInitialMode('mixed');
              setActiveTab('arena');
            }}
          />
        ) : null}

        {activeTab === 'create' ? (
          <CreateHubView
            locale={appLocale}
            totalQuestions={payload.questions.length}
            mistakeCount={mistakeVault.length}
            onUploadFile={(file) => {
              void handleFileSelected(file);
              setActiveTab('editor');
            }}
            onStartFreshDocument={() => {
              setAttachment(null);
              setImageQuality(null);
              setSourceLabel('yangi_hujjat.txt');
              setSourceText('');
              setErrorMessage(null);
              setActiveTab('editor');
            }}
            onOpenTranslator={() => setActiveTab('translate')}
            onStartComboSprint={() => {
              setArenaInitialMode('combo_sprint');
              setActiveTab('arena');
            }}
            onStartMistakeRetry={() => {
              setArenaInitialMode('mistake_vault');
              setActiveTab('arena');
            }}
            onAddManualQuestion={handleAddManualQuestion}
            onOpenEditor={() => setActiveTab('editor')}
            onOpenArena={() => {
              setArenaInitialMode('mixed');
              setActiveTab('arena');
            }}
          />
        ) : null}

        {activeTab === 'profile' ? (
          <ProfileView
            profile={userProfile}
            appLocale={appLocale}
            coinBalance={wallet.balance}
            activeFontId={activeFontId}
            onSelectFont={handleSelectFont}
            onboarding={onboarding}
            onUpdateOnboarding={handleUpdateOnboarding}
            onSaveProfile={handleSaveProfile}
            onSelectWallpaper={handleSelectWallpaper}
            onSelectKnowledgeWallpaper={handleSelectKnowledgeWallpaper}
            onChangePreferredLanguage={(lang) => {
              setAppLocale(lang);
              setOptions((prev) => ({ ...prev, language: lang }));
            }}
            onReplayIntro={() => {
              resetFirstLaunchIntro();
              setIntroState(loadIntroState());
            }}
          />
        ) : null}
      </main>

      {!introState.introCompleted ? (
        <FirstLaunchIntro
          state={introState}
          onSelectLocale={(loc) => {
            const next = markLocaleChosen(loc);
            setIntroState(next);
            setAppLocale(loc);
            if (loc !== 'ky') {
              setOptions((prev) => ({ ...prev, language: loc }));
            }
          }}
          onComplete={() => {
            const next = completeFirstLaunchIntro();
            setIntroState(next);
          }}
        />
      ) : null}

      <footer className="relative z-10 mt-4 pb-24 border-t border-white/60 bg-white/45 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1040px] flex-col gap-3 px-4 py-4 text-xs text-[#334155] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="text-sm font-extrabold text-[#0F172A]">
              {strings.brand}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-medium">{strings.footerNote}</span>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="ui-language-select" className="font-bold text-[#0F172A]">
              {t('lang_label')}:
            </label>
            <select
              id="ui-language-select"
              value={appLocale}
              onChange={(e) => {
                const next = e.target.value as AppLocale;
                setAppLocale(next);
                if (next !== 'ky') {
                  setOptions((prev) => ({ ...prev, language: next }));
                }
              }}
              className="btn-glass h-8 rounded-full px-3 text-xs font-bold text-[#0F172A] cursor-pointer"
            >
              {SUPPORTED_LOCALES.map((loc) => (
                <option key={loc.code} value={loc.code}>
                  {loc.nativeLabel}
                </option>
              ))}
            </select>
          </div>
        </div>
      </footer>

      <BottomNav
        activeTab={activeTab}
        appLocale={appLocale}
        mistakeCount={mistakeVault.length}
        onSelectTab={(tab) => {
          if (tab === 'arena') {
            setArenaInitialMode('mixed');
          }
          setActiveTab(tab);
        }}
      />
    </div>
  );
}
