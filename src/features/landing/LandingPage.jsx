// src/features/landing/LandingPage.jsx
//
// ARQUITECTURA:
//   - Importa componentes exclusivos de la landing desde ./components/
//   - LandingNavbar y LandingFooter se re-exportan para que
//     PrivacidadPage, TerminosPage y ContactoPage puedan importarlos
//     sin cambiar sus rutas de importación.
//   - NO usa componentes de components/layout/ (Navbar, Footer, Sidebar, MainLayout)
//   - NO tiene imágenes externas (Unsplash, etc.)
//   - Todos los tokens viven en landing-tokens.css con prefijo --ln-
//
import './landing-tokens.css'

import LandingNavbar   from './components/LandingNavbar/LandingNavbar'
import LandingFooter   from './components/LandingFooter/LandingFooter'
import HeroSection     from './components/HeroSection/HeroSection'
import HowItWorks      from './components/HowItWorks/HowItWorks'
import RoleSection     from './components/RoleSection/RoleSection'
import FeaturesSection from './components/FeaturesSection/FeaturesSection'
import EduBotSection   from './components/EduBotSection/EduBotSection'
import CTASection      from './components/CTASection/CTASection'

// Re-exportamos LandingNavbar y LandingFooter para que las páginas legales
// (PrivacidadPage, TerminosPage, ContactoPage) puedan seguir importándolos
// desde '../LandingPage' sin necesidad de modificar sus imports.
export { LandingNavbar, LandingFooter }

const LandingPage = () => (
  <div className="landing-root">
    <LandingNavbar />
    <main id="main-content">
      <HeroSection />
      <HowItWorks />
      <RoleSection />
      <FeaturesSection />
      <EduBotSection />
      <CTASection />
    </main>
    <LandingFooter />
  </div>
)

export default LandingPage