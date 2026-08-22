import { useState } from 'react'
import MainLayout from '../../../components/layout/MainLayout'
import Table from '../../../components/common/Table/Table'
import Modal from '../../../components/common/Modal/Modal'
import Button from '../../../components/common/Button/Button'
import EstadoSolicitud from '../../solicitudes/components/EstadoSolicitud'
import { getSolicitudes, updateEstadoSolicitud } from '../../../api/solicitudApi'
import useFetch from '../../../hooks/useFetch'
import { useNotification } from '../../../context/NotificationContext'
import { formatDate } from '../../../utils/formatDate'

const BADGE = {
  PENDIENTE:  'bg-yellow-100 text-yellow-700',
  APROBADA:   'bg-blue-100 text-blue-700',
  EN_CURSO:   'bg-green-100 text-green-700',
  RECHAZADA:  'bg-red-100 text-red-700',
  FINALIZADA: 'bg-slate-100 text-slate-600',
}

const PracticantesPage = () => {
  const { success, error } = useNotification()
  const [detalle, setDetalle] = useState(null)

  const { data: solicitudes, loading, refetch } = useFetch(getSolicitudes)

  const finalizarPractica = async (id) => {
    try {
      await updateEstadoSolicitud(id, { estado: 'FINALIZADA' })
      success('Práctica finalizada correctamente')
      setDetalle(null)
      refetch()
    } catch {
      error('Error al finalizar la práctica')
    }
  }

  const columnas = [
    { key: 'estudiante',  label: 'Estudiante',    render: r => r.estudiante?.nombre || '—'  },
    { key: 'carrera',     label: 'Carrera',        render: r => r.estudiante?.carrera || '—' },
    { key: 'fechaInicio', label: 'Inicio',         render: r => formatDate(r.fechaInicio)    },
    { key: 'fechaFin',    label: 'Fin',            render: r => formatDate(r.fechaFin)       },
    { key: 'estado',      label: 'Estado',
      render: r => (
        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${BADGE[r.estado]}`}>
          {r.estado}
        </span>
      )
    },
    { key: 'acciones', label: 'Acciones',
      render: r => (
        <Button size="sm" variant="outline" onClick={() => setDetalle(r)}>
          Ver detalle
        </Button>
      )
    },
  ]

  return (
    <MainLayout title="Practicantes">
      <div className="space-y-6">

        <div>
          <h2 className="text-xl font-bold text-slate-800">Practicantes</h2>
          <p className="text-slate-500 text-sm">Gestiona los practicantes de tu empresa</p>
        </div>

        {/* Resumen rápido */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total practicantes', value: solicitudes?.length || 0,                                          icon: '👥', color: 'bg-blue-50   border-blue-200'   },
            { label: 'En curso',           value: solicitudes?.filter(s => s.estado === 'EN_CURSO').length    || 0, icon: '✅', color: 'bg-green-50  border-green-200'  },
            { label: 'Finalizados',        value: solicitudes?.filter(s => s.estado === 'FINALIZADA').length  || 0, icon: '🏁', color: 'bg-slate-50  border-slate-200'  },
          ].map(k => (
            <div key={k.label} className={`rounded-xl border p-4 ${k.color}`}>
              <p className="text-2xl mb-1">{k.icon}</p>
              <p className="text-2xl font-bold text-slate-800">{k.value}</p>
              <p className="text-xs text-slate-500">{k.label}</p>
            </div>
          ))}
        </div>

        {/* Tabla */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <Table
            columns={columnas}
            data={solicitudes || []}
            loading={loading}
            emptyMessage="No hay practicantes registrados"
          />
        </div>

        {/* Modal detalle */}
        <Modal
          isOpen={!!detalle}
          onClose={() => setDetalle(null)}
          title="Detalle del Practicante"
          size="lg"
        >
          {detalle && (
            <div className="space-y-4">
              <EstadoSolicitud estadoActual={detalle.estado} />

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-slate-400 text-xs mb-1">Estudiante</p>
                  <p className="font-medium">{detalle.estudiante?.nombre}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-slate-400 text-xs mb-1">Carrera</p>
                  <p className="font-medium">{detalle.estudiante?.carrera || '—'}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-slate-400 text-xs mb-1">Correo</p>
                  <p className="font-medium">{detalle.estudiante?.email}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-slate-400 text-xs mb-1">Período</p>
                  <p className="font-medium">
                    {formatDate(detalle.fechaInicio)} — {formatDate(detalle.fechaFin)}
                  </p>
                </div>
              </div>

              {detalle.estado === 'EN_CURSO' && (
                <Button
                  variant="success"
                  fullWidth
                  onClick={() => finalizarPractica(detalle.id)}
                >
                   Marcar práctica como finalizada
                </Button>
              )}
            </div>
          )}
        </Modal>

      </div>
    </MainLayout>
  )
}

export default PracticantesPage