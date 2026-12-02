import { useEffect, useRef, useState } from 'react'
import { useIntlayer, useLocale } from 'react-intlayer'

const languages = [
  { key: 'en', locale: 'en', label: 'English', code: 'EN' },
  { key: 'fr', locale: 'fr', label: 'Français', code: 'FR' },
  { key: 'ja', locale: 'ja', label: '日本語', code: 'JP' },
  { key: 'zh', locale: 'zh-CN', label: '中文', code: '中文' },
]

export default function GuideLanguageMenu() {
  const { ui } = useIntlayer('guide-pages')
  const { locale, setLocale } = useLocale()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)
  const optionRefs = useRef([])
  const activeLanguage = languages.find((language) => language.locale === locale) || languages[0]

  useEffect(() => {
    if (!menuOpen) return undefined

    const closeOnOutsideClick = (event) => {
      if (!menuRef.current?.contains(event.target)) setMenuOpen(false)
    }
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        document.getElementById('guide-language-menu-trigger')?.focus()
      }
    }

    document.addEventListener('click', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    optionRefs.current[languages.findIndex((language) => language.locale === locale)]?.focus()

    return () => {
      document.removeEventListener('click', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [menuOpen, locale])

  const selectLanguage = (language) => {
    setLocale(language.locale)
    setMenuOpen(false)
  }

  const handleOptionKeyDown = (event, index) => {
    let nextIndex
    if (event.key === 'ArrowDown') nextIndex = (index + 1) % languages.length
    else if (event.key === 'ArrowUp') nextIndex = (index - 1 + languages.length) % languages.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = languages.length - 1

    if (nextIndex !== undefined) {
      event.preventDefault()
      optionRefs.current[nextIndex]?.focus()
    }
  }

  return (
    <div
      className="language-menu"
      ref={menuRef}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false)
      }}
    >
      <button
        className="language-menu-trigger"
        id="guide-language-menu-trigger"
        type="button"
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-controls="guide-language-menu"
        aria-label={`${ui.language}: ${activeLanguage.code}`}
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span>{ui.language}</span>
        <span className="language-current">{activeLanguage.code}</span>
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div
        className="language-menu-list"
        id="guide-language-menu"
        role="menu"
        aria-label={ui.language}
        aria-labelledby="guide-language-menu-trigger"
        hidden={!menuOpen}
      >
        {languages.map((language, index) => (
          <button
            key={language.key}
            ref={(element) => { optionRefs.current[index] = element }}
            type="button"
            className={`language-button${language.locale === activeLanguage.locale ? ' is-active' : ''}`}
            data-language={language.key}
            role="menuitemradio"
            aria-checked={language.locale === activeLanguage.locale}
            onClick={() => selectLanguage(language)}
            onKeyDown={(event) => handleOptionKeyDown(event, index)}
          >
            {language.label}
          </button>
        ))}
      </div>
    </div>
  )
}
