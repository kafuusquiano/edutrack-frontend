// src/features/solicitudes/components/EstadoSolicitud.jsx
import './EstadoSolicitud.css'

const ESTADOS = [
  { key: 'PENDIENTE',  label: 'Pendiente',  mod: 'pendiente'  },
  { key: 'APROBADA',   label: 'Aprobada',   mod: 'aprobada'   },
  { key: 'EN_CURSO',   label: 'En Curso',   mod: 'en_curso'   },
  { key: 'FINALIZADA', label: 'Finalizada', mod: 'finalizada' },
]

const EstadoSolicitud = ({ estadoActual }) => {
  const idxActual = ESTADOS.findIndex(e => e.key === estadoActual)

  return (
    <div className="estado-solicitud">
      <h4 className="estado-titulo">Estado de la solicitud</h4>
      <div className="estado-track">
        {ESTADOS.map((e, i) => {
          const reached = i <= idxActual
          return (
            <div key={e.key} className="estado-step">
              <div className="estado-step-inner">
                <div className={`estado-dot ${reached ? `estado-dot--reached estado-dot--${e.mod}` : ''}`}>
                  {i + 1}
                </div>
                <p className={`estado-label ${reached ? 'estado-label--reached' : ''}`}>
                  {e.label}
                </p>
              </div>
              {i < ESTADOS.length - 1 && (
                <div className={`estado-connector ${i < idxActual ? 'estado-connector--done' : ''}`} />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default EstadoSolicitud