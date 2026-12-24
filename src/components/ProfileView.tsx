import { useEffect, useState } from 'react';
import { Check, Flame, Lock } from 'lucide-react';
import appIconImg from '../assets/images/metodist_app_icon_1798031503321.jpg';
import learningCoinImg from '../assets/images/metodist_learning_coin_1798031503426.jpg';
import gamifiedBannerImg from '../assets/images/metodist_gamified_banner_1798031504269.jpg';
import { LANGUAGE_LABELS } from '../data/i18n';
import type { LanguageCode } from '../types/quiz';
import {
  WALLPAPER_CATALOG,
  getWallpaperStyle,
  type UserProfileData,
  type WallpaperItem,
} from '../features/profile/profileAndWallpaper';
import {
  KNOWLEDGE_WALLPAPERS,
  getKnowledgeWallpaperStyle,
  isKnowledgeWallpaperUnlocked,
  type AppLocale,
  type KnowledgeWallpaper,
} from '../data/knowledgeWallpapers';
import { TRANSLATIONS } from '../data/translations';
import type { OnboardingState } from '../features/profile/onboarding';
import type { HandwritingFontId } from '../features/fonts/fontCatalog';
import { FontSwitcherSection } from './FontSwitcherSection';
import { OnboardingPanel } from './OnboardingPanel';

interface ProfileViewProps {
  profile: UserProfileData;
  appLocale: AppLocale;
  coinBalance: number;
  activeFontId: HandwritingFontId;
  onSelectFont: (fontId: HandwritingFontId) => void;
  onboarding: OnboardingState;
  onUpdateOnboarding: (
    patch: Partial<OnboardingState>,
    markCompleted?: boolean,
  ) => void;
  onSaveProfile: (next: UserProfileData) => void;
  onSelectWallpaper: (wallpaperId: string) => {
    ok: boolean;
    reason?: string;
  };
  onSelectKnowledgeWallpaper: (wp: KnowledgeWallpaper) => {
    ok: boolean;
    reason?: string;
  };
  onChangePreferredLanguage: (lang: LanguageCode) => void;
  onReplayIntro?: () => void;
}

const CATEGORY_LABELS: Record<WallpaperItem['category'], string> = {
  clean: 'Sokin',
  math_grid: 'Katak',
  botanical: 'Yengil tabiiy',
  academic: 'Akademik',
};

function formatUnlockRequirement(wp: WallpaperItem): string {
  if (wp.unlockRule.type === 'free') return 'Bepul';
  if (wp.unlockRule.type === 'streak') {
    return `${wp.unlockRule.days} kunlik seriya kerak`;
  }
  return `Xato bankidan ${wp.unlockRule.minCleared} ta tozalash kerak`;
}

