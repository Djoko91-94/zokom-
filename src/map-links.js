const mapLinks = document.querySelectorAll('[data-map-query]')
const isAppleDevice = /iPhone|iPad|iPod/i.test(navigator.userAgent)
  || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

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
})
