// Paper trading engine
// Simulates portfolio management and trade execution

import { getPrisma } from '../db/prisma'
import { hasDatabase } from '../runtime/mode'
import { marketDataClient } from '../mcp/market-data'
import { predictionMarketsClient } from '../mcp/prediction-markets'
import type {
  Portfolio,
  Position,
  PredictionPosition,
  Trade,
  AlphaSignal,
  Platform
} from '../types'

const DEFAULT_STARTING_CASH = 100000

export interface ExecuteTradeParams {
  portfolioId: string
  ticker: string
  side: 'buy' | 'sell'
  quantity: number
  price: number
  type: 'asset' | 'prediction'
  signalId?: string
}

export interface PositionSizeParams {
  signal: AlphaSignal
  portfolio: Portfolio
  maxPositionPercent?: number
}

class PaperTradingEngine {
  /** Untouched starting paper portfolio, shown when no database is configured. */
  previewPortfolio(name: string = 'Default'): Portfolio {
    return {
      id: 'preview',
      name,
      cash: DEFAULT_STARTING_CASH,
      totalValue: DEFAULT_STARTING_CASH,
      positions: [],
      predictionPositions: [],
      unrealizedPnL: 0,
      realizedPnL: 0
    }
  }

  async getOrCreatePortfolio(name: string = 'Default'): Promise<Portfolio> {
    if (!hasDatabase()) return this.previewPortfolio(name)

    let portfolio = await (await getPrisma()).portfolio.findFirst({
      where: { name },
      include: {
        positions: true,
        trades: true
      }
    })

    if (!portfolio) {
      portfolio = await (await getPrisma()).portfolio.create({
        data: {
          name,
          cash: DEFAULT_STARTING_CASH
        },
        include: {
          positions: true,
          trades: true
        }
      })
    }

    return this.enrichPortfolio(portfolio)
  }

  private async enrichPortfolio(dbPortfolio: {
    id: string
    name: string
    cash: number
    createdAt: Date
    positions: Array<{
      id: string
      ticker: string
      quantity: number
      avgEntryPrice: number
      type: string
      direction: string | null
      platform: string | null
      eventId: string | null
      openedAt: Date
    }>
    trades: Array<{
      id: string
      ticker: string
      side: string
      quantity: number
      price: number
      type: string
      signalId: string | null
      executedAt: Date
    }>
  }): Promise<Portfolio> {
    // Separate asset and prediction positions
    const assetPositions = dbPortfolio.positions.filter(p => p.type === 'asset')
    const predictionDbPositions = dbPortfolio.positions.filter(p => p.type === 'prediction')

    // Get current prices for all assets
    const assetTickers = assetPositions.map(p => p.ticker)
    const currentPrices = await marketDataClient.getQuotes(assetTickers)
    const priceMap = new Map(currentPrices.map(q => [q.ticker, q.currentPrice]))

    // Enrich asset positions with current prices
    const positions: Position[] = assetPositions.map(p => {
      const currentPrice = priceMap.get(p.ticker) || p.avgEntryPrice
      const unrealizedPnL = (currentPrice - p.avgEntryPrice) * p.quantity
      const percentChange = ((currentPrice - p.avgEntryPrice) / p.avgEntryPrice) * 100

      return {
        id: p.id,
        ticker: p.ticker,
        quantity: p.quantity,
        avgEntryPrice: p.avgEntryPrice,
        currentPrice,
        unrealizedPnL,
        percentChange,
        openedAt: p.openedAt
      }
    })

    // Enrich prediction positions
    const predictionPositions: PredictionPosition[] = await Promise.all(
      predictionDbPositions.map(async p => {
        // Get current odds from prediction market
        const odds = p.platform && p.eventId
          ? await predictionMarketsClient.getMarketOdds(p.platform as Platform, p.eventId)
          : null

        const currentPrice = odds?.probability || p.avgEntryPrice
        const effectivePrice = p.direction === 'yes' ? currentPrice : 1 - currentPrice
        const unrealizedPnL = (effectivePrice - p.avgEntryPrice) * p.quantity

        return {
          id: p.id,
          platform: (p.platform || 'unknown') as Platform,
          eventId: p.eventId || '',
          eventTitle: odds?.title || p.ticker,
          direction: (p.direction || 'yes') as 'yes' | 'no',
          contracts: p.quantity,
          avgPrice: p.avgEntryPrice,
          currentPrice: effectivePrice,
          unrealizedPnL
        }
      })
    )

    // Calculate totals
    const assetValue = positions.reduce(
      (sum, p) => sum + p.currentPrice * p.quantity,
      0
    )
    const predictionValue = predictionPositions.reduce(
      (sum, p) => sum + p.currentPrice * p.contracts,
      0
    )
    const totalValue = dbPortfolio.cash + assetValue + predictionValue
    const unrealizedPnL = positions.reduce((sum, p) => sum + p.unrealizedPnL, 0) +
      predictionPositions.reduce((sum, p) => sum + p.unrealizedPnL, 0)

    // Calculate realized PnL from closed trades
    const realizedPnL = this.calculateRealizedPnL(dbPortfolio.trades)

    return {
      id: dbPortfolio.id,
      name: dbPortfolio.name,
      cash: dbPortfolio.cash,
      totalValue,
      positions,
      predictionPositions,
      unrealizedPnL,
      realizedPnL
    }
  }

  private calculateRealizedPnL(trades: Array<{
    side: string
    quantity: number
    price: number
  }>): number {
    // Simplified: would need more sophisticated tracking in production
    return 0
  }

