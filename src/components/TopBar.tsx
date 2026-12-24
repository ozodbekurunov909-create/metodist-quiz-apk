import { Flame, Plus, ShoppingBag, User } from 'lucide-react';
import appIconImg from '../assets/images/metodist_app_icon_1798031503321.jpg';
import learningCoinImg from '../assets/images/metodist_learning_coin_1798031503426.jpg';
import type { UiStrings } from '../data/i18n';
import type { AppLocale } from '../data/knowledgeWallpapers';
import { TRANSLATIONS } from '../data/translations';

export type ActiveTab =
  | 'editor'
  | 'arena'
  | 'mistakes'
  | 'translate'
  | 'shop'
  | 'json'
  | 'history'
  | 'create'
  | 'profile';

const STREAK_UNIT: Record<AppLocale, string> = {
  tg: 'рӯз',
  uz: 'kun',
  ru: 'дн.',
  en: 'days',
  ky: 'күн',
};

const TAB_EDITOR_LABEL: Record<AppLocale, string> = {
  tg: 'Муҳаррир',
  uz: 'Muharrir',
  ru: 'Редактор',
  en: 'Editor',
  ky: 'Түзөткүч',
};

const TAB_HISTORY_LABEL: Record<AppLocale, string> = {
  tg: 'Таърих',
  uz: 'Tarix',
  ru: 'История',
  en: 'History',
  ky: 'Тарых',
};

interface TopBarProps {
  strings: UiStrings;
  appLocale: AppLocale;
  activeTab: ActiveTab;
  mistakeCount: number;
  coinBalance: number;
  streakDays: number;
  dailyProgressPct: number;
  onSelectTab: (tab: ActiveTab) => void;
  onPrimaryGenerate?: () => void;
  isGenerating?: boolean;
}

export function TopBar({
  strings,
  appLocale,
  activeTab,
  mistakeCount,
  coinBalance,
  streakDays,
  dailyProgressPct,
  onSelectTab,
}: TopBarProps) {
  const t = TRANSLATIONS[appLocale];
  const navItems: Array<{ id: ActiveTab; label: string; icon?: 'shop'; badge?: number }> = [
    { id: 'editor', label: TAB_EDITOR_LABEL[appLocale] },
    { id: 'arena', label: appLocale === 'ky' ? t.nav_arena : 'Arena' },
    { id: 'mistakes', label: t.nav_vault, badge: mistakeCount > 0 ? mistakeCount : undefined },
    { id: 'translate', label: t.nav_translate },
    { id: 'shop', label: t.nav_shop, icon: 'shop' },
    { id: 'history', label: TAB_HISTORY_LABEL[appLocale] },
  ];

  const formattedCoins = coinBalance.toLocaleString('en-US');
  const clampedProgress = Math.max(4, Math.min(100, Math.round(dailyProgressPct)));

  return (
    <header className="glass-header sticky top-0 z-30">
      <div className="mx-auto max-w-[1040px] px-3 sm:px-5 pt-2.5 pb-2.5 space-y-2.5">
        {/* Top Header Row: Brand + Golden Coin Capsule + Streak Pill + Profile */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onSelectTab('editor')}
            className="inline-flex items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded-2xl"
          >
            <span className="inline-flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 overflow-hidden rounded-2xl border-2 border-white/85 shadow-[0_6px_18px_rgba(0,119,182,0.28)]">
              <img
                src={appIconImg}
                alt="Metodist"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover scale-120"
              />
            </span>
            <span className="text-[19px] sm:text-[22px] font-extrabold tracking-tight text-[#0F172A] drop-shadow-[0_1px_0_rgba(255,255,255,0.55)]">
              {strings.brand}
            </span>
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Golden Coin Capsule with + button */}
            <button
              type="button"
              data-testid="topbar-coin-capsule"
              aria-label={`${t.nav_shop}: ${formattedCoins}`}
              onClick={() => onSelectTab('shop')}
              className="coin-capsule inline-flex h-9 sm:h-10 items-center gap-1.5 sm:gap-2 rounded-full pl-1 pr-1.5 text-xs sm:text-sm font-extrabold text-[#0F172A] tabular-nums transition-transform hover:scale-[1.03] cursor-pointer shrink-0"
            >
              <img
                src={learningCoinImg}
                alt=""
                referrerPolicy="no-referrer"
                className="h-7 w-7 sm:h-8 sm:w-8 rounded-full object-cover scale-110 ring-1 ring-white/80"
              />
              <span data-testid="topbar-coin-value">{formattedCoins}</span>
              <span
                aria-hidden="true"
                className="inline-flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full border border-amber-700/30 bg-white/45 text-[#0F172A]"
              >
                <Plus className="h-3 w-3 sm:h-3.5 sm:w-3.5 stroke-[2.6]" />
              </span>
            </button>

            {/* Streak Pill + Round Glossy Profile Button */}
            <div className="inline-flex h-9 sm:h-10 items-center gap-1 rounded-full border border-white/85 bg-white/80 pl-2 sm:pl-3 pr-1 shadow-[0_6px_18px_rgba(0,119,182,0.16)] backdrop-blur-xl shrink-0">
              <Flame
                className="h-4 w-4 sm:h-[18px] sm:w-[18px] fill-amber-500 text-orange-500 shrink-0"
                aria-hidden="true"
              />
              <span className="text-xs sm:text-sm font-bold text-[#0F172A] tabular-nums whitespace-nowrap pr-0.5 sm:pr-1">
                {streakDays}
                <span className="hidden min-[380px]:inline"> {STREAK_UNIT[appLocale]}</span>
              </span>
              <button
                type="button"
                aria-label={t.nav_profile}
                aria-current={activeTab === 'profile' ? 'page' : undefined}
                onClick={() => onSelectTab('profile')}
                className={`inline-flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full border transition-all shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                  activeTab === 'profile'
                    ? 'border-amber-200 bg-gradient-to-b from-amber-200 to-amber-400 text-[#0F172A] shadow-sm'
                    : 'border-sky-200 bg-gradient-to-b from-white to-sky-100 text-sky-700 hover:to-sky-200'
                }`}
              >
                <User className="h-4 w-4 stroke-[2.2]" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Glossy Pill Navigation Tabs */}
        <nav
          aria-label="Asosiy navigatsiya"
          className="flex items-center justify-start sm:justify-center"
        >
          <div className="inline-flex max-w-full items-center gap-1.5 overflow-x-auto rounded-full border border-white/65 bg-white/35 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] backdrop-blur-xl no-scrollbar">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => onSelectTab(item.id)}
                  className={`relative inline-flex items-center gap-1 rounded-full px-3 sm:px-4 py-1.5 text-[12px] sm:text-[13px] font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                    isActive
                      ? 'btn-glow-primary text-[#0F172A]'
                      : 'border border-white/80 bg-white/75 text-slate-800 hover:bg-white/95'
                  }`}
                >
                  {item.icon === 'shop' ? (
                    <ShoppingBag
                      className={`h-3.5 w-3.5 ${isActive ? 'text-[#0F172A]' : 'text-amber-600'}`}
                      aria-hidden="true"
                    />
                  ) : null}
                  <span>{item.label}</span>
                  {item.badge ? (
                    <span className="ml-0.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-sky-600 px-1 text-[10px] font-extrabold text-white tabular-nums">
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Subtle Glowing Progress Strip */}
      <div aria-hidden="true" className="h-[3px] w-full bg-white/25 overflow-hidden">
        <div
          className="h-full transition-all duration-500 ease-out"
          style={{
            width: `${clampedProgress}%`,
            background: 'var(--progress-bg)',
          }}
        />
      </div>
    </header>
  );
}
