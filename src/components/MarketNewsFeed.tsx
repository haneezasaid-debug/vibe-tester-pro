import React, { useState } from 'react';
import { MarketNewsItem } from '../types';

interface MarketNewsFeedProps {
  news: MarketNewsItem[];
  onSelectSymbol: (symbol: string) => void;
}

export const MarketNewsFeed: React.FC<MarketNewsFeedProps> = ({ news, onSelectSymbol }) => {
  const [selectedNews, setSelectedNews] = useState<MarketNewsItem | null>(null);
  const [aiBriefing, setAiBriefing] = useState<string | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);

  const generateAiBriefing = () => {
    setIsSummarizing(true);
    setTimeout(() => {
      setAiBriefing(
        'AI Market Intelligence Brief: Global markets maintain positive momentum driven by mega-cap technology earnings outperformance and cooling inflation figures. Federal Reserve rate-cut expectations support high-growth equities while Bitcoin spot ETF demand continues to absorb crypto volatility.'
      );
      setIsSummarizing(false);
    }, 1200);
  };

  return (
    <section className="mt-8">
      <div className="flex flex-wrap justify-between items-center mb-4 gap-2">
        <div>
          <h2 className="text-xl font-bold text-[#dfe2f2]">Live Market News</h2>
          <p className="text-xs text-[#8d90a2]">Real-time financial breaking news, macro developments, and earnings reports</p>
        </div>

        <button
          onClick={generateAiBriefing}
          disabled={isSummarizing}
          className="flex items-center gap-2 bg-[#2962ff]/15 border border-[#2962ff] text-[#2962ff] hover:bg-[#2962ff] hover:text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined text-sm">auto_awesome</span>
          <span>{isSummarizing ? 'Generating AI Briefing...' : 'AI Market Intelligence Brief'}</span>
        </button>
      </div>

      {aiBriefing && (
        <div className="mb-4 p-4 bg-[#1b1f2b] border-l-4 border-[#2962ff] rounded-r-lg text-xs leading-relaxed text-[#dfe2f2] relative shadow-md">
          <button
            onClick={() => setAiBriefing(null)}
            className="absolute top-2 right-2 text-[#8d90a2] hover:text-white"
          >
            ✕
          </button>
          <div className="font-bold text-[#2962ff] mb-1 flex items-center gap-1.5">
            <span className="material-symbols-outlined text-sm">psychology</span> Executive AI Market Summary
          </div>
          {aiBriefing}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {news.map((item) => (
          <div
            key={item.id}
            onClick={() => setSelectedNews(item)}
            className="market-card rounded-lg p-4 flex flex-col justify-between hover:border-[#2962ff] transition-all cursor-pointer group"
          >
            <div>
              <div className="flex justify-between items-center text-[10px] text-[#8d90a2] font-mono mb-2">
                <span className="text-[#2962ff] font-semibold">{item.category}</span>
                <span>{item.time}</span>
              </div>

              <h3 className="text-sm font-semibold text-[#dfe2f2] group-hover:text-[#2962ff] transition-colors line-clamp-2 mb-2">
                {item.title}
              </h3>

              <p className="text-xs text-[#c3c5d8] line-clamp-3 leading-relaxed mb-3">
                {item.snippet}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between pt-2 border-t border-[#2A2E39] gap-2">
              <span className="text-[10px] text-[#8d90a2] font-mono">{item.source}</span>
              <div className="flex gap-1">
                {item.relatedSymbols.map((sym) => (
                  <button
                    key={sym}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectSymbol(sym);
                    }}
                    className="text-[10px] font-mono px-1.5 py-0.5 bg-[#1b1f2b] hover:bg-[#2962ff] hover:text-white text-[#dfe2f2] rounded border border-[#2A2E39] transition-colors"
                  >
                    ${sym}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Detail News Reader Modal */}
      {selectedNews && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-[#1E222D] border border-[#2A2E39] rounded-xl max-w-lg w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setSelectedNews(null)}
              className="absolute top-4 right-4 text-[#8d90a2] hover:text-white"
            >
              ✕
            </button>
            <div className="text-xs font-mono text-[#2962ff] mb-1">{selectedNews.category} • {selectedNews.source}</div>
            <h2 className="text-lg font-bold text-[#dfe2f2] mb-3">{selectedNews.title}</h2>
            <p className="text-xs text-[#8d90a2] mb-4">Published {selectedNews.time}</p>
            <p className="text-sm text-[#c3c5d8] leading-relaxed mb-6">{selectedNews.snippet}</p>

            <div className="flex justify-between items-center pt-4 border-t border-[#2A2E39]">
              <div className="flex gap-1.5">
                {selectedNews.relatedSymbols.map((sym) => (
                  <button
                    key={sym}
                    onClick={() => {
                      setSelectedNews(null);
                      onSelectSymbol(sym);
                    }}
                    className="text-xs font-mono px-2 py-1 bg-[#1b1f2b] text-[#2962ff] rounded border border-[#2A2E39] hover:bg-[#2962ff] hover:text-white"
                  >
                    View Chart ${sym}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setSelectedNews(null)}
                className="bg-[#2A2E39] text-[#dfe2f2] px-4 py-1.5 rounded text-xs font-semibold hover:bg-[#434656]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
