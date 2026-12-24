import { BookOpen, Home, ShoppingCart, Trophy, User } from 'lucide-react';
import type { AppLocale } from '../data/knowledgeWallpapers';
import type { ActiveTab } from './TopBar';

interface BottomNavProps {
  activeTab: ActiveTab;
  appLocale: AppLocale;
  mistakeCount: number;
  onSelectTab: (tab: ActiveTab) => void;
}

const LABELS: Record<
  AppLocale,
  {
    home: string;
    arena: string;
    vault: string;
    shop: string;
    profile: string;
  }
> = {
  tg: {
    home: 'Асосӣ',
    arena: 'Санҷиш',
    vault: 'Хатоҳо',
    shop: 'Дӯкон',
    profile: 'Профил',
  },
  uz: {
    home: 'Muharrir',
    arena: 'Arena',
    vault: 'Xatolar',
    shop: 'Do‘kon',
    profile: 'Profil',
  },
  ru: {
    home: 'Главная',
    arena: 'Арена',
    vault: 'Ошибки',
    shop: 'Магазин',
    profile: 'Профиль',
  },
  en: {
    home: 'Home',
    arena: 'Arena',
    vault: 'Mistakes',
    shop: 'Shop',
    profile: 'Profile',
  },
  ky: {
    home: 'Башкы',
    arena: 'Арена',
    vault: 'Каталар',
    shop: 'Дүкөн',
    profile: 'Профиль',
  },
};

export function BottomNav({
  activeTab,
  appLocale,
  mistakeCount,
  onSelectTab,
}: BottomNavProps) {
  const l = LABELS[appLocale];
  const items: Array<{
    id: ActiveTab;
    label: string;
    Icon: typeof Home;
    badge?: number;
  }> = [
    { id: 'editor', label: l.home, Icon: Home },
    { id: 'arena', label: l.arena, Icon: BookOpen },
    {
      id: 'mistakes',
      label: l.vault,
      Icon: Trophy,
      badge: mistakeCount > 0 ? mistakeCount : undefined,
    },
    { id: 'shop', label: l.shop, Icon: ShoppingCart },
    { id: 'profile', label: l.profile, Icon: User },
  ];

  return (
    <nav
      aria-label="Pastki navigatsiya"
      className="glass-bottom-bar fixed bottom-0 inset-x-0 z-40 rounded-t-3xl"
    >
      <div className="mx-auto grid h-[68px] max-w-[640px] grid-cols-5 items-center px-2">
        {items.map(({ id, label, Icon, badge }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              data-testid={`bottom-nav-${id}`}
              aria-label={label}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelectTab(id)}
              className="relative flex h-full flex-col items-center justify-center gap-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded-2xl transition-transform active:scale-95"
            >
              {isActive ? (
                <span
                  aria-hidden="true"
                  className="absolute top-0 h-[3.5px] w-10 rounded-full bg-gradient-to-r from-[#00C9A7] via-[#00B4D8] to-[#0077B6] shadow-[0_2px_10px_rgba(0,180,216,0.65)]"
                />
              ) : null}

              <span
                className={`relative inline-flex h-10 w-12 items-center justify-center rounded-2xl transition-all ${
                  isActive
                    ? 'bg-gradient-to-b from-sky-100 to-cyan-100/80 text-sky-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_4px_14px_rgba(0,180,216,0.28)]'
                    : 'text-slate-500 hover:bg-sky-50/70 hover:text-slate-800'
                }`}
              >
                <Icon
                  className={`h-[22px] w-[22px] ${isActive ? 'stroke-[2.4]' : 'stroke-[1.9]'}`}
                  aria-hidden="true"
                />
                {badge ? (
                  <span className="absolute -top-0.5 right-0.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-extrabold text-[#0F172A] shadow-sm tabular-nums">
                    {badge}
                  </span>
                ) : null}
              </span>
              <span
                className={`text-[10px] font-bold leading-none ${
                  isActive ? 'text-sky-700' : 'text-slate-500'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
