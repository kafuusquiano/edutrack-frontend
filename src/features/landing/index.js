// API pública de la feature landing: lo único que pueden importar las demás features y app/.
// Lo que no está aquí es interno de la feature.

import { lazy } from 'react'

// La portada se descarga aparte: lleva GSAP y Lenis, que solo usa ella (así no pesan en el resto del sistema)
export const LandingPage = lazy(() => import('./pages/LandingPage'))
export { default as PaginaPublica } from './components/publico/PaginaPublica'
export { default as ContactoPage } from './pages/ContactoPage'
export { default as PrivacidadPage } from './pages/PrivacidadPage'
export { default as TerminosPage } from './pages/TerminosPage'
