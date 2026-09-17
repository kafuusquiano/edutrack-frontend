import Table from '../../../components/common/Table/Table'
import Button from '../../../components/common/Button/Button'
import { formatDate } from '../../../utils/formatDate'
import { updateEstadoSolicitud } from '../../../api/solicitudApi'
import { useNotification } from '../../../context/NotificationContext'
import '../../../assets/styles/dashboard.css'

/* ── Mapa de estilos por estado ── */
const BADGE_MOD = {
  PENDIENTE:  { mod: 'yellow', label: 'Pendiente'  },
  APROBADA:   { mod: 'blue',   label: 'Aprobada'   },
  EN_CURSO:   { mod: 'green',  label: 'En curso'   },
  RECHAZADA:  { mod: 'red',    label: 'Rechazada'  },
  FINALIZADA: { mod: 'gray',   label: 'Finalizada' },
}

/* ── Íconos para botones de acción ── */
const IconCheck = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
)

const IconX = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/>
    <line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
)

const IconEmpty = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
    <rect x="9" y="3" width="6" height="4" rx="2"/>
    <line x1="9" y1="12" x2="15" y2="12"/>
    <line x1="9" y1="16" x2="13" y2="16"/>
  </svg>
)

const ListaSolicitudes = ({ solicitudes, loading, onRefetch }) => {
  const { success, error } = useNotification()

  const cambiarEstado = async (id, estado) => {
    try {
      await updateEstadoSolicitud(id, { estado })
      success(`Solicitud ${estado.toLowerCase()} correctamente`)
      onRefetch?.()
    } catch {
      error('Error al actualizar el estado')
    }
  }

  const columnas = [
    {
      key: 'estudiante',
      label: 'Estudiante',
      render: r => (
        <div className="ls-cell-user">
          <span className="ls-avatar">
            {(r.estudiante?.nombre?.[0] || '?').toUpperCase()}
          </span>
          <span className="ls-cell-name">{r.estudiante?.nombre || '—'}</span>
        </div>
      ),
    },
    {
      key: 'empresa',
      label: 'Empresa',
      render: r => (
        <span className="ls-cell-secondary">{r.empresa?.nombre || '—'}</span>
      ),
    },
    {
      key: 'fechaInicio',
      label: 'Inicio',
      render: r => (
        <span className="ls-cell-date">{formatDate(r.fechaInicio)}</span>
      ),
    },
    {
      key: 'estado',
      label: 'Estado',
      render: r => {
        const cfg = BADGE_MOD[r.estado] || { mod: 'gray', label: r.estado }
        return (
          <span className={`badge badge--${cfg.mod}`}>{cfg.label}</span>
        )
      },
    },
    {
      key: 'acciones',
      label: 'Acciones',
      render: r =>
        r.estado === 'PENDIENTE' ? (
          <div className="ls-actions">
            <button
              className="ls-btn ls-btn--approve"
              onClick={() => cambiarEstado(r.id, 'APROBADA')}
              title="Aprobar solicitud"
            >
              <IconCheck />
              Aprobar
            </button>
            <button
              className="ls-btn ls-btn--reject"
              onClick={() => cambiarEstado(r.id, 'RECHAZADA')}
              title="Rechazar solicitud"
            >
              <IconX />
              Rechazar
            </button>
          </div>
        ) : (
          <span className="ls-no-action">—</span>
        ),
    },
  ]

  /* Estado vacío personalizado */
  if (!loading && !solicitudes?.length) {
    return (
      <div className="empty-state" style={{ padding: '2.5rem 1rem' }}>
        <span className="empty-state__icon" style={{ color: 'var(--color-text-muted)' }}>
          <IconEmpty />
        </span>
        <p className="empty-state__text">No hay solicitudes registradas</p>
      </div>
    )
  }

  return (
    <Table
      columns={columnas}
      data={solicitudes || []}
      loading={loading}
      emptyMessage="No hay solicitudes registradas"
    />
  )
}

export default ListaSolicitudes