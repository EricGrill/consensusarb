// Signal calculation engine
// Core logic for identifying alpha opportunities

import { getPrisma } from '../db/prisma'
import { hasDatabase } from '../runtime/mode'
import { predictionMarketsClient } from '../mcp/prediction-markets'
import { marketDataClient } from '../mcp/market-data'
import type {
  AlphaSignal,
  PredictionEvent,
  TrackedAsset,
  EventAssetMapping,
  RecommendedTrade,
  Platform
} from '../types'

// Minimum delta threshold to generate a signal (15%)
const DELTA_THRESHOLD = 0.15

// Minimum confidence to act on a signal
const CONFIDENCE_THRESHOLD = 0.5

export interface SignalEngineConfig {
  deltaThreshold?: number
  confidenceThreshold?: number
  maxSignals?: number
}

class SignalEngine {
  private config: SignalEngineConfig

  constructor(config: SignalEngineConfig = {}) {
    this.config = {
      deltaThreshold: config.deltaThreshold || DELTA_THRESHOLD,
      confidenceThreshold: config.confidenceThreshold || CONFIDENCE_THRESHOLD,
      maxSignals: config.maxSignals || 20
    }
  }

  async calculateSignals(): Promise<AlphaSignal[]> {
    // 1. Get all tracked prediction events
    const events = await predictionMarketsClient.getTrackedMarkets()

    // 2. Get all mappings from database
    const mappings = await this.getMappings()

    // 3. For each event, find matching mappings and calculate signals
    const signals: AlphaSignal[] = []

    for (const event of events) {
      const matchingMappings = this.findMatchingMappings(event, mappings)

      for (const mapping of matchingMappings) {
        const signal = await this.calculateSignalForMapping(event, mapping)
        if (signal && Math.abs(signal.delta) >= this.config.deltaThreshold!) {
          signals.push(signal)
        }
      }
    }

    // 4. Sort by expected value and return top signals
    return signals
      .sort((a, b) => Math.abs(b.expectedValue) - Math.abs(a.expectedValue))
      .slice(0, this.config.maxSignals)
  }

  private async getMappings(): Promise<EventAssetMapping[]> {
    // Without a database (the public preview), use the built-in seed mappings.
    if (!hasDatabase()) {
      return seedMappings.map((m, i) => ({ ...m, id: `seed-${i + 1}` }))
    }

    const dbMappings = await (await getPrisma()).mapping.findMany({
      include: { assets: true }
    })

    // An empty database has not been seeded yet: fall back to the seed mappings.
    if (dbMappings.length === 0) {
      return seedMappings.map((m, i) => ({ ...m, id: `seed-${i + 1}` }))
    }

    return dbMappings.map(m => ({
      id: m.id,
      eventPattern: m.eventPattern,
      category: m.category as EventAssetMapping['category'],
      assets: m.assets.map(a => ({
        ticker: a.ticker,
        direction: a.direction as 'positive' | 'negative',
        weight: a.weight
      }))
    }))
  }

  private findMatchingMappings(
    event: PredictionEvent,
    mappings: EventAssetMapping[]
  ): EventAssetMapping[] {
    return mappings.filter(mapping => {
      try {
        const regex = new RegExp(mapping.eventPattern, 'i')
        return regex.test(event.title)
      } catch {
        return event.title.toLowerCase().includes(mapping.eventPattern.toLowerCase())
      }
    })
  }

  private async calculateSignalForMapping(
    event: PredictionEvent,
    mapping: EventAssetMapping
  ): Promise<AlphaSignal | null> {
    // Get current prices for all mapped assets
    const tickers = mapping.assets.map(a => a.ticker)
    const assets = await marketDataClient.getQuotes(tickers)

    if (assets.length === 0) return null

    // Calculate implied probability from asset prices
    // This is a simplified model - in production, you'd use more sophisticated analysis
    const impliedProb = await this.calculateImpliedProbability(event, mapping, assets)

    const marketProb = event.probability
    const delta = marketProb - impliedProb

    // Calculate confidence based on data quality
    const confidence = this.calculateConfidence(event, assets)

    // Calculate expected value
    const expectedValue = delta * confidence * 1000 // Simplified EV calculation

    // Generate recommended trade
    const recommendedTrade = this.generateRecommendedTrade(
      event,
      mapping,
      assets,
      delta
    )

    return {
      id: `signal-${event.id}-${mapping.id}`,
      event,
      assets,
      marketProb,
      impliedProb,
      delta,
      expectedValue,
      confidence,
      recommendedTrade,
      createdAt: new Date()
    }
  }

