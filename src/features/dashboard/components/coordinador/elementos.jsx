// Piezas comunes del panel de coordinación: badge de estado, tarjeta KPI, cabecera y pestañas
import { COLOR_ESTADO_SOLICITUD, ESTADOS_SOLICITUD_EN_ORDEN, ETIQUETA_ESTADO_SOLICITUD } from '../../../../config/etiquetas'

/* ─────────────────────────────────────────────────────────────
   BADGE DE ESTADO
   ───────────────────────────────────────────────────────────── */
export const BADGE_MOD = Object.fromEntries(ESTADOS_SOLICITUD_EN_ORDEN.map(e =>
  [e, { mod: COLOR_ESTADO_SOLICITUD[e], label: ETIQUETA_ESTADO_SOLICITUD[e] }]))

/* ─────────────────────────────────────────────────────────────
   KPI CARD
   ───────────────────────────────────────────────────────────── */
export const KpiCard = ({ icon, label, value, sub, mod, loading }) => (
  <div className={`cdb-kpi cdb-kpi--${mod}`}>
    <div className="cdb-kpi__top">
      <span className="cdb-kpi__icon">{icon}</span>
      <span className="cdb-kpi__label">{label}</span>
    </div>
    <p className="cdb-kpi__value">
      {loading ? <span className="cdb-kpi__skeleton" /> : value}
    </p>
    <p className="cdb-kpi__sub">{sub}</p>
  </div>
)

/* ─────────────────────────────────────────────────────────────
   HEADER DEL DASHBOARD
   ───────────────────────────────────────────────────────────── */
export const DashHeader = () => {
  const now   = new Date()
  const fecha = now.toLocaleDateString('es-PE', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
  const fechaStr = fecha.charAt(0).toUpperCase() + fecha.slice(1)

  return (
    <div className="cdb-header">
      <div>
        <h2 className="cdb-header__title">Panel Coordinador</h2>
        <p className="cdb-header__fecha">{fechaStr}</p>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   TAB BAR
   ───────────────────────────────────────────────────────────── */
export const TABS = [
  { id: 'resumen',      label: 'Resumen'      },
  { id: 'solicitudes',  label: 'Solicitudes'  },
  { id: 'empresas',     label: 'Empresas'     },
  { id: 'estudiantes',  label: 'Estudiantes'  },
]

export const TabBar = ({ active, onChange }) => (
  <div className="cdb-tabs">
    {TABS.map(t => (
      <button
        key={t.id}
        className={`cdb-tab${active === t.id ? ' cdb-tab--active' : ''}`}
        onClick={() => onChange(t.id)}
      >
        {t.label}
      </button>
    ))}
  </div>
)
