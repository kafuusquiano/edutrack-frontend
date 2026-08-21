// Formulario de nueva solicitud de práctica
import { useState } from 'react'
import { createSolicitud } from '../../../api/solicitudApi'
import { useNotification } from '../../../context/NotificationContext'
import Input  from '../../../components/common/Input/Input'
import Button from '../../../components/common/Button/Button'

const FormularioSolicitud = ({ convenios = [], onSuccess }) => {
  const { success, error } = useNotification()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    convenioId:  '',
    fechaInicio: '',
    fechaFin:    '',
    descripcion: '',
  })

  const onChange = (e) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const onSubmit = async (e) => {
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
    <form onSubmit={onSubmit} className="space-y-4">
      {/* Convenio */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-slate-600">
          Empresa / Convenio <span className="text-red-500">*</span>
        </label>
        <select
          name="convenioId"
          value={form.convenioId}
          onChange={onChange}
          className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400"
        >
          <option value="">Selecciona un convenio</option>
          {convenios.map(c => (
            <option key={c.id} value={c.id}>{c.empresa?.nombre} — {c.descripcion}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input label="Fecha inicio" name="fechaInicio" type="date"
          value={form.fechaInicio} onChange={onChange} required />
        <Input label="Fecha fin" name="fechaFin" type="date"
          value={form.fechaFin} onChange={onChange} required />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-slate-600">Descripción</label>
        <textarea
          name="descripcion"
          value={form.descripcion}
          onChange={onChange}
          rows={3}
          placeholder="Describe brevemente el puesto o área de práctica"
          className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400 resize-none"
        />
      </div>

      <Button type="submit" fullWidth disabled={loading}>
        {loading ? 'Enviando...' : 'Enviar solicitud'}
      </Button>
    </form>
  )
}

export default FormularioSolicitud