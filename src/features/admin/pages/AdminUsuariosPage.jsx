// src/features/admin/pages/AdminUsuariosPage.jsx
// El administrador ve todas las cuentas de su institución, invita personal y activa o desactiva cuentas
import { useMemo, useState } from 'react'
import { UserPlus } from 'lucide-react'
import MainLayout from '../../../components/layout/MainLayout'
import Table  from '../../../components/common/Table/Table'
import Modal  from '../../../components/common/Modal/Modal'
import Button from '../../../components/common/Button/Button'
import Input  from '../../../components/common/Input/Input'
import { getUsuariosInstitucion, invitarUsuario, toggleUsuarioActivo } from '../../../api/adminApi'
import useFetch from '../../../hooks/useFetch'
import { useNotification } from '../../../context/NotificationContext'
import { useAuthContext } from '../../auth/AuthContext'
import { ROLES } from '../../../utils/constants'
import '../../../assets/styles/dashboard.css'
import './AdminPages.css'

const ROL_LABEL = {
  [ROLES.ESTUDIANTE]:         'Estudiante',
  [ROLES.EMPRESA]:            'Empresa',
  [ROLES.SUPERVISOR_EMPRESA]: 'Supervisor',
  [ROLES.COORDINADOR]:        'Coordinador',
  [ROLES.ADMIN_INSTITUCION]:  'Administrador',
}

const FILTROS = [
  { key: 'TODOS', label: 'Todos' },
  ...Object.entries(ROL_LABEL).map(([key, label]) => ({ key, label })),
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
