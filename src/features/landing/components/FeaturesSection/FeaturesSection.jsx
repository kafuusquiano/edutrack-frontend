// src/features/landing/components/FeaturesSection/FeaturesSection.jsx
import './FeaturesSection.css'

/*
  Funcionalidades extraídas directamente de las APIs verificadas:
  - solicitudApi: getSolicitudes, createSolicitud, updateEstadoSolicitud
  - horasApi: registrarHoras, getTotalHoras, getHorasBySolicitud
  - documentoApi: subirDocumento, getDocumentosBySolicitud, deleteDocumento
  - evaluacionApi: createEvaluacion, getEvaluacionBySolicitud
  - notificacionApi: getMisNotificaciones, marcarLeida, contarNoLeidas
  - convenioApi: getConvenios, createConvenio, getConveniosPorVencer
  - reporteApi: getKPIs, getEstudiantesRiesgo, exportarReporte
  - asistenteApi: enviarMensaje (chat con historial)
*/

const features = [
  {
    id: 'solicitudes',
    title: 'Solicitudes de práctica',
    desc: 'Los estudiantes crean solicitudes digitales que los coordinadores revisan y aprueban. Cada cambio de estado genera una notificación automática.',
    tag: 'Digitalización de trámites',
    size: 'large',
  },
  {
    id: 'horas',
    title: 'Registro de horas',
    desc: 'Registro periódico de horas con cómputo acumulado y visualización del avance hacia el total requerido.',
    tag: 'Trazabilidad',
    size: 'small',
  },
  {
    id: 'documentos',
    title: 'Gestión de documentos',
    desc: 'Carga, almacenamiento y acceso a cartas de presentación, informes y certificados dentro de cada solicitud.',
    tag: 'Centralización',
    size: 'small',
  },
  {
    id: 'evaluaciones',
    title: 'Evaluaciones digitales',
    desc: 'Las empresas evalúan el desempeño de los practicantes al cierre del período directamente en la plataforma, sin formularios externos.',
    tag: 'Seguimiento de desempeño',
    size: 'small',
  },
  {
    id: 'convenios',
    title: 'Convenios y vencimientos',
    desc: 'El coordinador administra convenios con empresas y recibe alertas automáticas sobre fechas próximas a vencer.',
    tag: 'Gestión académica',
    size: 'small',
  },
  {
    id: 'reportes',
    title: 'Reportes y KPIs',
    desc: 'Indicadores de avance general, estudiantes en riesgo de no cumplir horas, y exportación de reportes completos.',
    tag: 'Analítica',
    size: 'large',
  },
]

const FeaturesSection = () => (
  <section className="feat-sec" id="funcionalidades" aria-labelledby="feat-title">
    <div className="feat-sec__inner">

      <header className="feat-sec__header">
        <p className="feat-sec__eyebrow">Funcionalidades</p>
        <h2 className="feat-sec__title" id="feat-title">
          Construido para todo el ciclo de prácticas
        </h2>
        <p className="feat-sec__sub">
          Cada módulo responde a una necesidad real del proceso, desde la primera solicitud
          hasta el reporte de cierre.
        </p>
      </header>

      <ul className="feat-sec__grid" aria-label="Lista de funcionalidades">
        {features.map(f => (
          <li
            key={f.id}
            className={`feat-card feat-card--${f.size}`}
          >
            <span className="feat-card__tag">{f.tag}</span>
            <h3 className="feat-card__title">{f.title}</h3>
            <p className="feat-card__desc">{f.desc}</p>
          </li>
        ))}
      </ul>

    </div>
  </section>
)

export default FeaturesSection