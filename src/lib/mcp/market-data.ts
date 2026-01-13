// MCP client for mcp-market-data server
// This interfaces with Eric's market data server (Yahoo Finance)

import type { TrackedAsset, AssetHistory, OHLCV, MarketSummary } from '../types'

export interface QuoteParams {
  ticker: string
}

export interface HistoryParams {
  ticker: string
  period?: '1d' | '5d' | '1mo' | '3mo' | '6mo' | '1y' | '5y' | 'max'
  interval?: '1m' | '5m' | '15m' | '1h' | '1d' | '1wk' | '1mo'
}

class MarketDataClient {
  private baseUrl: string

  constructor() {
    // MCP server endpoint - configured via environment
    this.baseUrl = process.env.MCP_MARKET_DATA_URL || 'http://localhost:3002'
  }

  async getQuote(ticker: string): Promise<TrackedAsset | null> {
    // TODO: Integrate with actual MCP server
    return mockQuotes[ticker.toUpperCase()] || null
  }

  async getQuotes(tickers: string[]): Promise<TrackedAsset[]> {
    const quotes = await Promise.all(tickers.map(t => this.getQuote(t)))
    return quotes.filter((q): q is TrackedAsset => q !== null)
  }

  async getHistory(params: HistoryParams): Promise<AssetHistory | null> {
    // TODO: Integrate with actual MCP server
    const { ticker, period = '1mo' } = params

    // Generate mock historical data
    const days = periodToDays(period)
    const data: OHLCV[] = []
    const basePrice = mockQuotes[ticker.toUpperCase()]?.currentPrice || 100

    for (let i = days; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const variance = (Math.random() - 0.5) * 0.04 * basePrice
      const close = basePrice + variance
      data.push({
        date,
        open: close * (1 + (Math.random() - 0.5) * 0.02),
        high: close * (1 + Math.random() * 0.02),
        low: close * (1 - Math.random() * 0.02),
        close,
        volume: Math.floor(Math.random() * 10000000)
      })
    }

    return { ticker: ticker.toUpperCase(), data }
  }

  async getMarketSummary(): Promise<MarketSummary> {
    // TODO: Integrate with actual MCP server
    const indices = await this.getQuotes(['^GSPC', '^IXIC', '^DJI'])
    const topMovers = await this.getQuotes(['NVDA', 'TSLA', 'AAPL', 'MSFT'])

    return { indices, topMovers }
  }

  async compareAssets(tickers: string[]): Promise<TrackedAsset[]> {
    return this.getQuotes(tickers)
  }

  async screenStocks(sector: string): Promise<TrackedAsset[]> {
    // TODO: Integrate with actual MCP server
    // For now return mock data
    const sectorStocks: Record<string, string[]> = {
      'technology': ['AAPL', 'MSFT', 'NVDA', 'GOOGL'],
      'financial': ['JPM', 'BAC', 'GS', 'MS'],
      'energy': ['XOM', 'CVX', 'COP'],
      'crypto': ['BTC-USD', 'ETH-USD', 'SOL-USD']
    }

    const tickers = sectorStocks[sector.toLowerCase()] || []
    return this.getQuotes(tickers)
  }
}

function periodToDays(period: string): number {
  const map: Record<string, number> = {
    '1d': 1,
    '5d': 5,
    '1mo': 30,
    '3mo': 90,
    '6mo': 180,
    '1y': 365,
    '5y': 1825,
    'max': 3650
  }
  return map[period] || 30
}

// Mock quotes for development
const mockQuotes: Record<string, TrackedAsset> = {
  // Indices
  '^GSPC': { ticker: '^GSPC', currentPrice: 5234.18, change24h: 23.45, changePercent: 0.45, volume: 2890000000 },
  '^IXIC': { ticker: '^IXIC', currentPrice: 16428.82, change24h: -45.23, changePercent: -0.27, volume: 4120000000 },
  '^DJI': { ticker: '^DJI', currentPrice: 38654.42, change24h: 156.78, changePercent: 0.41, volume: 312000000 },

  // Tech stocks
  'AAPL': { ticker: 'AAPL', currentPrice: 185.92, change24h: 2.34, changePercent: 1.27, volume: 54000000, marketCap: 2890000000000 },
  'MSFT': { ticker: 'MSFT', currentPrice: 378.91, change24h: -1.23, changePercent: -0.32, volume: 21000000, marketCap: 2810000000000 },
  'NVDA': { ticker: 'NVDA', currentPrice: 721.28, change24h: 18.45, changePercent: 2.63, volume: 42000000, marketCap: 1780000000000 },
  'GOOGL': { ticker: 'GOOGL', currentPrice: 141.16, change24h: 0.89, changePercent: 0.63, volume: 18000000, marketCap: 1760000000000 },
  'TSLA': { ticker: 'TSLA', currentPrice: 248.42, change24h: -5.67, changePercent: -2.23, volume: 98000000, marketCap: 789000000000 },

  // Financials
  'JPM': { ticker: 'JPM', currentPrice: 189.34, change24h: 3.21, changePercent: 1.72, volume: 8900000, marketCap: 548000000000 },
  'BAC': { ticker: 'BAC', currentPrice: 34.56, change24h: 0.45, changePercent: 1.32, volume: 32000000, marketCap: 272000000000 },
  'GS': { ticker: 'GS', currentPrice: 412.78, change24h: 5.67, changePercent: 1.39, volume: 2100000, marketCap: 134000000000 },
  'XLF': { ticker: 'XLF', currentPrice: 41.23, change24h: 0.56, changePercent: 1.38, volume: 45000000 },

  // Bonds
  'TLT': { ticker: 'TLT', currentPrice: 92.34, change24h: -0.78, changePercent: -0.84, volume: 18000000 },

  // Crypto
  'BTC-USD': { ticker: 'BTC-USD', currentPrice: 67234.56, change24h: 1234.56, changePercent: 1.87, volume: 28000000000 },
  'ETH-USD': { ticker: 'ETH-USD', currentPrice: 3456.78, change24h: -45.23, changePercent: -1.29, volume: 12000000000 },
  'SOL-USD': { ticker: 'SOL-USD', currentPrice: 142.34, change24h: 8.91, changePercent: 6.68, volume: 2800000000 }
}

export const marketDataClient = new MarketDataClient()
