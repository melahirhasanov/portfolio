import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

// Şrift faylı səhifənin görünməsini bloklamır: hazır olanda tətbiq olunur
const fontLink = document.getElementById('font-css') as HTMLLinkElement | null
if (fontLink) {
  const css = document.createElement('link')
  css.rel = 'stylesheet'
  css.href = fontLink.href
  document.head.appendChild(css)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
