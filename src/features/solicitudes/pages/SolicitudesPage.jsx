// src/features/solicitudes/pages/SolicitudesPage.jsx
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
import './SolicitudesPage.css'

const BADGE_CLASS = {
  PENDIENTE:  'badge badge--pendiente',
  APROBADA:   'badge badge--aprobada',
  EN_CURSO:   'badge badge--en-curso',
  RECHAZADA:  'badge badge--rechazada',
  FINALIZADA: 'badge badge--finalizada',
}

const SolicitudesPage = () => {
  const { user } = useAuthContext()
  const [modalNueva, setModalNueva] = useState(false)
  const [detalle,    setDetalle]    = useState(null)

  const { data: solicitudes, loading, refetch } = useFetch(getSolicitudes)
  const { data: convenios }                      = useFetch(getConvenios)

  const columnas = [
    { key: 'empresa',     label: 'Empresa', render: r => r.empresa?.nombre || '—' },
    { key: 'fechaInicio', label: 'Inicio',  render: r => formatDate(r.fechaInicio) },
    { key: 'fechaFin',    label: 'Fin',     render: r => formatDate(r.fechaFin) },
    {
      key: 'estado',
      label: 'Estado',
      render: r => (
        <span className={BADGE_CLASS[r.estado] || 'badge'}>
          {r.estado}
        </span>
      ),
    },
    {
      key: 'acciones',
      label: 'Acciones',
      render: r => (
        <Button size="sm" variant="outline" onClick={() => setDetalle(r)}>
          Ver detalle
        </Button>
      ),
    },
  ]

  return (
    <MainLayout title="Solicitudes de Práctica">
      <div className="solicitudes-page">

        {/* Header */}
        <div className="solicitudes-header">
          <div className="solicitudes-header__text">
            <h2 className="solicitudes-header__title">Solicitudes</h2>
            <p className="solicitudes-header__subtitle">Gestiona tus solicitudes de prácticas</p>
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
            <div className="solicitud-detalle">
              <EstadoSolicitud estadoActual={detalle.estado} />
              <div className="solicitud-detalle__grid">
                <div className="solicitud-detalle__card">
                  <p className="solicitud-detalle__card-label">Empresa</p>
                  <p className="solicitud-detalle__card-value">{detalle.empresa?.nombre}</p>
                </div>
                <div className="solicitud-detalle__card">
                  <p className="solicitud-detalle__card-label">Período</p>
                  <p className="solicitud-detalle__card-value">
                    {formatDate(detalle.fechaInicio)} — {formatDate(detalle.fechaFin)}
                  </p>
                </div>
                <div className="solicitud-detalle__card solicitud-detalle__card--full">
                  <p className="solicitud-detalle__card-label">Descripción</p>
                  <p className="solicitud-detalle__card-value">{detalle.descripcion || '—'}</p>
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