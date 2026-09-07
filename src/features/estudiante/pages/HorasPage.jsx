import { useState } from 'react'
import { PlusCircle } from 'lucide-react'
import MainLayout from '../../../components/layout/MainLayout'
import Table from '../../../components/common/Table/Table'
import Modal from '../../../components/common/Modal/Modal'
import Button from '../../../components/common/Button/Button'
import Input from '../../../components/common/Input/Input'
import HorasProgress from '../components/HorasProgress'
import { getHorasBySolicitud, getTotalHoras, registrarHoras } from '../../../api/horasApi'
import { getMisSolicitudes } from '../../../api/solicitudApi'
import useFetch from '../../../hooks/useFetch'
import { useNotification } from '../../../context/NotificationContext'
import { formatDate } from '../../../utils/formatDate'
import '../../../assets/styles/dashboard.css'

const HorasPage = () => {
  const { success, error } = useNotification()
  const [modalOpen, setModalOpen] = useState(false)
  const [loading,   setLoading]   = useState(false)
  const [form, setForm] = useState({ fecha: '', horas: '', descripcion: '' })

  const { data: solicitudes } = useFetch(getMisSolicitudes)
  const activa = solicitudes?.find(s => s.estado === 'EN_CURSO' || s.estado === 'APROBADA')

  const { data: registros, loading: loadR, refetch } = useFetch(
    () => activa ? getHorasBySolicitud(activa.id) : Promise.resolve({ data: [] }),
    [activa?.id]
  )

  const { data: totalData, refetch: refetchTotal } = useFetch(
    () => activa ? getTotalHoras(activa.id) : Promise.resolve({ data: { total: 0 } }),
    [activa?.id]
  )

  const onChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!form.fecha || !form.horas || !form.descripcion) { error('Completa todos los campos'); return }
    if (!activa) { error('No tienes una práctica activa'); return }
    setLoading(true)
    try {
      await registrarHoras({ ...form, horas: Number(form.horas), solicitudId: activa.id })
      success('Horas registradas correctamente')
      setModalOpen(false)
      setForm({ fecha: '', horas: '', descripcion: '' })
      refetch()
      refetchTotal()
    } catch { error('Error al registrar horas') }
    finally  { setLoading(false) }
  }

  const columnas = [
    { key: 'fecha',       label: 'Fecha',       render: r => formatDate(r.fecha)  },
    { key: 'horas',       label: 'Horas',       render: r => `${r.horas} hrs`     },
    { key: 'descripcion', label: 'Descripción', render: r => r.descripcion || '—' },
  ]

  return (
    <MainLayout title="Registro de Horas">
      <div className="page">

        <div className="page-header">
          <div className="page-header__info">
            <h2 className="page-header__title">Mis Horas</h2>
            <p className="page-header__sub">Registra y controla tus horas de práctica</p>
          </div>
          {activa && (
            <Button onClick={() => setModalOpen(true)}>
              <PlusCircle size={15} style={{ marginRight: '.4rem' }} /> Registrar horas
            </Button>
          )}
        </div>

        {activa ? (
          <HorasProgress
            total={totalData?.total || 0}
            horasRequeridas={480}
          />
        ) : (
          <div className="alert-banner alert-banner--yellow">
            ⚠️ No tienes una práctica activa en este momento.
          </div>
        )}

        <div className="panel">
          <div className="panel__header">
            <h3 className="panel__title">Historial de registros</h3>
          </div>
          <Table columns={columnas} data={registros || []} loading={loadR}
            emptyMessage="Aún no has registrado horas" />
        </div>

        <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Registrar Horas">
          <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <Input label="Fecha" name="fecha" type="date" value={form.fecha} onChange={onChange} required />
            <Input label="Cantidad de horas" name="horas" type="number"
              value={form.horas} onChange={onChange} placeholder="Ej: 8" required />
            <div className="textarea-field">
              <label className="textarea-label">
                Descripción <span>*</span>
              </label>
              <textarea className="textarea" name="descripcion" value={form.descripcion}
                onChange={onChange} rows={3} placeholder="¿Qué actividades realizaste?" />
            </div>
            <Button type="submit" fullWidth disabled={loading}>
              {loading ? 'Guardando...' : 'Guardar registro'}
            </Button>
          </form>
        </Modal>

      </div>
    </MainLayout>
  )
}

export default HorasPage