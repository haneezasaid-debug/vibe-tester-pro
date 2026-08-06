import React, { useState, useEffect } from 'react';
import { Instrument } from '../types';

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  activeNav: string;
  setActiveNav: (nav: string) => void;
  instruments: Instrument[];
  onSelectInstrument: (symbol: string) => void;
  watchlistCount: number;
  onToggleWatchlist: () => void;
  isLiveStreaming: boolean;
  onToggleLiveStream: () => void;
  onOpenCommandPalette: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  setSearchQuery,
  activeNav,
  setActiveNav,
  instruments,
  onSelectInstrument,
  watchlistCount,
  onToggleWatchlist,
  isLiveStreaming,
  onToggleLiveStream,
  onOpenCommandPalette,
}) => {
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [timeStr, setTimeStr] = useState('');

  // Live Clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }) +
          ' UTC'
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const searchResults = searchQuery.trim()
    ? instruments.filter(
        (i) =>
          i.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
          i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          i.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  return (
    <header className="bg-[#0f131e] sticky top-0 z-40 border-b border-[#2A2E39]">
      <div className="flex justify-between items-center w-full px-4 md:px-6 h-16 max-w-[1440px] mx-auto gap-4">
        {/* Left: Brand + Search */}
        <div className="flex items-center gap-4 lg:gap-6">
          <div
            onClick={() => setActiveNav('Markets')}
            className="font-bold text-xl md:text-2xl text-[#dfe2f2] cursor-pointer tracking-tight hover:text-white transition-colors flex items-center gap-2"
            id="header-logo"
          >
            <span className="text-[#2962ff] text-2xl font-black">↗</span> TradingView
            <span className="hidden xl:inline-block text-[10px] bg-[#2962ff] text-white px-1.5 py-0.5 rounded font-mono font-bold tracking-wider uppercase">
              PRO+
            </span>
          </div>

          {/* Search bar button triggers Command Palette or Dropdown */}
          <div className="relative hidden sm:block">
            <div
              onClick={onOpenCommandPalette}
              className="flex items-center bg-[#1b1f2b] border border-[#2A2E39] hover:border-[#2962ff] rounded px-3 py-1.5 transition-colors cursor-pointer group"
            >
              <span className="material-symbols-outlined text-[#c3c5d8] text-base mr-2 select-none group-hover:text-[#2962ff]">
                search
              </span>
              <input
                id="global-market-search"
                type="text"
                readOnly
                className="bg-transparent border-none text-xs md:text-sm text-[#dfe2f2] focus:outline-none w-36 md:w-56 placeholder-[#8d90a2] cursor-pointer"
                placeholder="Search symbol, e.g. NVDA, BTC"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <kbd className="hidden lg:inline-block text-[10px] bg-[#2A2E39] text-[#8d90a2] px-1.5 py-0.5 rounded font-mono font-bold">
                ⌘K
              </kbd>
            </div>
          </div>
        </div>

        {/* Center: Primary Navigation Links */}
        <nav className="hidden md:flex items-center gap-5 text-sm font-medium">
          {['Products', 'Community', 'Markets', 'News', 'Brokers'].map((nav) => {
            const isActive = activeNav === nav;
            return (
              <button
                key={nav}
                onClick={() => setActiveNav(nav)}
                className={`transition-colors relative py-1 cursor-pointer ${
                  isActive
                    ? 'text-[#2962ff] font-bold'
                    : 'text-[#c3c5d8] hover:text-[#dfe2f2]'
                }`}
              >
                {nav}
                {isActive && (
                  <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#2962ff] rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Actions (Live Stream, Clock, Watchlist, Alerts, Account) */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Live UTC Clock */}
          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 bg-[#1b1f2b] border border-[#2A2E39] rounded text-[11px] font-mono text-[#8d90a2]">
            <span className="text-[#089981]">●</span>
            <span>{timeStr}</span>
          </div>

          {/* Live Market Stream Toggle */}
          <button
            onClick={onToggleLiveStream}
            title={isLiveStreaming ? 'Pause live market updates' : 'Start live market updates'}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold border transition-all cursor-pointer ${
              isLiveStreaming
                ? 'bg-[#089981]/15 text-[#089981] border-[#089981]/40'
                : 'bg-[#1b1f2b] text-[#8d90a2] border-[#2A2E39] hover:text-[#dfe2f2]'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${isLiveStreaming ? 'bg-[#089981] animate-pulse' : 'bg-[#8d90a2]'}`} />
            <span className="hidden sm:inline">{isLiveStreaming ? 'LIVE' : 'PAUSED'}</span>
          </button>

          {/* Watchlist Toggle */}
          <button
            onClick={onToggleWatchlist}
            className="relative p-1.5 rounded text-[#c3c5d8] hover:text-[#dfe2f2] hover:bg-[#1b1f2b] transition-colors cursor-pointer"
            title="Watchlist"
          >
            <span className="material-symbols-outlined text-xl">star</span>
            {watchlistCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#2962ff] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {watchlistCount}
              </span>
            )}
          </button>

          {/* Notifications button */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowUserMenu(false);
              }}
              className="p-1.5 rounded text-[#c3c5d8] hover:text-[#dfe2f2] hover:bg-[#1b1f2b] transition-colors cursor-pointer"
              title="Notifications"
            >
              <span className="material-symbols-outlined text-xl">notifications</span>
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-full mt-2 w-72 bg-[#1E222D] border border-[#2A2E39] rounded-lg shadow-2xl z-50 p-3">
                <div className="flex justify-between items-center pb-2 border-b border-[#2A2E39] mb-2">
                  <span className="text-xs font-bold text-[#dfe2f2]">Real-Time Market Alerts</span>
                  <span className="text-[10px] text-[#2962ff] cursor-pointer hover:underline">Clear all</span>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="p-2 bg-[#1b1f2b] rounded border-l-2 border-[#089981]">
                    <div className="font-semibold text-[#dfe2f2]">SPX hit new session high</div>
                    <div className="text-[10px] text-[#8d90a2]">5,450.20 (+1.2%) • Just now</div>
                  </div>
                  <div className="p-2 bg-[#1b1f2b] rounded border-l-2 border-[#F23645]">
                    <div className="font-semibold text-[#dfe2f2]">NVDA dipped below $116</div>
                    <div className="text-[10px] text-[#8d90a2]">115.40 (-0.5%) • 12m ago</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* User profile button */}
          <div className="relative">
            <button
              onClick={() => {
                setShowUserMenu(!showUserMenu);
                setShowNotifications(false);
              }}
              className="p-1.5 rounded text-[#c3c5d8] hover:text-[#dfe2f2] hover:bg-[#1b1f2b] transition-colors cursor-pointer"
              title="Account"
            >
              <span className="material-symbols-outlined text-xl">person</span>
            </button>

            {showUserMenu && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-[#1E222D] border border-[#2A2E39] rounded-lg shadow-2xl z-50 py-2">
                <div className="px-3 py-2 border-b border-[#2A2E39]">
                  <div className="text-xs font-semibold text-[#dfe2f2]">Pro Trader Workspace</div>
                  <div className="text-[10px] text-[#8d90a2]">trader@tradingview.com</div>
                </div>
                <div className="py-1 text-xs">
                  <button onClick={() => setActiveNav('Markets')} className="w-full text-left px-3 py-1.5 hover:bg-[#262a35] text-[#c3c5d8]">
                    My Paper Trading Account
                  </button>
                  <button onClick={() => onToggleWatchlist()} className="w-full text-left px-3 py-1.5 hover:bg-[#262a35] text-[#c3c5d8]">
                    Custom Watchlists
                  </button>
                  <button onClick={() => setShowAuthModal(true)} className="w-full text-left px-3 py-1.5 hover:bg-[#262a35] text-[#2962ff]">
                    Account Settings
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Get Started Button */}
          <button
            onClick={() => setShowAuthModal(true)}
            className="bg-[#2962ff] text-[#f7f5ff] px-3.5 py-1.5 rounded font-semibold text-xs md:text-sm hover:bg-[#2962ff]/90 active:scale-95 transition-all shadow-md cursor-pointer whitespace-nowrap"
          >
            Get started
          </button>
        </div>
      </div>

      {/* Auth Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-[#1E222D] border border-[#2A2E39] rounded-xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 text-[#8d90a2] hover:text-white"
            >
              ✕
            </button>
            <div className="text-xl font-bold text-[#dfe2f2] mb-1">Look first, then leap.</div>
            <p className="text-xs text-[#8d90a2] mb-6">
              Join over 50 million traders and investors making smarter market decisions.
            </p>
            <form onSubmit={(e) => { e.preventDefault(); setShowAuthModal(false); }} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-[#8d90a2] block mb-1">Email</label>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  className="w-full bg-[#1b1f2b] border border-[#2A2E39] rounded px-3 py-2 text-sm text-[#dfe2f2] focus:border-[#2962ff] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#8d90a2] block mb-1">Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  className="w-full bg-[#1b1f2b] border border-[#2A2E39] rounded px-3 py-2 text-sm text-[#dfe2f2] focus:border-[#2962ff] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-[#2962ff] text-white py-2.5 rounded font-semibold text-sm hover:opacity-90 transition-opacity mt-2"
              >
                Sign In / Register
              </button>
            </form>
          </div>
        </div>
      )}
    </header>
  );
};
