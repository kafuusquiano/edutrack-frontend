// Datos personales del usuario: vista y edición según los campos de su rol
import { useState } from 'react'
import { updatePerfil } from '../api/usuarioApi'
import { usePerfil } from '../context/PerfilContext'
import InfoRow from './ui/InfoRow'
import EditField from './ui/EditField'
import AlertaPerfil from './ui/AlertaPerfil'
import EncabezadoSeccion from './ui/EncabezadoSeccion'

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
      sector: usuario?.sector ?? '',
    })
    setEditando(true); setGuardado(false); setError('')
  }

  const onChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const guardar = async () => {
    if (!form.nombre?.trim()) { setError('El nombre es obligatorio'); return }
    setGuardando(true); setError('')
    try {
      const res = await updatePerfil(usuario.id, form)
      actualizarUsuario(res.data.data)
      setEditando(false); setGuardado(true)
      setTimeout(() => setGuardado(false), 4000)
    } catch (e) {
      setError(e.response?.data?.message || 'Error al guardar los cambios')
    } finally { setGuardando(false) }
  }

  return (
    <div className="perfil__section">
      <EncabezadoSeccion
        titulo="Información personal"
        editando={editando}
        guardando={guardando}
        onEditar={abrirEdicion}
        onCancelar={() => { setEditando(false); setError('') }}
        onGuardar={guardar}
      />
      {guardado && <AlertaPerfil type="success">Cambios guardados correctamente</AlertaPerfil>}
      {error    && <AlertaPerfil type="error">{error}</AlertaPerfil>}
      {!editando ? (
        <div className="perfil__data">
          {ver(usuario).map(({ icon, label, value }) => (
            <InfoRow key={label} icon={icon} label={label} value={value} />
          ))}
        </div>
      ) : (
        <div className="perfil__edit-form">
          {editar.map(({ icon, label, name, disabled, type, placeholder }) => (
            <EditField key={name} icon={icon} label={label} name={name}
              value={form[name]} onChange={onChange} disabled={disabled}
              type={type} placeholder={placeholder} />
          ))}
        </div>
      )}
    </div>
  )
}

export default SeccionDatosPersonales
