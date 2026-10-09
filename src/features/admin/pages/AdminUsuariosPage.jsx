// src/features/admin/pages/AdminUsuariosPage.jsx
// El administrador ve todas las cuentas de su institución, invita personal y activa o desactiva cuentas
import { useMemo, useState } from 'react'
import { UserPlus } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import Table  from '../../../shared/components/Table/Table'
import Modal  from '../../../shared/components/Modal/Modal'
import Button from '../../../shared/components/Button/Button'
import Input  from '../../../shared/components/Input/Input'
import { getUsuariosInstitucion, invitarUsuario, toggleUsuarioActivo } from '../api/adminApi'
import useFetch from '../../../shared/hooks/useFetch'
import { useNotification } from '../../../shared/context/NotificationContext'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { ROLES } from '../../../config/constants'
import '../../../shared/styles/dashboard.css'
import './AdminPages.css'
import { ETIQUETA_ROL } from '../../../config/etiquetas'

const ROL_LABEL = ETIQUETA_ROL

// Roles que gestiona el administrador, en el orden del filtro
const ROLES_FILTRO = [ROLES.ESTUDIANTE, ROLES.EMPRESA, ROLES.SUPERVISOR_EMPRESA, ROLES.COORDINADOR, ROLES.ADMIN_INSTITUCION]

const FILTROS = [
  { key: 'TODOS', label: 'Todos' },
  ...ROLES_FILTRO.map(key => ({ key, label: ROL_LABEL[key] })),
]

const estadoCuenta = (u) => {
  if (u.pendiente) return { badge: 'badge--yellow', label: 'Invitación pendiente' }
  if (u.activo)    return { badge: 'badge--green',  label: 'Activa' }
  return                  { badge: 'badge--gray',   label: 'Desactivada' }
}

const AdminUsuariosPage = () => {
  const { success, error } = useNotification()
  const { user } = useAuthContext()
  const { data: usuarios, loading, refetch } = useFetch(getUsuariosInstitucion)
  const [filtro,    setFiltro]    = useState('TODOS')
  const [modalOpen, setModalOpen] = useState(false)
  const [enviando,  setEnviando]  = useState(false)
  const [form, setForm] = useState({ nombre: '', email: '', rol: ROLES.COORDINADOR })

  const filtrados = useMemo(
    () => (usuarios || []).filter(u => filtro === 'TODOS' || u.rol === filtro),
    [usuarios, filtro]
  )

  const onChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const invitar = async (e) => {
    e.preventDefault()
    if (!form.nombre.trim() || !form.email.trim()) { error('Completa el nombre y el correo'); return }
    setEnviando(true)
    try {
      await invitarUsuario({ nombre: form.nombre.trim(), email: form.email.trim(), rol: form.rol })
      success(`Invitación enviada a ${form.email.trim()}`)
      setModalOpen(false)
      setForm({ nombre: '', email: '', rol: ROLES.COORDINADOR })
      refetch()
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo enviar la invitación')
    } finally { setEnviando(false) }
  }

  const cambiarEstado = async (u) => {
    if (u.activo && !window.confirm(`¿Desactivar la cuenta de ${u.nombre}? Perderá el acceso de inmediato.`)) return
    try {
      await toggleUsuarioActivo(u.id)
      success(`Cuenta ${u.activo ? 'desactivada' : 'reactivada'}`)
      refetch()
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo cambiar el estado de la cuenta')
    }
  }

  const columnas = [
    {
      key: 'nombre', label: 'Nombre',
      render: u => (
        <div>
          <p className="adm-nombre">{u.nombre}</p>
          <p className="adm-sub">{u.email}</p>
        </div>
      ),
    },
    {
      key: 'rol', label: 'Rol',
      render: u => (
        <div>
          <p>{ROL_LABEL[u.rol] || 'Sin rol'}</p>
          {u.empresaNombre && <p className="adm-sub">{u.empresaNombre}</p>}
        </div>
      ),
    },
    {
      key: 'estado', label: 'Estado',
      render: u => {
        const e = estadoCuenta(u)
        return <span className={`badge ${e.badge}`}>{e.label}</span>
      },
    },
    {
      key: 'acciones', label: 'Acciones',
      render: u => {
        if (u.id === user?.id) return <span className="adm-sub">Tu cuenta</span>
        if (u.pendiente)       return <span className="adm-sub">Esperando activación</span>
        return (
          <Button size="sm" variant={u.activo ? 'danger' : 'outline'} onClick={() => cambiarEstado(u)}>
            {u.activo ? 'Desactivar' : 'Reactivar'}
          </Button>
        )
      },
    },
  ]

  return (
    <MainLayout title="Usuarios">
      <div className="adm-page">
        <div className="page-header">
          <div>
            <h2 className="page-header__title">Usuarios de la institución</h2>
            <p className="page-header__sub">
              Invita coordinadores y administradores. Estudiantes y empresas se registran con el código de la institución.
            </p>
          </div>
          <Button onClick={() => setModalOpen(true)}>
            <UserPlus size={15} style={{ marginRight: '.35rem' }} /> Invitar
          </Button>
        </div>

        <div className="adm-filtros" role="tablist" aria-label="Filtrar por rol">
          {FILTROS.map(f => (
            <button key={f.key} type="button" role="tab" aria-selected={filtro === f.key}
              className={`adm-filtro${filtro === f.key ? ' adm-filtro--activo' : ''}`}
              onClick={() => setFiltro(f.key)}>
              {f.label}
            </button>
          ))}
        </div>

        <Table columns={columnas} data={filtrados} loading={loading} emptyMessage="No hay cuentas con este rol" />

        <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Invitar a la institución">
          <form className="adm-form" onSubmit={invitar}>
            <Input label="Nombre completo" name="nombre" value={form.nombre} onChange={onChange} required />
            <Input label="Correo" name="email" type="email" value={form.email} onChange={onChange} required />
            <div className="input-field">
              <label className="input-field__label" htmlFor="adm-rol">Rol</label>
              <select id="adm-rol" name="rol" value={form.rol} onChange={onChange} className="input-field__control">
                <option value={ROLES.COORDINADOR}>Coordinador</option>
                <option value={ROLES.ADMIN_INSTITUCION}>Administrador</option>
              </select>
            </div>
            <p className="adm-sub">Recibirá un código por correo para activar su cuenta. La invitación expira en 48 horas.</p>
            <Button type="submit" fullWidth disabled={enviando}>
              {enviando ? 'Enviando...' : 'Enviar invitación'}
            </Button>
          </form>
        </Modal>
      </div>
    </MainLayout>
  )
}

export default AdminUsuariosPage
