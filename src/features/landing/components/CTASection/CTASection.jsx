// src/features/landing/components/CTASection/CTASection.jsx
import { Link } from 'react-router-dom'
import './CTASection.css'

const CTASection = () => (
  <section className="cta-sec" aria-labelledby="cta-title">
    <div className="et-inner cta-sec__inner">
      <h2 className="cta-sec__title" id="cta-title">
        Empieza a gestionar tus prácticas hoy
      </h2>
      <p className="cta-sec__sub">
        Crea tu cuenta con el código de tu institución y lleva todo el proceso, de la postulación a la constancia, en un solo sistema.
      </p>
      <div className="cta-sec__actions">
        <Link to="/register" className="et-btn et-btn--primary">Crear cuenta gratuita</Link>
        <Link to="/login"    className="et-btn et-btn--ghost-dark">Iniciar sesión</Link>
      </div>
    </div>
  </section>
)

export default CTASection