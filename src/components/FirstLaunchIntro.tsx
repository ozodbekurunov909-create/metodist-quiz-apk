import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Check,
  Globe2,
  ShieldCheck,
} from 'lucide-react';
import appIconImg from '../assets/images/metodist_app_icon_1798031503321.jpg';
import learningCoinImg from '../assets/images/metodist_learning_coin_1798031503426.jpg';
import gamifiedBannerImg from '../assets/images/metodist_gamified_banner_1798031504269.jpg';
import type { AppLocale } from '../data/knowledgeWallpapers';
import { SUPPORTED_LOCALES } from '../data/translations';
import type { FirstLaunchIntroState } from '../features/onboarding/firstLaunchIntro';

interface FirstLaunchIntroProps {
  state: FirstLaunchIntroState;
  onSelectLocale: (locale: AppLocale) => void;
  onComplete: () => void;
}

interface IntroCopy {
  step1Label: string;
  step2Label: string;
  chooseLangTitle: string;
  chooseLangSubtitle: string;
  continueBtn: string;
  welcomeTitle: string;
  welcomeSubtitle: string;
  feat1Title: string;
  feat1Desc: string;
  feat2Title: string;
  feat2Desc: string;
  feat3Title: string;
  feat3Desc: string;
  backBtn: string;
  startBtn: string;
  skipBtn: string;
}

