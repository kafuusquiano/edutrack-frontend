import Table from '../../../components/common/Table/Table'
import Button from '../../../components/common/Button/Button'
import { formatDate } from '../../../utils/formatDate'
import { updateEstadoSolicitud } from '../../../api/solicitudApi'
import { useNotification } from '../../../context/NotificationContext'
import '../../../assets/styles/dashboard.css'

const BADGE_MOD = {
  PENDIENTE:  'yellow',
  APROBADA:   'blue',
  EN_CURSO:   'green',
  RECHAZADA:  'red',
  FINALIZADA: 'gray',
}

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
    { key: 'estudiante', label: 'Estudiante', render: r => r.estudiante?.nombre || '—' },
    { key: 'empresa',    label: 'Empresa',    render: r => r.empresa?.nombre    || '—' },
    { key: 'fechaInicio',label: 'Inicio',     render: r => formatDate(r.fechaInicio)   },
    { key: 'estado', label: 'Estado',
      render: r => (
        <span className={`badge badge--${BADGE_MOD[r.estado]}`}>{r.estado}</span>
      )
    },
    { key: 'acciones', label: 'Acciones',
      render: r => r.estado === 'PENDIENTE' ? (
        <div style={{ display:'flex', gap:'.5rem' }}>
          <Button size="sm" variant="success" onClick={() => cambiarEstado(r.id, 'APROBADA')}>
            Aprobar
          </Button>
          <Button size="sm" variant="danger" onClick={() => cambiarEstado(r.id, 'RECHAZADA')}>
            Rechazar
          </Button>
        </div>
      ) : <span className="loading-text">—</span>
    },
  ]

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
