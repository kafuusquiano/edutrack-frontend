// src/features/landing/pages/LandingPage.jsx
//
// Orquestador de la experiencia pública.
// Re-exporta LandingNavbar y LandingFooter para que PrivacidadPage,
// TerminosPage y ContactoPage puedan importarlos sin cambiar sus rutas.
//
// NO importa nada de components/layout/ (Navbar, Sidebar, Footer, MainLayout).
//
import '../../../shared/styles/landing-tokens.css'

import LandingNavbar   from '../components/LandingNavbar/LandingNavbar'
import LandingFooter   from '../components/LandingFooter/LandingFooter'
import HeroCarousel    from '../components/HeroCarousel/HeroCarousel'
import HowItWorks      from '../components/HowItWorks/HowItWorks'
import RoleSection     from '../components/RoleSection/RoleSection'
import FeaturesSection from '../components/FeaturesSection/FeaturesSection'
import EduBotSection   from '../components/EduBotSection/EduBotSection'
import CTASection      from '../components/CTASection/CTASection'

export { LandingNavbar, LandingFooter }

const LandingPage = () => (
  <div className="et-landing">
    <LandingNavbar />
    <main id="main-content">
      {/* El carrusel ocupa el 100% del ancho — está antes del nav scroll */}
      <HeroCarousel />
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