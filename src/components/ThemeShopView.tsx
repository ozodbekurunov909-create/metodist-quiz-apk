import { useState } from 'react';
import { Check, Lock, Palette, Sparkles, Trophy } from 'lucide-react';
import learningCoinImg from '../assets/images/metodist_learning_coin_1798031503426.jpg';
import type { AppLocale } from '../data/knowledgeWallpapers';
import {
  COIN_REWARDS,
  SHOP_THEMES,
  type ShopTheme,
  type ThemeTier,
  type ThemeWalletState,
} from '../features/theme/themeShop';

interface ThemeShopViewProps {
  locale: AppLocale;
  wallet: ThemeWalletState;
  onBuyTheme: (themeId: string) => { ok: boolean; reason?: string };
  onActivateTheme: (themeId: string) => void;
  onGoToArena: () => void;
}

const COPY: Record<
  AppLocale,
  {
    title: string;
    subtitle: string;
    balanceLabel: string;
    earnedLabel: string;
    unlockedLabel: string;
    howToEarn: string;
    earnMcq: string;
    earnOpen: string;
    earnPartial: string;
    earnVault: string;
    earnCta: string;
    free: string;
    active: string;
    apply: string;
    buy: string;
    needMore: (n: number) => string;
    tierAll: string;
    tiers: Record<ThemeTier, string>;
    coinsUnit: string;
    boughtMsg: (name: string) => string;
    appliedMsg: (name: string) => string;
  }
