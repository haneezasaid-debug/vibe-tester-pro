import React from 'react';
import { Instrument } from '../types';

interface WatchlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  watchlistSymbols: string[];
  instruments: Instrument[];
  onSelectSymbol: (symbol: string) => void;
  onRemoveSymbol: (symbol: string) => void;
}

export const WatchlistDrawer: React.FC<WatchlistDrawerProps> = ({
  isOpen,
  onClose,
  watchlistSymbols,
  instruments,
  onSelectSymbol,
  onRemoveSymbol,
}) => {
  if (!isOpen) return null;

  const watchedItems = instruments.filter((i) => watchlistSymbols.includes(i.symbol));

  return (
    <div className="fixed inset-y-0 right-0 w-80 sm:w-96 bg-[#1E222D] border-l border-[#2A2E39] shadow-2xl z-50 flex flex-col transition-transform">
      {/* Drawer Header */}
      <div className="p-4 border-b border-[#2A2E39] flex justify-between items-center bg-[#1b1f2b]">
        <div className="flex items-center gap-2">
          <span className="text-[#2962ff] text-xl">⭐</span>
          <h3 className="font-bold text-base text-[#dfe2f2]">Custom Watchlist</h3>
          <span className="text-xs bg-[#2A2E39] text-[#c3c5d8] px-2 py-0.5 rounded font-mono">
            {watchedItems.length}
          </span>
        </div>
        <button
          onClick={onClose}
          className="text-[#8d90a2] hover:text-white p-1 rounded hover:bg-[#2A2E39] cursor-pointer"
        >
          ✕
        </button>
      </div>

      {/* Watchlist content */}
      <div className="flex-1 overflow-y-auto p-2">
        {watchedItems.length === 0 ? (
          <div className="text-center py-12 px-4 text-[#8d90a2]">
            <span className="material-symbols-outlined text-4xl mb-2 text-[#434656]">star_outline</span>
            <p className="text-sm font-semibold text-[#dfe2f2] mb-1">Your Watchlist is empty</p>
            <p className="text-xs">Click the star icon next to any ticker symbol to pin it here for real-time monitoring.</p>
          </div>
        ) : (
          <div className="divide-y divide-[#2A2E39]">
            {watchedItems.map((item) => {
              const isUp = item.change >= 0;
              return (
                <div
                  key={item.symbol}
                  onClick={() => onSelectSymbol(item.symbol)}
                  className="group flex justify-between items-center p-3 hover:bg-[#262a35] rounded transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveSymbol(item.symbol);
                      }}
                      className="text-[#F23645] opacity-0 group-hover:opacity-100 hover:scale-110 transition-all cursor-pointer text-sm"
                      title="Remove from Watchlist"
                    >
                      ✕
                    </button>
                    <div>
                      <div className="text-sm font-bold text-[#dfe2f2] group-hover:text-[#2962ff]">
                        {item.symbol}
                      </div>
                      <div className="text-xs text-[#8d90a2] truncate max-w-[120px]">{item.name}</div>
                    </div>
                  </div>

                  <div className="text-right font-mono">
                    <div className="text-sm font-semibold text-[#dfe2f2]">
                      ${item.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </div>
                    <div className={`text-xs font-semibold ${isUp ? 'text-[#089981]' : 'text-[#F23645]'}`}>
                      {isUp ? '+' : ''}{item.change}%
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer info */}
      <div className="p-3 border-t border-[#2A2E39] bg-[#1b1f2b] text-[11px] text-[#8d90a2] flex justify-between items-center font-mono">
        <span>Real-time Sync Active</span>
        <span className="text-[#089981]">● Connected</span>
      </div>
    </div>
  );
};
