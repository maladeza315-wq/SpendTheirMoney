import { useMemo, useState } from 'react'
import { FORTUNE_USD, items } from './data/items'
import { useEthPrice } from './hooks/useEthPrice'
import {
  formatEth,
  formatUsd,
  formatUsdPrice,
  usdToEth,
} from './lib/money'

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

  function flash(message) {
    setToast(message)
    window.clearTimeout(flash.timer)
    flash.timer = window.setTimeout(() => setToast(''), 2400)
  }

  function buy(item, amount = 1) {
    const qty = cart[item.id] || 0
    if (item.max && qty + amount > item.max) {
      flash('Acabou o estoque dessa futilidade.')
      return
    }
    if (item.usd * amount > remainingUsd + 1e-9) {
      flash('O ETH do Tenev não chega pra isso.')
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
    const affordable = Math.floor((remainingUsd + (cart[item.id] || 0) * item.usd) / item.usd)
    const finalQty = Math.min(capped, affordable)
    if (qty > finalQty) flash('O ETH do Tenev não chega pra isso.')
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

      <header className="topbar">
        <a className="brand" href="#topo">
          <span className="brand-mark">$</span>
          SpendTheirMoney
        </a>
        <a
          className="eth-chip"
          href="https://coinmarketcap.com/pt-br/currencies/ethereum/"
          target="_blank"
          rel="noreferrer"
        >
          <span className="eth-diamond" />
          <span className="eth-chip-label">ETH</span>
          <span className="eth-chip-price">
            {eth.price.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
          </span>
          {eth.updatedAt && (
            <span className={eth.change24h >= 0 ? 'up' : 'down'}>
              {eth.change24h >= 0 ? '▲' : '▼'} {Math.abs(eth.change24h).toFixed(2)}%
            </span>
          )}
        </a>
      </header>

      <div className="fortune-bar">
        <div className="fortune-copy">
          <span>Restante da fortuna</span>
          <strong>{formatEth(remainingEth)} ETH</strong>
          <small>{formatUsd(remainingUsd, true)}</small>
        </div>
        <div className="fortune-meter" aria-hidden="true">
          <i style={{ width: `${Math.min(100, spentPct)}%` }} />
        </div>
        <button type="button" className="ghost" onClick={() => setCart({})}>
          Resetar
        </button>
      </div>

      <main id="topo">
        <section className="hero">
          <div className="portrait-wrap">
            <img
              src="/vladimir-tenev.jpg"
              alt="Vladimir Tenev, CEO da Robinhood"
              className="portrait"
            />
            <span className="portrait-cash">$$</span>
          </div>
          <div className="hero-copy">
            <p className="eyebrow">Gaste a fortuna de</p>
            <h1>Vladimir Tenev</h1>
            <p className="lede">
              CEO da Robinhood. <strong>US$ 5,7 bilhões em ETH</strong>. Você decide se
              vira coxinha, cobertura em Ipanema ou um time de futebol.
            </p>
            <ul className="stats">
              <li>
                <em>Fortuna</em>
                <b>{formatEth(fortuneEth)} ETH</b>
                <span>{formatUsd(FORTUNE_USD, true)}</span>
              </li>
              <li>
                <em>Cotação</em>
                <b>
                  {eth.price.toLocaleString('en-US', {
                    style: 'currency',
                    currency: 'USD',
                  })}
                </b>
                <span>
                  {eth.source}
                  {eth.updatedAt
                    ? ` · ${eth.updatedAt.toLocaleTimeString('pt-BR')}`
                    : ''}
                </span>
              </li>
              <li>
                <em>Já gasto</em>
                <b>{formatEth(usdToEth(spentUsd, eth.price))} ETH</b>
                <span>{spentPct.toFixed(3)}% da fortuna</span>
              </li>
            </ul>
          </div>
        </section>

        <p className="catalog-kicker">
          {items.length} futilidades · do pão de queijo ao clube inglês · preços
          em ETH ao vivo
        </p>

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
                    alt=""
                    onError={(event) => {
                      event.currentTarget.style.opacity = '0'
                    }}
                  />
                  <span className="emoji">{item.emoji}</span>
                  {left !== null && (
                    <span className="stock">
                      {left === 0 ? 'Esgotado' : `${left} disponíveis`}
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
                      Vender
                    </button>
                    <div className="stepper">
                      <button
                        type="button"
                        disabled={qty === 0}
                        onClick={() => sell(item)}
                        aria-label={`Remover ${item.name}`}
                      >
                        −
                      </button>
                      <input
                        type="number"
                        min="0"
                        max={item.max ?? undefined}
                        value={qty}
                        onChange={(event) => setQty(item, event.target.value)}
                        aria-label={`Quantidade de ${item.name}`}
                      />
                      <button
                        type="button"
                        disabled={!canBuy}
                        onClick={() => buy(item)}
                        aria-label={`Adicionar ${item.name}`}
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
                      Comprar
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </section>

        <section className="receipt" id="recibo">
          <div className="receipt-head">
            <h2>Recibo</h2>
            <p>Tudo debitado da carteira ETH do Tenev.</p>
          </div>
          {purchased.length === 0 ? (
            <p className="empty">Nada ainda. Começa pela coxinha.</p>
          ) : (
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
                  <td>Total queimado</td>
                  <td />
                  <td>
                    {formatEth(usdToEth(spentUsd, eth.price))} ETH
                    <small>{formatUsd(spentUsd, true)}</small>
                  </td>
                </tr>
                <tr>
                  <td>Sobra</td>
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
          Cotação ETH via{' '}
          <a
            href="https://coinmarketcap.com/pt-br/currencies/ethereum/"
            target="_blank"
            rel="noreferrer"
          >
            CoinMarketCap
          </a>
          . Fortuna inicial de US$ 5,7 bilhões convertida em ETH em tempo real.
        </p>
        <p className="credit">
          Foto de Vladimir Tenev por Pierce Larick,{' '}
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
