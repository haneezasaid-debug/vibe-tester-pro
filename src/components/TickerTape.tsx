import React from 'react';
import { Instrument } from '../types';

interface TickerTapeProps {
  instruments: Instrument[];
  onSelectInstrument: (symbol: string) => void;
}

export const TickerTape: React.FC<TickerTapeProps> = ({ instruments, onSelectInstrument }) => {
  // Select top market benchmarks
  const topTickers = instruments.slice(0, 10);

  return (
    <div className="bg-[#0a0e19] border-b border-[#2A2E39] py-1 px-4 overflow-x-auto no-scrollbar select-none">
      <div className="flex items-center gap-6 text-xs font-mono whitespace-nowrap min-w-max max-w-[1440px] mx-auto">
        <div className="flex items-center gap-2 pr-2 border-r border-[#2A2E39]">
          <span className="w-2 h-2 rounded-full bg-[#089981] animate-pulse" />
          <span className="text-[10px] text-[#089981] font-bold tracking-wider uppercase">US Markets OPEN</span>
        </div>

        {topTickers.map((item) => {
          const isUp = item.change >= 0;
          return (
            <div
              key={item.symbol}
              onClick={() => onSelectInstrument(item.symbol)}
              className="flex items-center gap-2 hover:bg-[#1b1f2b] px-2 py-0.5 rounded cursor-pointer transition-colors group"
            >
              <span className="font-bold text-[#dfe2f2] group-hover:text-[#2962ff] transition-colors">
                {item.symbol}
              </span>

              <span
                className={`font-medium transition-colors ${
                  item.lastTickDir === 'up'
                    ? 'text-[#089981] font-bold bg-[#089981]/20 px-1 rounded'
                    : item.lastTickDir === 'down'
                    ? 'text-[#F23645] font-bold bg-[#F23645]/20 px-1 rounded'
                    : 'text-[#dfe2f2]'
                }`}
              >
                ${item.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>

              <span
                className={`text-[11px] font-semibold ${
                  isUp ? 'text-[#089981]' : 'text-[#F23645]'
                }`}
              >
                {isUp ? '▲' : '▼'} {Math.abs(item.change)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
