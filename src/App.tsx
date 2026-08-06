/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Instrument, SubTabOption, MarketCategory } from './types';
import { INITIAL_INSTRUMENTS, STOCK_GAINERS, EARNINGS_CALENDAR, MARKET_NEWS } from './data/marketData';
import { Header } from './components/Header';
import { TickerTape } from './components/TickerTape';
import { CommandPalette } from './components/CommandPalette';
import { Sidebar } from './components/Sidebar';
import { MarketCategoryTabs } from './components/MarketCategoryTabs';
import { MarketCard } from './components/MarketCard';
import { StockGainersTable } from './components/StockGainersTable';
import { EarningsCalendarTable } from './components/EarningsCalendarTable';
import { MarketNewsFeed } from './components/MarketNewsFeed';
import { StockDetailModal } from './components/StockDetailModal';
import { WatchlistDrawer } from './components/WatchlistDrawer';
import { Footer } from './components/Footer';

export default function App() {
  const [instruments, setInstruments] = useState<Instrument[]>(INITIAL_INSTRUMENTS);
  const [activeTab, setActiveTab] = useState<SubTabOption>('Overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeNav, setActiveNav] = useState('Markets');
  const [selectedSymbol, setSelectedSymbol] = useState<string | null>(null);
  const [isWatchlistOpen, setIsWatchlistOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isLiveStreaming, setIsLiveStreaming] = useState(true);

  // Watchlist persisted state
  const [watchlistSymbols, setWatchlistSymbols] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('tv_watchlist');
      return saved ? JSON.parse(saved) : ['SPX', 'NVDA', 'BTCUSD'];
    } catch {
      return ['SPX', 'NVDA', 'BTCUSD'];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('tv_watchlist', JSON.stringify(watchlistSymbols));
    } catch (e) {
      console.error('Watchlist save error:', e);
    }
  }, [watchlistSymbols]);

  // Live market price simulation ticker with direction flash
  useEffect(() => {
    if (!isLiveStreaming) return;

    const interval = setInterval(() => {
      setInstruments((prev) =>
        prev.map((item) => {
          if (Math.random() > 0.35) {
            const pctChange = (Math.random() - 0.49) * 0.0035;
            const newPrice = Math.max(0.0001, item.price * (1 + pctChange));
            const diff = newPrice - item.price;
            const dir = diff > 0 ? 'up' : diff < 0 ? 'down' : 'none';
            const newChangePct = parseFloat((item.change + (diff / item.price) * 100).toFixed(2));

            // Update sparkline last value
            const newSparkline = [...item.sparkline];
            if (newSparkline.length > 0) {
              const lastVal = newSparkline[newSparkline.length - 1];
              newSparkline[newSparkline.length - 1] = Math.max(5, Math.min(95, lastVal + (diff > 0 ? 3 : -3)));
            }

            return {
              ...item,
              price: parseFloat(newPrice.toFixed(item.price < 10 ? 4 : 2)),
              change: newChangePct,
              changeValue: parseFloat((item.changeValue + diff).toFixed(2)),
              lastTickDir: dir,
              sparkline: newSparkline,
            };
          }
          return item;
        })
      );

      // Reset tick direction after 800ms
      setTimeout(() => {
        setInstruments((prev) =>
          prev.map((i) => ({ ...i, lastTickDir: 'none' }))
        );
      }, 800);
    }, 2200);

    return () => clearInterval(interval);
  }, [isLiveStreaming]);

  const togglePin = (symbol: string) => {
    setWatchlistSymbols((prev) =>
      prev.includes(symbol) ? prev.filter((s) => s !== symbol) : [...prev, symbol]
    );
  };

  const handleSelectTab = (tab: SubTabOption) => {
    setActiveTab(tab);
  };

  const handleSidebarCategorySelect = (category: MarketCategory | 'Overview') => {
    setActiveTab(category as SubTabOption);
  };

  // Filter instruments for specific cards
  const indicesInstruments = instruments.filter((i) => i.category === 'Indices');
  const stocksInstruments = instruments.filter((i) => i.category === 'Stocks');
  const cryptoInstruments = instruments.filter((i) => i.category === 'Crypto');

  const activeInstrumentModal = selectedSymbol
    ? instruments.find((i) => i.symbol === selectedSymbol) || null
    : null;

  return (
    <div className="bg-[#0f131e] text-[#dfe2f2] font-sans antialiased min-h-screen flex flex-col">
      {/* Top Bar Navigation */}
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeNav={activeNav}
        setActiveNav={setActiveNav}
        instruments={instruments}
        onSelectInstrument={(symbol) => setSelectedSymbol(symbol)}
        watchlistCount={watchlistSymbols.length}
        onToggleWatchlist={() => setIsWatchlistOpen(!isWatchlistOpen)}
        isLiveStreaming={isLiveStreaming}
        onToggleLiveStream={() => setIsLiveStreaming(!isLiveStreaming)}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
      />

      {/* Real-time Ticker Tape Banner */}
      <TickerTape
        instruments={instruments}
        onSelectInstrument={(symbol) => setSelectedSymbol(symbol)}
      />

      {/* Main Layout Container */}
      <div className="flex flex-1 max-w-[1440px] mx-auto w-full">
        {/* Side Navigation Bar */}
        <Sidebar
          selectedCategory={activeTab as MarketCategory | 'Overview'}
          onSelectCategory={handleSidebarCategorySelect}
        />

        {/* Main Content Area */}
        <main className="flex-1 p-4 md:p-6 overflow-y-auto">
          {/* Market Sub-category Tabs */}
          <MarketCategoryTabs activeTab={activeTab} onSelectTab={handleSelectTab} />

          {/* OVERVIEW VIEW */}
          {activeTab === 'Overview' && (
            <div className="space-y-6">
              {/* Row 1: Cards Grid (Indices, US Stocks, Crypto) */}
              <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                <MarketCard
                  title="Indices"
                  instruments={indicesInstruments.slice(0, 2)}
                  onSelectInstrument={(sym) => setSelectedSymbol(sym)}
                  watchlistSymbols={watchlistSymbols}
                  onTogglePin={togglePin}
                />
                <MarketCard
                  title="US Stocks"
                  instruments={stocksInstruments.slice(0, 2)}
                  onSelectInstrument={(sym) => setSelectedSymbol(sym)}
                  watchlistSymbols={watchlistSymbols}
                  onTogglePin={togglePin}
                />
                <MarketCard
                  title="Crypto"
                  instruments={cryptoInstruments.slice(0, 2)}
                  onSelectInstrument={(sym) => setSelectedSymbol(sym)}
                  watchlistSymbols={watchlistSymbols}
                  onTogglePin={togglePin}
                />
              </section>

              {/* Row 2: Data Tables Section (Stock Gainers + Earnings Calendar) */}
              <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <StockGainersTable
                  gainers={STOCK_GAINERS}
                  onSelectSymbol={(sym) => setSelectedSymbol(sym)}
                />
                <EarningsCalendarTable
                  events={EARNINGS_CALENDAR}
                  onSelectSymbol={(sym) => setSelectedSymbol(sym)}
                />
              </section>

              {/* Row 3: Financial News Feed */}
              <MarketNewsFeed
                news={MARKET_NEWS}
                onSelectSymbol={(sym) => setSelectedSymbol(sym)}
              />
            </div>
          )}

          {/* CATEGORY SPECIFIC VIEW */}
          {activeTab !== 'Overview' && (
            <div className="space-y-6">
              <div className="market-card rounded-lg p-6">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-[#dfe2f2]">{activeTab} Market Overview</h2>
                    <p className="text-xs text-[#8d90a2]">Real-time quotes, session changes, and technical statistics</p>
                  </div>
                  <span className="text-xs font-mono bg-[#2962ff]/20 text-[#2962ff] px-2.5 py-1 rounded font-semibold">
                    {instruments.filter((i) => i.category === activeTab).length} Assets Listed
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {instruments
                    .filter((i) => i.category === activeTab)
                    .map((item) => (
                      <div
                        key={item.symbol}
                        onClick={() => setSelectedSymbol(item.symbol)}
                        className="bg-[#1b1f2b] border border-[#2A2E39] rounded-lg p-4 hover:border-[#2962ff] transition-all cursor-pointer group"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <div className="font-bold text-base text-[#dfe2f2] group-hover:text-[#2962ff]">
                              {item.name}
                            </div>
                            <div className="text-xs font-mono text-[#8d90a2]">{item.symbol}</div>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              togglePin(item.symbol);
                            }}
                            className={`text-sm ${
                              watchlistSymbols.includes(item.symbol) ? 'text-[#2962ff]' : 'text-[#8d90a2]'
                            }`}
                          >
                            {watchlistSymbols.includes(item.symbol) ? '★' : '☆'}
                          </button>
                        </div>

                        <div className="flex justify-between items-baseline my-3 font-mono">
                          <div className="text-lg font-bold text-[#dfe2f2]">
                            ${item.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </div>
                          <div
                            className={`text-sm font-semibold ${
                              item.change >= 0 ? 'text-[#089981]' : 'text-[#F23645]'
                            }`}
                          >
                            {item.change >= 0 ? '+' : ''}
                            {item.change}%
                          </div>
                        </div>

                        <div className="pt-2 border-t border-[#2A2E39] text-[11px] text-[#8d90a2] flex justify-between">
                          <span>Market Cap: {item.marketCap || 'N/A'}</span>
                          <span className="text-[#2962ff] font-semibold">View Pro Chart →</span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* News for this category */}
              <MarketNewsFeed
                news={MARKET_NEWS}
                onSelectSymbol={(sym) => setSelectedSymbol(sym)}
              />
            </div>
          )}
        </main>
      </div>

      {/* Command Palette (`Cmd+K`) */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        instruments={instruments}
        onSelectInstrument={(sym) => setSelectedSymbol(sym)}
        onSelectCategory={(cat) => handleSelectTab(cat as SubTabOption)}
      />

      {/* Interactive Stock Chart Detail Modal */}
      {activeInstrumentModal && (
        <StockDetailModal
          instrument={activeInstrumentModal}
          onClose={() => setSelectedSymbol(null)}
          isPinned={watchlistSymbols.includes(activeInstrumentModal.symbol)}
          onTogglePin={togglePin}
        />
      )}

      {/* Watchlist Slide-over Drawer */}
      <WatchlistDrawer
        isOpen={isWatchlistOpen}
        onClose={() => setIsWatchlistOpen(false)}
        watchlistSymbols={watchlistSymbols}
        instruments={instruments}
        onSelectSymbol={(sym) => setSelectedSymbol(sym)}
        onRemoveSymbol={togglePin}
      />

      {/* Footer */}
      <Footer />
    </div>
  );
}