> = {
  tg: {
    title: 'Дӯкони тарҳ',
    subtitle: 'Бо тангаҳои дониш мавзӯъҳои нави шишагиро кушода, тамоми барномаро навсозӣ кунед.',
    balanceLabel: 'Баланси тангаҳо',
    earnedLabel: 'Ҳамагӣ ҷамъ шуд',
    unlockedLabel: 'Кушодашуда',
    howToEarn: 'Чӣ гуна танга ҷамъ кардан мумкин?',
    earnMcq: `+${COIN_REWARDS.mcqCorrect} MCQ дуруст`,
    earnOpen: `+${COIN_REWARDS.openQaCorrect} Саволи кушода`,
    earnPartial: `+${COIN_REWARDS.openQaPartial} Қисман`,
    earnVault: `+${COIN_REWARDS.vaultClearedBonus} Тоза кардани хато`,
    earnCta: 'Дар Арена танга ҷамъ кунед',
    free: 'Ройгон',
    active: 'Фаъол',
    apply: 'Фаъол кардан',
    buy: 'Харидан',
    needMore: (n) => `Боз ${n} танга лозим`,
    tierAll: 'Ҳама (13)',
    tiers: {
      free: 'Ройгон',
      starter: 'Оғозӣ',
      mid: 'Миёна',
      premium: 'Премиум',
      legendary: 'Афсонавӣ',
    },
    coinsUnit: 'танга',
    boughtMsg: (name) => `«${name}» харида ва фаъол карда шуд!`,
    appliedMsg: (name) => `Мавзӯи «${name}» фаъол шуд.`,
  },
  uz: {
    title: 'Dizayn Do‘koni',
    subtitle: 'Bilim tangalari bilan yangi shisha mavzularni oching va butun ilova ko‘rinishini darhol o‘zgartiring.',
    balanceLabel: 'Tanga balansi',
    earnedLabel: 'Jami ishlangan',
    unlockedLabel: 'Ochilgan mavzular',
    howToEarn: 'Tanga qanday ishlanadi?',
    earnMcq: `+${COIN_REWARDS.mcqCorrect} to‘g‘ri MCQ`,
    earnOpen: `+${COIN_REWARDS.openQaCorrect} to‘g‘ri Open Q&A`,
    earnPartial: `+${COIN_REWARDS.openQaPartial} qisman`,
    earnVault: `+${COIN_REWARDS.vaultClearedBonus} Xato bankini tozalash`,
    earnCta: 'Arenada tanga yig‘ish',
    free: 'Bepul',
    active: 'Faol',
    apply: 'Faollashtirish',
    buy: 'Sotib olish',
    needMore: (n) => `Yana ${n} tanga kerak`,
    tierAll: 'Hammasi (13)',
    tiers: {
      free: 'Bepul',
      starter: 'Boshlang‘ich',
      mid: 'O‘rta',
      premium: 'Premium',
      legendary: 'Afsonaviy',
    },
    coinsUnit: 'tanga',
    boughtMsg: (name) => `“${name}” sotib olindi va faollashtirildi!`,
    appliedMsg: (name) => `“${name}” mavzusi faollashtirildi.`,
  },
  ru: {
    title: 'Магазин дизайнов',
    subtitle: 'Открывайте новые стеклянные темы за монеты знаний и мгновенно преображайте весь интерфейс.',
    balanceLabel: 'Баланс монет',
    earnedLabel: 'Всего заработано',
    unlockedLabel: 'Открыто тем',
    howToEarn: 'Как заработать монеты?',
    earnMcq: `+${COIN_REWARDS.mcqCorrect} верный MCQ`,
    earnOpen: `+${COIN_REWARDS.openQaCorrect} верный Open Q&A`,
    earnPartial: `+${COIN_REWARDS.openQaPartial} частично`,
    earnVault: `+${COIN_REWARDS.vaultClearedBonus} за ошибку из банка`,
    earnCta: 'Заработать на Арене',
    free: 'Бесплатно',
    active: 'Активна',
    apply: 'Активировать',
    buy: 'Купить',
    needMore: (n) => `Нужно ещё ${n} монет`,
    tierAll: 'Все (13)',
    tiers: {
      free: 'Базовая',
      starter: 'Стартовая',
      mid: 'Средняя',
      premium: 'Премиум',
      legendary: 'Легендарная',
    },
    coinsUnit: 'монет',
    boughtMsg: (name) => `Тема «${name}» куплена и активирована!`,
    appliedMsg: (name) => `Тема «${name}» активирована.`,
  },
  en: {
    title: 'Theme Shop',
    subtitle: 'Spend earned knowledge coins to unlock luminous glass themes and transform the entire app.',
    balanceLabel: 'Coin balance',
    earnedLabel: 'Total earned',
    unlockedLabel: 'Unlocked',
    howToEarn: 'How to earn coins',
    earnMcq: `+${COIN_REWARDS.mcqCorrect} MCQ correct`,
    earnOpen: `+${COIN_REWARDS.openQaCorrect} Open Q&A`,
    earnPartial: `+${COIN_REWARDS.openQaPartial} Partial`,
    earnVault: `+${COIN_REWARDS.vaultClearedBonus} Vault cleared`,
    earnCta: 'Earn coins in Arena',
    free: 'Free',
    active: 'Active',
    apply: 'Apply',
    buy: 'Buy',
    needMore: (n) => `Need ${n} more coins`,
    tierAll: 'All (13)',
    tiers: {
      free: 'Free',
      starter: 'Starter',
      mid: 'Mid',
      premium: 'Premium',
      legendary: 'Legendary',
    },
    coinsUnit: 'coins',
    boughtMsg: (name) => `Unlocked and activated "${name}"!`,
    appliedMsg: (name) => `Activated "${name}".`,
  },
  ky: {
    title: 'Дизайн дүкөнү',
    subtitle: 'Билим тыйындары менен жаңы айнек темаларды ачып, бүт тиркеменин көрүнүшүн жаңыртыңыз.',
    balanceLabel: 'Тыйын балансы',
    earnedLabel: 'Жалпы топтолгон',
    unlockedLabel: 'Ачылгандар',
    howToEarn: 'Тыйын кантип топтолот?',
    earnMcq: `+${COIN_REWARDS.mcqCorrect} туура MCQ`,
    earnOpen: `+${COIN_REWARDS.openQaCorrect} туура Open Q&A`,
    earnPartial: `+${COIN_REWARDS.openQaPartial} жарым-жартылай`,
    earnVault: `+${COIN_REWARDS.vaultClearedBonus} ката банктан тазалоо`,
    earnCta: 'Аренада тыйын топтоо',
    free: 'Акысыз',
    active: 'Активдүү',
    apply: 'Иштетүү',
    buy: 'Сатып алуу',
    needMore: (n) => `Дагы ${n} тыйын керек`,
    tierAll: 'Баары (13)',
    tiers: {
      free: 'Акысыз',
      starter: 'Баштапкы',
      mid: 'Орто',
      premium: 'Премиум',
      legendary: 'Легендарлуу',
    },
    coinsUnit: 'тыйын',
    boughtMsg: (name) => `«${name}» сатылып алынды жана иштетилди!`,
    appliedMsg: (name) => `«${name}» темасы иштетилди.`,
  },
};