export function ProfileView({
  profile,
  appLocale,
  coinBalance,
  activeFontId,
  onSelectFont,
  onboarding,
  onUpdateOnboarding,
  onSaveProfile,
  onSelectWallpaper,
  onSelectKnowledgeWallpaper,
  onChangePreferredLanguage,
  onReplayIntro,
}: ProfileViewProps) {
  const t = TRANSLATIONS[appLocale];
  const [fullName, setFullName] = useState(profile.fullName);
  const [faculty, setFaculty] = useState(profile.faculty);
  const [course, setCourse] = useState(profile.course);
  const [dailyGoalQuestions, setDailyGoalQuestions] = useState(
    profile.dailyGoalQuestions,
  );
  const [preferredLanguage, setPreferredLanguage] = useState<LanguageCode>(
    profile.preferredLanguage,
  );
  const [savedNotice, setSavedNotice] = useState(false);
  const [wallpaperNotice, setWallpaperNotice] = useState<string | null>(null);

  useEffect(() => {
    setFullName(profile.fullName);
    setFaculty(profile.faculty);
    setCourse(profile.course);
    setDailyGoalQuestions(profile.dailyGoalQuestions);
    setPreferredLanguage(profile.preferredLanguage);
  }, [profile]);

  const accuracyPct =
    profile.totalAnswered > 0
      ? Math.round((profile.totalCorrect / profile.totalAnswered) * 100)
      : 0;
  const learningCoins = coinBalance.toLocaleString('en-US');
  const dailyProgressPct = Math.min(
    100,
    Math.round(
      (profile.totalAnswered / Math.max(1, profile.dailyGoalQuestions)) * 100,
    ),
  );

  const heroLabels: Record<
    AppLocale,
    { coin: string; streak: string; daily: string; brandSub: string }
  > = {
    tg: {
      coin: 'Тангаҳои дониш',
      streak: 'рӯзи пайиҳам',
      daily: 'Ҳадафи рӯзона',
      brandSub: 'Платформаи таълимии санҷиш ва савол-ҷавоб',
    },
    uz: {
      coin: 'Bilim tangalari',
      streak: 'kunlik seriya',
      daily: 'Kunlik maqsad',
      brandSub: 'Aralash test va mazmuniy savol-javob platformasi',
    },
    ru: {
      coin: 'Монеты знаний',
      streak: 'дн. подряд',
      daily: 'Дневная цель',
      brandSub: 'Учебная платформа тестов и развёрнутых ответов',
    },
    en: {
      coin: 'Learning coins',
      streak: 'day streak',
      daily: 'Daily goal',
      brandSub: 'Source-grounded quiz and open Q&A platform',
    },
    ky: {
      coin: 'Билим тыйындары',
      streak: 'күн катары менен',
      daily: 'Күндүк максат',
      brandSub: 'Тест жана мазмундук суроо-жооп платформасы',
    },
  };
  const hl = heroLabels[appLocale];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = fullName.trim() || 'Talaba Profili';
    const cleanedFaculty = faculty.trim() || 'Matematika';
    const nextProfile: UserProfileData = {
      ...profile,
      fullName: cleanedName,
      faculty: cleanedFaculty,
      course: Math.min(6, Math.max(1, Number(course) || 1)),
      dailyGoalQuestions: Math.min(
        100,
        Math.max(5, Number(dailyGoalQuestions) || 15),
      ),
      preferredLanguage,
    };
    onSaveProfile(nextProfile);
    if (preferredLanguage !== profile.preferredLanguage) {
      onChangePreferredLanguage(preferredLanguage);
    }
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  const handleWallpaperClick = (wp: WallpaperItem) => {
    const res = onSelectWallpaper(wp.id);
    if (!res.ok) {
      setWallpaperNotice(res.reason || 'Bu oboi hali ochilmagan');
      return;
    }
    setWallpaperNotice(null);
  };

  return (
    <div className="space-y-8">
      {/* Glassmorphic Gamified Learning Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-sky-200/70 shadow-sm">
        <img
          src={gamifiedBannerImg}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#023E8A]/85 via-[#005F9E]/70 to-[#0081A7]/40"
        />

        <div className="relative z-10 flex flex-col gap-6 p-6 sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-white/10 shadow-lg ring-1 ring-white/30">
                <img
                  src={appIconImg}
                  alt="Metodist 3D app icon"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover scale-120"
                />
              </div>
              <div className="space-y-1 text-white">
                <h1 className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight drop-shadow-sm">
                  {profile.fullName}
                </h1>
                <p className="text-xs sm:text-sm text-sky-100/95">
                  {hl.brandSub}
                </p>
              </div>
            </div>

            {/* Glassmorphic Coin & Streak Capsule */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/15 px-3.5 py-1.5 text-white backdrop-blur-md shadow-sm">
                <span className="inline-flex h-8 w-8 shrink-0 overflow-hidden rounded-full ring-1 ring-amber-300/70 bg-white">
                  <img
                    src={learningCoinImg}
                    alt={hl.coin}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover scale-110"
                  />
                </span>
                <div className="leading-tight">
                  <p className="font-mono text-sm font-semibold tabular-nums">
                    {learningCoins}
                  </p>
                  <p className="text-[10px] text-sky-100/90">{hl.coin}</p>
                </div>
              </div>

              <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3.5 py-2 text-white backdrop-blur-md shadow-sm">
                <Flame
                  className="h-4 w-4 text-amber-300 shrink-0"
                  aria-hidden="true"
                />
                <span className="font-mono text-sm font-semibold tabular-nums">
                  {profile.streakDays}
                </span>
                <span className="text-[11px] text-sky-100/90">
                  {hl.streak}
                </span>
              </div>
            </div>
          </div>

          {/* Smooth cyan-to-gold progress bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-sky-50/95">
              <span>{hl.daily}</span>
              <span className="font-mono tabular-nums">
                {profile.totalAnswered}/{profile.dailyGoalQuestions} ·{' '}
                {dailyProgressPct}%
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/20 ring-1 ring-white/15">
              <div
                style={{ width: `${Math.max(4, dailyProgressPct)}%` }}
                className="h-full rounded-full bg-gradient-to-r from-[#00C9A7] via-cyan-300 to-amber-300 transition-all duration-300"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-2 border-b border-gray-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <p className="max-w-2xl text-sm text-gray-600">
          O‘quv ko‘rsatkichlaringiz, kunlik maqsadingiz va dars muhitini
          chalg‘itmaydigan yorqin fon oboilarini shu yerdan boshqaring.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          {onReplayIntro ? (
            <button
              type="button"
              data-testid="replay-intro-btn"
              onClick={onReplayIntro}
              className="text-xs font-medium text-blue-800 hover:underline whitespace-nowrap"
            >
              {{
                tg: 'Бозгашт ба шиносоӣ',
                uz: 'Tanishuvni qayta ko‘rish',
                ru: 'Повторить знакомство',
                en: 'Replay intro',
                ky: 'Тааныштырууну кайра көрүү',
              }[appLocale]}
            </button>
          ) : null}
          <div className="text-xs text-gray-500 tabular-nums whitespace-nowrap">
            Ochilgan oboilar: {profile.unlockedWallpaperIds.length}/
            {WALLPAPER_CATALOG.length}
          </div>
        </div>
      </section>

      {/* Progress Summary Strip */}
      <section className="grid grid-cols-2 gap-4 rounded-xl border border-gray-200 card-surface p-5 sm:grid-cols-4">
        <div className="space-y-1">
          <p className="text-xs text-gray-500">Kunlik seriya</p>
          <p className="font-mono text-2xl font-semibold text-gray-900 tabular-nums">
            {profile.streakDays} kun
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-gray-500">Jami javoblar</p>
          <p className="font-mono text-2xl font-semibold text-gray-900 tabular-nums">
            {profile.totalAnswered}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-gray-500">To‘g‘ri javob ulushi</p>
          <p className="font-mono text-2xl font-semibold text-blue-800 tabular-nums">
            {accuracyPct}%
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-gray-500">Tozalangan xatolar</p>
          <p className="font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
            {profile.vaultClearedCount}
          </p>
        </div>
      </section>

      <FontSwitcherSection
        appLocale={appLocale}
        activeFontId={activeFontId}
        onSelectFont={onSelectFont}
      />

      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Column: Profile Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-gray-200 card-surface p-5 lg:col-span-5 lg:self-start"
        >
          <h2 className="text-sm font-semibold text-gray-900">
            Talaba ma’lumotlari
          </h2>

          <div className="space-y-1.5">
            <label
              htmlFor="profile-fullname"
              className="block text-xs font-medium text-gray-700"
            >
              Ism va familiya
            </label>
            <input
              id="profile-fullname"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800/15"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="profile-faculty"
                className="block text-xs font-medium text-gray-700"
              >
                Fakultet / yo‘nalish
              </label>
              <input
                id="profile-faculty"
                type="text"
                value={faculty}
                onChange={(e) => setFaculty(e.target.value)}
                className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800/15"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="profile-course"
                className="block text-xs font-medium text-gray-700"
              >
                Kurs
              </label>
              <input
                id="profile-course"
                type="number"
                min={1}
                max={6}
                value={course}
                onChange={(e) => setCourse(Number(e.target.value))}
                className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 tabular-nums focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800/15"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="profile-daily-goal"
                className="block text-xs font-medium text-gray-700"
              >
                Kunlik savol maqsadi
              </label>
              <input
                id="profile-daily-goal"
                type="number"
                min={5}
                max={100}
                step={5}
                value={dailyGoalQuestions}
                onChange={(e) => setDailyGoalQuestions(Number(e.target.value))}
                className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 tabular-nums focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800/15"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="profile-language"
                className="block text-xs font-medium text-gray-700"
              >
                Asosiy til
              </label>
              <select
                id="profile-language"
                value={preferredLanguage}
                onChange={(e) =>
                  setPreferredLanguage(e.target.value as LanguageCode)
                }
                className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800/15"
              >
                {(Object.keys(LANGUAGE_LABELS) as LanguageCode[]).map((code) => (
                  <option key={code} value={code}>
                    {LANGUAGE_LABELS[code]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="submit"
              className="inline-flex h-10 items-center justify-center rounded-lg bg-blue-800 px-5 text-sm font-medium text-white hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
            >
              Saqlash
            </button>
            {savedNotice ? (
              <span
                role="status"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Profil saqlandi
              </span>
            ) : null}
          </div>
        </form>

        {/* Right Column: Wallpaper Catalog */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-sm font-semibold text-gray-900">
              Oboilar katalogi
            </h2>
            {wallpaperNotice ? (
              <span
                role="alert"
                data-testid="wallpaper-lock-notice"
                className="text-xs font-medium text-amber-700"
              >
                {wallpaperNotice}
              </span>
            ) : (
              <span className="text-xs text-gray-500">
                Yangi oboilar kunlik seriya va xatolarni tozalash orqali ochiladi
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {WALLPAPER_CATALOG.map((wp) => {
              const isUnlocked = profile.unlockedWallpaperIds.includes(wp.id);
              const isActive = profile.activeWallpaperId === wp.id;
              const style = getWallpaperStyle(wp);

              return (
                <button
                  key={wp.id}
                  type="button"
                  data-testid={`wallpaper-card-${wp.id}`}
                  aria-pressed={isActive}
                  onClick={() => handleWallpaperClick(wp)}
                  className={`group flex flex-col overflow-hidden rounded-xl border text-left transition-colors card-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                    isActive
                      ? 'border-blue-800 ring-1 ring-blue-800'
                      : isUnlocked
                        ? 'border-gray-200 hover:border-gray-400'
                        : 'border-dashed border-gray-300 opacity-85 hover:opacity-100'
                  }`}
                >
                  <div
                    style={style}
                    className="h-24 w-full border-b border-gray-200 p-3 flex items-end justify-between"
                  >
                    <span className="rounded-md border border-gray-200/80 bg-white/90 px-2 py-0.5 text-[10px] font-mono text-gray-600 tabular-nums">
                      Karta: {Math.round(wp.cardSurfaceAlpha * 100)}%
                    </span>
                    {isActive ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-blue-800 px-2 py-0.5 text-[11px] font-medium text-white">
                        <Check className="h-3 w-3" aria-hidden="true" />
                        Faol
                      </span>
                    ) : !isUnlocked ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-white/95 border border-gray-200 px-2 py-0.5 text-[11px] font-medium text-gray-700">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        Yopiq
                      </span>
                    ) : null}
                  </div>

                  <div className="space-y-1 p-3.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold text-gray-900">
                        {wp.name}
                      </span>
                      <span className="text-[11px] text-gray-500">
                        {CATEGORY_LABELS[wp.category]}
                      </span>
                    </div>
                    <p
                      className={`text-xs ${
                        isUnlocked ? 'text-emerald-700' : 'text-gray-500'
                      }`}
                    >
                      {isUnlocked ? 'Ochilgan' : formatUnlockRequirement(wp)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Tier 0..5 Knowledge Wallpapers */}
      <section className="space-y-4 border-t border-gray-200 pt-6">
        {(() => {
          const unlockedLabels: Record<AppLocale, string> = {
            tg: 'Кушода',
            uz: 'Ochilgan',
            ru: 'Открыт',
            en: 'Unlocked',
            ky: 'Ачык',
          };
          const answerWord: Record<AppLocale, string> = {
            tg: 'ҷавоб',
            uz: 'javob',
            ru: 'ответов',
            en: 'answers',
            ky: 'жооп',
          };
          const questionWord: Record<AppLocale, string> = {
            tg: 'савол',
            uz: 'savol',
            ru: 'вопросов',
            en: 'questions',
            ky: 'суроо',
          };
          return (
            <>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-sm font-semibold text-gray-900">
                  {t.nav_wallpapers} (Tier 0–5)
                </h2>
                <span className="text-xs text-gray-500 tabular-nums">
                  {t.wallpaper_locked} · {profile.totalAnswered}{' '}
                  {answerWord[appLocale]} · {accuracyPct}%
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {KNOWLEDGE_WALLPAPERS.map((wp) => {
                  const isUnlocked = isKnowledgeWallpaperUnlocked(
                    wp,
                    accuracyPct,
                    profile.totalAnswered,
                  );
                  const isActive = profile.activeWallpaperId === wp.id;
                  const style = getKnowledgeWallpaperStyle(wp);

                  return (
                    <button
                      key={wp.id}
                      type="button"
                      data-testid={`knowledge-wp-${wp.id}`}
                      aria-pressed={isActive}
                      onClick={() => {
                        const res = onSelectKnowledgeWallpaper(wp);
                        if (!res.ok) {
                          setWallpaperNotice(res.reason || t.wallpaper_locked);
                          return;
                        }
                        setWallpaperNotice(null);
                      }}
                      className={`flex flex-col overflow-hidden rounded-xl border text-left transition-colors card-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                        isActive
                          ? 'border-blue-800 ring-1 ring-blue-800'
                          : isUnlocked
                            ? 'border-gray-200 hover:border-gray-400'
                            : 'border-dashed border-gray-300 opacity-85 hover:opacity-100'
                      }`}
                    >
                      <div
                        style={style}
                        className="h-20 w-full border-b border-gray-200 p-3 flex items-end justify-between"
                      >
                        <span className="rounded-md border border-gray-200/80 bg-white/90 px-2 py-0.5 text-[10px] font-mono text-gray-700 tabular-nums">
                          Tier {wp.tier}
                        </span>
                        {isActive ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-blue-800 px-2 py-0.5 text-[11px] font-medium text-white">
                            <Check className="h-3 w-3" aria-hidden="true" />
                            {t.wallpaper_active}
                          </span>
                        ) : !isUnlocked ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-white/95 border border-gray-200 px-2 py-0.5 text-[11px] font-medium text-gray-700">
                            <Lock className="h-3 w-3" aria-hidden="true" />
                            {wp.requiredAccuracy}% · {wp.requiredAnswered}
                          </span>
                        ) : null}
                      </div>
                      <div className="space-y-0.5 p-3">
                        <p className="text-sm font-semibold text-gray-900">
                          {wp.names[appLocale]}
                        </p>
                        <p
                          className={`text-xs ${
                            isActive
                              ? 'font-medium text-blue-800'
                              : isUnlocked
                                ? 'text-emerald-700'
                                : 'text-gray-500'
                          }`}
                        >
                          {isActive
                            ? t.wallpaper_active
                            : isUnlocked
                              ? unlockedLabels[appLocale]
                              : `${wp.requiredAccuracy}% · ${wp.requiredAnswered} ${questionWord[appLocale]}`}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          );
        })()}
      </section>

      <OnboardingPanel
        state={onboarding}
        onSave={onUpdateOnboarding}
        compact
      />
    </div>
  );
}
