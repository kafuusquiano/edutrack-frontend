// src/features/landing/components/FeaturesSection/FeaturesSection.jsx
// Funcionalidades extraídas de las APIs verificadas del proyecto.
import './FeaturesSection.css'

const FEATURES = [
  {
    id:   'solicitudes',
    tag:  'solicitudApi',
    size: 'large',
    title: 'Solicitudes digitales de principio a fin',
    desc:  'Los estudiantes crean solicitudes de práctica que el coordinador revisa y aprueba. Cada cambio de estado genera una notificación automática. Sin correos, sin formularios en papel.',
  },
  {
    id:   'horas',
    tag:  'horasApi',
    size: 'small',
    title: 'Registro de horas con acumulado',
    desc:  'Registra horas periódicamente. El sistema calcula el total y muestra el progreso hacia la meta requerida.',
  },
  {
    id:   'documentos',
    tag:  'documentoApi',
    size: 'small',
    title: 'Gestión de documentos',
    desc:  'Cartas, informes y certificados almacenados por solicitud. Acceso seguro en todo momento.',
  },
  {
    id:   'evaluaciones',
    tag:  'evaluacionApi',
    size: 'small',
    title: 'Evaluaciones en plataforma',
    desc:  'Las empresas evalúan el desempeño del practicante directamente en EduTrack al cierre del período.',
  },
  {
    id:   'convenios',
    tag:  'convenioApi',
    size: 'small',
    title: 'Convenios y vencimientos',
    desc:  'El coordinador administra convenios con empresas y recibe alertas automáticas antes del vencimiento.',
  },
  {
    id:   'reportes',
    tag:  'reporteApi',
    size: 'large',
    title: 'Reportes, KPIs y exportación',
    desc:  'Indicadores de avance general, identificación de estudiantes en riesgo de no completar horas, y exportación completa de reportes para la institución académica.',
  },
  {
    id:   'notificaciones',
    tag:  'notificacionApi',
    size: 'small',
    title: 'Notificaciones en tiempo real',
    desc:  'Alertas automáticas por cambios de estado, documentos pendientes y convenios próximos a vencer.',
  },
  {
    id:   'asistente',
    tag:  'asistenteApi',
    size: 'small',
    title: 'Asistente IA (EduBot)',
    desc:  'Consultas por chat natural: horas acumuladas, estado de solicitudes y acceso a documentos. Solo para estudiantes.',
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