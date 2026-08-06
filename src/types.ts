export type MarketCategory = 'Indices' | 'Stocks' | 'Crypto' | 'Forex' | 'Futures' | 'Bonds';

export type SubTabOption = 'Overview' | 'Indices' | 'Stocks' | 'Crypto' | 'Forex' | 'Futures' | 'Bonds';

export interface PricePoint {
  time: string;
  price: number;
  open?: number;
  high?: number;
  low?: number;
  close?: number;
  volume?: number;
}

export interface Instrument {
  symbol: string;
  name: string;
  category: MarketCategory;
  price: number;
  change: number; // percentage
  changeValue: number;
  lastTickDir?: 'up' | 'down' | 'none';
  sparkline: number[]; // relative points 0-100 for path rendering
  history1D: PricePoint[];
  history1M: PricePoint[];
  marketCap?: string;
  volume24h?: string;
  high24h?: number;
  low24h?: number;
  peRatio?: number;
  description?: string;
  isPopular?: boolean;
}

export interface StockGainer {
  symbol: string;
  name: string;
  price: number;
  changePercent: number;
  volume: string;
}

export interface EarningsEvent {
  symbol: string;
  name: string;
  date: string;
  estimate: number;
  actual?: number;
  timeOfDay: 'Before Open' | 'After Close';
}

export interface MarketNewsItem {
  id: string;
  title: string;
  source: string;
  time: string;
  category: string;
  relatedSymbols: string[];
  snippet: string;
  url?: string;
}

export interface OrderBookEntry {
  price: number;
  amount: number;
  total: number;
}

export type ChartDrawingTool = 'select' | 'crosshair' | 'trendline' | 'horizontal' | 'fibonacci' | 'measure' | 'position';
