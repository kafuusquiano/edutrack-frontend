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
import '../../../assets/styles/dashboard.css'

const BADGE_MOD = {
  PENDIENTE:'yellow', APROBADA:'blue', EN_CURSO:'green', RECHAZADA:'red', FINALIZADA:'gray',
}

const PracticantesPage = () => {
  const { success, error } = useNotification()
  const [detalle, setDetalle] = useState(null)
  const { data: solicitudes, loading, refetch } = useFetch(getSolicitudes)

  const cambiarEstado = async (id, estado) => {
    try {
      await updateEstadoSolicitud(id, { estado })
      success(`Práctica ${estado.toLowerCase()} correctamente`)
      setDetalle(null); refetch()
    } catch { error('Error al actualizar la práctica') }
  }

  const columnas = [
    { key:'estudiante',  label:'Estudiante', render: r => r.estudiante?.nombre  || '—' },
    { key:'carrera',     label:'Carrera',    render: r => r.estudiante?.carrera || '—' },
    { key:'fechaInicio', label:'Inicio',     render: r => formatDate(r.fechaInicio)    },
    { key:'fechaFin',    label:'Fin',        render: r => formatDate(r.fechaFin)       },
    { key:'estado', label:'Estado',
      render: r => <span className={`badge badge--${BADGE_MOD[r.estado]}`}>{r.estado}</span>
    },
    { key:'acciones', label:'Acciones',
      render: r => (
        <Button size="sm" variant="outline" onClick={() => setDetalle(r)}>Ver detalle</Button>
      )
    },
  ]

  return (
    <MainLayout title="Practicantes">
      <div className="page">

        <div className="page-header">
          <div className="page-header__info">
            <h2 className="page-header__title">Practicantes</h2>
            <p className="page-header__sub">Gestiona los practicantes de tu empresa</p>
          </div>
        </div>

        <div className="kpi-grid kpi-grid--3">
          {[
            { label:'Total practicantes', value: solicitudes?.length || 0,                                        icon:'👥', mod:'blue'  },
            { label:'En curso',           value: solicitudes?.filter(s => s.estado==='EN_CURSO').length   || 0,   icon:'✅', mod:'green' },
            { label:'Finalizados',        value: solicitudes?.filter(s => s.estado==='FINALIZADA').length || 0,   icon:'🏁', mod:'gray'  },
          ].map(k => (
            <div key={k.label} className={`kpi-card kpi-card--${k.mod}`}>
              <p className="kpi-card__icon">{k.icon}</p>
              <p className="kpi-card__value">{k.value}</p>
              <p className="kpi-card__label">{k.label}</p>
            </div>
          ))}
        </div>

        <div className="panel">
          <Table columns={columnas} data={solicitudes || []} loading={loading}
            emptyMessage="No hay practicantes registrados" />
        </div>

        <Modal isOpen={!!detalle} onClose={() => setDetalle(null)} title="Detalle del Practicante" size="lg">
          {detalle && (
            <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
              <EstadoSolicitud estadoActual={detalle.estado} />
              <div className="detail-grid">
                {[
                  { label:'Estudiante', val: detalle.estudiante?.nombre },
                  { label:'Carrera',   val: detalle.estudiante?.carrera || '—' },
                  { label:'Correo',    val: detalle.estudiante?.email },
                  { label:'Período',   val: `${formatDate(detalle.fechaInicio)} — ${formatDate(detalle.fechaFin)}` },
                ].map(f => (
                  <div key={f.label} className="detail-cell">
                    <p className="detail-cell__label">{f.label}</p>
                    <p className="detail-cell__val">{f.val}</p>
                  </div>
                ))}
              </div>

              {detalle.estado === 'APROBADA' && (
                <Button variant="primary" fullWidth
                  onClick={() => cambiarEstado(detalle.id, 'EN_CURSO')}>
                  🚀 Iniciar práctica
                </Button>
              )}
              {detalle.estado === 'EN_CURSO' && (
                <Button variant="success" fullWidth
                  onClick={() => cambiarEstado(detalle.id, 'FINALIZADA')}>
                  ✅ Marcar práctica como finalizada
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