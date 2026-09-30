// src/features/landing/components/EduBotSection/EduBotSection.jsx
//
// ── CÓMO AGREGAR LA FOTO ─────────────────────────────────────────────────
// 1. Genera la imagen con el prompt entregado (ChatGPT / DALL-E)
// 2. Guárdala en: src/assets/images/landing/edubot/edubot-estudiante.webp
// 3. Descomenta el import de abajo
// ─────────────────────────────────────────────────────────────────────────
import { Link } from 'react-router-dom'
import './EduBotSection.css'

// import imgEduBot from '../../../../assets/images/landing/edubot/edubot-estudiante.webp'

const CAPS = [
  'Consulta el estado de tus solicitudes por chat',
  'Revisa las horas acumuladas en tu práctica actual',
  'Accede a tus documentos y últimos movimientos',
  'Registra horas mediante conversación natural',
]

const EduBotSection = () => (
  <section className="edubot-sec" aria-labelledby="edubot-title">
    <div className="et-inner edubot-sec__inner">

      {/* Foto de persona real */}
      <div className="edubot-sec__visual">
        {/* imgEduBot ? (
          <img
            src={imgEduBot}
            alt="Estudiante universitario interactuando con EduBot en su laptop"
            className="edubot-sec__img"
            loading="lazy"
          />
        ) : ( */}
        <div className="edubot-sec__img-placeholder" aria-hidden="true">
          <span>Foto: Estudiante usando EduBot en laptop</span>
          <small>Genera con el prompt entregado y reemplaza aquí</small>
        </div>
        {/* ) */}
      </div>

      {/* Contenido */}
      <div className="edubot-sec__content">
        <span className="edubot-sec__badge">Solo para estudiantes</span>

        <h2 className="et-section-title edubot-sec__title" id="edubot-title">
          EduBot, tu asistente<br />de prácticas con IA
        </h2>
        <p className="edubot-sec__desc">
          EduBot usa inteligencia artificial para responder tus consultas sobre el proceso
          de práctica mediante conversación natural, sin necesidad de navegar entre menús.
        </p>

        <ul className="edubot-sec__caps" aria-label="Capacidades de EduBot">
          {CAPS.map(c => (
            <li key={c} className="edubot-sec__cap">
              <span className="edubot-sec__cap-marker" aria-hidden="true" />
              {c}
            </li>
          ))}
        </ul>

        <Link to="/register" className="et-btn et-btn--primary edubot-sec__cta">
          Acceder a EduBot
        </Link>
      </div>
    </div>
  </section>
)

export default EduBotSection