import React, { useState, useEffect } from 'react';
import { Instrument } from '../types';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  instruments: Instrument[];
  onSelectInstrument: (symbol: string) => void;
  onSelectCategory: (category: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  instruments,
  onSelectInstrument,
  onSelectCategory,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          setQuery('');
          // Re-open in parent if needed
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filtered = query.trim()
    ? instruments.filter(
        (i) =>
          i.symbol.toLowerCase().includes(query.toLowerCase()) ||
          i.name.toLowerCase().includes(query.toLowerCase()) ||
          i.category.toLowerCase().includes(query.toLowerCase())
      )
    : instruments.slice(0, 8);

  const categories = ['Overview', 'Indices', 'Stocks', 'Crypto', 'Forex', 'Futures', 'Bonds'];

  const handleSelect = (symbol: string) => {
    onSelectInstrument(symbol);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-xs z-50 flex items-start justify-center pt-20 p-4">
      <div className="bg-[#1E222D] border border-[#2A2E39] rounded-xl max-w-xl w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-150">
        {/* Input header */}
        <div className="flex items-center px-4 border-b border-[#2A2E39] bg-[#1b1f2b]">
          <span className="material-symbols-outlined text-[#8d90a2] mr-3">search</span>
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search tickers, asset classes, or commands... (e.g. BTC, NVDA, Crypto)"
            className="w-full bg-transparent py-3.5 text-sm text-[#dfe2f2] placeholder-[#8d90a2] focus:outline-none"
          />
          <kbd className="text-[10px] bg-[#2A2E39] text-[#8d90a2] px-1.5 py-0.5 rounded font-mono">
            ESC
          </kbd>
        </div>

        {/* Quick Category Jump Pill Bar */}
        <div className="p-2.5 border-b border-[#2A2E39] bg-[#0a0e19] flex gap-1.5 overflow-x-auto text-xs font-medium">
          <span className="text-[#8d90a2] text-[10px] uppercase font-bold py-1 mr-1 self-center">Jump to:</span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                onSelectCategory(cat);
                onClose();
              }}
              className="px-2.5 py-1 bg-[#1b1f2b] hover:bg-[#2962ff] hover:text-white text-[#c3c5d8] rounded border border-[#2A2E39] transition-colors whitespace-nowrap cursor-pointer"
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#8d90a2]">
              No instruments found matching "{query}"
            </div>
          ) : (
            <div className="space-y-1">
              <div className="text-[10px] font-bold text-[#8d90a2] uppercase tracking-wider px-3 py-1">
                Instruments ({filtered.length})
              </div>
              {filtered.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                const isUp = item.change >= 0;
                return (
                  <div
                    key={item.symbol}
                    onClick={() => handleSelect(item.symbol)}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${
                      isSelected ? 'bg-[#2962ff] text-white' : 'hover:bg-[#262a35] text-[#dfe2f2]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-bold px-1.5 py-0.5 bg-[#0a0e19] text-[#dfe2f2] rounded border border-[#2A2E39]">
                        {item.symbol}
                      </span>
                      <div>
                        <div className="text-sm font-semibold">{item.name}</div>
                        <div className={`text-xs ${isSelected ? 'text-white/80' : 'text-[#8d90a2]'}`}>
                          {item.category}
                        </div>
                      </div>
                    </div>

                    <div className="text-right font-mono text-xs">
                      <div className="font-bold">${item.price.toLocaleString()}</div>
                      <div className={isSelected ? 'text-white' : isUp ? 'text-[#089981]' : 'text-[#F23645]'}>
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
        <div className="p-2.5 bg-[#0a0e19] border-t border-[#2A2E39] text-[11px] text-[#8d90a2] flex justify-between font-mono">
          <span>Pro Search Active</span>
          <span>Press ESC to close</span>
        </div>
      </div>
    </div>
  );
};
