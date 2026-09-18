// src/features/estudiante/components/HorasProgress.jsx
import '../../../assets/styles/dashboard.css'
import './HorasProgress.css'

/* ── Íconos ── */
const IconClock = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 3.5"/>
  </svg>
)
const IconTarget = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <circle cx="12" cy="12" r="6"/>
    <circle cx="12" cy="12" r="2"/>
  </svg>
)
const IconTrend = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/>
    <polyline points="16 7 22 7 22 13"/>
  </svg>
)
const IconCheck = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
    <polyline points="22 4 12 14.01 9 11.01"/>
  </svg>
)

/* ── Hitos del progreso ── */
const HITOS = [25, 50, 75, 100]

const HorasProgress = ({ total = 0, horasRequeridas = 480, diasRegistrados = 0 }) => {
  const pct      = Math.min(Math.round((total / horasRequeridas) * 100), 100)
  const restantes = Math.max(horasRequeridas - total, 0)
  const promedio  = diasRegistrados > 0 ? (total / diasRegistrados).toFixed(1) : 0
  const completado = pct >= 100

  const fillColor = completado ? '#10b981' : pct >= 50 ? '#3b82f6' : '#f59e0b'

  return (
    <div className="hp-progress-panel">

      {/* ── KPI mini cards ── */}
      <div className="hp-kpi-row">
        <div className="hp-kpi hp-kpi--blue">
          <span className="hp-kpi__icon"><IconClock /></span>
          <div>
            <p className="hp-kpi__val">{total}<span className="hp-kpi__unit">h</span></p>
            <p className="hp-kpi__label">Registradas</p>
          </div>
        </div>
        <div className="hp-kpi hp-kpi--orange">
          <span className="hp-kpi__icon"><IconTarget /></span>
          <div>
            <p className="hp-kpi__val">{restantes}<span className="hp-kpi__unit">h</span></p>
            <p className="hp-kpi__label">Restantes</p>
          </div>
        </div>
        <div className="hp-kpi hp-kpi--purple">
          <span className="hp-kpi__icon"><IconTrend /></span>
          <div>
            <p className="hp-kpi__val">{promedio}<span className="hp-kpi__unit">h</span></p>
            <p className="hp-kpi__label">Promedio/día</p>
          </div>
        </div>
        <div className={`hp-kpi ${completado ? 'hp-kpi--green' : 'hp-kpi--gray'}`}>
          <span className="hp-kpi__icon"><IconCheck /></span>
          <div>
            <p className="hp-kpi__val">{pct}<span className="hp-kpi__unit">%</span></p>
            <p className="hp-kpi__label">Completado</p>
          </div>
        </div>
      </div>

      {/* ── Barra de progreso ── */}
      <div className="hp-bar-section">
        <div className="hp-bar-head">
          <span className="hp-bar-label">Progreso total</span>
          <span className="hp-bar-count">{total} / {horasRequeridas} hrs</span>
        </div>

        <div className="hp-bar-track">
          <div
            className="hp-bar-fill"
            style={{ width: `${pct}%`, background: fillColor }}
          />
          {/* Hitos */}
          {HITOS.map(h => (
            <span
              key={h}
              className={`hp-hito ${pct >= h ? 'hp-hito--done' : ''}`}
              style={{ left: `${h}%` }}
              title={`${h}%`}
            />
          ))}
        </div>

        {/* Etiquetas de hitos */}
        <div className="hp-hito-labels">
          {HITOS.map(h => (
            <span key={h} style={{ left: `${h}%` }}
              className={`hp-hito-label ${pct >= h ? 'hp-hito-label--done' : ''}`}>
              {h}%
            </span>
          ))}
        </div>

        {completado ? (
          <p className="hp-caption hp-caption--done">
            ✓ ¡Horas completadas! Estás listo para finalizar tu práctica.
          </p>
        ) : (
          <p className="hp-caption">
            Te faltan <strong>{restantes} horas</strong> para completar tu práctica
            {diasRegistrados > 0 && ` · estimado en ~${Math.ceil(restantes / (total / diasRegistrados))} días al ritmo actual`}.
          </p>
        )}
      </div>

    </div>
  )
}

export default HorasProgress