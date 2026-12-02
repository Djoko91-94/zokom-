import { useEffect, useRef, useState } from 'react'
import { useIntlayer, useLocale } from 'react-intlayer'

const languages = [
  { key: 'en', locale: 'en', label: 'English', code: 'EN' },
  { key: 'fr', locale: 'fr', label: 'Français', code: 'FR' },
  { key: 'ja', locale: 'ja', label: '日本語', code: 'JP' },
  { key: 'zh', locale: 'zh-CN', label: '中文', code: '中文' },
]

export default function Header({ headerNote, themePreference, effectiveTheme, onToggleTheme }) {
  const copy = useIntlayer('navigation').copy
  const { locale, setLocale } = useLocale()
  const [menuOpen, setMenuOpen] = useState(false)
  const [installPrompt, setInstallPrompt] = useState(null)
  const [canInstall, setCanInstall] = useState(false)
  const languageMenuRef = useRef(null)
  const languageButtonRefs = useRef([])
  const language = languages.find((item) => item.locale === locale) || languages[0]

  useEffect(() => {
    const handleInstallPrompt = (event) => {
      event.preventDefault()
      setInstallPrompt(event)
      setCanInstall(true)
    }
    const handleInstalled = () => {
      setInstallPrompt(null)
      setCanInstall(false)
    }
    const isIosDevice = /iPhone|iPad|iPod/.test(navigator.userAgent)
      || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

    window.addEventListener('beforeinstallprompt', handleInstallPrompt)
    window.addEventListener('appinstalled', handleInstalled)
    if (isIosDevice && !window.matchMedia('(display-mode: standalone)').matches) setCanInstall(true)
    return () => {
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt)
      window.removeEventListener('appinstalled', handleInstalled)
    }
  }, [])

  useEffect(() => {
    if (!menuOpen) return undefined
    const closeOnOutsideClick = (event) => {
      if (!languageMenuRef.current?.contains(event.target)) setMenuOpen(false)
    }
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        document.getElementById('language-menu-trigger')?.focus()
      }
    }
    document.addEventListener('click', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('click', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [menuOpen])

  const selectLanguage = (languageKey) => {
    const nextLocale = languageKey === 'zh' ? 'zh-CN' : languageKey
    try {
      localStorage.setItem('yenly-language', languageKey)
    } catch (error) {
      console.warn('Yenly could not save the selected language.', error)
    }
    setLocale(nextLocale)
    setMenuOpen(false)
  }

  const handleLanguageMenuKeyDown = (event, index) => {
    let nextIndex
    if (event.key === 'ArrowDown') nextIndex = (index + 1) % languages.length
    else if (event.key === 'ArrowUp') nextIndex = (index - 1 + languages.length) % languages.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = languages.length - 1
    if (nextIndex !== undefined) {
      event.preventDefault()
      languageButtonRefs.current[nextIndex]?.focus()
    }
  }

  const handleInstall = async () => {
    if (!installPrompt) {
      window.alert(copy.installHelp)
      return
    }
    await installPrompt.prompt()
    await installPrompt.userChoice
    setInstallPrompt(null)
    setCanInstall(false)
  }

  const themeLabel = themePreference === 'system'
    ? `${copy.themeCurrentSystem} (${effectiveTheme === 'dark' ? copy.themeCurrentDark : copy.themeCurrentLight})`
    : themePreference === 'dark' ? copy.themeCurrentDark : copy.themeCurrentLight

  return (
    <header className="topbar">
      <a className="brand" href="/" aria-label={copy.brand}>
        <span className="brand-mark" aria-hidden="true">¥</span>
        <span>yenly<span className="brand-dot">.</span></span>
      </a>
      <div className="topbar-note">
        <span className="live-dot" />
        <span>{headerNote}</span>
      </div>
      <div className="topbar-actions">
        <button className="install-button" type="button" onClick={handleInstall} hidden={!canInstall}>
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 3v12m0 0 4-4m-4 4-4-4M5 15v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>{copy.install}</span>
        </button>
        <button
          className="theme-toggle"
          type="button"
          onClick={onToggleTheme}
          aria-label={themeLabel}
          title={`${themeLabel} · ${copy.themeSystem}`}
        >
          <svg className="sun-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.7" />
            <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
          <svg className="moon-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M20.2 15.1A8.6 8.6 0 0 1 8.9 3.8 8.7 8.7 0 1 0 20.2 15.1Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <svg className="system-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="3" y="4" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.7" />
            <path d="M8 21h8m-4-4v4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        </button>
        <div className="language-menu" ref={languageMenuRef}>
          <button
            className="language-menu-trigger"
            id="language-menu-trigger"
            type="button"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-controls="language-menu-list"
            aria-label={`${copy.languages}: ${language.code}`}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span>{copy.languages}</span>
            <span className="language-current">{language.code}</span>
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <div
            className="language-menu-list"
            id="language-menu-list"
            role="menu"
            aria-labelledby="language-menu-trigger"
            hidden={!menuOpen}
          >
            {languages.map((item, index) => (
              <button
                key={item.key}
                ref={(element) => { languageButtonRefs.current[index] = element }}
                type="button"
                className={`language-button${item.locale === language.locale ? ' is-active' : ''}`}
                data-language={item.key}
                role="menuitemradio"
                aria-checked={item.locale === language.locale}
                onClick={() => selectLanguage(item.key)}
                onKeyDown={(event) => handleLanguageMenuKeyDown(event, index)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  )
}
