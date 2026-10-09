// Pestaña Resumen del panel de coordinación: últimas solicitudes
import { ConveniosPorVencer } from '../../../convenios'
import { formatDate } from '../../../../shared/utils/formatDate'
import { BADGE_MOD } from './elementos'

/* ─────────────────────────────────────────────────────────────
   TAB: RESUMEN (original)
   ───────────────────────────────────────────────────────────── */
export const TablaSolicitudesResumen = ({ solicitudes, loading }) => {
  if (loading) return (
    <div className="cv-loading">
      <div className="cv-skeleton" /><div className="cv-skeleton" /><div className="cv-skeleton cv-skeleton--short" />
    </div>
  )
  if (!solicitudes?.length) return (
    <div className="empty-state" style={{ padding: '2rem 1rem' }}>
      <p className="empty-state__text">No hay solicitudes registradas</p>
    </div>
  )
  return (
    <div className="cdb-table-wrap">
      <table className="cdb-table">
        <thead>
          <tr>
            <th>Estudiante</th>
            <th>Empresa</th>
            <th>Inicio</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          {solicitudes.slice(0, 8).map(s => {
            const cfg     = BADGE_MOD[s.estado] || { mod: 'gray', label: s.estado }
            const inicial = (s.estudiante?.nombre?.[0] || '?').toUpperCase()
            return (
              <tr key={s.id}>
                <td>
                  <div className="cdb-table__user">
                    <span className="cdb-table__avatar">{inicial}</span>
                    <span className="cdb-table__name">{s.estudiante?.nombre || '—'}</span>
                  </div>
                </td>
                <td className="cdb-table__secondary">{s.empresa?.nombre || '—'}</td>
                <td className="cdb-table__date">{formatDate(s.fechaInicio)}</td>
                <td><span className={`badge badge--${cfg.mod}`}>{cfg.label}</span></td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export const TabResumen = ({ solicitudes, loadS, kpis, loadK }) => (
  <div className="cdb-body">
    <div className="cdb-main">
      <div className="panel">
        <div className="panel__header">
          <h3 className="panel__title">Solicitudes recientes</h3>
          <span className="cdb-table__count">
            {loadS ? '—' : `${Math.min(solicitudes?.length ?? 0, 8)} de ${solicitudes?.length ?? 0}`}
          </span>
        </div>
        <TablaSolicitudesResumen solicitudes={solicitudes} loading={loadS} />
      </div>
    </div>
    <div className="cdb-side">
      <ConveniosPorVencer />
    </div>
  </div>
)
