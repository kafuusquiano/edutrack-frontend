// src/features/landing/components/EduBotSection/EduBotSection.jsx
// Referencia al asistente IA existente en features/asistente/ y components/chat/ChatWidget
// NO duplica ChatWidget ni crea otro chatbot
import { Link } from 'react-router-dom'
import './EduBotSection.css'

const capabilities = [
  'Consulta el estado de tus solicitudes por chat',
  'Revisa las horas acumuladas en tu práctica',
  'Accede a tus documentos y últimos movimientos',
  'Registra horas mediante conversación natural',
]

const EduBotSection = () => (
  <section className="edubot-sec" aria-labelledby="edubot-title">
    <div className="edubot-sec__inner">

      {/* Ilustración del chat — HTML/CSS, sin imágenes externas */}
      <div className="edubot-sec__visual" aria-hidden="true">
        <div className="edubot-mock">
          <div className="edubot-mock__header">
            <div className="edubot-mock__avatar">ET</div>
            <div>
              <p className="edubot-mock__name">EduBot</p>
              <p className="edubot-mock__status">● En línea</p>
            </div>
          </div>
          <div className="edubot-mock__body">
            <div className="edubot-mock__msg edubot-mock__msg--bot">
              ¡Hola! Soy EduBot. ¿En qué te puedo ayudar hoy?
            </div>
            <div className="edubot-mock__msg edubot-mock__msg--user">
              ¿Cuántas horas llevo registradas?
            </div>
            <div className="edubot-mock__msg edubot-mock__msg--bot">
              Llevas <strong>240 de 480 horas</strong> registradas en tu práctica actual. Vas al 50% de tu meta.
            </div>
          </div>
          <div className="edubot-mock__footer">
            <span className="edubot-mock__input">Escribe tu consulta...</span>
          </div>
        </div>
      </div>

      {/* Contenido */}
      <div className="edubot-sec__content">
        <span className="edubot-sec__badge">Solo para estudiantes</span>

        <h2 className="edubot-sec__title" id="edubot-title">
          EduBot, tu asistente de prácticas
        </h2>
        <p className="edubot-sec__desc">
          EduBot usa inteligencia artificial para responder consultas sobre tu proceso
          de práctica mediante conversación natural, sin necesidad de navegar por menús.
        </p>

        <ul className="edubot-sec__caps" aria-label="Capacidades de EduBot">
          {capabilities.map(c => (
            <li key={c} className="edubot-sec__cap">
              <span className="edubot-sec__cap-dot" aria-hidden="true" />
              {c}
            </li>
          ))}
        </ul>

        <Link to="/register" className="edubot-sec__btn">
          Acceder a EduBot
        </Link>
      </div>

    </div>
  </section>
)

export default EduBotSection