const INTRO_COPY: Record<AppLocale, IntroCopy> = {
  tg: {
    step1Label: 'Қадами 1 аз 2',
    step2Label: 'Қадами 2 аз 2',
    chooseLangTitle: 'Забони барномаро интихоб кунед',
    chooseLangSubtitle:
      'Забони асосӣ Тоҷикӣ аст. Шумо метавонед онро дар ҳар вақт аз поёни саҳифа иваз намоед.',
    continueBtn: 'Давом додан',
    welcomeTitle: 'Хуш омадед ба Metodist',
    welcomeSubtitle:
      'Маводҳои таълимиро ба тестҳо ва савол-ҷавоби мазмунӣ дар асоси манбаъ табдил диҳед.',
    feat1Title: 'Манбаъ ва далели дақиқ',
    feat1Desc: 'PDF, DOCX, PPTX ва OCR бо иқтибос ва рақами саҳифа/слайд.',
    feat2Title: 'Санҷиш, хатоҳо ва тарҷума',
    feat2Desc: 'Аренаи омехта, хазинаи хатоҳо ва тарҷумаи 5 забона.',
    feat3Title: 'Тангаҳои дониш ва заминаҳо',
    feat3Desc: 'Бо афзоиши дониш сатҳҳои нави заминаҳо (Tier 0–5) кушода мешаванд.',
    backBtn: 'Бозгашт',
    startBtn: 'Оғоз кардан',
    skipBtn: 'Гузаштан',
  },
  uz: {
    step1Label: '1 / 2-qadam',
    step2Label: '2 / 2-qadam',
    chooseLangTitle: 'Ilova tilini tanlang',
    chooseLangSubtitle:
      'Asosiy til — Тоҷикӣ. Istalgan vaqtda sahifa pastidan tilni o‘zgartirishingiz mumkin.',
    continueBtn: 'Davom etish',
    welcomeTitle: 'Metodist platformasiga xush kelibsiz',
    welcomeSubtitle:
      'O‘quv materiallaridan faqat manbaga tayangan aralash test va mazmuniy savol-javoblar yarating.',
    feat1Title: 'Aniq manba va iqtibos',
    feat1Desc: 'PDF, DOCX, PPTX va OCR hujjatlari sahifa/slayd belgisi bilan.',
    feat2Title: 'Arena, xatolar va tarjima',
    feat2Desc: 'Aralash mashq, xato banki va 5 tilli tezkor tarjimon.',
    feat3Title: 'Bilim tangalari va oboilar',
    feat3Desc: 'Natijangiz oshgan sari Tier 0–5 fon oboilari ochiladi.',
    backBtn: 'Orqaga',
    startBtn: 'Boshlash',
    skipBtn: 'O‘tkazib yuborish',
  },
  ru: {
    step1Label: 'Шаг 1 из 2',
    step2Label: 'Шаг 2 из 2',
    chooseLangTitle: 'Выберите язык интерфейса',
    chooseLangSubtitle:
      'Основной язык — Тоҷикӣ. Вы сможете переключить язык в любой момент внизу страницы.',
    continueBtn: 'Продолжить',
    welcomeTitle: 'Добро пожаловать в Metodist',
    welcomeSubtitle:
      'Превращайте учебные материалы в смешанные тесты и развёрнутые вопросы с точной опорой на источник.',
    feat1Title: 'Точные источники и цитаты',
    feat1Desc: 'PDF, DOCX, PPTX и OCR с указанием страницы или слайда.',
    feat2Title: 'Arena, ошибки и перевод',
    feat2Desc: 'Смешанный режим, банк ошибок и переводчик на 5 языков.',
    feat3Title: 'Монеты знаний и обои',
    feat3Desc: 'Открывайте новые академические обои (Tier 0–5) по мере роста знаний.',
    backBtn: 'Назад',
    startBtn: 'Начать',
    skipBtn: 'Пропустить',
  },
  en: {
    step1Label: 'Step 1 of 2',
    step2Label: 'Step 2 of 2',
    chooseLangTitle: 'Choose your language',
    chooseLangSubtitle:
      'Tajik (Тоҷикӣ) is the default language. You can change it anytime from the footer.',
    continueBtn: 'Continue',
    welcomeTitle: 'Welcome to Metodist',
    welcomeSubtitle:
      'Turn study materials into source-grounded mixed quizzes and open Q&A sessions.',
    feat1Title: 'Grounded citations',
    feat1Desc: 'PDF, DOCX, PPTX, and OCR excerpts with page or slide references.',
    feat2Title: 'Arena, mistakes & translate',
    feat2Desc: 'Mixed practice, Mistake Vault review, and a 5-language translator.',
    feat3Title: 'Learning coins & wallpapers',
    feat3Desc: 'Unlock Tier 0–5 calm study wallpapers as your mastery grows.',
    backBtn: 'Back',
    startBtn: 'Get started',
    skipBtn: 'Skip',
  },
  ky: {
    step1Label: '1 / 2-кадам',
    step2Label: '2 / 2-кадам',
    chooseLangTitle: 'Тиркеме тилин тандаңыз',
    chooseLangSubtitle:
      'Негизги тил — Тоҷикӣ. Тилди каалаган убакта барактын ылдый жагынан алмаштыра аласыз.',
    continueBtn: 'Улантуу',
    welcomeTitle: 'Metodist платформасына кош келиңиз',
    welcomeSubtitle:
      'Окуу материалдарынан булакка таянган аралаш тест жана мазмундук суроо-жооп түзүңүз.',
    feat1Title: 'Так булак жана цитата',
    feat1Desc: 'PDF, DOCX, PPTX жана OCR документтери бет/слайд белгиси менен.',
    feat2Title: 'Arena, каталар жана котормо',
    feat2Desc: 'Аралаш машыгуу, каталар банкы жана 5 тилдүү котормочу.',
    feat3Title: 'Билим тыйындары жана тушкагаздар',
    feat3Desc: 'Билимиңиз жогорулаган сайын Tier 0–5 тушкагаздар ачылат.',
    backBtn: 'Артка',
    startBtn: 'Баштоо',
    skipBtn: 'Өткөрүп жиберүү',
  },
};

