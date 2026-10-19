// src/features/empresa/pages/SupervisoresPage.jsx
// La empresa invita y gestiona a sus supervisores (jefes de área que acompañan a los practicantes)
import { useId, useState } from 'react'
import { UserPlus } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import { Avatar, Boton, Campo, Dialogo, EncabezadoPagina, Estado, ModalConfirmacion, Panel, Tabla } from '../../../shared/ui'
import { getSupervisores, invitarSupervisor, toggleSupervisor } from '../api/empresaApi'
import useFetch from '../../../shared/hooks/useFetch'
import { useNotification } from '../../../shared/context/NotificationContext'
import './SupervisoresPage.css'
import { t } from '../../../shared/i18n'

const estadoSupervisor = (s) => {
  if (s.pendiente) return { tono: 'pendiente', etiqueta: 'Invitación pendiente' }
  if (s.activo)    return { tono: 'ok',        etiqueta: 'Activo' }
  return                  { tono: 'neutro',    etiqueta: 'Desactivado' }
}

const VACIO = { nombre: '', email: '' }

const SupervisoresPage = () => {
  const { success, error } = useNotification()
  const { data, loading, error: errorCarga, refetch } = useFetch(getSupervisores, [], { silencioso: true })
  const [invitando, setInvitando] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [form, setForm] = useState(VACIO)
  const [errores, setErrores] = useState({})
  const [desactivando, setDesactivando] = useState(null)
  const [reactivando, setReactivando] = useState(null)
  const idForm = useId()
  const supervisores = data || []

  const onChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
    if (errores[e.target.name]) setErrores(x => ({ ...x, [e.target.name]: undefined }))
  }
  const cerrarInvitacion = () => { setInvitando(false); setForm(VACIO); setErrores({}) }

  const invitar = async (e) => {
    e.preventDefault()
    const faltan = {
      nombre: form.nombre.trim() ? undefined : 'Escribe el nombre completo.',
      email: form.email.trim() ? undefined : 'Escribe el correo.',
    }
    if (faltan.nombre || faltan.email) { setErrores(faltan); return }
    setEnviando(true)
    try {
      await invitarSupervisor({ nombre: form.nombre.trim(), email: form.email.trim() })
      success(t('Invitación enviada a {{correo}}', { correo: form.email.trim() }))
      cerrarInvitacion()
      refetch()
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo enviar la invitación')
    } finally { setEnviando(false) }
  }

  // Desactivar pide confirmación (pierde el acceso al momento); reactivar no
  const alternar = async (s) => {
    try {
      setReactivando(s.activo ? null : s.id)
      await toggleSupervisor(s.id)
      success(s.activo ? 'Supervisor desactivado' : 'Supervisor reactivado')
      refetch()
    } catch (err) {
      if (s.activo) throw err   // el diálogo de confirmación muestra el error
      error(err.response?.data?.message || 'No se pudo reactivar al supervisor')
    } finally {
      setReactivando(null)
    }
  }

  const columnas = [
    {
      clave: 'nombre', etiqueta: 'Supervisor', principal: true,
      render: s => <span className="spv-persona"><Avatar nombre={s.nombre} tamano="sm" decorativo />{s.nombre}</span>,
    },
    { clave: 'email', etiqueta: 'Correo', render: s => <span className="spv-correo">{s.email}</span> },
    { clave: 'estado', etiqueta: 'Estado', render: s => { const e = estadoSupervisor(s); return <Estado tono={e.tono}>{e.etiqueta}</Estado> } },
    {
      clave: 'acciones', etiqueta: 'Acción', alinear: 'fin',
      render: s => s.pendiente
        ? <span className="spv-espera">{t('Esperando activación')}</span>
        : s.activo
          ? <Boton tamano="sm" variante="fantasma" className="spv-desactivar" onClick={() => setDesactivando(s)}>Desactivar</Boton>
          : <Boton tamano="sm" variante="secundario" cargando={reactivando === s.id} onClick={() => alternar(s)}>Reactivar</Boton>,
    },
  ]

  return (
    <MainLayout title="Supervisores">
      <div className="spv">
        <EncabezadoPagina titulo="Supervisores"
          descripcion="Invita a los jefes de área que acompañan a tus practicantes. Cada uno solo ve las prácticas que le asignes."
          acciones={<Boton icono={UserPlus} onClick={() => setInvitando(true)}>Invitar supervisor</Boton>} />

        <Panel relleno={false}>
          <Tabla etiqueta="Supervisores" columnas={columnas} filas={supervisores}
            cargando={loading && !data} error={data ? null : errorCarga} onReintentar={refetch}
            vacio={{ titulo: 'Aún no has invitado supervisores', texto: 'Invita al jefe de área de cada practicante. Él valida sus horas y su bitácora.' }} />
        </Panel>
      </div>

      <Dialogo abierto={invitando} onCerrar={cerrarInvitacion} cerrable={!enviando} titulo="Invitar supervisor" tamano="sm"
        descripcion="Recibirá un código por correo para activar su cuenta. La invitación expira en 48 horas."
        pie={<>
          <Boton variante="secundario" onClick={cerrarInvitacion} disabled={enviando}>Cancelar</Boton>
          <Boton type="submit" form={idForm} cargando={enviando}>Enviar invitación</Boton>
        </>}>
        <form id={idForm} className="spv-form" onSubmit={invitar} noValidate>
          <Campo etiqueta="Nombre completo" name="nombre" value={form.nombre} onChange={onChange} requerido
            autoComplete="name" placeholder="Ej.: Rosa Quispe" error={errores.nombre} />
          <Campo etiqueta="Correo" name="email" type="email" value={form.email} onChange={onChange} requerido
            autoComplete="email" placeholder="correo@empresa.com" error={errores.email} />
        </form>
      </Dialogo>

      <ModalConfirmacion abierto={Boolean(desactivando)} onCerrar={() => setDesactivando(null)} peligro
        titulo="Desactivar supervisor" textoConfirmar="Desactivar"
        mensaje={desactivando ? t('{{nombre}} perderá el acceso de inmediato. Puedes reactivarlo después.', { nombre: desactivando.nombre }) : ''}
        onConfirmar={async () => { await alternar(desactivando); setDesactivando(null) }} />
    </MainLayout>
  )
}

export default SupervisoresPage
