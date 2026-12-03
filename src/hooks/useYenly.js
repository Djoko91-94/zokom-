import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useIntlayer } from 'react-intlayer'
import { currencies, formatAmount, formatCurrency, getLanguage, languageLocales, parseLocalizedNumber } from '../currencies.js'

const yenAlertPreferenceKey = 'yenly-yen-cfa-alert-enabled'
const yenAlertSnapshotKey = 'yenly-yen-cfa-alert-snapshot'
const refreshIntervalMs = 6 * 60 * 60 * 1000
const cfaCurrencies = ['XOF', 'XAF']

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    return value === null ? fallback : value
  } catch (error) {
    console.warn(`Yenly could not read ${key}.`, error)
    return fallback
  }
}

function initialTheme() {
  const savedTheme = readStorage('yenly-theme-mode', 'system')
  return ['light', 'dark', 'system'].includes(savedTheme) ? savedTheme : 'system'
}

function initialToCurrency() {
  const savedCurrency = readStorage('yenly-result-currency', 'EUR')
  return currencies.some(({ code }) => code === savedCurrency) ? savedCurrency : 'EUR'
}

function readRatesCache(base) {
  let stored
  try {
    stored = localStorage.getItem(`yenly-rates-${base}`)
  } catch (error) {
    console.warn('Yenly could not read saved exchange rates.', error)
    return null
  }
  if (!stored) return null

  try {
    const cachedData = JSON.parse(stored)
    const date = new Date(cachedData.updatedAt)
    const valid = cachedData.base === base
      && Number.isFinite(date.getTime())
      && currencies.every(({ code }) => Number.isFinite(cachedData.rates?.[code]) && cachedData.rates[code] > 0)
    if (valid) return { rates: cachedData.rates, date }
    localStorage.removeItem(`yenly-rates-${base}`)
  } catch (error) {
    console.warn('Yenly found invalid saved exchange rates.', error)
    try {
      localStorage.removeItem(`yenly-rates-${base}`)
    } catch (storageError) {
      console.warn('Yenly could not remove invalid saved exchange rates.', storageError)
    }
  }
  return null
}

