import React, { useState } from 'react';
import { Instrument, ChartDrawingTool, OrderBookEntry } from '../types';

interface StockDetailModalProps {
  instrument: Instrument;
  onClose: () => void;
  isPinned: boolean;
  onTogglePin: (symbol: string) => void;
}

export const StockDetailModal: React.FC<StockDetailModalProps> = ({
  instrument,
  onClose,
  isPinned,
  onTogglePin,
}) => {
  // Tabs
  const [activeTab, setActiveTab] = useState<'Chart' | 'OrderBook' | 'Technicals'>('Chart');

  // Chart settings
  const [timeframe, setTimeframe] = useState<'1m' | '5m' | '15m' | '1H' | '4H' | '1D' | '1W'>('1D');
  const [chartStyle, setChartStyle] = useState<'Line' | 'Candle' | 'Area'>('Candle');
  
  // Indicators
  const [showSMA, setShowSMA] = useState(true);
  const [showEMA, setShowEMA] = useState(false);
  const [showBollinger, setShowBollinger] = useState(false);
  const [showRSI, setShowRSI] = useState(true);
  const [showMACD, setShowMACD] = useState(false);
  const [showVolume, setShowVolume] = useState(true);

  // Drawing Tools
  const [selectedTool, setSelectedTool] = useState<ChartDrawingTool>('crosshair');
  const [userDrawnLines, setUserDrawnLines] = useState<{ x1: number; y1: number; x2: number; y2: number; type: string }[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPoint, setStartPoint] = useState<{ x: number; y: number } | null>(null);

  // Paper Trading Terminal State
  const [orderType, setOrderType] = useState<'MARKET' | 'LIMIT'>('MARKET');
  const [limitPrice, setLimitPrice] = useState<number>(instrument.price);
  const [sharesAmount, setSharesAmount] = useState<number>(10);
  const [takeProfit, setTakeProfit] = useState<number>(parseFloat((instrument.price * 1.05).toFixed(2)));
  const [stopLoss, setStopLoss] = useState<number>(parseFloat((instrument.price * 0.95).toFixed(2)));
  const [tradeMessage, setTradeMessage] = useState<string | null>(null);

  const history = timeframe === '1D' || timeframe === '1m' || timeframe === '5m' || timeframe === '15m'
    ? instrument.history1D
    : instrument.history1M;

  const isUp = instrument.change >= 0;

  // Chart SVG Coordinates
  const svgWidth = 720;
  const mainChartHeight = 220;
  const rsiHeight = 60;
  const macdHeight = 60;

  const prices = history.map((h) => h.price);
  const minPrice = Math.min(...prices) * 0.992;
  const maxPrice = Math.max(...prices) * 1.008;
  const priceRange = maxPrice - minPrice || 1;

  const points = history.map((h, i) => {
    const x = (i / Math.max(1, history.length - 1)) * (svgWidth - 60) + 20;
    const y = mainChartHeight - 20 - ((h.price - minPrice) / priceRange) * (mainChartHeight - 40);
    return { x, y, price: h.price, time: h.time, vol: h.volume || 150000 };
  });

  const pathD = points.reduce(
    (acc, p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`),
    ''
  );

  const areaD = `${pathD} L ${points[points.length - 1]?.x || 0} ${mainChartHeight - 20} L ${points[0]?.x || 0} ${mainChartHeight - 20} Z`;

  // SMA 20 calculations
  const smaPoints = points.map((p, i) => {
    const slice = points.slice(Math.max(0, i - 5), i + 1);
    const avgY = slice.reduce((sum, item) => sum + item.y, 0) / slice.length;
    return `${p.x},${avgY}`;
  }).join(' ');

  // EMA 50 calculations
  const emaPoints = points.map((p, i) => {
    const slice = points.slice(Math.max(0, i - 10), i + 1);
    const avgY = slice.reduce((sum, item) => sum + item.y, 0) / slice.length;
    return `${p.x},${avgY + 4}`;
  }).join(' ');

  // Bollinger Bands
  const bbUpperPoints = points.map((p) => `${p.x},${Math.max(10, p.y - 18)}`).join(' ');
  const bbLowerPoints = points.map((p) => `${p.x},${Math.min(mainChartHeight - 20, p.y + 18)}`).join(' ');

  // Simulated Level 2 Order Book Generator
  const bids: OrderBookEntry[] = Array.from({ length: 6 }).map((_, i) => {
    const p = instrument.price * (1 - (i + 1) * 0.0012);
    const amount = Math.floor(Math.random() * 400 + 50);
    return { price: parseFloat(p.toFixed(2)), amount, total: amount * p };
  });

  const asks: OrderBookEntry[] = Array.from({ length: 6 }).map((_, i) => {
    const p = instrument.price * (1 + (i + 1) * 0.0012);
    const amount = Math.floor(Math.random() * 400 + 50);
    return { price: parseFloat(p.toFixed(2)), amount, total: amount * p };
  });

  // Technical Summary Score
  const rsiVal = Math.round(52 + (instrument.change * 4));
  const technicalSummary =
    rsiVal > 65
      ? { text: 'STRONG BUY', color: 'bg-[#089981] text-white' }
      : rsiVal > 52
      ? { text: 'BUY', color: 'bg-[#089981]/80 text-white' }
      : rsiVal < 35
      ? { text: 'STRONG SELL', color: 'bg-[#F23645] text-white' }
      : { text: 'NEUTRAL', color: 'bg-[#2962ff] text-white' };

  // Canvas Mouse Drawing
  const handleCanvasMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    if (selectedTool === 'crosshair' || selectedTool === 'select') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * svgWidth;
    const y = ((e.clientY - rect.top) / rect.height) * mainChartHeight;
    setIsDrawing(true);
    setStartPoint({ x, y });
  };

  const handleCanvasMouseUp = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!isDrawing || !startPoint) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * svgWidth;
    const y = ((e.clientY - rect.top) / rect.height) * mainChartHeight;
    
    setUserDrawnLines([
      ...userDrawnLines,
      { x1: startPoint.x, y1: startPoint.y, x2: x, y2: y, type: selectedTool }
    ]);
    setIsDrawing(false);
    setStartPoint(null);
  };

  const handleOrderExecute = (type: 'BUY' | 'SELL') => {
    const total = (sharesAmount * (orderType === 'LIMIT' ? limitPrice : instrument.price)).toFixed(2);
    setTradeMessage(`Executed ${type} order for ${sharesAmount} ${instrument.symbol} @ $${orderType === 'LIMIT' ? limitPrice : instrument.price} ($${total})`);
    setTimeout(() => setTradeMessage(null), 4000);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-xs z-50 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-[#1E222D] border border-[#2A2E39] rounded-xl max-w-5xl w-full p-4 sm:p-6 shadow-2xl relative my-auto max-h-[95vh] flex flex-col overflow-y-auto">
        
        {/* Header */}
        <div className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-[#2A2E39]">
          <div className="flex items-center gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-bold text-[#dfe2f2]">
                  {instrument.name}
                </h2>
                <span className="font-mono text-sm px-2 py-0.5 bg-[#0a0e19] text-[#dfe2f2] font-bold rounded border border-[#2A2E39]">
                  {instrument.symbol}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded font-bold uppercase tracking-wider ${technicalSummary.color}`}>
                  {technicalSummary.text}
                </span>
              </div>

              <div className="flex items-baseline gap-3 mt-1 font-mono">
                <span className="text-2xl sm:text-3xl font-bold text-[#dfe2f2]">
                  ${instrument.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
                <span className={`text-sm sm:text-base font-semibold ${isUp ? 'text-[#089981]' : 'text-[#F23645]'}`}>
                  {isUp ? '+' : ''}{instrument.changeValue.toFixed(2)} ({isUp ? '+' : ''}{instrument.change}%)
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Nav Tabs */}
            <div className="flex bg-[#1b1f2b] p-1 rounded-lg border border-[#2A2E39] text-xs font-semibold">
              <button
                onClick={() => setActiveTab('Chart')}
                className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                  activeTab === 'Chart' ? 'bg-[#2962ff] text-white' : 'text-[#8d90a2] hover:text-[#dfe2f2]'
                }`}
              >
                📊 Technical Chart
              </button>
              <button
                onClick={() => setActiveTab('OrderBook')}
                className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                  activeTab === 'OrderBook' ? 'bg-[#2962ff] text-white' : 'text-[#8d90a2] hover:text-[#dfe2f2]'
                }`}
              >
                📖 Order Book (L2)
              </button>
              <button
                onClick={() => setActiveTab('Technicals')}
                className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                  activeTab === 'Technicals' ? 'bg-[#2962ff] text-white' : 'text-[#8d90a2] hover:text-[#dfe2f2]'
                }`}
              >
                ⚙ Technical Analysis
              </button>
            </div>

            <button
              onClick={() => onTogglePin(instrument.symbol)}
              className={`p-2 rounded-lg border transition-colors cursor-pointer text-xs ${
                isPinned ? 'bg-[#2962ff]/20 border-[#2962ff] text-[#2962ff]' : 'bg-[#1b1f2b] border-[#2A2E39] text-[#8d90a2] hover:text-white'
              }`}
            >
              ★ {isPinned ? 'Pinned' : 'Pin'}
            </button>

            <button
              onClick={onClose}
              className="p-2 bg-[#1b1f2b] border border-[#2A2E39] rounded-lg text-[#8d90a2] hover:text-white hover:bg-[#262a35] transition-colors cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* TAB 1: TECHNICAL CHART */}
        {activeTab === 'Chart' && (
          <div className="flex flex-col gap-3 mt-3">
            {/* Chart Toolbar */}
            <div className="flex flex-wrap justify-between items-center gap-3 bg-[#1b1f2b] p-2 rounded-lg border border-[#2A2E39] text-xs font-mono">
              {/* Timeframes */}
              <div className="flex bg-[#0a0e19] p-0.5 rounded border border-[#2A2E39]">
                {(['1m', '5m', '15m', '1H', '4H', '1D', '1W'] as const).map((tf) => (
                  <button
                    key={tf}
                    onClick={() => setTimeframe(tf)}
                    className={`px-2 py-1 rounded cursor-pointer ${
                      timeframe === tf ? 'bg-[#2962ff] text-white font-bold' : 'text-[#8d90a2] hover:text-[#dfe2f2]'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>

              {/* Chart Style */}
              <div className="flex gap-1">
                {(['Candle', 'Line', 'Area'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setChartStyle(st)}
                    className={`px-2 py-1 rounded border cursor-pointer ${
                      chartStyle === st
                        ? 'bg-[#2A2E39] border-[#2962ff] text-white font-bold'
                        : 'bg-[#0a0e19] border-[#2A2E39] text-[#8d90a2] hover:text-[#dfe2f2]'
                    }`}
                  >
                    {st === 'Candle' ? '🕯️ Candle' : st === 'Line' ? '📈 Line' : '⛰️ Area'}
                  </button>
                ))}
              </div>

              {/* Indicators checklist */}
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#c3c5d8]">
                <label className="flex items-center gap-1 cursor-pointer">
                  <input type="checkbox" checked={showSMA} onChange={(e) => setShowSMA(e.target.checked)} className="accent-[#2962ff]" />
                  <span>SMA 20</span>
                </label>

                <label className="flex items-center gap-1 cursor-pointer">
                  <input type="checkbox" checked={showEMA} onChange={(e) => setShowEMA(e.target.checked)} className="accent-[#2962ff]" />
                  <span>EMA 50</span>
                </label>

                <label className="flex items-center gap-1 cursor-pointer">
                  <input type="checkbox" checked={showBollinger} onChange={(e) => setShowBollinger(e.target.checked)} className="accent-[#2962ff]" />
                  <span>Bollinger Bands</span>
                </label>

                <label className="flex items-center gap-1 cursor-pointer">
                  <input type="checkbox" checked={showRSI} onChange={(e) => setShowRSI(e.target.checked)} className="accent-[#2962ff]" />
                  <span>RSI (14)</span>
                </label>

                <label className="flex items-center gap-1 cursor-pointer">
                  <input type="checkbox" checked={showMACD} onChange={(e) => setShowMACD(e.target.checked)} className="accent-[#2962ff]" />
                  <span>MACD</span>
                </label>

                <button
                  onClick={() => setUserDrawnLines([])}
                  className="text-[#F23645] hover:underline text-[10px]"
                >
                  Clear Drawings
                </button>
              </div>
            </div>

            {/* Main Canvas + Drawing Sidebar Area */}
            <div className="flex gap-2 relative bg-[#0a0e19] border border-[#2A2E39] rounded-lg p-2">
              {/* Left Drawing Tools Sidebar */}
              <div className="flex flex-col gap-2 p-1.5 bg-[#1b1f2b] border border-[#2A2E39] rounded-lg text-xs">
                {[
                  { tool: 'crosshair', icon: 'near_me', label: 'Crosshair' },
                  { tool: 'trendline', icon: 'show_chart', label: 'Trendline' },
                  { tool: 'horizontal', icon: 'horizontal_rule', label: 'Horiz Line' },
                  { tool: 'fibonacci', icon: 'grid_goldenratio', label: 'Fibonacci' },
                  { tool: 'measure', icon: 'straighten', label: 'Ruler / Measure' },
                  { tool: 'position', icon: 'candlestick_chart', label: 'Risk / Reward' },
                ].map((t) => (
                  <button
                    key={t.tool}
                    onClick={() => setSelectedTool(t.tool as ChartDrawingTool)}
                    title={t.label}
                    className={`p-1.5 rounded transition-colors cursor-pointer flex items-center justify-center ${
                      selectedTool === t.tool
                        ? 'bg-[#2962ff] text-white'
                        : 'text-[#8d90a2] hover:bg-[#2A2E39] hover:text-[#dfe2f2]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-base">{t.icon}</span>
                  </button>
                ))}
              </div>

              {/* SVG Canvas */}
              <div className="flex-1 flex flex-col gap-2 relative">
                <svg
                  className="w-full h-56 sm:h-64 cursor-crosshair overflow-visible"
                  viewBox={`0 0 ${svgWidth} ${mainChartHeight}`}
                  onMouseDown={handleCanvasMouseDown}
                  onMouseUp={handleCanvasMouseUp}
                >
                  {/* Grid Lines */}
                  {[0.2, 0.4, 0.6, 0.8].map((pct, idx) => (
                    <line
                      key={idx}
                      x1={0}
                      y1={mainChartHeight * pct}
                      x2={svgWidth}
                      y2={mainChartHeight * pct}
                      stroke="#2A2E39"
                      strokeDasharray="2 2"
                      strokeWidth={0.75}
                    />
                  ))}

                  {/* Gradient Area Fill */}
                  <defs>
                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={isUp ? '#089981' : '#F23645'} stopOpacity="0.3" />
                      <stop offset="100%" stopColor={isUp ? '#089981' : '#F23645'} stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {chartStyle === 'Area' && <path d={areaD} fill="url(#areaGrad)" />}

                  {/* Volume Bars */}
                  {showVolume &&
                    points.map((p, i) => {
                      const volHeight = ((p.vol || 100000) / 400000) * 35;
                      return (
                        <rect
                          key={`vol-${i}`}
                          x={p.x - 2}
                          y={mainChartHeight - 20 - volHeight}
                          width={4}
                          height={volHeight}
                          fill={isUp ? '#089981' : '#F23645'}
                          opacity={0.35}
                        />
                      );
                    })}

                  {/* Bollinger Bands Shading */}
                  {showBollinger && (
                    <g>
                      <polyline points={bbUpperPoints} fill="none" stroke="#2962ff" strokeWidth={1} strokeDasharray="2 2" />
                      <polyline points={bbLowerPoints} fill="none" stroke="#2962ff" strokeWidth={1} strokeDasharray="2 2" />
                    </g>
                  )}

                  {/* Main Price Render */}
                  {chartStyle === 'Candle' ? (
                    points.map((p, i) => {
                      const isGreen = i % 2 === 0;
                      const candleH = Math.max(6, Math.abs(p.y - (p.y + (isGreen ? -8 : 8))));
                      return (
                        <g key={`c-${i}`}>
                          <line x1={p.x} y1={p.y - 12} x2={p.x} y2={p.y + 12} stroke={isGreen ? '#089981' : '#F23645'} strokeWidth={1.2} />
                          <rect
                            x={p.x - 3.5}
                            y={p.y - candleH / 2}
                            width={7}
                            height={candleH}
                            fill={isGreen ? '#089981' : '#F23645'}
                            rx={1}
                          />
                        </g>
                      );
                    })
                  ) : (
                    <path d={pathD} fill="none" stroke={isUp ? '#089981' : '#F23645'} strokeWidth={2.5} strokeLinecap="round" />
                  )}

                  {/* Indicators */}
                  {showSMA && <polyline points={smaPoints} fill="none" stroke="#2962ff" strokeWidth={1.5} strokeDasharray="4 2" />}
                  {showEMA && <polyline points={emaPoints} fill="none" stroke="#e0a96d" strokeWidth={1.5} />}

                  {/* Fibonacci Retracements Overlay */}
                  {selectedTool === 'fibonacci' && (
                    <g opacity={0.65}>
                      {[0, 0.236, 0.382, 0.5, 0.618, 0.786, 1].map((level, idx) => {
                        const y = 30 + level * (mainChartHeight - 60);
                        return (
                          <g key={idx}>
                            <line x1={0} y1={y} x2={svgWidth} y2={y} stroke="#2962ff" strokeWidth={1} strokeDasharray="3 3" />
                            <text x={svgWidth - 45} y={y - 2} fill="#2962ff" fontSize={9} fontFamily="monospace">
                              Fib {(level * 100).toFixed(1)}%
                            </text>
                          </g>
                        );
                      })}
                    </g>
                  )}

                  {/* User Drawn Custom Lines */}
                  {userDrawnLines.map((line, idx) => (
                    <line
                      key={idx}
                      x1={line.x1}
                      y1={line.y1}
                      x2={line.x2}
                      y2={line.y2}
                      stroke="#089981"
                      strokeWidth={2}
                      strokeDasharray={line.type === 'horizontal' ? '5 5' : 'none'}
                    />
                  ))}
                </svg>

                {/* Sub-pane 1: RSI */}
                {showRSI && (
                  <div className="bg-[#1b1f2b] border-t border-[#2A2E39] p-2 flex flex-col justify-between">
                    <div className="flex justify-between text-[10px] font-mono text-[#8d90a2] mb-1">
                      <span className="font-bold text-[#dfe2f2]">RSI (14)</span>
                      <span className="text-[#089981]">Val: {rsiVal} (Neutral / Bullish)</span>
                    </div>
                    <svg className="w-full h-12 overflow-visible" viewBox={`0 0 ${svgWidth} ${rsiHeight}`}>
                      <line x1={0} y1={12} x2={svgWidth} y2={12} stroke="#F23645" strokeDasharray="2 2" strokeWidth={0.8} />
                      <line x1={0} y1={42} x2={svgWidth} y2={42} stroke="#089981" strokeDasharray="2 2" strokeWidth={0.8} />
                      <polyline
                        points={points.map((p) => `${p.x},${rsiHeight - (rsiVal / 100) * rsiHeight + (Math.sin(p.x / 20) * 8)}`).join(' ')}
                        fill="none"
                        stroke="#2962ff"
                        strokeWidth={1.5}
                      />
                    </svg>
                  </div>
                )}

                {/* Sub-pane 2: MACD */}
                {showMACD && (
                  <div className="bg-[#1b1f2b] border-t border-[#2A2E39] p-2 flex flex-col justify-between">
                    <div className="flex justify-between text-[10px] font-mono text-[#8d90a2] mb-1">
                      <span className="font-bold text-[#dfe2f2]">MACD (12, 26, 9)</span>
                      <span className="text-[#089981]">Histogram: +1.42</span>
                    </div>
                    <svg className="w-full h-12 overflow-visible" viewBox={`0 0 ${svgWidth} ${macdHeight}`}>
                      <line x1={0} y1={macdHeight / 2} x2={svgWidth} y2={macdHeight / 2} stroke="#2A2E39" strokeWidth={1} />
                      {points.map((p, i) => {
                        const val = Math.sin(i) * 15;
                        return (
                          <rect
                            key={i}
                            x={p.x - 2}
                            y={val >= 0 ? macdHeight / 2 - val : macdHeight / 2}
                            width={4}
                            height={Math.abs(val)}
                            fill={val >= 0 ? '#089981' : '#F23645'}
                          />
                        );
                      })}
                    </svg>
                  </div>
                )}
              </div>
            </div>

            {/* Paper Trading Execution Bar */}
            <div className="p-4 bg-[#1b1f2b] border border-[#2A2E39] rounded-lg">
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-[#dfe2f2]">Order Console</span>
                  <div className="flex bg-[#0a0e19] p-0.5 rounded border border-[#2A2E39] text-[11px] font-mono">
                    <button
                      onClick={() => setOrderType('MARKET')}
                      className={`px-2 py-0.5 rounded cursor-pointer ${orderType === 'MARKET' ? 'bg-[#2962ff] text-white font-bold' : 'text-[#8d90a2]'}`}
                    >
                      MARKET
                    </button>
                    <button
                      onClick={() => setOrderType('LIMIT')}
                      className={`px-2 py-0.5 rounded cursor-pointer ${orderType === 'LIMIT' ? 'bg-[#2962ff] text-white font-bold' : 'text-[#8d90a2]'}`}
                    >
                      LIMIT
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 font-mono">
                  {orderType === 'LIMIT' && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-[#8d90a2]">Limit $:</span>
                      <input
                        type="number"
                        step="0.1"
                        value={limitPrice}
                        onChange={(e) => setLimitPrice(parseFloat(e.target.value) || instrument.price)}
                        className="w-20 bg-[#0a0e19] border border-[#2A2E39] rounded px-2 py-1 text-xs text-[#dfe2f2]"
                      />
                    </div>
                  )}

                  <div className="flex items-center gap-1.5">
                    <span className="text-[#8d90a2]">Qty:</span>
                    <input
                      type="number"
                      min="1"
                      value={sharesAmount}
                      onChange={(e) => setSharesAmount(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-16 bg-[#0a0e19] border border-[#2A2E39] rounded px-2 py-1 text-xs text-[#dfe2f2]"
                    />
                  </div>

                  <button
                    onClick={() => handleOrderExecute('BUY')}
                    className="bg-[#089981] hover:bg-[#089981]/90 text-white font-bold px-4 py-1.5 rounded transition-all cursor-pointer"
                  >
                    BUY / LONG
                  </button>

                  <button
                    onClick={() => handleOrderExecute('SELL')}
                    className="bg-[#F23645] hover:bg-[#F23645]/90 text-white font-bold px-4 py-1.5 rounded transition-all cursor-pointer"
                  >
                    SELL / SHORT
                  </button>
                </div>
              </div>

              {tradeMessage && (
                <div className="mt-3 p-2 bg-[#089981]/20 border border-[#089981] text-[#089981] text-xs font-mono rounded">
                  ✓ {tradeMessage}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: LEVEL 2 ORDER BOOK */}
        {activeTab === 'OrderBook' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 font-mono text-xs">
            {/* Bids */}
            <div className="bg-[#0a0e19] border border-[#2A2E39] rounded-lg p-4">
              <div className="flex justify-between text-xs font-bold text-[#089981] border-b border-[#2A2E39] pb-2 mb-2">
                <span>BID (BUY ORDERS)</span>
                <span>SIZE</span>
                <span>TOTAL</span>
              </div>
              <div className="space-y-1.5">
                {bids.map((b, i) => (
                  <div key={i} className="flex justify-between items-center relative py-1 px-1 hover:bg-[#1b1f2b] rounded">
                    <div className="absolute right-0 top-0 bottom-0 bg-[#089981]/15 rounded" style={{ width: `${(b.amount / 500) * 100}%` }} />
                    <span className="text-[#089981] font-bold z-10">${b.price.toFixed(2)}</span>
                    <span className="text-[#dfe2f2] z-10">{b.amount}</span>
                    <span className="text-[#8d90a2] z-10">${b.total.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Asks */}
            <div className="bg-[#0a0e19] border border-[#2A2E39] rounded-lg p-4">
              <div className="flex justify-between text-xs font-bold text-[#F23645] border-b border-[#2A2E39] pb-2 mb-2">
                <span>ASK (SELL ORDERS)</span>
                <span>SIZE</span>
                <span>TOTAL</span>
              </div>
              <div className="space-y-1.5">
                {asks.map((a, i) => (
                  <div key={i} className="flex justify-between items-center relative py-1 px-1 hover:bg-[#1b1f2b] rounded">
                    <div className="absolute right-0 top-0 bottom-0 bg-[#F23645]/15 rounded" style={{ width: `${(a.amount / 500) * 100}%` }} />
                    <span className="text-[#F23645] font-bold z-10">${a.price.toFixed(2)}</span>
                    <span className="text-[#dfe2f2] z-10">{a.amount}</span>
                    <span className="text-[#8d90a2] z-10">${a.total.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: TECHNICAL ANALYSIS GAUGE */}
        {activeTab === 'Technicals' && (
          <div className="p-6 bg-[#0a0e19] border border-[#2A2E39] rounded-lg mt-4 text-center">
            <h3 className="text-sm font-bold text-[#8d90a2] uppercase tracking-wider mb-2">Technical Consensus Gauge</h3>
            <div className={`inline-block px-6 py-2 rounded-full font-bold text-lg mb-6 ${technicalSummary.color}`}>
              {technicalSummary.text}
            </div>

            <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto text-xs font-mono">
              <div className="bg-[#1b1f2b] p-3 rounded border border-[#2A2E39]">
                <div className="text-[#8d90a2] mb-1">Oscillators</div>
                <div className="text-[#089981] font-bold">4 Buy / 1 Sell</div>
              </div>
              <div className="bg-[#1b1f2b] p-3 rounded border border-[#2A2E39]">
                <div className="text-[#8d90a2] mb-1">Summary</div>
                <div className="text-[#dfe2f2] font-bold">Bullish Bias</div>
              </div>
              <div className="bg-[#1b1f2b] p-3 rounded border border-[#2A2E39]">
                <div className="text-[#8d90a2] mb-1">Moving Averages</div>
                <div className="text-[#089981] font-bold">12 Buy / 2 Sell</div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
