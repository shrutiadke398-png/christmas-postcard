import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/alice/latin-400.css'
import '@fontsource/berkshire-swash/latin-400.css'
import './styles.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
