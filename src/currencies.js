export const currencies = [
  { code: 'JPY', names: { fr: 'Yen japonais', en: 'Japanese yen', ja: '日本円', 'zh-CN': '日元' }, flag: '🇯🇵' },
  { code: 'EUR', names: { fr: 'Euro', en: 'Euro', ja: 'ユーロ', 'zh-CN': '欧元' }, flag: '🇪🇺' },
  { code: 'USD', names: { fr: 'Dollar américain', en: 'US dollar', ja: '米ドル', 'zh-CN': '美元' }, flag: '🇺🇸' },
  { code: 'GBP', names: { fr: 'Livre sterling', en: 'British pound', ja: '英ポンド', 'zh-CN': '英镑' }, flag: '🇬🇧' },
  { code: 'CHF', names: { fr: 'Franc suisse', en: 'Swiss franc', ja: 'スイスフラン', 'zh-CN': '瑞士法郎' }, flag: '🇨🇭' },
  { code: 'CAD', names: { fr: 'Dollar canadien', en: 'Canadian dollar', ja: 'カナダドル', 'zh-CN': '加拿大元' }, flag: '🇨🇦' },
  { code: 'AUD', names: { fr: 'Dollar australien', en: 'Australian dollar', ja: '豪ドル', 'zh-CN': '澳大利亚元' }, flag: '🇦🇺' },
  { code: 'CNY', names: { fr: 'Yuan chinois', en: 'Chinese yuan', ja: '人民元', 'zh-CN': '人民币' }, flag: '🇨🇳' },
  { code: 'XOF', names: { fr: 'Franc CFA d’Afrique de l’Ouest', en: 'West African CFA franc', ja: '西アフリカCFAフラン', 'zh-CN': '西非法郎' }, flag: '🌍' },
  { code: 'XAF', names: { fr: 'Franc CFA d’Afrique centrale', en: 'Central African CFA franc', ja: '中部アフリカCFAフラン', 'zh-CN': '中非法郎' }, flag: '🌍' },
]

export const languageLocales = {
  en: 'en-GB',
  fr: 'fr-FR',
  ja: 'ja-JP',
  'zh-CN': 'zh-CN',
}

export function getLanguage(locale) {
  return locale === 'fr' || locale === 'ja' || locale === 'zh-CN' ? locale : 'en'
}

export function parseLocalizedNumber(value, locale, currency = null) {
  const trimmedValue = value.trim()
  if (!trimmedValue) return Number.NaN

  const formatter = new Intl.NumberFormat(locale)
  const parts = formatter.formatToParts(12345.6)
  const group = parts.find((part) => part.type === 'group')?.value
  const decimal = parts.find((part) => part.type === 'decimal')?.value || '.'
  let normalized = trimmedValue.replace(/[\s\u00a0\u202f\u2009']/g, '')

  if (currency) {
    const currencySymbol = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
    }).formatToParts(0).find((part) => part.type === 'currency')?.value
    if (currencySymbol) normalized = normalized.split(currencySymbol).join('')
  }
  if (group && group !== decimal) normalized = normalized.split(group).join('')
  if (decimal !== '.' && normalized.includes(decimal)) normalized = normalized.replace(decimal, '.')
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(normalized)) return Number.NaN
  return Number(normalized)
}

export function formatAmount(value, locale, useGrouping = true, maximumFractionDigits = 6) {
  return new Intl.NumberFormat(locale, {
    useGrouping,
    maximumFractionDigits,
  }).format(value)
}

export function formatCurrency(value, locale, currency) {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(value)
}
