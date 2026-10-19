// src/main.jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { GoogleOAuthProvider } from '@react-oauth/google'
import App from './app/App'
import geistLatin from '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?url'

// Precarga de Geist (subconjunto latino): sin esto el primer pintado usa la fuente del sistema y los títulos
// cambian de peso al llegar Geist. El nombre del archivo lleva hash de Vite, por eso se inserta desde aquí.
const precarga = Object.assign(document.createElement('link'), { rel: 'preload', as: 'font', type: 'font/woff2', href: geistLatin, crossOrigin: 'anonymous' })
document.head.appendChild(precarga)

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <App />
    </GoogleOAuthProvider>
  </StrictMode>
)