export function FirstLaunchIntro({
  state,
  onSelectLocale,
  onComplete,
}: FirstLaunchIntroProps) {
  const [step, setStep] = useState<'language' | 'overview'>(
    state.localeSelected ? 'overview' : 'language',
  );
  const copy = INTRO_COPY[state.locale];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={step === 'language' ? copy.chooseLangTitle : copy.welcomeTitle}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-sky-200/80 bg-white shadow-2xl">
        {/* Top radiant 3D visual header */}
        <div className="relative overflow-hidden px-6 py-6 text-white">
          <img
            src={gamifiedBannerImg}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#023E8A]/88 via-[#005F9E]/75 to-[#0081A7]/50"
          />

          <div className="relative z-10 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl ring-1 ring-white/30 shadow-lg">
                <img
                  src={appIconImg}
                  alt="Metodist"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover scale-120"
                />
              </div>
              <div>
                <p className="font-serif text-lg font-semibold leading-tight">
                  Metodist
                </p>
                <p className="text-[11px] text-sky-100/90 tabular-nums">
                  {step === 'language' ? copy.step1Label : copy.step2Label}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onComplete}
              className="rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20 transition-colors"
            >
              {copy.skipBtn}
            </button>
          </div>
        </div>

        {/* Body */}
        {step === 'language' ? (
          <div className="space-y-5 p-6">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-blue-800">
                <Globe2 className="h-4 w-4" aria-hidden="true" />
                <h2 className="font-serif text-xl font-semibold text-gray-900">
                  {copy.chooseLangTitle}
                </h2>
              </div>
              <p className="text-sm text-gray-600">{copy.chooseLangSubtitle}</p>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {SUPPORTED_LOCALES.map((loc) => {
                const isSelected = state.locale === loc.code;
                return (
                  <button
                    key={loc.code}
                    type="button"
                    data-testid={`intro-locale-${loc.code}`}
                    aria-pressed={isSelected}
                    onClick={() => onSelectLocale(loc.code)}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${
                      isSelected
                        ? 'border-blue-800 bg-blue-50 text-blue-900 ring-1 ring-blue-800'
                        : 'border-gray-200 bg-white text-gray-800 hover:border-gray-400 hover:bg-gray-50'
                    }`}
                  >
                    <span>{loc.nativeLabel}</span>
                    {isSelected ? (
                      <Check
                        className="h-4 w-4 text-blue-800 shrink-0"
                        aria-hidden="true"
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                data-testid="intro-continue-btn"
                onClick={() => {
                  onSelectLocale(state.locale);
                  setStep('overview');
                }}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-800 px-5 text-sm font-medium text-white hover:bg-blue-900 transition-colors"
              >
                <span>{copy.continueBtn}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5 p-6">
            <div className="space-y-1.5">
              <h2 className="font-serif text-xl font-semibold text-gray-900">
                {copy.welcomeTitle}
              </h2>
              <p className="text-sm text-gray-600">{copy.welcomeSubtitle}</p>
            </div>

            <div className="space-y-3">
              <div className="flex items-start gap-3 rounded-xl border border-gray-200 bg-gray-50/70 p-3.5">
                <ShieldCheck
                  className="mt-0.5 h-5 w-5 text-emerald-700 shrink-0"
                  aria-hidden="true"
                />
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-gray-900">
                    {copy.feat1Title}
                  </p>
                  <p className="text-xs text-gray-600">{copy.feat1Desc}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-gray-200 bg-gray-50/70 p-3.5">
                <BookOpenCheck
                  className="mt-0.5 h-5 w-5 text-blue-800 shrink-0"
                  aria-hidden="true"
                />
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-gray-900">
                    {copy.feat2Title}
                  </p>
                  <p className="text-xs text-gray-600">{copy.feat2Desc}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-gray-200 bg-gray-50/70 p-3.5">
                <span className="h-7 w-7 shrink-0 overflow-hidden rounded-full ring-1 ring-amber-300/80 bg-white">
                  <img
                    src={learningCoinImg}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover scale-110"
                  />
                </span>
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-gray-900">
                    {copy.feat3Title}
                  </p>
                  <p className="text-xs text-gray-600">{copy.feat3Desc}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => setStep('language')}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-4 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>{copy.backBtn}</span>
              </button>

              <button
                type="button"
                data-testid="intro-start-btn"
                onClick={onComplete}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-800 px-5 text-sm font-medium text-white hover:bg-blue-900 transition-colors"
              >
                <span>{copy.startBtn}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
