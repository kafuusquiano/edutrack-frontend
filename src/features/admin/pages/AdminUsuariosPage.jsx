// src/features/admin/pages/AdminUsuariosPage.jsx
// El administrador ve todas las cuentas de su institución, invita personal y activa o desactiva cuentas
import { useId, useMemo, useState } from 'react'
import { UserPlus } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import { getUsuariosInstitucion, invitarUsuario, toggleUsuarioActivo } from '../api/adminApi'
import useFetch from '../../../shared/hooks/useFetch'
import { useNotification } from '../../../shared/context/NotificationContext'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { ROLES } from '../../../config/constants'
import { ETIQUETA_ROL } from '../../../config/etiquetas'
import { Avatar, BandaRol, Boton, Campo, Dialogo, EncabezadoPagina, Estado, Filtros, ModalConfirmacion, Panel, PARTE_DE_ROL, Tabla } from '../../../shared/ui'
import './AdminPages.css'
import { t } from '../../../shared/i18n'

const ROL_LABEL = ETIQUETA_ROL

// Roles que gestiona el administrador, en el orden del filtro
const ROLES_FILTRO = [ROLES.ESTUDIANTE, ROLES.EMPRESA, ROLES.SUPERVISOR_EMPRESA, ROLES.COORDINADOR, ROLES.ADMIN_INSTITUCION]

const estadoCuenta = (u) => {
  if (u.pendiente) return { tono: 'pendiente', etiqueta: 'Invitación pendiente' }
  if (u.activo)    return { tono: 'ok',        etiqueta: 'Activa' }
  return                  { tono: 'neutro',    etiqueta: 'Desactivada' }
}

const VACIO = { nombre: '', email: '', rol: ROLES.COORDINADOR }