  private async calculateImpliedProbability(
    event: PredictionEvent,
    mapping: EventAssetMapping,
    assets: TrackedAsset[]
  ): Promise<number> {
    // Simplified implied probability calculation
    // In production, this would use historical correlation data

    // For MVP: Use a weighted average of asset movements as a proxy
    // Positive assets moving up = higher implied probability
    // Negative assets moving down = higher implied probability

    let weightedSum = 0
    let totalWeight = 0

    for (const mappingAsset of mapping.assets) {
      const asset = assets.find(a => a.ticker === mappingAsset.ticker)
      if (!asset) continue

      const normalizedChange = asset.changePercent / 100 // Convert to decimal
      const directionMultiplier = mappingAsset.direction === 'positive' ? 1 : -1

      weightedSum += normalizedChange * directionMultiplier * mappingAsset.weight
      totalWeight += mappingAsset.weight
    }

    if (totalWeight === 0) return 0.5 // No data, assume 50%

    // Map the weighted change to a probability adjustment
    // This is a simplification - real model would be more sophisticated
    const avgChange = weightedSum / totalWeight
    const baseProb = 0.5
    const impliedProb = Math.max(0, Math.min(1, baseProb + avgChange * 5))

    return impliedProb
  }

  private calculateConfidence(
    event: PredictionEvent,
    assets: TrackedAsset[]
  ): number {
    let confidence = 0.5 // Base confidence

    // Higher volume = higher confidence
    if (event.volume && event.volume > 1000000) confidence += 0.15
    if (event.volume && event.volume > 5000000) confidence += 0.1

    // More assets = higher confidence
    if (assets.length >= 3) confidence += 0.1

    // Recent update = higher confidence
    const hoursSinceUpdate = (Date.now() - event.updatedAt.getTime()) / (1000 * 60 * 60)
    if (hoursSinceUpdate < 1) confidence += 0.1

    return Math.min(confidence, 0.95)
  }

  private generateRecommendedTrade(
    event: PredictionEvent,
    mapping: EventAssetMapping,
    assets: TrackedAsset[],
    delta: number
  ): RecommendedTrade {
    // Find the primary asset (highest weight)
    const primaryMappingAsset = mapping.assets.reduce((a, b) =>
      a.weight > b.weight ? a : b
    )
    const primaryAsset = assets.find(a => a.ticker === primaryMappingAsset.ticker)!

    // Determine trade direction based on delta
    // If delta > 0: market thinks event more likely than assets imply
    // → Go long assets that benefit from event, short prediction "no"
    const assetSide = delta > 0
      ? (primaryMappingAsset.direction === 'positive' ? 'long' : 'short')
      : (primaryMappingAsset.direction === 'positive' ? 'short' : 'long')

    const predictionDirection = delta > 0 ? 'yes' : 'no'

    return {
      assetSide: {
        ticker: primaryAsset.ticker,
        side: assetSide as 'long' | 'short',
        quantity: 100, // Default quantity, will be sized by portfolio engine
        rationale: `${assetSide === 'long' ? 'Buy' : 'Sell'} ${primaryAsset.ticker} - ` +
          `market prob ${(event.probability * 100).toFixed(0)}% vs implied ${((event.probability - delta) * 100).toFixed(0)}%`
      },
      predictionSide: {
        platform: event.platform as Platform,
        eventId: event.externalId,
        direction: predictionDirection,
        contracts: 100,
        rationale: `Buy ${predictionDirection.toUpperCase()} contracts as hedge`
      }
    }
  }
}

export const signalEngine = new SignalEngine()

// Seed mappings for MVP
export const seedMappings: Omit<EventAssetMapping, 'id'>[] = [
  {
    eventPattern: 'fed.*cut|rate.*cut|interest.*rate.*decrease',
    category: 'fed',
    assets: [
      { ticker: 'TLT', direction: 'positive', weight: 1.5 },
      { ticker: 'JPM', direction: 'positive', weight: 1.0 },
      { ticker: 'XLF', direction: 'positive', weight: 1.0 }
    ]
  },
  {
    eventPattern: 'fed.*hike|rate.*hike|interest.*rate.*increase',
    category: 'fed',
    assets: [
      { ticker: 'TLT', direction: 'negative', weight: 1.5 },
      { ticker: 'JPM', direction: 'negative', weight: 1.0 }
    ]
  },
  {
    eventPattern: 'eth.*etf|ethereum.*etf',
    category: 'crypto',
    assets: [
      { ticker: 'ETH-USD', direction: 'positive', weight: 2.0 }
    ]
  },
  {
    eventPattern: 'bitcoin.*(150k|150,000)|btc.*(150k|150,000)',
    category: 'crypto',
    assets: [
      { ticker: 'BTC-USD', direction: 'positive', weight: 2.0 }
    ]
  },
  {
    eventPattern: 'recession|economic.*downturn',
    category: 'fed',
    assets: [
      { ticker: 'TLT', direction: 'positive', weight: 1.0 },
      { ticker: '^GSPC', direction: 'negative', weight: 1.5 }
    ]
  },
  {
    eventPattern: 'tariff|trade.*war',
    category: 'geopolitics',
    assets: [
      { ticker: '^GSPC', direction: 'negative', weight: 1.0 }
    ]
  }
]
