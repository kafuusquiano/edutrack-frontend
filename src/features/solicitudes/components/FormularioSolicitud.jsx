// Formulario de nueva solicitud de práctica (estudiante): convenio, periodo y descripción.
import { useState } from 'react'
import { Send } from 'lucide-react'
import { createSolicitud } from '../api/solicitudApi'
import { useNotification } from '../../../shared/context/NotificationContext'
import { Aviso, Boton, Campo } from '../../../shared/ui'
import './FormularioSolicitud.css'
import { t } from '../../../shared/i18n'

const FormularioSolicitud = ({ convenios = [], onSuccess }) => {
  const { success, error } = useNotification()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ convenioId: '', fechaInicio: '', fechaFin: '', descripcion: '' })

  const onChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const onSubmit = async e => {
    e.preventDefault()
    if (!form.convenioId || !form.fechaInicio || !form.fechaFin) {
      error('Completa todos los campos obligatorios')
      return
    }
    setLoading(true)
    try {
      await createSolicitud(form)
      success('Solicitud enviada correctamente')
      onSuccess?.()
    } catch (err) {
      error(err.response?.data?.message || 'Error al enviar la solicitud')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="fs">
      {convenios.length === 0 && (
        <Aviso tono="pendiente" titulo="No hay convenios vigentes">
          Tu institución aún no tiene empresas con convenio activo. Consulta con coordinación.
        </Aviso>
      )}
      <Campo como="select" etiqueta="Empresa (convenio)" name="convenioId" value={form.convenioId} onChange={onChange} requerido>
        <option value="">{t('Selecciona un convenio')}</option>
        {convenios.map(c => <option key={c.id} value={c.id}>{c.empresa?.nombre} — {c.descripcion}</option>)}
      </Campo>
      <div className="fs__fechas">
        <Campo etiqueta="Inicio" type="date" name="fechaInicio" value={form.fechaInicio} onChange={onChange} requerido />
        <Campo etiqueta="Fin" type="date" name="fechaFin" value={form.fechaFin} min={form.fechaInicio || undefined} onChange={onChange} requerido />
      </div>
      <Campo como="textarea" etiqueta="Descripción (opcional)" name="descripcion" value={form.descripcion} onChange={onChange}
        rows={3} placeholder="Puesto o área donde harás la práctica" />
      <div className="fs__pie">
        <Boton type="submit" icono={Send} cargando={loading}>Enviar solicitud</Boton>
      </div>
    </form>
  )
}

export default FormularioSolicitud
