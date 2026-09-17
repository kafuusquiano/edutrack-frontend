import { getEstudiantesRiesgo } from '../../../api/reporteApi'
import useFetch from '../../../hooks/useFetch'
import '../../../assets/styles/dashboard.css'

/* ── Íconos inline ── */
const IconAlertaRiesgo = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/>
    <line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
)

const IconUsuarioOk = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
    <path d="m16 11 2 2 4-4"/>
  </svg>
)

const IconUsuario = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
)

/* Determina el color de la barra según porcentaje */
const barColor = (pct) => {
  if (pct < 40) return 'var(--color-danger)'
  if (pct < 70) return 'var(--color-warning)'
  return 'var(--color-success)'
}

const EstudiantesRiesgo = () => {
  const { data, loading } = useFetch(getEstudiantesRiesgo)

  return (
    <div className="panel">

      {/* ── Encabezado ── */}
      <div className="panel__header">
        <h3 className="panel__title cv-title">
          <span className="cv-title__icon cv-title__icon--danger">
            <IconAlertaRiesgo />
          </span>
          Estudiantes en riesgo
        </h3>
      </div>

      {/* ── Contenido ── */}
      {loading ? (
        <div className="cv-loading">
          <div className="cv-skeleton" />
          <div className="cv-skeleton cv-skeleton--short" />
        </div>
      ) : !data?.length ? (
        <div className="empty-state">
          <span className="empty-state__icon empty-state__icon--success">
            <IconUsuarioOk />
          </span>
          <p className="empty-state__text">Sin estudiantes en riesgo</p>
          <p className="empty-state__hint">Todos al día con sus horas</p>
        </div>
      ) : (
        <div className="alert-list">
          {data.map(e => {
            const pct = Math.min(
              Math.round((e.horasAcumuladas / e.horasRequeridas) * 100),
              100
            )
            return (
              <div key={e.id} className="alert-item er-item">
                <div className="alert-item__leading">
                  <span className="er-avatar">
                    <IconUsuario />
                  </span>
                  <div>
                    <p className="alert-item__name">{e.nombre}</p>
                    <p className="alert-item__sub">
                      {e.horasAcumuladas} de {e.horasRequeridas} hrs completadas
                    </p>
                  </div>
                </div>
                <div className="er-progress-col">
                  <span className="er-pct">{pct}%</span>
                  <div className="progress-bar er-bar">
                    <div
                      className="progress-bar__fill"
                      style={{ width: `${pct}%`, background: barColor(pct) }}
                    />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default EstudiantesRiesgo