// Core types for Consensusarb

export type Platform = 'polymarket' | 'kalshi' | 'manifold' | 'metaculus' | 'predictit'

export type Category = 'fed' | 'crypto' | 'elections' | 'geopolitics' | 'tech' | 'other'

export interface PredictionEvent {
  id: string
  externalId: string
  platform: Platform
  title: string
  isSample?: boolean
  probability: number // 0-1
  volume?: number
  category?: Category
  resolutionDate?: Date
  trackedSince: Date
  updatedAt: Date
}

export interface TrackedAsset {
  ticker: string
  currentPrice: number
  change24h: number
  changePercent: number
  volume?: number
  marketCap?: number
}

export interface AssetHistory {
  ticker: string
  data: OHLCV[]
}

export interface OHLCV {
  date: Date
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface EventAssetMapping {
  id: string
  eventPattern: string
  category?: Category
  assets: {
    ticker: string
    direction: 'positive' | 'negative'
    weight: number
  }[]
}

export interface AlphaSignal {
  id: string
  event: PredictionEvent
  assets: TrackedAsset[]
  marketProb: number      // from prediction markets
  impliedProb: number     // from asset prices
  delta: number           // marketProb - impliedProb
  expectedValue: number   // delta × confidence × potential gain
  confidence: number      // 0-1
  recommendedTrade: RecommendedTrade
  createdAt: Date
}

export interface RecommendedTrade {
  assetSide: {
    ticker: string
    side: 'long' | 'short'
    quantity: number
    rationale: string
  }
  predictionSide: {
    platform: Platform
    eventId: string
    direction: 'yes' | 'no'
    contracts: number
    rationale: string
  }
}

export interface Portfolio {
  id: string
  name: string
  cash: number
  totalValue: number
  positions: Position[]
  predictionPositions: PredictionPosition[]
  unrealizedPnL: number
  realizedPnL: number
}

export interface Position {
  id: string
  ticker: string
  quantity: number
  avgEntryPrice: number
  currentPrice: number
  unrealizedPnL: number
  percentChange: number
  openedAt: Date
}

export interface PredictionPosition {
  id: string
  platform: Platform
  eventId: string
  eventTitle: string
  direction: 'yes' | 'no'
  contracts: number
  avgPrice: number
  currentPrice: number
  unrealizedPnL: number
}

export interface Trade {
  id: string
  ticker: string
  side: 'buy' | 'sell'
  quantity: number
  price: number
  type: 'asset' | 'prediction'
  signalId?: string
  executedAt: Date
}

// API Response types
export interface MarketSummary {
  indices: TrackedAsset[]
  topMovers: TrackedAsset[]
}

export interface SignalSummary {
  totalSignals: number
  avgDelta: number
  topSignal?: AlphaSignal
}

export interface PortfolioSummary {
  totalValue: number
  cash: number
  unrealizedPnL: number
  realizedPnL: number
  openPositions: number
  todayPnL: number
}
