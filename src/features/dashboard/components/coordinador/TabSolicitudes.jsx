// Pestaña Solicitudes del panel de coordinación: búsqueda y filtro por estado
import { useMemo, useState } from 'react'
import { formatDate } from '../../../../shared/utils/formatDate'
import { IconSearch } from './iconos'
import { BADGE_MOD } from './elementos'

/* ─────────────────────────────────────────────────────────────
   TAB: SOLICITUDES — con filtro por estado + búsqueda
   ───────────────────────────────────────────────────────────── */
export const FILTROS = [
  { key: 'ALL',        label: 'Todas'     },
  { key: 'PENDIENTE',  label: 'Pendientes'},
  { key: 'APROBADA',   label: 'Aprobadas' },
  { key: 'EN_CURSO',   label: 'En curso'  },
  { key: 'FINALIZADA', label: 'Finalizadas'},
  { key: 'RECHAZADA',  label: 'Rechazadas'},
  { key: 'CANCELADA',  label: 'Canceladas'},
]

export const TabSolicitudes = ({ solicitudes, loading }) => {
  const [filtro, setFiltro]     = useState('ALL')
  const [busqueda, setBusqueda] = useState('')

  const filtradas = useMemo(() => {
    if (!solicitudes) return []
    return solicitudes.filter(s => {
      const matchEstado  = filtro === 'ALL' || s.estado === filtro
      const term         = busqueda.toLowerCase()
      const matchBusq    = !term ||
        s.estudiante?.nombre?.toLowerCase().includes(term) ||
        s.empresa?.nombre?.toLowerCase().includes(term)
      return matchEstado && matchBusq
    })
  }, [solicitudes, filtro, busqueda])

  if (loading) return (
    <div className="cv-loading">
      <div className="cv-skeleton" /><div className="cv-skeleton" /><div className="cv-skeleton cv-skeleton--short" />
    </div>
  )

  return (
    <div className="panel">
      <div className="panel__header">
        <h3 className="panel__title">Solicitudes</h3>
        <span className="cdb-table__count">{filtradas.length} registros</span>
      </div>

      {/* Barra de búsqueda */}
      <div className="cdb-search-wrap">
        <span className="cdb-search-icon"><IconSearch /></span>
        <input
          className="cdb-search"
          placeholder="Buscar por estudiante o empresa…"
          value={busqueda}
          onChange={e => setBusqueda(e.target.value)}
        />
      </div>

      {/* Pills de filtro */}
      <div className="cdb-pills">
        {FILTROS.map(f => {
          const count = f.key === 'ALL'
            ? solicitudes?.length ?? 0
            : solicitudes?.filter(s => s.estado === f.key).length ?? 0
          return (
            <button
              key={f.key}
              className={`cdb-pill${filtro === f.key ? ' cdb-pill--active' : ''}`}
              onClick={() => setFiltro(f.key)}
            >
              {f.label}
              <span className="cdb-pill__count">{count}</span>
            </button>
          )
        })}
      </div>

      {/* Tabla */}
      {filtradas.length === 0 ? (
        <div className="empty-state" style={{ padding: '2rem 1rem' }}>
          <p className="empty-state__text">Sin resultados para este filtro</p>
        </div>
      ) : (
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
              {filtradas.map(s => {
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
      )}
    </div>
  )
}
