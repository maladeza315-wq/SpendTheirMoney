import { useEffect, useState } from 'react'

const FALLBACK_PRICE = 2427.55

async function fromCoinMarketCap() {
  const response = await fetch('/api/eth')
  if (!response.ok) throw new Error('cmc')
  const json = await response.json()
  const stats = json?.data?.statistics
  const price = Number(stats?.price)
  if (!price) throw new Error('cmc-parse')
  return {
    price,
    change24h: Number(stats.priceChangePercentage24h) || 0,
    source: 'CoinMarketCap',
  }
}

async function fromBinance() {
  const response = await fetch(
    'https://api.binance.com/api/v3/ticker/24hr?symbol=ETHUSDT',
  )
  if (!response.ok) throw new Error('binance')
  const json = await response.json()
  const price = Number(json.lastPrice)
  if (!price) throw new Error('binance-parse')
  return {
    price,
    change24h: Number(json.priceChangePercent) || 0,
    source: 'Binance',
  }
}

async function fromCoinbase() {
  const response = await fetch('https://api.coinbase.com/v2/prices/ETH-USD/spot')
  if (!response.ok) throw new Error('coinbase')
  const json = await response.json()
  const price = Number(json?.data?.amount)
  if (!price) throw new Error('coinbase-parse')
  return { price, change24h: 0, source: 'Coinbase' }
}

async function loadEthQuote() {
  const loaders = [fromCoinMarketCap, fromBinance, fromCoinbase]
  for (const load of loaders) {
    try {
      return await load()
    } catch {
      /* try next venue */
    }
  }
  return { price: FALLBACK_PRICE, change24h: 0, source: 'cache' }
}

export function useEthPrice() {
  const [quote, setQuote] = useState({
    price: FALLBACK_PRICE,
    change24h: 0,
    source: 'carregando',
    updatedAt: null,
    loading: true,
  })

  useEffect(() => {
    let cancelled = false

    async function refresh() {
      const next = await loadEthQuote()
      if (cancelled) return
      setQuote({
        ...next,
        updatedAt: new Date(),
        loading: false,
      })
    }

    refresh()
    const timer = setInterval(refresh, 30_000)
    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [])

  return quote
}
