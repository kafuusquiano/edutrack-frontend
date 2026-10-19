// Datos personales del usuario: vista y edición según los campos de su rol
import { useState } from 'react'
import { updatePerfil } from '../api/usuarioApi'
import { usePerfil } from '../context/PerfilContext'
import { Panel } from '../../../shared/ui'
import InfoRow from './ui/InfoRow'
import EditField from './ui/EditField'
import AlertaPerfil from './ui/AlertaPerfil'
import EncabezadoSeccion from './ui/EncabezadoSeccion'
import { t } from '../../../shared/i18n'

const SeccionDatosPersonales = ({ ver, editar }) => {
  const { usuario, actualizarUsuario } = usePerfil()
  const [editando,  setEditando]  = useState(false)
  const [form,      setForm]      = useState({})
  const [guardando, setGuardando] = useState(false)
  const [guardado,  setGuardado]  = useState(false)
  const [error,     setError]     = useState('')

  const abrirEdicion = () => {
    setForm({
      nombre: usuario?.nombre ?? '', carrera: usuario?.carrera ?? '',
      ciclo:  usuario?.ciclo  ?? '', ruc:     usuario?.ruc     ?? '',
      sector: usuario?.sector ?? '', email:   usuario?.email   ?? '',
    })
    setEditando(true); setGuardado(false); setError('')
  }

  const onChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const guardar = async () => {
    if (!form.nombre?.trim()) { setError('El nombre es obligatorio'); return }
    setGuardando(true); setError('')
    try {
      // El correo solo se muestra: no se envía (antes tampoco estaba en el formulario)
      const { email, ...datos } = form
      const res = await updatePerfil(usuario.id, datos)
      actualizarUsuario(res.data.data)
      setEditando(false); setGuardado(true)
      setTimeout(() => setGuardado(false), 4000)
    } catch (e) {
      setError(e.response?.data?.message || 'Error al guardar los cambios')
    } finally { setGuardando(false) }
  }

  return (
    <Panel titulo="Información personal"
      acciones={<EncabezadoSeccion editando={editando} guardando={guardando} onEditar={abrirEdicion}
        onCancelar={() => { setEditando(false); setError('') }} onGuardar={guardar} />}>
      <div className="pf-seccion">
        {guardado && <AlertaPerfil type="success">Cambios guardados correctamente</AlertaPerfil>}
        {error    && <AlertaPerfil type="error">{error}</AlertaPerfil>}
        {!editando ? (
          <dl className="pf-datos">
            {ver(usuario).map(({ icon, label, value }) => <InfoRow key={label} icon={icon} label={label} value={value} />)}
          </dl>
        ) : (
          <form className="pf-formulario" onSubmit={(e) => { e.preventDefault(); guardar() }} noValidate>
            {editar.map(({ label, name, disabled, type, placeholder }) => (
              <EditField key={name} label={label} name={name} value={form[name]} onChange={onChange}
                disabled={disabled} type={type} placeholder={placeholder} />
            ))}
            <button type="submit" hidden>{t('Guardar')}</button>
          </form>
        )}
      </div>
    </Panel>
  )
}

export default SeccionDatosPersonales
