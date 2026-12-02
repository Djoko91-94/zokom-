import { createRoot } from 'react-dom/client'
import { IntlayerProvider } from 'react-intlayer'
import App from './App.jsx'
import './style.css'

function getInitialLocale() {
  try {
    const language = localStorage.getItem('yenly-language')
    if (language === 'fr' || language === 'ja') return language
    if (language === 'zh' || language === 'zh-CN') return 'zh-CN'
    return 'en'
  } catch (error) {
    console.warn('Yenly could not read the saved language.', error)
    return 'en'
  }
}

const rootElement = document.getElementById('app')
if (!rootElement) throw new Error('Yenly could not find the React root element.')

createRoot(rootElement).render(
  <IntlayerProvider locale={getInitialLocale()}>
    <App />
  </IntlayerProvider>,
)