const AdminUsuariosPage = () => {
  const { success, error } = useNotification()
  const { user } = useAuthContext()
  const { data: usuarios, loading, error: errorCarga, refetch } = useFetch(getUsuariosInstitucion, [], { silencioso: true })
  const [filtro,    setFiltro]    = useState('TODOS')
  const [busqueda,  setBusqueda]  = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [enviando,  setEnviando]  = useState(false)
  const [form, setForm] = useState(VACIO)
  const [errores, setErrores] = useState({})
  const [desactivando, setDesactivando] = useState(null)
  const [reactivando, setReactivando] = useState(null)
  const idForm = useId()

  const lista = usuarios || []
  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return lista.filter(u => (filtro === 'TODOS' || u.rol === filtro)
      && (!q || `${u.nombre} ${u.email} ${u.empresaNombre || ''}`.toLowerCase().includes(q)))
  }, [lista, filtro, busqueda])

  const onChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
    if (errores[e.target.name]) setErrores(x => ({ ...x, [e.target.name]: undefined }))
  }
  const cerrarInvitacion = () => { setModalOpen(false); setForm(VACIO); setErrores({}) }

  const invitar = async (e) => {
    e.preventDefault()
    const faltan = {
      nombre: form.nombre.trim() ? undefined : 'Escribe el nombre completo.',
      email: form.email.trim() ? undefined : 'Escribe el correo.',
    }
    if (faltan.nombre || faltan.email) { setErrores(faltan); return }
    setEnviando(true)
    try {
      await invitarUsuario({ nombre: form.nombre.trim(), email: form.email.trim(), rol: form.rol })
      success(t('Invitación enviada a {{correo}}', { correo: form.email.trim() }))
      cerrarInvitacion()
      refetch()
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo enviar la invitación')
    } finally { setEnviando(false) }
  }

  // Desactivar pide confirmación (pierde el acceso al momento); reactivar no
  const cambiarEstado = async (u) => {
    try {
      setReactivando(u.activo ? null : u.id)
      await toggleUsuarioActivo(u.id)
      success(u.activo ? 'Cuenta desactivada' : 'Cuenta reactivada')
      refetch()
    } catch (err) {
      if (u.activo) throw err   // el diálogo de confirmación muestra el error
      error(err.response?.data?.message || 'No se pudo cambiar el estado de la cuenta')
    } finally {
      setReactivando(null)
    }
  }

  const columnas = [
    {
      clave: 'nombre', etiqueta: 'Cuenta', principal: true,
      render: u => (
        <span className="adm-persona">
          <Avatar nombre={u.nombre} tamano="sm" decorativo className={`adm-avatar adm-avatar--${PARTE_DE_ROL[u.rol] || 'institucion'}`} />
          <span className="adm-persona__textos">
            <span className="adm-persona__nombre">{u.nombre}</span>
            <span className="adm-sub">{u.email}</span>
          </span>
        </span>
      ),
    },
    {
      clave: 'rol', etiqueta: 'Rol',
      render: u => (
        <span className="adm-rol">
          <BandaRol rol={u.rol} className="adm-banda">{ROL_LABEL[u.rol] || t('Sin rol')}</BandaRol>
          {u.empresaNombre && <span className="adm-sub">{u.empresaNombre}</span>}
        </span>
      ),
    },
    { clave: 'estado', etiqueta: 'Estado', render: u => { const e = estadoCuenta(u); return <Estado tono={e.tono}>{e.etiqueta}</Estado> } },
    {
      clave: 'acciones', etiqueta: 'Acción', alinear: 'fin',
      render: u => {
        if (u.id === user?.id) return <span className="adm-sub">{t('Tu cuenta')}</span>
        if (u.pendiente)       return <span className="adm-sub">{t('Esperando activación')}</span>
        return u.activo
          ? <Boton tamano="sm" variante="fantasma" className="adm-desactivar" onClick={() => setDesactivando(u)}>Desactivar</Boton>
          : <Boton tamano="sm" variante="secundario" cargando={reactivando === u.id} onClick={() => cambiarEstado(u)}>Reactivar</Boton>
      },
    },
  ]

  const opciones = [
    { valor: 'TODOS', etiqueta: 'Todos', conteo: usuarios ? lista.length : undefined },
    ...ROLES_FILTRO.map(r => ({ valor: r, etiqueta: ROL_LABEL[r], conteo: usuarios ? lista.filter(u => u.rol === r).length : undefined })),
  ]

  return (
    <MainLayout title="Usuarios">
      <div className="adm">
        <EncabezadoPagina titulo="Usuarios de la institución"
          descripcion="Invita coordinadores y administradores. Estudiantes y empresas se registran con el código de la institución."
          acciones={<Boton icono={UserPlus} onClick={() => setModalOpen(true)}>Invitar</Boton>} />

        <Panel relleno={false}>
          <div className="adm-filtros">
            <Filtros etiqueta="Filtrar por rol" valor={filtro} onCambiar={setFiltro} opciones={opciones}
              busqueda={busqueda} onBuscar={setBusqueda} placeholderBusqueda="Buscar nombre, correo o empresa" />
          </div>
          <Tabla etiqueta="Usuarios de la institución" columnas={columnas} filas={filtrados}
            cargando={loading && !usuarios} error={usuarios ? null : errorCarga} onReintentar={refetch}
            vacio={{ titulo: 'No hay cuentas con este filtro', texto: busqueda ? 'Prueba con otra búsqueda.' : undefined }} />
        </Panel>
      </div>

      <Dialogo abierto={modalOpen} onCerrar={cerrarInvitacion} cerrable={!enviando} titulo="Invitar a la institución" tamano="sm"
        descripcion="Recibirá un código por correo para activar su cuenta. La invitación expira en 48 horas."
        pie={<>
          <Boton variante="secundario" onClick={cerrarInvitacion} disabled={enviando}>Cancelar</Boton>
          <Boton type="submit" form={idForm} cargando={enviando}>Enviar invitación</Boton>
        </>}>
        <form id={idForm} className="adm-form" onSubmit={invitar} noValidate>
          <Campo etiqueta="Nombre completo" name="nombre" value={form.nombre} onChange={onChange} requerido autoComplete="name" error={errores.nombre} />
          <Campo etiqueta="Correo" name="email" type="email" value={form.email} onChange={onChange} requerido autoComplete="email" error={errores.email} />
          <Campo como="select" etiqueta="Rol" name="rol" value={form.rol} onChange={onChange}>
            <option value={ROLES.COORDINADOR}>{t('Coordinador')}</option>
            <option value={ROLES.ADMIN_INSTITUCION}>{t('Administrador')}</option>
          </Campo>
        </form>
      </Dialogo>

      <ModalConfirmacion abierto={Boolean(desactivando)} onCerrar={() => setDesactivando(null)} peligro
        titulo="Desactivar cuenta" textoConfirmar="Desactivar"
        mensaje={desactivando ? t('{{nombre}} perderá el acceso de inmediato. Puedes reactivarla después.', { nombre: desactivando.nombre }) : ''}
        onConfirmar={async () => { await cambiarEstado(desactivando); setDesactivando(null) }} />
    </MainLayout>
  )
}

export default AdminUsuariosPage
