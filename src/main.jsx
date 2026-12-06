import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Шрифт Cormorant Garamond (самохостинг через npm, підтримує кирилицю)
import '@fontsource/cormorant-garamond/300.css'
import '@fontsource/cormorant-garamond/400.css'
import '@fontsource/cormorant-garamond/400-italic.css'
import '@fontsource/cormorant-garamond/500.css'
import '@fontsource/cormorant-garamond/600.css'
// Каліграфічний шрифт для імен (латиниця + кирилиця, браузер вантажить лише потрібну частину)
import '@fontsource/great-vibes/400.css'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)