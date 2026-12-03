import { useEffect, useRef } from 'react'
import { useIntlayer, useLocale } from 'react-intlayer'
import guideIndex from './templates/index.html?raw'
import halalGuide from './templates/restaurants-halal-tokyo.html?raw'
import moneyGuide from './templates/change-yens-shibuya.html?raw'
import chargeSpotGuide from './templates/chargespot-konbini.html?raw'
import basicsGuide from './templates/premiers-reflexes-japon.html?raw'
import phrasesGuide from './templates/phrases-japon-voyage.html?raw'
import { renderGuideHtml } from './renderGuideHtml.jsx'

const guideTemplates = {
  '/guide/': guideIndex,
  '/guide/restaurants-halal-tokyo.html': halalGuide,
  '/guide/change-yens-shibuya.html': moneyGuide,
  '/guide/chargespot-konbini.html': chargeSpotGuide,
  '/guide/premiers-reflexes-japon.html': basicsGuide,
  '/guide/phrases-japon-voyage.html': phrasesGuide,
}

function translateDynamicNode(node, pageCopy, commonAria, sources) {
  if (node.nodeType === Node.TEXT_NODE) {
    const original = sources.text.get(node) || node.nodeValue.trim()
    if (!Object.prototype.hasOwnProperty.call(pageCopy, original)) return
    sources.text.set(node, original)
    const leadingWhitespace = node.nodeValue.match(/^\s*/)[0]
    const trailingWhitespace = node.nodeValue.match(/\s*$/)[0]
    const translated = `${leadingWhitespace}${pageCopy[original]}${trailingWhitespace}`
    if (node.nodeValue !== translated) node.nodeValue = translated
    return
  }

  if (node.nodeType !== Node.ELEMENT_NODE) return
  const attributeSources = sources.attributes.get(node) || new Map()
  for (const attribute of ['aria-label', 'placeholder', 'title']) {
    if (!node.hasAttribute(attribute)) continue
    const original = attributeSources.get(attribute) || node.getAttribute(attribute)
    const key = `@${attribute}:${original}`
    const translated = pageCopy[key] || commonAria[original]
    if (!translated) continue
    attributeSources.set(attribute, original)
    if (node.getAttribute(attribute) !== translated) node.setAttribute(attribute, translated)
  }
  sources.attributes.set(node, attributeSources)
  node.childNodes.forEach((child) => translateDynamicNode(child, pageCopy, commonAria, sources))
}

export default function GuideApp() {
  const { locale } = useLocale()
  const content = useIntlayer('guide-pages')
  const currentPath = window.location.pathname
  const pagePath = currentPath === '/guide'
    || currentPath === '/guide/index.html'
    ? '/guide/'
    : currentPath
  const pageCopy = content.pages[pagePath]
  const template = guideTemplates[pagePath]
  const dynamicSources = useRef({ text: new WeakMap(), attributes: new WeakMap() })
  const isDirectory = pagePath === '/guide/'

  if (!template || !pageCopy) {
    throw new Error(`Yenly could not find guide content for "${pagePath}".`)
  }

  useEffect(() => {
    const languageKey = locale === 'zh-CN' ? 'zh' : locale
    try {
      localStorage.setItem('yenly-language', languageKey)
    } catch (error) {
      console.warn('Yenly could not save the selected language.', error)
    }

    document.documentElement.lang = locale
    if (pageCopy['@title']) document.title = pageCopy['@title']
    const metadata = [
      ['meta[name="description"]', '@description', 'content'],
      ['meta[property="og:title"]', '@og:title', 'content'],
      ['meta[property="og:description"]', '@og:description', 'content'],
    ]
    metadata.forEach(([selector, key, attribute]) => {
      const element = document.querySelector(selector)
      if (pageCopy[key] && element) element.setAttribute(attribute, pageCopy[key])
    })
  }, [locale, pageCopy])

  useEffect(() => {
    if (!isDirectory || new URLSearchParams(window.location.search).has('_yenly_analysis')) return undefined

    let cancelled = false
    import('../reviews.js').catch((error) => {
      if (!cancelled) console.error('Yenly could not initialize the guide directory.', error)
    })
    return () => { cancelled = true }
  }, [isDirectory])

  useEffect(() => {
    if (!isDirectory) return undefined
    const targets = [
      document.getElementById('review-app'),
      document.getElementById('review-setup-message'),
    ].filter(Boolean)
    if (targets.length === 0) return undefined

    const translate = (target) => {
      translateDynamicNode(target, pageCopy, content.commonAria, dynamicSources.current)
    }
    targets.forEach(translate)

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes') translate(mutation.target)
        else if (mutation.type === 'characterData') translate(mutation.target)
        else mutation.addedNodes.forEach((node) => translateDynamicNode(
          node,
          pageCopy,
          content.commonAria,
          dynamicSources.current,
        ))
      })
    })
    targets.forEach((target) => observer.observe(target, {
      attributes: true,
      attributeFilter: ['aria-label', 'hidden', 'placeholder', 'title'],
      childList: true,
      characterData: true,
      subtree: true,
    }))
    return () => observer.disconnect()
  }, [content.commonAria, isDirectory, pageCopy])

  return renderGuideHtml(template, pageCopy, content.commonAria, content.ui)
}
