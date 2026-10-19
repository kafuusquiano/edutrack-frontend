// Datos de contacto de la empresa (solo el administrador de la empresa)
import { useEffect, useState } from 'react'
import { Mail, MapPin, Phone, User as UserIcon } from 'lucide-react'
import { Panel } from '../../../shared/ui'
import { getMiEmpresa, updateMiEmpresa } from '../../empresa'
import { useNotification } from '../../../shared/context/NotificationContext'
import InfoRow from './ui/InfoRow'
import EditField from './ui/EditField'
import EncabezadoSeccion from './ui/EncabezadoSeccion'
import { t } from '../../../shared/i18n'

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
    <Panel titulo="Datos de contacto empresarial"
      acciones={<EncabezadoSeccion editando={editando} guardando={guardando}
        onEditar={() => setEditando(true)} onCancelar={() => setEditando(false)} onGuardar={guardar} />}>
      <div className="pf-seccion">
        {!editando ? (
          <dl className="pf-datos">
            <InfoRow icon={MapPin}   label="Dirección"      value={empresa?.direccion}      />
            <InfoRow icon={Phone}    label="Teléfono"       value={empresa?.telefono}       />
            <InfoRow icon={UserIcon} label="Contacto"       value={empresa?.contactoNombre} />
            <InfoRow icon={Mail}     label="Email contacto" value={empresa?.contactoEmail}  />
          </dl>
        ) : (
          <form className="pf-formulario" onSubmit={(e) => { e.preventDefault(); guardar() }} noValidate>
            <EditField label="Dirección"       name="direccion"      value={form.direccion}      onChange={onChange} />
            <EditField label="Teléfono"        name="telefono"       value={form.telefono}       onChange={onChange} type="tel" />
            <EditField label="Nombre contacto" name="contactoNombre" value={form.contactoNombre} onChange={onChange} />
            <EditField label="Email contacto"  name="contactoEmail"  value={form.contactoEmail}  onChange={onChange} type="email" />
            <button type="submit" hidden>{t('Guardar')}</button>
          </form>
        )}
      </div>
    </Panel>
  )
}

export default SeccionContactoEmpresa
