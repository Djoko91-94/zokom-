import copyOne from './guide-copy-one.js'
import copyTwo from './guide-copy-two.js'
import copyDirectory from './guide-copy-directory.js'

const translationsByPage = {
  ...copyOne,
  ...copyTwo,
  ...copyDirectory,
}

const supportedLanguages = ['en', 'fr', 'ja', 'zh']
const language = localStorage.getItem('yenly-language')
const currentLanguage = supportedLanguages.includes(language) ? language : 'en'
const languageCodes = { en: 'EN', fr: 'FR', ja: 'JP', zh: '中文' }
const htmlLanguages = { en: 'en', fr: 'fr', ja: 'ja', zh: 'zh-CN' }
const interfaceCopy = {
  en: { language: 'Language', guide: 'Japan guide', converter: 'Converter', home: 'Yenly, home' },
  fr: { language: 'Langue', guide: 'Guide Japon', converter: 'Convertisseur', home: 'Yenly, accueil' },
  ja: { language: '言語', guide: '日本ガイド', converter: '通貨換算', home: 'Yenly ホーム' },
  zh: { language: '语言', guide: '日本旅行指南', converter: '货币换算器', home: 'Yenly 首页' },
}
const commonAriaLabels = {
  en: {
    'Navigation principale': 'Main navigation',
    'Fil d’Ariane': 'Breadcrumb',
    'Thèmes du guide': 'Guide topics',
    'Catégories de l’annuaire': 'Directory categories',
    'Connexion ou création de compte': 'Sign in or create an account',
    'Actions ChargeSPOT': 'ChargeSPOT actions',
  },
  ja: {
    'Navigation principale': 'メインナビゲーション',
    'Fil d’Ariane': 'パンくずリスト',
    'Thèmes du guide': 'ガイドのテーマ',
    'Catégories de l’annuaire': 'ディレクトリのカテゴリ',
    'Connexion ou création de compte': 'ログインまたはアカウント作成',
    'Actions ChargeSPOT': 'ChargeSPOTの操作',
  },
  zh: {
    'Navigation principale': '主导航',
    'Fil d’Ariane': '面包屑导航',
    'Thèmes du guide': '指南主题',
    'Catégories de l’annuaire': '目录分类',
    'Connexion ou création de compte': '登录或创建账户',
    'Actions ChargeSPOT': 'ChargeSPOT 操作',
  },
}

function translateTextNodes(copy) {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  let node
  while ((node = walker.nextNode())) {
    const parent = node.parentElement
    if (!parent || parent.closest('script, style, svg, [hidden]')) continue
    const source = node.nodeValue.trim()
    if (!Object.prototype.hasOwnProperty.call(copy, source)) continue
    const leadingWhitespace = node.nodeValue.match(/^\s*/)[0]
    const trailingWhitespace = node.nodeValue.match(/\s*$/)[0]
    node.nodeValue = `${leadingWhitespace}${copy[source]}${trailingWhitespace}`
  }
}

function translateAttributes(copy) {
  const attributes = ['aria-label', 'placeholder', 'title']
  document.body.querySelectorAll('[aria-label], [placeholder], [title]').forEach((element) => {
    attributes.forEach((attribute) => {
      const source = element.getAttribute(attribute)
      const key = `@${attribute}:${source}`
      if (source && Object.prototype.hasOwnProperty.call(copy, key)) {
        element.setAttribute(attribute, copy[key])
      }
    })
  })
}

function observeDynamicContent(copy) {
  const observer = new MutationObserver(() => {
    translateTextNodes(copy)
    translateAttributes(copy)
  })
  observer.observe(document.body, {
    attributes: true,
    attributeFilter: ['hidden'],
    childList: true,
    characterData: true,
    subtree: true,
  })
}

