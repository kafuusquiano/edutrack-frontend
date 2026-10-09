// src/features/landing/components/FeaturesSection/FeaturesSection.jsx
// Funcionalidades actuales del sistema (actualizar cuando se añada un módulo)
import './FeaturesSection.css'

const FEATURES = [
  {
    id:   'solicitudes',
    tag:  'Solicitudes y ofertas',
    size: 'large',
    title: 'De la oferta a la práctica aprobada',
    desc:  'Las empresas publican ofertas para cada carrera y los estudiantes postulan con su CV. La coordinación revisa, aprueba y vincula el convenio; cada cambio de estado llega como notificación.',
  },
  {
    id:   'horas',
    tag:  'Horas',
    size: 'small',
    title: 'Horas validadas por la empresa',
    desc:  'El estudiante registra sus horas y su supervisor las aprueba o rechaza con motivo. El avance solo cuenta las horas aprobadas.',
  },
  {
    id:   'seguimiento',
    tag:  'Seguimiento',
    size: 'small',
    title: 'Plan de prácticas y bitácora semanal',
    desc:  'Plan de actividades aprobado al inicio e informes semanales revisados por el supervisor.',
  },
  {
    id:   'comunicacion',
    tag:  'Mensajes y avisos',
    size: 'small',
    title: 'Chat por práctica y avisos',
    desc:  'Conversación en tiempo real entre estudiante, empresa y coordinación, con adjuntos y solicitud de documentos. Avisos y tareas con fecha para grupos de estudiantes.',
  },
  {
    id:   'constancia',
    tag:  'Constancia',
    size: 'small',
    title: 'Constancia verificable',
    desc:  'Al cerrar la práctica se emite una constancia en PDF con código QR que cualquiera puede comprobar en línea.',
  },
  {
    id:   'reportes',
    tag:  'Reportes',
    size: 'large',
    title: 'Reportes, alertas y exportación',
    desc:  'Indicadores por carrera y por empresa, estudiantes en riesgo con su motivo, satisfacción de las empresas, convenios por vencer y exportación a Excel para la institución.',
  },
  {
    id:   'evaluaciones',
    tag:  'Evaluaciones',
    size: 'small',
    title: 'Evaluaciones en la plataforma',
    desc:  'La empresa evalúa el desempeño del practicante y el estudiante califica su experiencia al cierre.',
  },
  {
    id:   'asistente',
    tag:  'EduBot',
    size: 'small',
    title: 'Asistente con IA',
    desc:  'Los estudiantes consultan sus horas, solicitudes y documentos conversando, y pueden registrar horas desde el chat.',
  },
]

const FeaturesSection = () => (
  <section className="feat-sec" id="funcionalidades" aria-labelledby="feat-title">
    <div className="et-inner feat-sec__inner">
      <header className="feat-sec__header">
        <p className="et-eyebrow" style={{ color: 'var(--et-cyan)' }}>Funcionalidades</p>
        <h2 className="et-section-title" id="feat-title" style={{ color: 'var(--et-white)' }}>
          Todo el ciclo de prácticas<br />en un solo sistema
        </h2>
        <p className="et-section-sub" style={{ color: 'rgba(255,255,255,0.5)' }}>
          Cada módulo responde a una necesidad real, desde la solicitud inicial hasta el reporte de cierre.
        </p>
      </header>

      <ul className="feat-sec__grid" aria-label="Lista de funcionalidades de EduTrack">
        {FEATURES.map(f => (
          <li key={f.id} className={`feat-card feat-card--${f.size}`}>
            <span className="feat-card__tag">{f.tag}</span>
            <h3 className="feat-card__title">{f.title}</h3>
            <p  className="feat-card__desc">{f.desc}</p>
          </li>
        ))}
      </ul>
    </div>
  </section>
)

export default FeaturesSection