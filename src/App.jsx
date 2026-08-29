import { useMemo, useState } from 'react'
import { FORTUNE_USD, items } from './data/items'
import { useEthPrice } from './hooks/useEthPrice'
import {
  formatEth,
  formatUsd,
  formatUsdPrice,
  usdToEth,
} from './lib/money'

const CONTRACT_ADDRESS = '0xe58739083725bebcd43c276d38ddb72044644a9c'

function App() {
  const eth = useEthPrice()
  const [cart, setCart] = useState({})
  const [toast, setToast] = useState('')

  const spentUsd = useMemo(
    () =>
      items.reduce((total, item) => total + (cart[item.id] || 0) * item.usd, 0),
    [cart],
  )

  const remainingUsd = Math.max(0, FORTUNE_USD - spentUsd)
  const remainingEth = usdToEth(remainingUsd, eth.price)
  const fortuneEth = usdToEth(FORTUNE_USD, eth.price)
  const spentPct = (spentUsd / FORTUNE_USD) * 100
  const purchased = items.filter((item) => (cart[item.id] || 0) > 0)

  function copyContract() {
    navigator.clipboard.writeText(CONTRACT_ADDRESS).then(
      () => flash('Copied to clipboard.'),
      () => flash('Could not copy.'),
    )
  }

  function buy(item, amount = 1) {
    const qty = cart[item.id] || 0
    if (item.max && qty + amount > item.max) {
      flash("That's sold out.")
      return
    }
    if (item.usd * amount > remainingUsd + 1e-9) {
      flash("Tenev's ETH can't cover that.")
      return
    }
    setCart((current) => ({
      ...current,
      [item.id]: qty + amount,
    }))
  }

  function sell(item, amount = 1) {
    const qty = cart[item.id] || 0
    if (qty <= 0) return
    const next = Math.max(0, qty - amount)
    setCart((current) => {
      const copy = { ...current }
      if (next === 0) delete copy[item.id]
      else copy[item.id] = next
      return copy
    })
  }

  function setQty(item, nextQty) {
    const qty = Math.max(0, Math.floor(Number(nextQty) || 0))
    const capped = item.max ? Math.min(qty, item.max) : qty
    const affordable = Math.floor(
      (remainingUsd + (cart[item.id] || 0) * item.usd) / item.usd,
    )
    const finalQty = Math.min(capped, affordable)
    if (qty > finalQty) flash("Tenev's ETH can't cover that.")
    setCart((current) => {
      const copy = { ...current }
      if (finalQty === 0) delete copy[item.id]
      else copy[item.id] = finalQty
      return copy
    })
  }

  return (
    <div className="app">
      <div className="money-fall" aria-hidden="true" />

      <div className="fortune-bar">
        <div className="fortune-copy">
          <span>Remaining fortune</span>
          <strong>{formatEth(remainingEth)} ETH</strong>
          <small>{formatUsd(remainingUsd, true)}</small>
        </div>
        <a
          className="eth-chip"
          href="https://coinmarketcap.com/currencies/ethereum/"
          target="_blank"
          rel="noreferrer"
        >
          <span className="eth-diamond" />
          <span className="eth-chip-label">ETH</span>
          <span className="eth-chip-price">
            {eth.price.toLocaleString('en-US', {
              style: 'currency',
              currency: 'USD',
            })}
          </span>
          {eth.updatedAt && (
            <span className={eth.change24h >= 0 ? 'up' : 'down'}>
              {eth.change24h >= 0 ? '▲' : '▼'}{' '}
              {Math.abs(eth.change24h).toFixed(2)}%
            </span>
          )}
        </a>
        <div className="fortune-meter" aria-hidden="true">
          <i style={{ width: `${Math.min(100, spentPct)}%` }} />
        </div>
        <button type="button" className="ghost" onClick={() => setCart({})}>
          Reset
        </button>
      </div>

      <main id="top">
        <section className="hero">
          <div className="portrait-wrap">
            <img
              src="/vladimir-tenev.jpg"
              alt="Vladimir Tenev, CEO of Robinhood"
              className="portrait"
            />
            <span className="portrait-cash">$$</span>
          </div>
          <div className="hero-copy">
            <p className="eyebrow">Spend the fortune of</p>
            <div className="title-row">
              <h1>Vladimir Tenev</h1>
              <button
                type="button"
                className="contract-pill"
                onClick={copyContract}
                title="Copy contract address"
                aria-label={`Copy contract ${CONTRACT_ADDRESS}`}
              >
                <span className="contract-label">Contract</span>
                <span className="contract-slot">{CONTRACT_ADDRESS}</span>
                <span className="contract-copy" aria-hidden="true">
                  <svg viewBox="0 0 16 16" width="14" height="14" fill="none">
                    <rect
                      x="5.5"
                      y="5.5"
                      width="8"
                      height="8"
                      rx="1.5"
                      stroke="currentColor"
                      strokeWidth="1.4"
                    />
                    <path
                      d="M10.5 5.5V4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5"
                      stroke="currentColor"
                      strokeWidth="1.4"
                    />
                  </svg>
                </span>
              </button>
            </div>
            <p className="lede">
              Robinhood CEO. <strong>$5.7 billion in ETH</strong>.
            </p>
            <ul className="stats">
              <li>
                <em>Total wallet value</em>
                <b>{formatEth(fortuneEth)} ETH</b>
                <span>{formatUsd(FORTUNE_USD, true)}</span>
              </li>
              <li>
                <em>Live ETH</em>
                <b>
                  {eth.price.toLocaleString('en-US', {
                    style: 'currency',
                    currency: 'USD',
                  })}
                </b>
                <span>
                  {eth.source}
                  {eth.updatedAt
                    ? ` · ${eth.updatedAt.toLocaleTimeString('en-US')}`
                    : ''}
                </span>
              </li>
              <li>
                <em>Spent</em>
                <b>{formatEth(usdToEth(spentUsd, eth.price))} ETH</b>
                <span>{spentPct.toFixed(3)}% of the pile</span>
              </li>
            </ul>
          </div>
        </section>

        <section className="grid">
          {items.map((item) => {
            const qty = cart[item.id] || 0
            const ethCost = usdToEth(item.usd, eth.price)
            const canBuy =
              remainingUsd >= item.usd && (!item.max || qty < item.max)
            const left = item.max ? item.max - qty : null

            return (
              <article key={item.id} className={`card ${qty ? 'owned' : ''}`}>
                <div className="visual">
                  <img
                    src={item.image}
                    alt={item.name}
                    onError={(event) => {
                      event.currentTarget.style.opacity = '0'
                    }}
                  />
                  <span className="emoji">{item.emoji}</span>
                  {left !== null && (
                    <span className="stock">
                      {left === 0 ? 'Sold out' : `${left} left`}
                    </span>
                  )}
                </div>
                <div className="card-body">
                  <h2>{item.name}</h2>
                  <p>{item.blurb}</p>
                  <div className="price">
                    <strong>{formatEth(ethCost)} ETH</strong>
                    <span>{formatUsdPrice(item.usd)}</span>
                  </div>
                  <div className="controls">
                    <button
                      type="button"
                      className="sell"
                      disabled={qty === 0}
                      onClick={() => sell(item)}
                    >
                      Sell
                    </button>
                    <div className="stepper">
                      <button
                        type="button"
                        disabled={qty === 0}
                        onClick={() => sell(item)}
                        aria-label={`Remove ${item.name}`}
                      >
                        −
                      </button>
                      <input
                        type="number"
                        min="0"
                        max={item.max ?? undefined}
                        value={qty}
                        onChange={(event) => setQty(item, event.target.value)}
                        aria-label={`Quantity of ${item.name}`}
                      />
                      <button
                        type="button"
                        disabled={!canBuy}
                        onClick={() => buy(item)}
                        aria-label={`Add ${item.name}`}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="buy"
                      disabled={!canBuy}
                      onClick={() => buy(item)}
                    >
                      Buy
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </section>

        <section className="receipt" id="receipt">
          <div className="receipt-head">
            <h2>Receipt</h2>
            <p>Charged to Tenev&apos;s ETH wallet.</p>
          </div>
          {purchased.length === 0 ? null : (
            <table>
              <tbody>
                {purchased.map((item) => {
                  const qty = cart[item.id]
                  const line = item.usd * qty
                  return (
                    <tr key={item.id}>
                      <td>
                        {item.emoji} {item.name}
                      </td>
                      <td>×{qty}</td>
                      <td>
                        {formatEth(usdToEth(line, eth.price))} ETH
                        <small>{formatUsdPrice(line)}</small>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
              <tfoot>
                <tr>
                  <td>Torched</td>
                  <td />
                  <td>
                    {formatEth(usdToEth(spentUsd, eth.price))} ETH
                    <small>{formatUsd(spentUsd, true)}</small>
                  </td>
                </tr>
                <tr>
                  <td>Left</td>
                  <td />
                  <td>
                    {formatEth(remainingEth)} ETH
                    <small>{formatUsd(remainingUsd, true)}</small>
                  </td>
                </tr>
              </tfoot>
            </table>
          )}
        </section>
      </main>

      <footer className="site-footer">
        <p>
          Live ETH via{' '}
          <a
            href="https://coinmarketcap.com/currencies/ethereum/"
            target="_blank"
            rel="noreferrer"
          >
            CoinMarketCap
          </a>
          . Starting pile: $5.7B, converted in real time.
        </p>
        <p className="credit">
          Portrait of Vladimir Tenev by Pierce Larick,{' '}
          <a
            href="https://commons.wikimedia.org/wiki/File:Portrait_of_Vlad_Tenev.jpg"
            target="_blank"
            rel="noreferrer"
          >
            CC BY-SA 4.0
          </a>
          .
        </p>
      </footer>

      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}

export default App
