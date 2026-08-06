import React, { useState } from 'react';
import { StockGainer } from '../types';

interface StockGainersTableProps {
  gainers: StockGainer[];
  onSelectSymbol: (symbol: string) => void;
}

export const StockGainersTable: React.FC<StockGainersTableProps> = ({ gainers, onSelectSymbol }) => {
  const [tab, setTab] = useState<'Gainers' | 'Losers'>('Gainers');

  // Simulated losers
  const losers: StockGainer[] = [
    { symbol: 'SMCI', name: 'Super Micro Computer', price: 48.20, changePercent: -8.4, volume: '24.1M' },
    { symbol: 'RIVN', name: 'Rivian Automotive', price: 13.80, changePercent: -6.1, volume: '18.3M' },
    { symbol: 'ENPH', name: 'Enphase Energy', price: 104.50, changePercent: -5.3, volume: '9.2M' },
    { symbol: 'LCID', name: 'Lucid Group', price: 3.12, changePercent: -4.8, volume: '14.5M' },
  ];

  const displayList = tab === 'Gainers' ? gainers : losers;

  return (
    <div className="market-card rounded-lg p-4 shadow-lg flex flex-col h-full">
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-3">
          <h3 className="text-base font-semibold text-[#dfe2f2]">
            {tab === 'Gainers' ? 'Stock Gainers' : 'Stock Losers'}
          </h3>
          <div className="flex bg-[#1b1f2b] p-0.5 rounded border border-[#2A2E39] text-[11px] font-semibold">
            <button
              onClick={() => setTab('Gainers')}
              className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                tab === 'Gainers' ? 'bg-[#089981] text-white' : 'text-[#8d90a2] hover:text-[#dfe2f2]'
              }`}
            >
              Gainers
            </button>
            <button
              onClick={() => setTab('Losers')}
              className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                tab === 'Losers' ? 'bg-[#F23645] text-white' : 'text-[#8d90a2] hover:text-[#dfe2f2]'
              }`}
            >
              Losers
            </button>
          </div>
        </div>
        <span className="text-xs text-[#8d90a2] font-mono">US Market</span>
      </div>

      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#2A2E39]">
              <th className="font-mono text-[11px] uppercase tracking-wider text-[#8d90a2] pb-2 font-semibold">
                Symbol
              </th>
              <th className="font-mono text-[11px] uppercase tracking-wider text-[#8d90a2] pb-2 text-right font-semibold">
                Price
              </th>
              <th className="font-mono text-[11px] uppercase tracking-wider text-[#8d90a2] pb-2 text-right font-semibold">
                Change %
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2A2E39]">
            {displayList.map((item) => {
              const isUp = item.changePercent >= 0;
              return (
                <tr
                  key={item.symbol}
                  onClick={() => onSelectSymbol(item.symbol)}
                  className="hover:bg-[#262a35] transition-colors cursor-pointer group"
                >
                  <td className="data-table-cell font-mono text-xs md:text-sm text-[#dfe2f2] group-hover:text-[#2962ff] font-semibold">
                    <div>{item.symbol}</div>
                    <div className="text-[10px] text-[#8d90a2] font-normal truncate max-w-[120px]">
                      {item.name}
                    </div>
                  </td>
                  <td className="data-table-cell font-mono text-xs md:text-sm text-[#dfe2f2] text-right">
                    ${item.price.toFixed(2)}
                  </td>
                  <td
                    className={`data-table-cell font-mono text-xs md:text-sm text-right font-semibold ${
                      isUp ? 'text-[#089981]' : 'text-[#F23645]'
                    }`}
                  >
                    {isUp ? '+' : ''}
                    {item.changePercent}%
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
