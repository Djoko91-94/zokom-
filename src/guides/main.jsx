import { createRoot } from 'react-dom/client'
import { IntlayerProvider } from 'react-intlayer'
import GuideApp from './GuideApp.jsx'
import { getInitialLocale } from './locale.js'

const rootElement = document.getElementById('app')
if (!rootElement) throw new Error('Yenly could not find the React guide root element.')

createRoot(rootElement).render(
  <IntlayerProvider locale={getInitialLocale()}>
    <GuideApp />
  </IntlayerProvider>,
)
