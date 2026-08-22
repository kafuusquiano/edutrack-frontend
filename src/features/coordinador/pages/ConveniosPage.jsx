import { useState } from 'react'
import MainLayout from '../../../components/layout/MainLayout'
import Table from '../../../components/common/Table/Table'
import Modal from '../../../components/common/Modal/Modal'
import Button from '../../../components/common/Button/Button'
import Input from '../../../components/common/Input/Input'
import { getConvenios, createConvenio, deleteConvenio } from '../../../api/convenioApi'
import useFetch from '../../../hooks/useFetch'
import { useNotification } from '../../../context/NotificationContext'
import { formatDate, diasRestantes } from '../../../utils/formatDate'

const ConveniosPage = () => {
  const { success, error } = useNotification()
  const [modalOpen, setModalOpen] = useState(false)
  const [loading,   setLoading]   = useState(false)
  const [form, setForm] = useState({
    empresaId:   '',
    descripcion: '',
    fechaInicio: '',
    fechaFin:    '',
  })

  const { data: convenios, loading: loadC, refetch } = useFetch(getConvenios)

  const onChange = (e) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!form.descripcion || !form.fechaInicio || !form.fechaFin) {
      error('Completa todos los campos'); return
    }
    setLoading(true)
    try {
      await createConvenio(form)
      success('Convenio creado correctamente')
      setModalOpen(false)
      setForm({ empresaId: '', descripcion: '', fechaInicio: '', fechaFin: '' })
      refetch()
    } catch {
      error('Error al crear el convenio')
    } finally {
      setLoading(false)
    }
  }

  const handleEliminar = async (id) => {
    if (!window.confirm('¿Eliminar este convenio?')) return
    try {
      await deleteConvenio(id)
      success('Convenio eliminado')
      refetch()
    } catch {
      error('Error al eliminar')
    }
  }

  const columnas = [
    { key: 'empresa',     label: 'Empresa',     render: r => r.empresa?.nombre || '—' },
    { key: 'descripcion', label: 'Descripción', render: r => r.descripcion     || '—' },
    { key: 'fechaInicio', label: 'Inicio',      render: r => formatDate(r.fechaInicio) },
    { key: 'fechaFin',    label: 'Vencimiento', render: r => formatDate(r.fechaFin)    },
    { key: 'estado',      label: 'Estado',
      render: r => {
        const dias  = diasRestantes(r.fechaFin)
        const color = dias <= 0 ? 'bg-red-100 text-red-700' :
                      dias <= 30 ? 'bg-yellow-100 text-yellow-700' :
                      'bg-green-100 text-green-700'
        const label = dias <= 0 ? 'VENCIDO' : dias <= 30 ? `${dias}d` : 'VIGENTE'
        return (
          <span className={`text-xs font-semibold px-3 py-1 rounded-full ${color}`}>
            {label}
          </span>
        )
      }
    },
    { key: 'acciones', label: 'Acciones',
      render: r => (
        <Button size="sm" variant="danger" onClick={() => handleEliminar(r.id)}>
          Eliminar
        </Button>
      )
    },
  ]

  return (
    <MainLayout title="Gestión de Convenios">
      <div className="space-y-6">

        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Convenios</h2>
            <p className="text-slate-500 text-sm">Administra los convenios con empresas</p>
          </div>
          <Button onClick={() => setModalOpen(true)}>
            + Nuevo convenio
          </Button>
        </div>

        {/* Resumen */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total convenios',    value: convenios?.length || 0,                                                                    icon: '🤝', color: 'bg-blue-50   border-blue-200'   },
            { label: 'Vigentes',           value: convenios?.filter(c => diasRestantes(c.fechaFin) > 30).length  || 0,                       icon: '✅', color: 'bg-green-50  border-green-200'  },
            { label: 'Por vencer / vencidos', value: convenios?.filter(c => diasRestantes(c.fechaFin) <= 30).length || 0,                    icon: '⚠️', color: 'bg-yellow-50 border-yellow-200' },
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
            data={convenios || []}
            loading={loadC}
            emptyMessage="No hay convenios registrados"
          />
        </div>

        {/* Modal nuevo convenio */}
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title="Nuevo Convenio"
        >
          <form onSubmit={onSubmit} className="space-y-4">
            <Input
              label="Descripción del convenio"
              name="descripcion"
              value={form.descripcion}
              onChange={onChange}
              placeholder="Ej: Convenio marco de prácticas 2026"
              required
            />
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Fecha inicio"
                name="fechaInicio"
                type="date"
                value={form.fechaInicio}
                onChange={onChange}
                required
              />
              <Input
                label="Fecha fin"
                name="fechaFin"
                type="date"
                value={form.fechaFin}
                onChange={onChange}
                required
              />
            </div>
            <Button type="submit" fullWidth disabled={loading}>
              {loading ? 'Guardando...' : 'Crear convenio'}
            </Button>
          </form>
        </Modal>

      </div>
    </MainLayout>
  )
}

export default ConveniosPage