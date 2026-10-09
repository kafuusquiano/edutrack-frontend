import { getConveniosPorVencer } from '../api/convenioApi'
import useFetch from '../../../shared/hooks/useFetch'
import { formatDate, diasRestantes } from '../../../shared/utils/formatDate'
import '../../../shared/styles/dashboard.css'

/* ── Íconos inline (sin dependencia extra) ── */
const IconRelojAlerta = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="13" r="8"/>
    <path d="M12 9v4"/>
    <path d="M12 17h.01"/>
    <path d="M5 3 2 6"/>
    <path d="m19 3 3 3"/>
  </svg>
)

const IconShieldOk = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    <path d="m9 12 2 2 4-4"/>
  </svg>
)

const IconFileDoc = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 3v4a1 1 0 0 0 1 1h4"/>
    <path d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2z"/>
    <line x1="9" y1="13" x2="15" y2="13"/>
    <line x1="9" y1="17" x2="13" y2="17"/>
  </svg>
)

/* Devuelve la variante de color según días restantes */
const urgencia = (dias) => {
  if (dias <= 10) return { badge: 'badge--red',    row: 'alert-item--urgent' }
  if (dias <= 20) return { badge: 'badge--yellow', row: '' }
  return              { badge: 'badge--green',   row: '' }
}

const ConveniosPorVencer = () => {
  const { data, loading } = useFetch(getConveniosPorVencer)

  return (
    <div className="panel">

      {/* ── Encabezado ── */}
      <div className="panel__header">
        <h3 className="panel__title cv-title">
          <span className="cv-title__icon cv-title__icon--warn">
            <IconRelojAlerta />
          </span>
          Convenios por vencer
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
            <IconShieldOk />
          </span>
          <p className="empty-state__text">Sin alertas pendientes</p>
          <p className="empty-state__hint">Todos los convenios están vigentes</p>
        </div>
      ) : (
        <div className="alert-list">
          {data.map(c => {
            const dias = diasRestantes(c.fechaFin)
            const { badge, row } = urgencia(dias)
            return (
              <div key={c.id} className={`alert-item ${row}`}>
                <div className="alert-item__leading">
                  <span className="alert-item__doc-icon">
                    <IconFileDoc />
                  </span>
                  <div>
                    <p className="alert-item__name">{c.empresa?.nombre}</p>
                    <p className="alert-item__sub">Vence el {formatDate(c.fechaFin)}</p>
                  </div>
                </div>
                <span className={`badge ${badge}`}>{dias}d</span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default ConveniosPorVencer