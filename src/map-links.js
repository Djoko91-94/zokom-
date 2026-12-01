const mapLinks = document.querySelectorAll('[data-map-query]')
const isAppleDevice = /iPhone|iPad|iPod/i.test(navigator.userAgent)
  || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
const language = localStorage.getItem('yenly-language')
  || (document.documentElement.lang === 'fr' ? 'fr' : 'en')
const mapAppNames = {
  fr: isAppleDevice ? 'Apple Plans' : 'Google Maps',
  en: isAppleDevice ? 'Apple Maps' : 'Google Maps',
  ja: isAppleDevice ? 'Appleマップ' : 'Google マップ',
  zh: isAppleDevice ? 'Apple 地图' : 'Google 地图',
}

mapLinks.forEach((link) => {
  const query = link.dataset.mapQuery?.trim()
  if (!query) {
    console.warn('Yenly found a map link without a search query.', link)
    return
  }

  const encodedQuery = encodeURIComponent(query)
  link.href = isAppleDevice
    ? `https://maps.apple.com/?q=${encodedQuery}`
    : `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`
  const mapCta = link.querySelector('[data-map-cta]')
  if (mapCta) {
    const appName = mapAppNames[language] || mapAppNames.en
    mapCta.textContent = language === 'ja'
      ? `${appName}で開く`
      : language === 'zh'
        ? `${appName}中打开`
        : language === 'fr'
          ? `Ouvrir dans ${appName}`
          : `Open in ${appName}`
    link.setAttribute('aria-label', `${mapCta.textContent}: ${link.querySelector('strong')?.textContent.trim() || query}`)
  }
})