export function useYenly(locale) {
  const copy = useIntlayer('converter').copy
  const language = getLanguage(locale)
  const numberLocale = languageLocales[language]
  const isAnalysisPreview = new URLSearchParams(window.location.search).has('_yenly_analysis')
  const requestedAmount = new URLSearchParams(window.location.search).get('amount')
  const [amount, setAmount] = useState(() => {
    if (requestedAmount !== null && Number.isFinite(Number(requestedAmount)) && Number(requestedAmount) >= 0) {
      return formatAmount(Number(requestedAmount), numberLocale)
    }
    return '10000'
  })
  const [resultAmount, setResultAmount] = useState('')
  const [fromCurrency, setFromCurrency] = useState('JPY')
  const [toCurrency, setToCurrency] = useState(initialToCurrency)
  const [activeSide, setActiveSide] = useState('from')
  const [rates, setRates] = useState(null)
  const [ratesBase, setRatesBase] = useState(null)
  const [ratesDate, setRatesDate] = useState(null)
  const [ratesError, setRatesError] = useState(null)
  const [ratesAreCached, setRatesAreCached] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [refreshRevision, setRefreshRevision] = useState(0)
  const [themePreference, setThemePreference] = useState(initialTheme)
  const [systemIsDark, setSystemIsDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)
  const [yenAlertEnabled, setYenAlertEnabled] = useState(() => readStorage(yenAlertPreferenceKey, 'false') === 'true')
  const [yenAlertStatus, setYenAlertStatus] = useState(null)
  const rateRequestId = useRef(0)
  const lastRateRequestAt = useRef(0)
  const previousLocale = useRef(numberLocale)

  const from = currencies.find((currency) => currency.code === fromCurrency)
  const to = currencies.find((currency) => currency.code === toCurrency)

  useEffect(() => {
    if (previousLocale.current === numberLocale) return
    const oldLocale = previousLocale.current
    previousLocale.current = numberLocale
    if (activeSide === 'from') {
      const value = parseLocalizedNumber(amount, oldLocale)
      if (Number.isFinite(value)) setAmount(formatAmount(value, numberLocale))
    } else {
      const value = parseLocalizedNumber(resultAmount, oldLocale, toCurrency)
      if (Number.isFinite(value)) setResultAmount(formatAmount(value, numberLocale))
    }
  }, [activeSide, amount, numberLocale, resultAmount, toCurrency])

  useEffect(() => {
    const preference = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = (event) => setSystemIsDark(event.matches)
    preference.addEventListener?.('change', handleChange)
    if (!preference.addEventListener) preference.addListener(handleChange)
    return () => {
      preference.removeEventListener?.('change', handleChange)
      if (!preference.removeEventListener) preference.removeListener(handleChange)
    }
  }, [])

  const effectiveTheme = themePreference === 'system'
    ? (systemIsDark ? 'dark' : 'light')
    : themePreference

  useEffect(() => {
    document.documentElement.dataset.themeMode = themePreference
    document.documentElement.dataset.theme = effectiveTheme
    const themeColor = document.querySelector('meta[name="theme-color"]')
    const appleStatus = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]')
    if (themeColor) themeColor.content = effectiveTheme === 'dark' ? '#0c1c2b' : '#fff8ef'
    if (appleStatus) appleStatus.content = effectiveTheme === 'dark' ? 'black-translucent' : 'default'
  }, [effectiveTheme, themePreference])

  const toggleTheme = useCallback(() => {
    const next = themePreference === 'system'
      ? (effectiveTheme === 'dark' ? 'light' : 'dark')
      : themePreference === 'light'
        ? 'dark'
        : 'system'
    setThemePreference(next)
    try {
      localStorage.setItem('yenly-theme-mode', next)
    } catch (error) {
      console.warn('Yenly could not save the theme preference.', error)
    }
  }, [effectiveTheme, themePreference])

  const loadRates = useCallback(() => setRefreshRevision((revision) => revision + 1), [])

  useEffect(() => {
    const requestedBase = fromCurrency
    if (isAnalysisPreview) {
      const cached = readRatesCache(requestedBase)
      setRates(cached?.rates || null)
      setRatesBase(cached ? requestedBase : null)
      setRatesDate(cached?.date || null)
      setRatesAreCached(Boolean(cached))
      setRatesError(cached ? null : 'Exchange rates are not requested in analysis previews.')
      setIsLoading(false)
      return undefined
    }

    const controller = new AbortController()
    const requestId = ++rateRequestId.current
    lastRateRequestAt.current = Date.now()
    const cached = readRatesCache(requestedBase)
    setRates(cached?.rates || null)
    setRatesBase(cached ? requestedBase : null)
    setRatesDate(cached?.date || null)
    setRatesAreCached(Boolean(cached))
    setRatesError(null)
    setIsLoading(true)

    async function fetchRates() {
      try {
        const response = await fetch(`https://open.er-api.com/v6/latest/${requestedBase}`, {
          signal: controller.signal,
        })
        if (!response.ok) throw new Error(`The exchange-rate service returned ${response.status}.`)
        const data = await response.json()
        if (data.result !== 'success' || data.base_code !== requestedBase || !data.rates || !data.time_last_update_utc) {
          throw new Error('The exchange-rate service returned an invalid response.')
        }
        if (!currencies.every(({ code }) => Number.isFinite(data.rates[code]) && data.rates[code] > 0)) {
          throw new Error('The exchange-rate service did not return all required currencies.')
        }
        if (requestId !== rateRequestId.current) return

        const date = new Date(data.time_last_update_utc)
        setRates(data.rates)
        setRatesBase(requestedBase)
        setRatesDate(date)
        setRatesAreCached(false)
        try {
          localStorage.setItem(`yenly-rates-${requestedBase}`, JSON.stringify({
            base: requestedBase,
            rates: data.rates,
            updatedAt: date.toISOString(),
          }))
        } catch (error) {
          console.warn('Yenly could not save exchange rates for offline use.', error)
        }
      } catch (error) {
        if (requestId !== rateRequestId.current || error.name === 'AbortError') return
        setRatesError(error.message)
        if (!cached) {
          setRates(null)
          setRatesBase(null)
          setRatesDate(null)
          setRatesAreCached(false)
        }
      } finally {
        if (requestId === rateRequestId.current) setIsLoading(false)
      }
    }

    fetchRates()
    return () => controller.abort()
  }, [fromCurrency, refreshRevision])

  const conversion = useMemo(() => {
    const enteredAmount = activeSide === 'from' ? amount : resultAmount
    const enteredCurrency = activeSide === 'from' ? null : toCurrency
    const value = parseLocalizedNumber(enteredAmount, numberLocale, enteredCurrency)
    let derivedAmount = ''
    let derivedResult = ''
    let rateLine = copy.rateLoading

    if (!Number.isFinite(value) || value < 0) {
      rateLine = copy.amountInvalid
    } else if (!rates || ratesBase !== fromCurrency || !Number.isFinite(rates[toCurrency])) {
      rateLine = ratesError ? copy.rateUnavailable : copy.rateLoading
    } else {
      const exchangeRate = rates[toCurrency]
      if (activeSide === 'from') {
        derivedAmount = amount
        derivedResult = formatCurrency(value * exchangeRate, numberLocale, toCurrency)
      } else {
        const sourceFractionDigits = new Intl.NumberFormat(numberLocale, {
          style: 'currency',
          currency: fromCurrency,
        }).resolvedOptions().maximumFractionDigits
        derivedAmount = formatAmount(value / exchangeRate, numberLocale, true, sourceFractionDigits)
        derivedResult = resultAmount
      }
      rateLine = `1 ${fromCurrency} = ${new Intl.NumberFormat(numberLocale, {
        maximumSignificantDigits: 6,
      }).format(exchangeRate)} ${toCurrency}`
    }

    return {
      amount: activeSide === 'from' ? amount : derivedAmount,
      result: activeSide === 'from' ? derivedResult : resultAmount,
      rateLine,
    }
  }, [activeSide, amount, copy.amountInvalid, copy.rateLoading, copy.rateUnavailable, fromCurrency, numberLocale, rates, ratesBase, ratesError, resultAmount, toCurrency])

  const rateStatus = useMemo(() => {
    if (!rates && ratesError) return copy.unavailable
    if (!rates) return copy.loading
    if (!ratesDate) return copy.loading
    const updatedAt = new Intl.DateTimeFormat(numberLocale, {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Europe/Paris',
    }).format(ratesDate)
    return `${ratesAreCached ? copy.cachedRates : copy.refreshed} · ${updatedAt}`
  }, [copy.cachedRates, copy.loading, copy.refreshed, copy.unavailable, numberLocale, rates, ratesAreCached, ratesDate, ratesError])

  const errorMessage = ratesError
    ? (rates ? copy.cachedError : copy.error).replace('{detail}', ratesError)
    : ''

  const saveAlertSnapshot = useCallback((rateData, date) => {
    const yenRate = rateData.JPY
    const cfaRates = Object.fromEntries(cfaCurrencies.map((code) => [code, rateData[code] / yenRate]))
    if (!Number.isFinite(yenRate) || yenRate <= 0
      || cfaCurrencies.some((code) => !Number.isFinite(cfaRates[code]) || cfaRates[code] <= 0)) return false
    try {
      localStorage.setItem(yenAlertSnapshotKey, JSON.stringify({
        updatedAt: date.toISOString(),
        rates: cfaRates,
      }))
      return true
    } catch (error) {
      console.warn('Yenly could not save the yen alert baseline.', error)
      return false
    }
  }, [])

  useEffect(() => {
    if (window.self !== window.top || !yenAlertEnabled || !rates || !ratesDate) return
    let snapshot
    try {
      snapshot = JSON.parse(localStorage.getItem(yenAlertSnapshotKey) || 'null')
    } catch (error) {
      console.warn('Yenly found an invalid yen alert baseline.', error)
    }

    const yenRate = rates.JPY
    const cfaRates = Object.fromEntries(cfaCurrencies.map((code) => [code, rates[code] / yenRate]))
    if (!Number.isFinite(yenRate) || yenRate <= 0
      || cfaCurrencies.some((code) => !Number.isFinite(cfaRates[code]) || cfaRates[code] <= 0)) return

    const previousDate = new Date(snapshot?.updatedAt)
    if (!snapshot?.rates || !Number.isFinite(previousDate.getTime())) {
      saveAlertSnapshot(rates, ratesDate)
      return
    }
    if (ratesDate <= previousDate) return

    const increasedCurrencies = cfaCurrencies.filter((code) =>
      Number.isFinite(snapshot.rates[code]) && cfaRates[code] > snapshot.rates[code],
    )
    if (increasedCurrencies.length && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      const formattedRates = increasedCurrencies
        .map((code) => `1 JPY = ${formatAmount(cfaRates[code], numberLocale, true, 4)} ${code}`)
        .join(' · ')
      try {
        new Notification(copy.alertNotificationTitle, {
          body: copy.alertNotificationBody.replace('{rates}', formattedRates),
          tag: 'yenly-jpy-cfa-increase',
        })
      } catch (error) {
        console.warn('Yenly could not display a yen alert notification.', error)
      }
    }
    saveAlertSnapshot(rates, ratesDate)
  }, [copy.alertNotificationBody, copy.alertNotificationTitle, numberLocale, rates, ratesDate, saveAlertSnapshot, yenAlertEnabled])

  const toggleYenAlert = useCallback(async () => {
    if (yenAlertEnabled) {
      try {
        localStorage.removeItem(yenAlertPreferenceKey)
        localStorage.removeItem(yenAlertSnapshotKey)
      } catch (error) {
        console.warn('Yenly could not disable the yen alert.', error)
        setYenAlertStatus(copy.alertStorageError)
        return
      }
      setYenAlertEnabled(false)
      setYenAlertStatus(copy.alertDisabledMessage)
      return
    }

    if (!window.isSecureContext || typeof Notification === 'undefined') {
      setYenAlertStatus(copy.alertUnsupported)
      return
    }

    let permission
    try {
      permission = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission()
    } catch (error) {
      console.warn('Yenly could not request notification permission.', error)
      setYenAlertStatus(copy.alertPermissionDenied)
      return
    }
    if (permission !== 'granted') {
      setYenAlertStatus(copy.alertPermissionDenied)
      return
    }

    try {
      localStorage.setItem(yenAlertPreferenceKey, 'true')
    } catch (error) {
      console.warn('Yenly could not save the yen alert preference.', error)
      setYenAlertStatus(copy.alertStorageError)
      return
    }
    setYenAlertEnabled(true)
    setYenAlertStatus(copy.alertEnabledMessage)
    if (rates && ratesDate && !saveAlertSnapshot(rates, ratesDate)) setYenAlertStatus(copy.alertStorageError)
  }, [copy.alertDisabledMessage, copy.alertEnabledMessage, copy.alertPermissionDenied, copy.alertStorageError, copy.alertUnsupported, rates, ratesDate, saveAlertSnapshot, yenAlertEnabled])

  const onAmountChange = useCallback((event) => {
    setActiveSide('from')
    setAmount(event.target.value)
  }, [])

  const onResultAmountChange = useCallback((event) => {
    setActiveSide('to')
    setResultAmount(event.target.value)
  }, [])

  const onFromCurrencyChange = useCallback((event) => {
    setFromCurrency(event.target.value)
  }, [])

  const onToCurrencyChange = useCallback((event) => {
    const currentValue = parseLocalizedNumber(resultAmount, numberLocale, toCurrency)
    if (activeSide === 'to' && Number.isFinite(currentValue) && currentValue >= 0) {
      setResultAmount(formatAmount(currentValue, numberLocale, false))
    }
    const nextCurrency = event.target.value
    setToCurrency(nextCurrency)
    try {
      localStorage.setItem('yenly-result-currency', nextCurrency)
    } catch (error) {
      console.warn('Yenly could not save the preferred result currency.', error)
    }
  }, [activeSide, numberLocale, resultAmount, toCurrency])

  const swapCurrencies = useCallback(() => {
    const enteredResult = parseLocalizedNumber(resultAmount, numberLocale, toCurrency)
    if (activeSide === 'to' && Number.isFinite(enteredResult) && enteredResult >= 0) {
      setResultAmount(formatAmount(enteredResult, numberLocale, false))
    }
    setFromCurrency(toCurrency)
    setToCurrency(fromCurrency)
    try {
      localStorage.setItem('yenly-result-currency', fromCurrency)
    } catch (error) {
      console.warn('Yenly could not save the preferred result currency.', error)
    }
  }, [activeSide, fromCurrency, numberLocale, resultAmount, toCurrency])

  const setQuickAmount = useCallback((value) => {
    setActiveSide('from')
    setAmount(String(value))
  }, [])

  const formatInput = useCallback((side, value) => {
    const currency = side === 'to' ? toCurrency : null
    const parsedValue = parseLocalizedNumber(value, numberLocale, currency)
    if (!Number.isFinite(parsedValue) || parsedValue < 0) return value
    return side === 'to'
      ? formatCurrency(parsedValue, numberLocale, toCurrency)
      : formatAmount(parsedValue, numberLocale)
  }, [numberLocale, toCurrency])

  const onAmountBlur = useCallback((event) => {
    setAmount(formatInput('from', event.target.value))
  }, [formatInput])

  const onResultAmountBlur = useCallback((event) => {
    setResultAmount(formatInput('to', event.target.value))
  }, [formatInput])

  const refreshRatesIfStale = useCallback(() => {
    if (!document.hidden && Date.now() - lastRateRequestAt.current >= refreshIntervalMs) loadRates()
  }, [loadRates])

  useEffect(() => {
    const timer = window.setInterval(refreshRatesIfStale, refreshIntervalMs)
    document.addEventListener('visibilitychange', refreshRatesIfStale)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', refreshRatesIfStale)
    }
  }, [refreshRatesIfStale])

  return {
    amount: conversion.amount,
    resultAmount: conversion.result,
    activeSide,
    fromCurrency,
    toCurrency,
    fromFlag: from.flag,
    toFlag: to.flag,
    fromName: from.names[language],
    toName: to.names[language],
    rateLine: conversion.rateLine,
    rateStatus,
    errorMessage,
    isLoading,
    yenAlertEnabled,
    yenAlertStatus: yenAlertStatus || (yenAlertEnabled
      ? typeof Notification === 'undefined' || Notification.permission !== 'granted'
        ? copy.alertPermissionDenied
        : copy.alertEnabledMessage
      : ''),
    themePreference,
    effectiveTheme,
    onAmountChange,
    onResultAmountChange,
    onAmountBlur,
    onResultAmountBlur,
    onFromCurrencyChange,
    onToCurrencyChange,
    swapCurrencies,
    setQuickAmount,
    formatInput,
    loadRates,
    toggleTheme,
    toggleYenAlert,
  }
}
