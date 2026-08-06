import React from 'react';
import { MarketCategory } from '../types';

interface SidebarProps {
  selectedCategory: MarketCategory | 'Overview';
  onSelectCategory: (category: MarketCategory | 'Overview') => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ selectedCategory, onSelectCategory }) => {
  const categories: { label: MarketCategory; icon: string; badge?: string }[] = [
    { label: 'Indices', icon: 'show_chart', badge: 'SPX, NDX' },
    { label: 'Stocks', icon: 'waterfall_chart', badge: 'NVDA, AAPL' },
    { label: 'Crypto', icon: 'currency_bitcoin', badge: 'BTC, ETH' },
    { label: 'Forex', icon: 'currency_exchange', badge: 'EUR/USD' },
    { label: 'Futures', icon: 'query_stats', badge: 'Oil, Gold' },
    { label: 'Bonds', icon: 'account_balance', badge: 'US 10Y' },
  ];

  return (
    <aside className="hidden lg:flex flex-col bg-[#1b1f2b] h-[calc(100vh-64px)] w-64 sticky top-16 border-r border-[#434656]/30 py-4 gap-1 select-none">
      <div className="px-4 mb-3">
        <div className="text-lg font-bold text-[#dfe2f2]">Markets</div>
        <div className="text-xs text-[#c3c5d8]">Global Overview</div>
      </div>

      <nav className="flex flex-col gap-1 px-2 text-xs font-medium">
        {/* Overview link */}
        <button
          onClick={() => onSelectCategory('Overview')}
          className={`flex items-center justify-between px-3 py-2.5 rounded transition-all duration-200 cursor-pointer ${
            selectedCategory === 'Overview'
              ? 'bg-[#2962ff] text-[#f7f5ff] font-semibold shadow-sm'
              : 'text-[#c3c5d8] hover:bg-[#262a35] hover:text-[#dfe2f2]'
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-lg">dashboard</span>
            <span>All Overview</span>
          </div>
        </button>

        <div className="my-2 border-t border-[#2A2E39]" />

        {/* Category list */}
        {categories.map((cat) => {
          const isActive = selectedCategory === cat.label;
          return (
            <button
              key={cat.label}
              onClick={() => onSelectCategory(cat.label)}
              className={`flex items-center justify-between px-3 py-2.5 rounded transition-all duration-200 cursor-pointer ${
                isActive
                  ? 'bg-[#2962ff] text-[#f7f5ff] font-semibold shadow-sm'
                  : 'text-[#c3c5d8] hover:bg-[#262a35] hover:text-[#dfe2f2]'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-lg">{cat.icon}</span>
                <span>{cat.label}</span>
              </div>
              {cat.badge && (
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                    isActive ? 'bg-[#1b1f2b] text-[#dfe2f2]' : 'bg-[#2A2E39] text-[#8d90a2]'
                  }`}
                >
                  {cat.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Quick Market Sentiment Widget at bottom of Sidebar */}
      <div className="mt-auto mx-3 p-3 bg-[#1E222D] border border-[#2A2E39] rounded-lg">
        <div className="flex items-center justify-between text-[11px] font-bold text-[#8d90a2] mb-1.5">
          <span>MARKET MOOD</span>
          <span className="text-[#089981]">BULLISH 68%</span>
        </div>
        <div className="w-full bg-[#2A2E39] h-2 rounded-full overflow-hidden flex">
          <div className="bg-[#089981] h-full w-[68%]" />
          <div className="bg-[#F23645] h-full w-[32%]" />
        </div>
        <div className="flex justify-between text-[10px] text-[#8d90a2] mt-1 font-mono">
          <span>Fear 32</span>
          <span>Greed 68</span>
        </div>
      </div>
    </aside>
  );
};
