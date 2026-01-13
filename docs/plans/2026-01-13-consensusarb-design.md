# Consensusarb (Probabilistic Alpha) - Design Document

**Date:** 2026-01-13
**Status:** Approved
**Repo:** github.com/ericgrill/consensusarb

## Overview

A web-based trading terminal that fuses prediction markets with financial markets to surface mispriced reality and automatically paper trade it.

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                   Next.js Frontend                   │
│   Event Monitor │ Alpha Scanner │ Portfolio View    │
└─────────────────────────────────────────────────────┘
                          │
┌─────────────────────────────────────────────────────┐
│                 Next.js API Routes                   │
│  /api/markets  │  /api/signals  │  /api/portfolio   │
└─────────────────────────────────────────────────────┘
                          │
┌─────────────────────────────────────────────────────┐
│                    MCP Servers                       │
│    mcp-predictive-market  │  mcp-market-data        │
└─────────────────────────────────────────────────────┘
```

## Design Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Probability inference | Statistical correlation | Data-driven, build forward from MCP tracking |
| Historical data | Build from MCP servers going forward | Start with manual mappings, phase in statistical |
| Execution | Paper trading | Prove system before real capital |
| Hedging | Paper trade predictions too | Full portfolio simulation |
| Tech stack | Next.js monorepo | Simple deployment, fast iteration |
| Event focus | All categories | Wide net, let data surface alpha |
| ORM | Prisma | Type-safe, great DX |
| Repo name | consensusarb | Matches domain |

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 14+ (App Router) |
| Styling | Tailwind CSS (Clerio design) |
| Charts | Recharts |
| Database | SQLite (dev) → Postgres (prod) |
| ORM | Prisma |
| Data Sources | mcp-predictive-market, mcp-market-data |
| Deployment | Vercel |
| State | React hooks |

## MCP Server Integration

### mcp-predictive-market (8 tools)
- `search_markets` - Cross-platform search
- `get_market_odds` - Current odds
- `compare_platforms` - Side-by-side comparison
- `find_arbitrage` - Price discrepancies
- `track_market` - Add to watchlist
- `get_tracked_markets` - View watchlist

### mcp-market-data (6 tools)
- `get_quote` - Current price, change, volume
- `get_history` - Historical OHLCV
- `market_summary` - Major indices
- `compare_assets` - Side-by-side tickers
