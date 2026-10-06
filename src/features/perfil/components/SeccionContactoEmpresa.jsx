// Datos de contacto de la empresa (solo el administrador de la empresa)
import { useEffect, useState } from 'react'
import { Building2, Mail, User as UserIcon } from 'lucide-react'
import { getMiEmpresa, updateMiEmpresa } from '../../../api/empresaApi'
import { useNotification } from '../../../context/NotificationContext'
import InfoRow from './ui/InfoRow'
import EditField from './ui/EditField'
import EncabezadoSeccion from './ui/EncabezadoSeccion'

const VACIO = { direccion: '', telefono: '', contactoNombre: '', contactoEmail: '' }

const SeccionContactoEmpresa = () => {
  const { success, error } = useNotification()
  const [empresa,   setEmpresa]   = useState(null)
  const [editando,  setEditando]  = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [form,      setForm]      = useState(VACIO)

  useEffect(() => {
    getMiEmpresa()
      .then(res => {
        const data = res.data?.data ?? res.data
        setEmpresa(data)
        setForm({
          direccion:      data.direccion      || '',
          telefono:       data.telefono       || '',
          contactoNombre: data.contactoNombre || '',
          contactoEmail:  data.contactoEmail  || '',
        })
      })
      .catch(() => {})
  }, [])

  const onChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const guardar = async () => {
    setGuardando(true)
    try {
      await updateMiEmpresa(form)
      success('Datos de empresa actualizados')
      setEditando(false)
      const res = await getMiEmpresa()
      setEmpresa(res.data?.data ?? res.data)
    } catch { error('Error al actualizar') }
    finally { setGuardando(false) }
  }

  return (
    <div className="perfil__section">
      <EncabezadoSeccion
        titulo="Datos de contacto empresarial"
        editando={editando}
        guardando={guardando}
        onEditar={() => setEditando(true)}
        onCancelar={() => setEditando(false)}
        onGuardar={guardar}
      />
      {!editando ? (
        <div className="perfil__data">
          <InfoRow icon={Building2} label="Dirección"      value={empresa?.direccion}      />
          <InfoRow icon={Mail}      label="Teléfono"       value={empresa?.telefono}       />
          <InfoRow icon={UserIcon}  label="Contacto"       value={empresa?.contactoNombre} />
          <InfoRow icon={Mail}      label="Email contacto" value={empresa?.contactoEmail}  />
        </div>
      ) : (
        <div className="perfil__edit-form">
          <EditField icon={Building2} label="Dirección"       name="direccion"      value={form.direccion}      onChange={onChange} />
          <EditField icon={Mail}      label="Teléfono"        name="telefono"       value={form.telefono}       onChange={onChange} />
          <EditField icon={UserIcon}  label="Nombre contacto" name="contactoNombre" value={form.contactoNombre} onChange={onChange} />
          <EditField icon={Mail}      label="Email contacto"  name="contactoEmail"  value={form.contactoEmail}  onChange={onChange} />
        </div>
      )}
    </div>
  )
}

export default SeccionContactoEmpresa
