// src/features/landing/components/CTASection/CTASection.jsx
import { Link } from 'react-router-dom'
import './CTASection.css'

const CTASection = () => (
  <section className="cta-sec" aria-labelledby="cta-title">
    <div className="cta-sec__inner">
      <h2 className="cta-sec__title" id="cta-title">
        Empieza a gestionar tus prácticas hoy
      </h2>
      <p className="cta-sec__sub">
        Crea tu cuenta, elige tu rol y accede a todo el proceso desde un solo sistema.
      </p>
      <div className="cta-sec__actions">
        <Link to="/register" className="cta-sec__btn cta-sec__btn--primary">
          Crear cuenta gratuita
        </Link>
        <Link to="/login" className="cta-sec__btn cta-sec__btn--ghost">
          Iniciar sesión
        </Link>
      </div>
    </div>
  </section>
)

export default CTASection