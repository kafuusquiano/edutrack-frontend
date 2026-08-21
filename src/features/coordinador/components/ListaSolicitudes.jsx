// Lista de solicitudes pendientes
import Table from '../../../components/common/Table/Table'
import Button from '../../../components/common/Button/Button'
import { formatDate } from '../../../utils/formatDate'
import { updateEstadoSolicitud } from '../../../api/solicitudApi'
import { useNotification } from '../../../context/NotificationContext'

const BADGE = {
  PENDIENTE:  'bg-yellow-100 text-yellow-700',
  APROBADA:   'bg-blue-100 text-blue-700',
  EN_CURSO:   'bg-green-100 text-green-700',
  RECHAZADA:  'bg-red-100 text-red-700',
  FINALIZADA: 'bg-slate-100 text-slate-600',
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
        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${BADGE[r.estado]}`}>
          {r.estado}
        </span>
      )
    },
    { key: 'acciones', label: 'Acciones',
      render: r => r.estado === 'PENDIENTE' ? (
        <div className="flex gap-2">
          <Button size="sm" variant="success" onClick={() => cambiarEstado(r.id, 'APROBADA')}>
            Aprobar
          </Button>
          <Button size="sm" variant="danger" onClick={() => cambiarEstado(r.id, 'RECHAZADA')}>
            Rechazar
          </Button>
        </div>
      ) : <span className="text-xs text-slate-400">—</span>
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