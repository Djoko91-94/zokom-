import { useEffect } from 'react'
import { useIntlayer, useLocale } from 'react-intlayer'
import ConverterCard from './components/ConverterCard.jsx'
import Footer from './components/Footer.jsx'
import GuideGrid from './components/GuideGrid.jsx'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import SiteAnalysis from './components/SiteAnalysis.jsx'
import { getLanguage } from './currencies.js'
import { useYenly } from './hooks/useYenly.js'

export default function App() {
  const { locale } = useLocale()
  const appContent = useIntlayer('yenly-app')
  const navigationCopy = useIntlayer('navigation').copy
  const language = getLanguage(locale)
  const state = useYenly(locale)
  const showSiteAnalysis = import.meta.env.DEV && window.location.pathname === '/__internal/site-analysis'

  useEffect(() => {
    document.documentElement.lang = locale
    document.title = navigationCopy.pageTitle
    const description = document.querySelector('meta[name="description"]')
    if (description) description.content = navigationCopy.description
  }, [locale, navigationCopy.description, navigationCopy.pageTitle])

  useEffect(() => {
    if (window.self !== window.top) return undefined

    if ('serviceWorker' in navigator && import.meta.env.DEV) {
      const cleanDevelopmentWorker = async () => {
        try {
          const registrations = await navigator.serviceWorker.getRegistrations()
          const isYenlyWorker = (worker) => worker && new URL(worker.scriptURL).pathname === '/sw.js'
          const yenlyRegistrations = registrations.filter((registration) =>
            [registration.active, registration.waiting, registration.installing].some(isYenlyWorker),
          )
          const hadYenlyController = isYenlyWorker(navigator.serviceWorker.controller)
          const unregistered = await Promise.all(yenlyRegistrations.map((registration) => registration.unregister()))
          if (unregistered.some((success) => !success)) throw new Error('Could not unregister Yenly service worker.')

          const cacheNames = await caches.keys()
          await Promise.all(
            cacheNames
              .filter((cacheName) => cacheName.startsWith('yenly-shell-'))
              .map((cacheName) => caches.delete(cacheName)),
          )
          if (hadYenlyController) window.location.reload()
        } catch (error) {
          console.error('Yenly could not disable offline caching during development.', error)
        }
      }

      if (document.readyState === 'complete') cleanDevelopmentWorker()
      else window.addEventListener('load', cleanDevelopmentWorker, { once: true })
      return () => window.removeEventListener('load', cleanDevelopmentWorker)
    }

    if (!('serviceWorker' in navigator)) return undefined

    let hasActiveController = Boolean(navigator.serviceWorker.controller)
    let isReloadingForUpdate = false
    let registration
    let updateTimer
    const handleControllerChange = () => {
      if (hasActiveController && !isReloadingForUpdate) {
        isReloadingForUpdate = true
        window.location.reload()
        return
      }
      hasActiveController = true
    }
    const checkForUpdates = () => registration?.update()
      .catch((error) => console.warn('Yenly could not check for app updates.', error))
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') checkForUpdates()
    }
    const registerWorker = async () => {
      try {
        registration = await navigator.serviceWorker.register('/sw.js')
        checkForUpdates()
        updateTimer = window.setInterval(checkForUpdates, 60 * 60 * 1000)
        window.addEventListener('focus', checkForUpdates)
        document.addEventListener('visibilitychange', handleVisibilityChange)
      } catch (error) {
        console.error('Yenly could not register its offline app service.', error)
      }
    }

    navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange)
    if (document.readyState === 'complete') registerWorker()
    else window.addEventListener('load', registerWorker, { once: true })

    return () => {
      navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange)
      window.removeEventListener('load', registerWorker)
      window.removeEventListener('focus', checkForUpdates)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      if (updateTimer) window.clearInterval(updateTimer)
    }
  }, [])

  return (
    <div className="page-shell">
      <Header
        headerNote={appContent.headerNote}
        themePreference={state.themePreference}
        effectiveTheme={state.effectiveTheme}
        onToggleTheme={state.toggleTheme}
      />
      <main className="home-main">
        <Hero />
        <ConverterCard state={state} locale={language} title={appContent.converterTitle} />
        <GuideGrid />
        {showSiteAnalysis && <SiteAnalysis />}
        <Footer />
      </main>
    </div>
  )
}
