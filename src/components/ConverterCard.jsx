import { useIntlayer } from 'react-intlayer'
import { currencies, formatAmount } from '../currencies.js'

export default function ConverterCard({ state, locale, title }) {
  const copy = useIntlayer('converter').copy

  return (
    <section className="converter-section" id="convertisseur" aria-labelledby="converter-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow"><span className="eyebrow-line" /> <span>{copy.eyebrow}</span></p>
          <h2 id="converter-title">{title}</h2>
        </div>
        <div className="update-chip"><span className="live-dot" /><span>{state.rateStatus}</span></div>
      </div>

      <div className="converter-card">
        <div className="conversion-fields">
          <div className="currency-field">
            <label htmlFor="amount">{copy.sending}</label>
            <div className="amount-row">
              <input
                id="amount"
                type="text"
                value={state.amount}
                onChange={state.onAmountChange}
                onBlur={state.onAmountBlur}
                inputMode="decimal"
                enterKeyHint="done"
                autoCapitalize="off"
                autoComplete="off"
                spellCheck={false}
                aria-label={copy.amountAccessible}
              />
              <span className="currency-flag" aria-hidden="true">{state.fromFlag}</span>
              <select
                value={state.fromCurrency}
                onChange={state.onFromCurrencyChange}
                aria-label={copy.fromCurrency}
              >
                {currencies.map(({ code, names }) => (
                  <option key={code} value={code}>{code} — {names[locale]}</option>
                ))}
              </select>
            </div>
            <p className="field-hint">{state.fromName}</p>
          </div>

          <button
            className="swap-button"
            type="button"
            onClick={state.swapCurrencies}
            aria-label={copy.swap}
            title={copy.swap}
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M7 7h12m0 0-3-3m3 3-3 3M17 17H5m0 0 3 3m-3-3 3-3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <div className="currency-field result-field">
            <label htmlFor="result">{copy.receiving}</label>
            <div className="amount-row">
              <input
                id="result"
                type="text"
                value={state.resultAmount}
                onChange={state.onResultAmountChange}
                onBlur={state.onResultAmountBlur}
                inputMode="decimal"
                placeholder="—"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                aria-label={copy.receivedAmountAccessible}
              />
              <span className="currency-flag" aria-hidden="true">{state.toFlag}</span>
              <select
                value={state.toCurrency}
                onChange={state.onToCurrencyChange}
                aria-label={copy.toCurrency}
              >
                {currencies.map(({ code, names }) => (
                  <option key={code} value={code}>{code} — {names[locale]}</option>
                ))}
              </select>
            </div>
            <p className="field-hint">{state.toName}</p>
          </div>
        </div>

        <div className="converter-divider" />
        <div className="converter-bottom">
          <div className="rate-line"><span className="rate-icon" aria-hidden="true">↗</span><span>{state.rateLine}</span></div>
          <div className="converter-actions">
            <button className="refresh-button" type="button" onClick={state.loadRates} disabled={state.isLoading}>
              <span aria-hidden="true">↻</span> <span>{copy.update}</span>
            </button>
            <button
              className="alert-toggle"
              type="button"
              onClick={state.toggleYenAlert}
              aria-pressed={state.yenAlertEnabled}
            >
              {state.yenAlertEnabled ? copy.alertDisable : copy.alertEnable}
            </button>
          </div>
        </div>
        <p className="alert-status" role="status" aria-live="polite">{state.yenAlertStatus}</p>
        {state.errorMessage && <p className="error-message" role="alert">{state.errorMessage}</p>}
      </div>

      <div className="quick-amounts" aria-label={copy.quickAmounts}>
        <span>{copy.tryWith}</span>
        {[10000, 50000, 100000].map((value) => (
          <button key={value} type="button" onClick={() => state.setQuickAmount(value)}>
            {locale === 'fr' ? `${formatAmount(value, locale)} ¥` : `¥${formatAmount(value, locale)}`}
          </button>
        ))}
      </div>
    </section>
  )
}
