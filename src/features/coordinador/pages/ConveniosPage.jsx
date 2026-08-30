import { useState, useEffect } from 'react'
import { PlusCircle, Trash2 } from 'lucide-react'
import MainLayout from '../../../components/layout/MainLayout'
import Table from '../../../components/common/Table/Table'
import Modal from '../../../components/common/Modal/Modal'
import Button from '../../../components/common/Button/Button'
import Input from '../../../components/common/Input/Input'
import { getConvenios, createConvenio, deleteConvenio } from '../../../api/convenioApi'
import useFetch from '../../../hooks/useFetch'
import { useNotification } from '../../../context/NotificationContext'
import { formatDate, diasRestantes } from '../../../utils/formatDate'
import axiosInstance from '../../../api/axiosInstance'
import '../../../assets/styles/dashboard.css'

const toArray = (res) => {
  if (!res) return []
  if (Array.isArray(res)) return res
  if (Array.isArray(res.data)) return res.data
  if (Array.isArray(res.data?.content)) return res.data.content
  if (Array.isArray(res.content)) return res.content
  return []
}

const ConveniosPage = () => {
  const { success, error } = useNotification()
  const [modalOpen, setModalOpen] = useState(false)
  const [loading,   setLoading]   = useState(false)
  const [form, setForm] = useState({ empresaId: '', descripcion: '', fechaInicio: '', fechaFin: '' })
  const [empresas, setEmpresas]   = useState([])

  const { data: convenios, loading: loadC, refetch } = useFetch(getConvenios)

  useEffect(() => {
    axiosInstance.get('/usuarios/rol/EMPRESA')
      .then(res => {
        console.log('RAW empresas:', res)
        setEmpresas(toArray(res))
      })
      .catch(() => {})
  }, [])

  const onChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!form.empresaId || !form.descripcion || !form.fechaInicio || !form.fechaFin) {
      error('Completa todos los campos'); return
    }
    setLoading(true)
    try {
      await createConvenio({
        empresa:     { id: Number(form.empresaId) },
        descripcion: form.descripcion,
        fechaInicio: form.fechaInicio,
        fechaFin:    form.fechaFin,
      })
      success('Convenio creado correctamente')
      setModalOpen(false)
      setForm({ empresaId: '', descripcion: '', fechaInicio: '', fechaFin: '' })
      refetch()
    } catch { error('Error al crear el convenio') }
    finally  { setLoading(false) }
  }

  const handleEliminar = async (id) => {
    if (!window.confirm('¿Eliminar este convenio?')) return
    try { await deleteConvenio(id); success('Convenio eliminado'); refetch() }
    catch { error('Error al eliminar') }
  }

  const columnas = [
    { key: 'empresa',     label: 'Empresa',     render: r => r.empresa?.nombre || '—' },
    { key: 'descripcion', label: 'Descripción', render: r => r.descripcion     || '—' },
    { key: 'fechaInicio', label: 'Inicio',      render: r => formatDate(r.fechaInicio) },
    { key: 'fechaFin',    label: 'Vencimiento', render: r => formatDate(r.fechaFin)    },
    { key: 'estado', label: 'Estado',
      render: r => {
        const dias = diasRestantes(r.fechaFin)
        const mod  = dias <= 0 ? 'red' : dias <= 30 ? 'yellow' : 'green'
        const txt  = dias <= 0 ? 'VENCIDO' : dias <= 30 ? `${dias}d` : 'VIGENTE'
        return <span className={`badge badge--${mod}`}>{txt}</span>
      }
    },
    { key: 'acciones', label: 'Acciones',
      render: r => (
        <Button size="sm" variant="danger" onClick={() => handleEliminar(r.id)}>
          <Trash2 size={13} style={{ marginRight: '.25rem' }} /> Eliminar
        </Button>
      )
    },
  ]

  const resumen = [
    { label: 'Total convenios',       value: convenios?.length || 0,                                              icon: '🤝', mod: 'blue'   },
    { label: 'Vigentes',              value: convenios?.filter(c => diasRestantes(c.fechaFin) > 30).length  || 0, icon: '✅', mod: 'green'  },
    { label: 'Por vencer / vencidos', value: convenios?.filter(c => diasRestantes(c.fechaFin) <= 30).length || 0, icon: '⚠️', mod: 'yellow' },
  ]

  return (
    <MainLayout title="Gestión de Convenios">
      <div className="page">

        <div className="page-header">
          <div className="page-header__info">
            <h2 className="page-header__title">Convenios</h2>
            <p className="page-header__sub">Administra los convenios con empresas</p>
          </div>
          <Button onClick={() => setModalOpen(true)}>
            <PlusCircle size={15} style={{ marginRight: '.4rem' }} /> Nuevo convenio
          </Button>
        </div>

        <div className="kpi-grid kpi-grid--3">
          {resumen.map(k => (
            <div key={k.label} className={`kpi-card kpi-card--${k.mod}`}>
              <p className="kpi-card__icon">{k.icon}</p>
              <p className="kpi-card__value">{k.value}</p>
              <p className="kpi-card__label">{k.label}</p>
            </div>
          ))}
        </div>

        <div className="panel">
          <Table
            columns={columnas}
            data={convenios || []}
            loading={loadC}
            emptyMessage="No hay convenios registrados"
          />
        </div>

        <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Nuevo Convenio">
          <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

            <div className="input-group">
              <label className="input-label">Empresa</label>
              <select
                name="empresaId"
                value={form.empresaId}
                onChange={onChange}
                className="input"
                required
              >
                <option value="">Selecciona una empresa</option>
                {empresas.map(e => (
                  <option key={e.id} value={e.id}>{e.nombre}</option>
                ))}
              </select>
            </div>

            <Input
              label="Descripción del convenio"
              name="descripcion"
              value={form.descripcion}
              onChange={onChange}
              placeholder="Ej: Convenio marco de prácticas 2026"
              required
            />

            <div className="form-grid-2">
              <Input label="Fecha inicio" name="fechaInicio" type="date"
                value={form.fechaInicio} onChange={onChange} required />
              <Input label="Fecha fin"    name="fechaFin"    type="date"
                value={form.fechaFin}    onChange={onChange} required />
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