  async executeTrade(params: ExecuteTradeParams): Promise<Trade> {
    const { portfolioId, ticker, side, quantity, price, type, signalId } = params

    // Validate portfolio has enough cash for buy orders
    const portfolio = await (await getPrisma()).portfolio.findUnique({
      where: { id: portfolioId }
    })

    if (!portfolio) {
      throw new Error('Portfolio not found')
    }

    const cost = price * quantity

    if (side === 'buy' && portfolio.cash < cost) {
      throw new Error('Insufficient cash')
    }

    // Execute the trade
    const trade = await (await getPrisma()).trade.create({
      data: {
        portfolioId,
        ticker,
        side,
        quantity,
        price,
        type,
        signalId
      }
    })

    // Update cash
    const cashDelta = side === 'buy' ? -cost : cost
    await (await getPrisma()).portfolio.update({
      where: { id: portfolioId },
      data: { cash: portfolio.cash + cashDelta }
    })

    // Update or create position
    await this.updatePosition(portfolioId, ticker, side, quantity, price, type)

    return {
      id: trade.id,
      ticker: trade.ticker,
      side: trade.side as 'buy' | 'sell',
      quantity: trade.quantity,
      price: trade.price,
      type: trade.type as 'asset' | 'prediction',
      signalId: trade.signalId || undefined,
      executedAt: trade.executedAt
    }
  }

  private async updatePosition(
    portfolioId: string,
    ticker: string,
    side: 'buy' | 'sell',
    quantity: number,
    price: number,
    type: string
  ): Promise<void> {
    const existingPosition = await (await getPrisma()).position.findFirst({
      where: { portfolioId, ticker, type }
    })

    if (side === 'buy') {
      if (existingPosition) {
        // Average up/down
        const totalQuantity = existingPosition.quantity + quantity
        const totalCost = existingPosition.avgEntryPrice * existingPosition.quantity + price * quantity
        const newAvgPrice = totalCost / totalQuantity

        await (await getPrisma()).position.update({
          where: { id: existingPosition.id },
          data: {
            quantity: totalQuantity,
            avgEntryPrice: newAvgPrice
          }
        })
      } else {
        await (await getPrisma()).position.create({
          data: {
            portfolioId,
            ticker,
            quantity,
            avgEntryPrice: price,
            type
          }
        })
      }
    } else {
      // Sell
      if (!existingPosition) {
        throw new Error('No position to sell')
      }

      const newQuantity = existingPosition.quantity - quantity

      if (newQuantity <= 0) {
        // Close position
        await (await getPrisma()).position.delete({
          where: { id: existingPosition.id }
        })
      } else {
        await (await getPrisma()).position.update({
          where: { id: existingPosition.id },
          data: { quantity: newQuantity }
        })
      }
    }
  }

  calculatePositionSize(params: PositionSizeParams): number {
    const { signal, portfolio, maxPositionPercent = 0.25 } = params

    // Kelly criterion (simplified)
    const p = signal.confidence
    const q = 1 - p
    const b = Math.abs(signal.delta) * 2 // Simplified odds

    const kellyFraction = (b * p - q) / b

    // Cap at max position percent
    const cappedFraction = Math.min(Math.max(kellyFraction, 0), maxPositionPercent)

    // Calculate dollar amount
    const dollarAmount = portfolio.cash * cappedFraction

    // Convert to shares
    const primaryAsset = signal.assets[0]
    if (!primaryAsset) return 0

    return Math.floor(dollarAmount / primaryAsset.currentPrice)
  }

  async executeSignal(portfolioId: string, signal: AlphaSignal): Promise<Trade[]> {
    const portfolio = await this.getOrCreatePortfolio()
    const trades: Trade[] = []

    // Calculate position size
    const quantity = this.calculatePositionSize({ signal, portfolio })

    if (quantity <= 0) return trades

    // Execute asset trade
    const assetTrade = await this.executeTrade({
      portfolioId,
      ticker: signal.recommendedTrade.assetSide.ticker,
      side: signal.recommendedTrade.assetSide.side === 'long' ? 'buy' : 'sell',
      quantity,
      price: signal.assets[0].currentPrice,
      type: 'asset',
      signalId: signal.id
    })
    trades.push(assetTrade)

    // Execute prediction hedge
    const predictionPrice = signal.recommendedTrade.predictionSide.direction === 'yes'
      ? signal.event.probability
      : 1 - signal.event.probability

    const hedgeTrade = await this.executeTrade({
      portfolioId,
      ticker: `${signal.event.platform}:${signal.event.externalId}`,
      side: 'buy',
      quantity: signal.recommendedTrade.predictionSide.contracts,
      price: predictionPrice,
      type: 'prediction',
      signalId: signal.id
    })
    trades.push(hedgeTrade)

    // Record signal history
    await (await getPrisma()).signalHistory.create({
      data: {
        eventId: signal.event.externalId,
        eventTitle: signal.event.title,
        platform: signal.event.platform,
        marketProb: signal.marketProb,
        impliedProb: signal.impliedProb,
        delta: signal.delta,
        outcome: 'pending'
      }
    })

    return trades
  }

  async getTradeHistory(portfolioId: string): Promise<Trade[]> {
    const trades = await (await getPrisma()).trade.findMany({
      where: { portfolioId },
      orderBy: { executedAt: 'desc' }
    })

    return trades.map(t => ({
      id: t.id,
      ticker: t.ticker,
      side: t.side as 'buy' | 'sell',
      quantity: t.quantity,
      price: t.price,
      type: t.type as 'asset' | 'prediction',
      signalId: t.signalId || undefined,
      executedAt: t.executedAt
    }))
  }
}

export const paperTradingEngine = new PaperTradingEngine()
