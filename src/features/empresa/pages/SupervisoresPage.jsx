// src/features/empresa/pages/SupervisoresPage.jsx
// La empresa invita y gestiona a sus supervisores (jefes de área que acompañan a los practicantes)
import { useState } from 'react'
import { UserPlus } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import Table  from '../../../shared/components/Table/Table'
import Modal  from '../../../shared/components/Modal/Modal'
import Button from '../../../shared/components/Button/Button'
import Input  from '../../../shared/components/Input/Input'
import { getSupervisores, invitarSupervisor, toggleSupervisor } from '../api/empresaApi'
import useFetch from '../../../shared/hooks/useFetch'
import { useNotification } from '../../../shared/context/NotificationContext'
import '../../../shared/styles/dashboard.css'
import './SupervisoresPage.css'

const estadoSupervisor = (s) => {
  if (s.pendiente) return { badge: 'badge--yellow', label: 'Invitación pendiente' }
  if (s.activo)    return { badge: 'badge--green',  label: 'Activo' }
  return                  { badge: 'badge--gray',   label: 'Desactivado' }
}

const SupervisoresPage = () => {
  const { success, error } = useNotification()
  const { data: supervisores, loading, refetch } = useFetch(getSupervisores)
  const [modalOpen, setModalOpen] = useState(false)
  const [enviando,  setEnviando]  = useState(false)
  const [form, setForm] = useState({ nombre: '', email: '' })

  const onChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const invitar = async (e) => {
    e.preventDefault()
    if (!form.nombre.trim() || !form.email.trim()) { error('Completa el nombre y el correo'); return }
    setEnviando(true)
    try {
      await invitarSupervisor({ nombre: form.nombre.trim(), email: form.email.trim() })
      success(`Invitación enviada a ${form.email.trim()}`)
      setModalOpen(false)
      setForm({ nombre: '', email: '' })
      refetch()
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo enviar la invitación')
    } finally { setEnviando(false) }
  }

  const cambiarEstado = async (s) => {
    const accion = s.activo ? 'desactivar' : 'reactivar'
    if (s.activo && !window.confirm(`¿Desactivar a ${s.nombre}? Perderá el acceso de inmediato.`)) return
    try {
      await toggleSupervisor(s.id)
      success(`Supervisor ${s.activo ? 'desactivado' : 'reactivado'}`)
      refetch()
    } catch (err) {
      error(err.response?.data?.message || `No se pudo ${accion} al supervisor`)
    }
  }

  const columnas = [
    { key: 'nombre', label: 'Nombre' },
    { key: 'email',  label: 'Correo' },
    {
      key: 'estado', label: 'Estado',
      render: s => {
        const e = estadoSupervisor(s)
        return <span className={`badge ${e.badge}`}>{e.label}</span>
      },
    },
    {
      key: 'acciones', label: 'Acciones',
      render: s => s.pendiente
        ? <span className="sup-hint">Esperando activación</span>
        : (
          <Button size="sm" variant={s.activo ? 'danger' : 'outline'} onClick={() => cambiarEstado(s)}>
            {s.activo ? 'Desactivar' : 'Reactivar'}
          </Button>
        ),
    },
  ]

  return (
    <MainLayout title="Supervisores">
      <div className="sup-page">
        <div className="page-header">
          <div>
            <h2 className="page-header__title">Supervisores</h2>
            <p className="page-header__sub">
              Invita a los jefes de área que acompañan a tus practicantes. Cada uno solo ve las prácticas que le asignes.
            </p>
          </div>
          <Button onClick={() => setModalOpen(true)}>
            <UserPlus size={15} style={{ marginRight: '.35rem' }} /> Invitar supervisor
          </Button>
        </div>

        <Table
          columns={columnas}
          data={supervisores ?? []}
          loading={loading}
          emptyMessage="Aún no has invitado supervisores"
        />

        <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Invitar supervisor">
          <form className="sup-form" onSubmit={invitar}>
            <Input label="Nombre completo" name="nombre" value={form.nombre} onChange={onChange}
              placeholder="Ej: Rosa Quispe" required />
            <Input label="Correo" name="email" type="email" value={form.email} onChange={onChange}
              placeholder="correo@empresa.com" required />
            <p className="sup-hint">
              Recibirá un código por correo para activar su cuenta. La invitación expira en 48 horas.
            </p>
            <Button type="submit" fullWidth disabled={enviando}>
              {enviando ? 'Enviando...' : 'Enviar invitación'}
            </Button>
          </form>
        </Modal>
      </div>
    </MainLayout>
  )
}

export default SupervisoresPage
