import React from 'react';
import { EarningsEvent } from '../types';

interface EarningsCalendarTableProps {
  events: EarningsEvent[];
  onSelectSymbol: (symbol: string) => void;
}

export const EarningsCalendarTable: React.FC<EarningsCalendarTableProps> = ({ events, onSelectSymbol }) => {
  return (
    <div className="market-card rounded-lg p-4 shadow-lg flex flex-col h-full">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-base font-semibold text-[#dfe2f2]">
          Earnings Calendar (US)
        </h3>
        <span className="text-[11px] bg-[#1b1f2b] border border-[#2A2E39] text-[#2962ff] px-2 py-0.5 rounded font-mono font-semibold">
          This Week
        </span>
      </div>

      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#2A2E39]">
              <th className="font-mono text-[11px] uppercase tracking-wider text-[#8d90a2] pb-2 font-semibold">
                Symbol
              </th>
              <th className="font-mono text-[11px] uppercase tracking-wider text-[#8d90a2] pb-2 font-semibold">
                Date
              </th>
              <th className="font-mono text-[11px] uppercase tracking-wider text-[#8d90a2] pb-2 text-right font-semibold">
                Estimate
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2A2E39]">
            {events.map((event) => (
              <tr
                key={event.symbol}
                onClick={() => onSelectSymbol(event.symbol)}
                className="hover:bg-[#262a35] transition-colors cursor-pointer group"
              >
                <td className="data-table-cell font-mono text-xs md:text-sm text-[#dfe2f2] group-hover:text-[#2962ff] font-semibold">
                  <div>{event.symbol}</div>
                  <div className="text-[10px] text-[#8d90a2] font-normal truncate max-w-[120px]">
                    {event.name}
                  </div>
                </td>
                <td className="data-table-cell text-xs text-[#c3c5d8]">
                  <div>{event.date}</div>
                  <div className="text-[10px] text-[#8d90a2]">{event.timeOfDay}</div>
                </td>
                <td className="data-table-cell font-mono text-xs md:text-sm text-[#dfe2f2] text-right font-medium">
                  EPS ${event.estimate.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