const TIER_ORDER: Array<'all' | ThemeTier> = [
  'all',
  'free',
  'starter',
  'mid',
  'premium',
  'legendary',
];

export function ThemeShopView({
  locale,
  wallet,
  onBuyTheme,
  onActivateTheme,
  onGoToArena,
}: ThemeShopViewProps) {
  const c = COPY[locale];
  const [selectedTier, setSelectedTier] = useState<'all' | ThemeTier>('all');
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const visibleThemes: ShopTheme[] =
    selectedTier === 'all'
      ? SHOP_THEMES
      : SHOP_THEMES.filter((item) => item.tier === selectedTier);

  const handleBuy = (theme: ShopTheme) => {
    const res = onBuyTheme(theme.id);
    if (res.ok) {
      setNotice({ kind: 'ok', text: c.boughtMsg(theme.names[locale]) });
    } else {
      setNotice({ kind: 'err', text: res.reason ?? c.needMore(Math.max(0, theme.price - wallet.balance)) });
    }
  };

  const handleApply = (theme: ShopTheme) => {
    onActivateTheme(theme.id);
    setNotice({ kind: 'ok', text: c.appliedMsg(theme.names[locale]) });
  };

  return (
    <div className="space-y-6">
      {/* Wallet Summary Hero */}
      <section className="glass-panel rounded-3xl p-5 sm:p-7">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 overflow-hidden rounded-2xl border border-white/40 shadow-lg">
              <img
                src={learningCoinImg}
                alt="Metodist Coin"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover scale-115"
              />
            </div>
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider ink-subtle">
                <Palette className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Metodist</span>
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight ink-primary">
                {c.title}
              </h1>
              <p className="max-w-xl text-sm ink-secondary leading-relaxed">
                {c.subtitle}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 shrink-0">
            <div className="glass-panel-soft rounded-2xl px-3.5 py-3 text-center">
              <p className="text-[11px] ink-subtle">{c.balanceLabel}</p>
              <p
                data-testid="shop-coin-balance"
                className="mt-1 font-mono text-xl sm:text-2xl font-bold ink-primary tabular-nums"
              >
                {wallet.balance}
              </p>
            </div>
            <div className="glass-panel-soft rounded-2xl px-3.5 py-3 text-center">
              <p className="text-[11px] ink-subtle">{c.earnedLabel}</p>
              <p className="mt-1 font-mono text-xl sm:text-2xl font-bold ink-primary tabular-nums">
                {wallet.totalEarned}
              </p>
            </div>
            <div className="glass-panel-soft rounded-2xl px-3.5 py-3 text-center">
              <p className="text-[11px] ink-subtle">{c.unlockedLabel}</p>
              <p className="mt-1 font-mono text-xl sm:text-2xl font-bold ink-primary tabular-nums">
                {wallet.purchasedThemeIds.length}/{SHOP_THEMES.length}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 border-t border-white/20 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
            <span className="inline-flex items-center gap-1 ink-subtle mr-1">
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              {c.howToEarn}:
            </span>
            <span className="glass-panel-soft rounded-full px-3 py-1 ink-primary tabular-nums">
              {c.earnMcq}
            </span>
            <span className="glass-panel-soft rounded-full px-3 py-1 ink-primary tabular-nums">
              {c.earnOpen}
            </span>
            <span className="glass-panel-soft rounded-full px-3 py-1 ink-primary tabular-nums">
              {c.earnPartial}
            </span>
            <span className="glass-panel-soft rounded-full px-3 py-1 ink-primary tabular-nums">
              {c.earnVault}
            </span>
          </div>

          <button
            type="button"
            onClick={onGoToArena}
            className="btn-glow-primary inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-4 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>{c.earnCta}</span>
          </button>
        </div>
      </section>

      {notice ? (
        <div
          role="status"
          className={`glass-panel-soft flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium ${
            notice.kind === 'ok' ? 'ink-primary' : 'border-amber-300/60'
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="ml-3 text-xs underline opacity-80 hover:opacity-100"
          >
            OK
          </button>
        </div>
      ) : null}

      {/* Tier Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {TIER_ORDER.map((tier) => {
          const active = selectedTier === tier;
          return (
            <button
              key={tier}
              type="button"
              onClick={() => setSelectedTier(tier)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                active ? 'btn-glow-primary' : 'btn-glass'
              }`}
            >
              {tier === 'all' ? c.tierAll : c.tiers[tier]}
            </button>
          );
        })}
      </div>

      {/* 13 Themes Grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleThemes.map((theme) => {
          const isOwned = wallet.purchasedThemeIds.includes(theme.id);
          const isActive = wallet.activeThemeId === theme.id;
          const deficit = Math.max(0, theme.price - wallet.balance);
          const canAfford = wallet.balance >= theme.price;

          return (
            <article
              key={theme.id}
              data-testid={`theme-card-${theme.id}`}
              className={`glass-panel flex flex-col justify-between overflow-hidden rounded-3xl p-4 transition-transform duration-200 hover:-translate-y-0.5 ${
                isActive ? 'ring-2 ring-emerald-300/90' : ''
              }`}
            >
              {/* Live Mini Preview */}
              <div
                className="relative h-32 w-full overflow-hidden rounded-2xl border border-white/30 p-3 shadow-inner"
                style={{
                  background: theme.previewBackground,
                }}
              >
                {theme.patternCss ? (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-75"
                    style={{
                      backgroundImage: theme.patternCss,
                      backgroundSize: '18px 18px',
                    }}
                  />
                ) : null}
                <div className="relative z-10 flex items-center justify-between">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide backdrop-blur-md"
                    style={{
                      backgroundColor:
                        theme.tone === 'light'
                          ? 'rgba(255,255,255,0.82)'
                          : 'rgba(15,23,42,0.34)',
                      color: theme.inkPrimary,
                    }}
                  >
                    {c.tiers[theme.tier]}
                  </span>

                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums backdrop-blur-md"
                    style={{
                      backgroundColor:
                        theme.tone === 'light'
                          ? 'rgba(255,255,255,0.84)'
                          : 'rgba(15,23,42,0.40)',
                      color: theme.tone === 'light' ? '#0F172A' : '#FDE68A',
                    }}
                  >
                    <img
                      src={learningCoinImg}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-3.5 w-3.5 rounded-full object-cover"
                    />
                    {theme.price === 0 ? c.free : theme.price}
                  </span>
                </div>

                {/* Mini glass interface mockup */}
                <div
                  className="relative z-10 mt-5 flex items-center justify-between rounded-xl border px-3 py-2 backdrop-blur-md"
                  style={{
                    backgroundColor: theme.glassBg,
                    borderColor: theme.glassBorder,
                  }}
                >
                  <div className="space-y-1.5 w-2/3">
                    <div
                      className="h-2 w-4/5 rounded-full opacity-90"
                      style={{ backgroundColor: theme.inkPrimary }}
                    />
                    <div
                      className="h-1.5 w-1/2 rounded-full opacity-60"
                      style={{ backgroundColor: theme.inkPrimary }}
                    />
                  </div>
                  <div
                    className="h-6 w-12 rounded-full shadow-sm"
                    style={{ background: theme.primaryBtnBg }}
                  />
                </div>
              </div>

              {/* Card Details */}
              <div className="mt-3.5 space-y-1 flex-1">
                <h2 className="text-base font-bold ink-primary leading-snug">
                  {theme.names[locale]}
                </h2>
                <p className="text-xs ink-secondary leading-relaxed">
                  {theme.descriptions[locale]}
                </p>
              </div>

              {/* Action Button */}
              <div className="mt-4 pt-1">
                {isActive ? (
                  <button
                    type="button"
                    disabled
                    data-testid={`theme-action-${theme.id}`}
                    className="btn-glow-emerald inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full text-xs font-bold cursor-default"
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>{c.active}</span>
                  </button>
                ) : isOwned ? (
                  <button
                    type="button"
                    data-testid={`theme-action-${theme.id}`}
                    onClick={() => handleApply(theme)}
                    className="btn-glass inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full text-xs font-bold cursor-pointer"
                  >
                    <Palette className="h-4 w-4" aria-hidden="true" />
                    <span>{c.apply}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    data-testid={`theme-action-${theme.id}`}
                    disabled={!canAfford}
                    onClick={() => handleBuy(theme)}
                    className={`inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full text-xs font-bold transition-all ${
                      canAfford
                        ? 'btn-glow-primary cursor-pointer'
                        : 'btn-glass opacity-65 cursor-not-allowed'
                    }`}
                  >
                    {canAfford ? (
                      <>
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {c.buy} · {theme.price} {c.coinsUnit}
                        </span>
                      </>
                    ) : (
                      <>
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{c.needMore(deficit)}</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
