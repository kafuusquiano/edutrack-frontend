import './EstadoSolicitud.css'

/* ── Íconos por estado ── */
const IconPendiente = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9"/>
    <path d="M12 7v5l3 3"/>
  </svg>
)
const IconAprobada = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
    <polyline points="22 4 12 14.01 9 11.01"/>
  </svg>
)
const IconEnCurso = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="7" width="20" height="14" rx="2"/>
    <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
  </svg>
)
const IconFinalizada = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 11l3 3L22 4"/>
    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
  </svg>
)
const IconRechazada = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9"/>
    <line x1="15" y1="9" x2="9" y2="15"/>
    <line x1="9" y1="9" x2="15" y2="15"/>
  </svg>
)

const ESTADOS_FLUJO = [
  { key: 'PENDIENTE',  label: 'Pendiente',  Icon: IconPendiente, color: 'yellow' },
  { key: 'APROBADA',   label: 'Aprobada',   Icon: IconAprobada,  color: 'blue'   },
  { key: 'EN_CURSO',   label: 'En curso',   Icon: IconEnCurso,   color: 'green'  },
  { key: 'FINALIZADA', label: 'Finalizada', Icon: IconFinalizada,color: 'gray'   },
]

const ESTADOS_TERMINALES = {
  RECHAZADA: {
    titulo:  'Solicitud rechazada',
    detalle: 'Esta solicitud no fue aceptada por la coordinación o por la empresa.',
  },
  CANCELADA: {
    titulo:  'Práctica cancelada',
    detalle: 'La coordinación cerró esta práctica antes de completar las horas requeridas.',
  },
}

const EstadoSolicitud = ({ estadoActual }) => {
  /* Rechazada y cancelada son estados terminales fuera del flujo lineal */
  const terminal  = ESTADOS_TERMINALES[estadoActual]
  const idxActual = ESTADOS_FLUJO.findIndex(e => e.key === estadoActual)

  return (
    <div className="estado-solicitud">
      <p className="estado-titulo">Estado de la solicitud</p>

      {terminal ? (
        /* ── Estado terminal (banner especial) ── */
        <div className="estado-rechazado">
          <span className="estado-rechazado__icon">
            <IconRechazada />
          </span>
          <div>
            <p className="estado-rechazado__title">{terminal.titulo}</p>
            <p className="estado-rechazado__sub">{terminal.detalle}</p>
          </div>
        </div>
      ) : (
        /* ── Tracker lineal ── */
        <div className="estado-track">
          {ESTADOS_FLUJO.map((e, i) => {
            const done    = i <  idxActual
            const active  = i === idxActual
            const pending = i >  idxActual
            const { Icon } = e

            return (
              <div key={e.key} className="estado-step">
                {/* Dot + label */}
                <div className="estado-step-inner">
                  <div className={[
                    'estado-dot',
                    done    ? 'estado-dot--done'              : '',
                    active  ? `estado-dot--active estado-dot--${e.color}` : '',
                    pending ? 'estado-dot--pending'           : '',
                  ].join(' ')}>
                    {done ? (
                      /* Check cuando ya pasó */
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                    ) : (
                      <Icon />
                    )}
                  </div>
                  <p className={[
                    'estado-label',
                    active  ? 'estado-label--active'  : '',
                    done    ? 'estado-label--done'    : '',
                    pending ? 'estado-label--pending' : '',
                  ].join(' ')}>
                    {e.label}
                  </p>
                </div>

                {/* Conector */}
                {i < ESTADOS_FLUJO.length - 1 && (
                  <div className={`estado-connector ${done ? 'estado-connector--done' : ''}`} />
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default EstadoSolicitud