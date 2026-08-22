import { useState } from 'react'
import MainLayout from '../../../components/layout/MainLayout'
import Table from '../../../components/common/Table/Table'
import Modal from '../../../components/common/Modal/Modal'
import Button from '../../../components/common/Button/Button'
import Input from '../../../components/common/Input/Input'
import HorasProgress from '../components/HorasProgress'
import { getHorasBySolicitud, registrarHoras } from '../../../api/horasApi'
import { getMisSolicitudes } from '../../../api/solicitudApi'
import useFetch from '../../../hooks/useFetch'
import { useNotification } from '../../../context/NotificationContext'
import { formatDate } from '../../../utils/formatDate'
import { useState as useS } from 'react'

const HorasPage = () => {
  const { success, error } = useNotification()
  const [modalOpen, setModalOpen] = useState(false)
  const [loading,   setLoading]   = useState(false)
  const [form, setForm] = useState({ fecha: '', horas: '', descripcion: '' })

  const { data: solicitudes } = useFetch(getMisSolicitudes)

  const activa = solicitudes?.find(s =>
    s.estado === 'EN_CURSO' || s.estado === 'APROBADA'
  )

  const { data: registros, loading: loadR, refetch } = useFetch(
    () => activa ? getHorasBySolicitud(activa.id) : Promise.resolve({ data: [] }),
    [activa?.id]
  )

  const onChange = (e) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!form.fecha || !form.horas || !form.descripcion) {
      error('Completa todos los campos'); return
    }
    if (!activa) { error('No tienes una práctica activa'); return }
    setLoading(true)
    try {
      await registrarHoras({ ...form, solicitudId: activa.id })
      success('Horas registradas correctamente')
      setModalOpen(false)
      setForm({ fecha: '', horas: '', descripcion: '' })
      refetch()
    } catch {
      error('Error al registrar horas')
    } finally {
      setLoading(false)
    }
  }

  const columnas = [
    { key: 'fecha',       label: 'Fecha',       render: r => formatDate(r.fecha) },
    { key: 'horas',       label: 'Horas',       render: r => `${r.horas} hrs`    },
    { key: 'descripcion', label: 'Descripción', render: r => r.descripcion || '—' },
  ]

  return (
    <MainLayout title="Registro de Horas">
      <div className="space-y-6">

        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Mis Horas</h2>
            <p className="text-slate-500 text-sm">Registra y controla tus horas de práctica</p>
          </div>
          {activa && (
            <Button onClick={() => setModalOpen(true)}>
              + Registrar horas
            </Button>
          )}
        </div>

        {/* Progreso */}
        {activa ? (
          <HorasProgress solicitudId={activa.id} horasRequeridas={480} />
        ) : (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-sm text-yellow-700">
            ⚠️ No tienes una práctica activa en este momento.
          </div>
        )}

        {/* Tabla */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h3 className="font-semibold text-slate-700 mb-4">Historial de registros</h3>
          <Table
            columns={columnas}
            data={registros || []}
            loading={loadR}
            emptyMessage="Aún no has registrado horas"
          />
        </div>

        {/* Modal */}
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title="Registrar Horas"
        >
          <form onSubmit={onSubmit} className="space-y-4">
            <Input
              label="Fecha"
              name="fecha"
              type="date"
              value={form.fecha}
              onChange={onChange}
              required
            />
            <Input
              label="Cantidad de horas"
              name="horas"
              type="number"
              value={form.horas}
              onChange={onChange}
              placeholder="Ej: 8"
              required
            />
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-600">
                Descripción <span className="text-red-500">*</span>
              </label>
              <textarea
                name="descripcion"
                value={form.descripcion}
                onChange={onChange}
                rows={3}
                placeholder="¿Qué actividades realizaste?"
                className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400 resize-none"
              />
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