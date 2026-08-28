export function formatEth(value) {
  if (!Number.isFinite(value) || value === 0) return '0'
  const abs = Math.abs(value)
  const digits =
    abs >= 1_000_000 ? 2 : abs >= 1_000 ? 3 : abs >= 1 ? 4 : abs >= 0.0001 ? 6 : 8
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: abs >= 1_000 ? 0 : Math.min(2, digits),
    maximumFractionDigits: digits,
  })
}

export function formatUsd(value, compact = false) {
  const abs = Math.abs(value)
  if (compact) {
    if (abs >= 1_000_000_000) {
      return `US$ ${(value / 1_000_000_000).toLocaleString('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })} bi`
    }
    if (abs >= 1_000_000) {
      return `US$ ${(value / 1_000_000).toLocaleString('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })} mi`
    }
    if (abs >= 10_000) {
      return `US$ ${(value / 1_000).toLocaleString('pt-BR', {
        maximumFractionDigits: 1,
      })} mil`
    }
  }
  return value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: abs >= 1000 ? 0 : 2,
    maximumFractionDigits: abs >= 1000 ? 0 : 2,
  })
}

export function formatUsdPrice(value) {
  if (value >= 1_000_000) return formatUsd(value, true)
  return value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: value >= 100 ? 0 : 2,
    maximumFractionDigits: value >= 100 ? 0 : 2,
  })
}

export function usdToEth(usd, ethPrice) {
  if (!ethPrice) return 0
  return usd / ethPrice
}