function addLanguageMenu() {
  const nav = document.querySelector('.guide-nav')
  if (!nav) return

  const ui = interfaceCopy[currentLanguage]
  nav.children[0].textContent = ui.guide
  nav.children[1].textContent = ui.converter
  document.querySelector('.brand').setAttribute('aria-label', ui.home)

  const menu = document.createElement('div')
  menu.className = 'language-menu'
  menu.innerHTML = `
    <button id="guide-language-menu-trigger" class="language-menu-trigger" type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="guide-language-menu">
      <span>${ui.language}</span>
      <span class="language-current">${languageCodes[currentLanguage]}</span>
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 6 4 4 4-4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </button>
    <div id="guide-language-menu" class="language-menu-list" role="menu" aria-label="${ui.language}" aria-labelledby="guide-language-menu-trigger" hidden>
      <button type="button" class="language-button" data-language="en" role="menuitemradio">English</button>
      <button type="button" class="language-button" data-language="fr" role="menuitemradio">Français</button>
      <button type="button" class="language-button" data-language="ja" role="menuitemradio">日本語</button>
      <button type="button" class="language-button" data-language="zh" role="menuitemradio">中文</button>
    </div>
  `
  nav.after(menu)

  const trigger = menu.querySelector('.language-menu-trigger')
  const list = menu.querySelector('.language-menu-list')
  const options = [...menu.querySelectorAll('[data-language]')]
  const activeOption = options.find((option) => option.dataset.language === currentLanguage)
  activeOption.classList.add('is-active')
  options.forEach((option) => option.setAttribute('aria-checked', String(option === activeOption)))

  function closeMenu(returnFocus = false) {
    list.hidden = true
    trigger.setAttribute('aria-expanded', 'false')
    if (returnFocus) trigger.focus()
  }

  trigger.setAttribute('aria-label', `${ui.language}: ${languageCodes[currentLanguage]}`)
  trigger.addEventListener('click', () => {
    const isOpening = list.hidden
    list.hidden = !isOpening
    trigger.setAttribute('aria-expanded', String(isOpening))
    if (isOpening) activeOption.focus()
  })

  options.forEach((option, index) => {
    option.addEventListener('click', () => {
      localStorage.setItem('yenly-language', option.dataset.language)
      window.location.reload()
    })
    option.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeMenu(true)
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        const direction = event.key === 'ArrowDown' ? 1 : -1
        options[(index + direction + options.length) % options.length].focus()
      } else if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault()
        options[event.key === 'Home' ? 0 : options.length - 1].focus()
      }
    })
  })

  menu.addEventListener('focusout', (event) => {
    if (!menu.contains(event.relatedTarget)) closeMenu()
  })
  document.addEventListener('click', (event) => {
    if (!menu.contains(event.target)) closeMenu()
  })
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !list.hidden) closeMenu(true)
  })
}

document.documentElement.lang = htmlLanguages[currentLanguage]
const pageCopy = translationsByPage[window.location.pathname]?.[currentLanguage]
if (pageCopy) {
  translateTextNodes(pageCopy)
  translateAttributes(pageCopy)
  if (pageCopy['@title']) document.title = pageCopy['@title']
  const description = document.querySelector('meta[name="description"]')
  if (pageCopy['@description'] && description) description.content = pageCopy['@description']
  const openGraphTitle = document.querySelector('meta[property="og:title"]')
  if (pageCopy['@og:title'] && openGraphTitle) openGraphTitle.content = pageCopy['@og:title']
  const openGraphDescription = document.querySelector('meta[property="og:description"]')
  if (pageCopy['@og:description'] && openGraphDescription) openGraphDescription.content = pageCopy['@og:description']
  document.querySelectorAll('[aria-label]').forEach((element) => {
    const translatedLabel = commonAriaLabels[currentLanguage]?.[element.getAttribute('aria-label')]
    if (translatedLabel) element.setAttribute('aria-label', translatedLabel)
  })
}

addLanguageMenu()
if (pageCopy) observeDynamicContent(pageCopy)
