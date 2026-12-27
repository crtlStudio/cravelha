import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Só no site: a app Android já traz os ficheiros e ficaria presa a uma versão antiga
if (import.meta.env.PROD && !window.Capacitor) navigator.serviceWorker?.register('/sw.js')
