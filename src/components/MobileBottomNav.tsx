import React, { useEffect, useState } from 'react';
import { Box, Compass, Home, ShoppingBag, Store } from 'lucide-react';
import { SCROLL_PERFUMES } from '../data/perfumes';
import { useStore } from '../context/StoreContext';

type TabKey = 'home' | 'shop' | '3d' | 'find' | 'bag';

export const MobileBottomNav: React.FC = () => {
  const { cartCount, setCartOpen, setSelectedPerfume, isCartOpen, selectedPerfume } = useStore();
  const [activeTab, setActiveTab] = useState<TabKey>('home');

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY + 260;
      const findEl = document.getElementById('find-scent');
      const colEl = document.getElementById('collections');

      if (findEl && y >= findEl.offsetTop) {
        setActiveTab('find');
      } else if (colEl && y >= colEl.offsetTop) {
        setActiveTab('shop');
      } else {
        setActiveTab('home');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const currentTab: TabKey = isCartOpen ? 'bag' : selectedPerfume ? '3d' : activeTab;

  const scrollTo = (id: string, tab: TabKey) => {
    setActiveTab(tab);
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const tabClass = (key: TabKey) =>
    `relative flex min-h-[48px] w-full flex-col items-center justify-center gap-0.5 text-[10px] font-medium tracking-tight transition-transform active:scale-95 cursor-pointer ${
      currentTab === key ? 'text-[#17120E]' : 'text-[#877C6F]'
    }`;

  return (
    <nav
      aria-label="Mobile app navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#E6DFD5] bg-white/95 pb-safe md:hidden"
    >
      <div className="grid h-[60px] grid-cols-5 items-center px-1">
        <button type="button" onClick={() => scrollTo('top', 'home')} className={tabClass('home')}>
          <span
            className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
              currentTab === 'home' ? 'bg-[#F0E7D7] text-[#17120E]' : ''
            }`}
          >
            <Home className="h-[19px] w-[19px]" strokeWidth={currentTab === 'home' ? 2.2 : 1.75} />
          </span>
          <span>Home</span>
        </button>

        <button type="button" onClick={() => scrollTo('collections', 'shop')} className={tabClass('shop')}>
          <span
            className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
              currentTab === 'shop' ? 'bg-[#F0E7D7] text-[#17120E]' : ''
            }`}
          >
            <Store className="h-[19px] w-[19px]" strokeWidth={currentTab === 'shop' ? 2.2 : 1.75} />
          </span>
          <span>Shop</span>
        </button>

        <button
          type="button"
          onClick={() => setSelectedPerfume(SCROLL_PERFUMES[0])}
          className={tabClass('3d')}
        >
          <span
            className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
              currentTab === '3d' ? 'bg-[#17120E] text-[#E5C878]' : 'bg-[#17120E] text-[#FAF8F5]'
            }`}
          >
            <Box className="h-[18px] w-[18px]" strokeWidth={1.9} />
          </span>
          <span className="text-[#17120E] font-semibold">3D View</span>
        </button>

        <button type="button" onClick={() => scrollTo('find-scent', 'find')} className={tabClass('find')}>
          <span
            className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
              currentTab === 'find' ? 'bg-[#F0E7D7] text-[#17120E]' : ''
            }`}
          >
            <Compass className="h-[19px] w-[19px]" strokeWidth={currentTab === 'find' ? 2.2 : 1.75} />
          </span>
          <span>Match</span>
        </button>

        <button type="button" onClick={() => setCartOpen(true)} className={tabClass('bag')}>
          <span
            className={`relative flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
              currentTab === 'bag' ? 'bg-[#F0E7D7] text-[#17120E]' : ''
            }`}
          >
            <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={currentTab === 'bag' ? 2.2 : 1.75} />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 right-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#9B1C1C] px-1 text-[9px] font-bold tabular-nums text-white">
                {cartCount}
              </span>
            )}
          </span>
          <span>Bag</span>
        </button>
      </div>
    </nav>
  );
};
