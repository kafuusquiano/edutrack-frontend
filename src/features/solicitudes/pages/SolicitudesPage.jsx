// Página de gestión de solicitudes
import { useState } from 'react'
import MainLayout from '../../../components/layout/MainLayout'
import Table from '../../../components/common/Table/Table'
import Modal from '../../../components/common/Modal/Modal'
import Button from '../../../components/common/Button/Button'
import FormularioSolicitud from '../components/FormularioSolicitud'
import EstadoSolicitud from '../components/EstadoSolicitud'
import { getSolicitudes } from '../../../api/solicitudApi'
import { getConvenios } from '../../../api/convenioApi'
import useFetch from '../../../hooks/useFetch'
import { formatDate } from '../../../utils/formatDate'
import { useAuthContext } from '../../../features/auth/AuthContext'
import { ROLES } from '../../../utils/constants'

const BADGE = {
  PENDIENTE:  'bg-yellow-100 text-yellow-700',
  APROBADA:   'bg-blue-100 text-blue-700',
  EN_CURSO:   'bg-green-100 text-green-700',
  RECHAZADA:  'bg-red-100 text-red-700',
  FINALIZADA: 'bg-slate-100 text-slate-600',
}

const SolicitudesPage = () => {
  const { user } = useAuthContext()
  const [modalNueva, setModalNueva] = useState(false)
  const [detalle,    setDetalle]    = useState(null)

  const { data: solicitudes, loading, refetch } = useFetch(getSolicitudes)
  const { data: convenios }                      = useFetch(getConvenios)

  const columnas = [
    { key: 'empresa',     label: 'Empresa',      render: r => r.empresa?.nombre || '—' },
    { key: 'fechaInicio', label: 'Inicio',        render: r => formatDate(r.fechaInicio) },
    { key: 'fechaFin',    label: 'Fin',           render: r => formatDate(r.fechaFin) },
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
    <MainLayout title="Solicitudes de Práctica">
      <div className="space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Solicitudes</h2>
            <p className="text-slate-500 text-sm">Gestiona tus solicitudes de prácticas</p>
          </div>
          {user?.rol === ROLES.ESTUDIANTE && (
            <Button onClick={() => setModalNueva(true)}>
              + Nueva solicitud
            </Button>
          )}
        </div>

        {/* Tabla */}
        <Table
          columns={columnas}
          data={solicitudes || []}
          loading={loading}
          emptyMessage="No hay solicitudes registradas"
        />

        {/* Modal nueva solicitud */}
        <Modal
          isOpen={modalNueva}
          onClose={() => setModalNueva(false)}
          title="Nueva Solicitud de Práctica"
        >
          <FormularioSolicitud
            convenios={convenios || []}
            onSuccess={() => { setModalNueva(false); refetch() }}
          />
        </Modal>

        {/* Modal detalle */}
        <Modal
          isOpen={!!detalle}
          onClose={() => setDetalle(null)}
          title="Detalle de Solicitud"
          size="lg"
        >
          {detalle && (
            <div className="space-y-4">
              <EstadoSolicitud estadoActual={detalle.estado} />
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-slate-400 text-xs mb-1">Empresa</p>
                  <p className="font-medium">{detalle.empresa?.nombre}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-slate-400 text-xs mb-1">Período</p>
                  <p className="font-medium">{formatDate(detalle.fechaInicio)} — {formatDate(detalle.fechaFin)}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-3 col-span-2">
                  <p className="text-slate-400 text-xs mb-1">Descripción</p>
                  <p className="font-medium">{detalle.descripcion || '—'}</p>
                </div>
              </div>
            </div>
          )}
        </Modal>

      </div>
    </MainLayout>
  )
}

export default SolicitudesPage