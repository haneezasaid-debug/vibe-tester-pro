import React from 'react';
import { SubTabOption } from '../types';

interface MarketCategoryTabsProps {
  activeTab: SubTabOption;
  onSelectTab: (tab: SubTabOption) => void;
}

export const MarketCategoryTabs: React.FC<MarketCategoryTabsProps> = ({ activeTab, onSelectTab }) => {
  const tabs: SubTabOption[] = ['Overview', 'Indices', 'Stocks', 'Crypto', 'Forex', 'Futures', 'Bonds'];

  return (
    <section className="mb-6">
      <h1 className="text-2xl md:text-3xl font-bold mb-3 text-[#dfe2f2] tracking-tight">
        Markets, everywhere
      </h1>
      <div className="flex gap-4 md:gap-6 border-b border-[#2A2E39] pb-0 overflow-x-auto no-scrollbar font-medium text-sm text-[#c3c5d8]">
        {tabs.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              onClick={() => onSelectTab(tab)}
              className={`pb-2.5 transition-colors cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'text-[#dfe2f2] font-semibold border-b-2 border-[#2962ff] -mb-[1px]'
                  : 'hover:text-[#dfe2f2]'
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>
    </section>
  );
};
