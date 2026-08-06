import React, { useState } from 'react';
import { Instrument } from '../types';

interface MarketCardProps {
  title: string;
  instruments: Instrument[];
  onSelectInstrument: (symbol: string) => void;
  watchlistSymbols: string[];
  onTogglePin: (symbol: string) => void;
}

export const MarketCard: React.FC<MarketCardProps> = ({
  title,
  instruments,
  onSelectInstrument,
  watchlistSymbols,
  onTogglePin,
}) => {
  const [hoveredPoint, setHoveredPoint] = useState<{ symbol: string; price: number; idx: number } | null>(null);
  const [showMenu, setShowMenu] = useState(false);

  // Convert sparkline array to SVG path
  const renderSparkline = (item: Instrument) => {
    const data = item.sparkline;
    if (!data || data.length < 2) return null;

    const width = 64;
    const height = 24;
    const isUp = item.change >= 0;

    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;

    const points = data
      .map((val, idx) => {
        const x = (idx / (data.length - 1)) * width;
        const y = height - ((val - min) / range) * (height - 4) - 2;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

    return (
      <svg
        className="w-16 h-6 overflow-visible cursor-pointer"
        viewBox={`0 0 ${width} ${height}`}
        onMouseLeave={() => setHoveredPoint(null)}
      >
        <polyline
          className={isUp ? 'sparkline-up' : 'sparkline-down'}
          points={points}
        />
        {/* Hover interactive dots */}
        {data.map((val, idx) => {
          const x = (idx / (data.length - 1)) * width;
          const y = height - ((val - min) / range) * (height - 4) - 2;
          const approxPrice = item.price * (1 + (val - 50) / 1000);
          return (
            <circle
              key={idx}
              cx={x}
              cy={y}
              r={3}
              className="fill-transparent hover:fill-[#2962ff] hover:stroke-white stroke-1 cursor-pointer"
              onMouseEnter={() => setHoveredPoint({ symbol: item.symbol, price: approxPrice, idx })}
            />
          );
        })}
      </svg>
    );
  };

  return (
    <div className="market-card rounded-lg p-4 flex flex-col gap-2 relative shadow-lg hover:border-[#434656] transition-all">
      {/* Card Header */}
      <div className="flex justify-between items-center mb-1">
        <h3 className="text-base font-semibold text-[#dfe2f2] flex items-center gap-2">
          {title}
          <span className="text-[10px] text-[#8d90a2] font-mono">({instruments.length})</span>
        </h3>
        
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="material-symbols-outlined text-[#c3c5d8] text-lg hover:text-white cursor-pointer p-1 rounded hover:bg-[#2A2E39]"
            title="Options"
          >
            more_horiz
          </button>
          {showMenu && (
            <div className="absolute right-0 top-full mt-1 w-44 bg-[#1E222D] border border-[#2A2E39] rounded shadow-xl z-20 py-1 text-xs">
              <button
                onClick={() => {
                  instruments.forEach((inst) => onTogglePin(inst.symbol));
                  setShowMenu(false);
                }}
                className="w-full text-left px-3 py-1.5 hover:bg-[#262a35] text-[#dfe2f2]"
              >
                ⭐ Pin all to Watchlist
              </button>
              <button
                onClick={() => {
                  if (instruments[0]) onSelectInstrument(instruments[0].symbol);
                  setShowMenu(false);
                }}
                className="w-full text-left px-3 py-1.5 hover:bg-[#262a35] text-[#dfe2f2]"
              >
                📊 Open Technical View
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Instrument List Rows */}
      <div className="flex flex-col divide-y divide-[#2A2E39]">
        {instruments.map((item) => {
          const isUp = item.change >= 0;
          const isPinned = watchlistSymbols.includes(item.symbol);

          return (
            <div
              key={item.symbol}
              onClick={() => onSelectInstrument(item.symbol)}
              className="group flex justify-between items-center py-2 hover:bg-[#262a35]/60 px-1.5 rounded transition-colors cursor-pointer relative"
            >
              {/* Left: Name & Ticker */}
              <div className="flex items-center gap-2 min-w-0">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onTogglePin(item.symbol);
                  }}
                  className={`text-xs opacity-0 group-hover:opacity-100 transition-opacity ${
                    isPinned ? 'opacity-100 text-[#2962ff]' : 'text-[#8d90a2] hover:text-white'
                  }`}
                  title={isPinned ? 'Remove from Watchlist' : 'Add to Watchlist'}
                >
                  {isPinned ? '★' : '☆'}
                </button>
                <div>
                  <div className="text-sm font-medium text-[#dfe2f2] group-hover:text-[#2962ff] transition-colors truncate">
                    {item.name}
                  </div>
                  <div className="font-mono text-[11px] text-[#c3c5d8]">
                    {item.symbol}
                  </div>
                </div>
              </div>

              {/* Middle: Sparkline Chart */}
              <div className="hidden sm:block px-2">
                {renderSparkline(item)}
              </div>

              {/* Right: Price & Change */}
              <div className="text-right font-mono">
                <div className="text-xs md:text-sm text-[#dfe2f2] font-medium">
                  {item.price >= 1000
                    ? item.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                    : item.price < 10
                    ? item.price.toFixed(4)
                    : item.price.toFixed(2)}
                </div>
                <div className={`text-[11px] font-medium flex items-center justify-end gap-0.5 ${isUp ? 'text-[#089981]' : 'text-[#F23645]'}`}>
                  <span>{isUp ? '+' : ''}{item.change}%</span>
                </div>
              </div>

              {/* Sparkline Point Hover Tooltip */}
              {hoveredPoint && hoveredPoint.symbol === item.symbol && (
                <div className="absolute right-20 -top-2 bg-[#0a0e19] text-[#dfe2f2] border border-[#2A2E39] text-[10px] px-2 py-0.5 rounded font-mono z-30 shadow-md">
                  ${hoveredPoint.price.toFixed(2)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
