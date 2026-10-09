// Pestaña Estudiantes del panel de coordinación: estudiantes en riesgo
import { useMemo } from 'react'

// Colores de barra según porcentaje de horas completadas
export const barColor = (pct) => {
  if (pct >= 75) return '#10b981'   // verde — bien encaminado
  if (pct >= 40) return '#f59e0b'   // amarillo — atención
  return '#ef4444'                   // rojo — en riesgo
}

export const EstudianteRiesgoCard = ({ estudiante }) => {
  const horasCompletas = estudiante.horasCompletadas ?? 0
  const horasTotal     = estudiante.horasTotal ?? 100
  const pct            = Math.min(100, Math.round((horasCompletas / horasTotal) * 100))
  const color          = barColor(pct)
  const inicial        = (estudiante.nombre?.[0] || '?').toUpperCase()

  // Nivel de riesgo textual
  const nivel = pct >= 75 ? { label: 'Al día',   mod: 'green'  }
              : pct >= 40 ? { label: 'Atención',  mod: 'yellow' }
              :              { label: 'En riesgo', mod: 'red'    }

  return (
    <div className="cdb-est-card">
      <div className="cdb-est-card__top">
        <div className="cdb-est-card__user">
          <span className="cdb-table__avatar" style={{ background: `${color}20`, color }}>
            {inicial}
          </span>
          <div>
            <p className="cdb-est-card__name">{estudiante.nombre || '—'}</p>
            <p className="cdb-est-card__empresa">{estudiante.empresa || 'Sin empresa asignada'}</p>
          </div>
        </div>
        <span className={`badge badge--${nivel.mod}`}>{nivel.label}</span>
      </div>

      <div className="cdb-est-card__progress">
        <div className="cdb-est-card__progress-labels">
          <span className="cdb-est-card__progress-text">
            {horasCompletas} / {horasTotal} horas
          </span>
          <span className="cdb-est-card__progress-pct" style={{ color }}>{pct}%</span>
        </div>
        <div className="cdb-progress-track">
          <div
            className="cdb-progress-bar"
            style={{ width: `${pct}%`, background: color }}
          />
        </div>
      </div>

      {estudiante.observacion && (
        <p className="cdb-est-card__obs">{estudiante.observacion}</p>
      )}
    </div>
  )
}

export const TabEstudiantes = ({ solicitudes, loading }) => {
  // Derivamos "estudiantes en riesgo" desde solicitudes EN_CURSO
  // que tengan bajo porcentaje de horas o flag de riesgo
  const estudiantes = useMemo(() => {
    if (!solicitudes) return []
    return solicitudes
      .filter(s => s.estado === 'EN_CURSO')
      .map(s => ({
        id:               s.id,
        nombre:           s.estudiante?.nombre,
        empresa:          s.empresa?.nombre,
        horasCompletadas: s.horasCompletadas ?? s.horas ?? 0,
        horasTotal:       s.horasTotales ?? s.horasRequeridas ?? 100,
        observacion:      s.observacion ?? null,
      }))
      .sort((a, b) => {
        const pctA = (a.horasCompletadas / a.horasTotal)
        const pctB = (b.horasCompletadas / b.horasTotal)
        return pctA - pctB  // menor % primero (mayor riesgo arriba)
      })
  }, [solicitudes])

  if (loading) return (
    <div className="panel">
      <div className="cv-loading">
        <div className="cv-skeleton" /><div className="cv-skeleton" /><div className="cv-skeleton cv-skeleton--short" />
      </div>
    </div>
  )

  const enRiesgo = estudiantes.filter(e => {
    const pct = (e.horasCompletadas / e.horasTotal) * 100
    return pct < 40
  })

  return (
    <div>
      {enRiesgo.length > 0 && (
        <div className="cdb-alert-banner">
          <span className="cdb-alert-banner__dot" />
          {enRiesgo.length} estudiante{enRiesgo.length > 1 ? 's' : ''} con progreso crítico (&lt;40%)
        </div>
      )}

      <div className="panel">
        <div className="panel__header">
          <h3 className="panel__title">Progreso de estudiantes</h3>
          <span className="cdb-table__count">{estudiantes.length} activos</span>
        </div>

        {estudiantes.length === 0 ? (
          <div className="empty-state" style={{ padding: '2rem 1rem' }}>
            <p className="empty-state__text">No hay prácticas en curso</p>
          </div>
        ) : (
          <div className="cdb-est-list">
            {estudiantes.map(e => <EstudianteRiesgoCard key={e.id} estudiante={e} />)}
          </div>
        )}
      </div>
    </div>
  )
}
