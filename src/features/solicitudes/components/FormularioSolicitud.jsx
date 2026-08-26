// src/features/solicitudes/components/FormularioSolicitud.jsx
import { useState } from 'react'
import { createSolicitud } from '../../../api/solicitudApi'
import { useNotification } from '../../../context/NotificationContext'
import Input  from '../../../components/common/Input/Input'
import Button from '../../../components/common/Button/Button'
import './FormularioSolicitud.css'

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
    <form onSubmit={onSubmit} className="solicitud-form">

      {/* Convenio */}
      <div className="form-field">
        <label className="form-field__label">
          Empresa / Convenio <span className="form-field__required">*</span>
        </label>
        <select
          name="convenioId"
          value={form.convenioId}
          onChange={onChange}
          className="form-field__select"
        >
          <option value="">Selecciona un convenio</option>
          {convenios.map(c => (
            <option key={c.id} value={c.id}>
              {c.empresa?.nombre} — {c.descripcion}
            </option>
          ))}
        </select>
      </div>

      {/* Fechas */}
      <div className="solicitud-form__fechas">
        <Input
          label="Fecha inicio"
          name="fechaInicio"
          type="date"
          value={form.fechaInicio}
          onChange={onChange}
          required
        />
        <Input
          label="Fecha fin"
          name="fechaFin"
          type="date"
          value={form.fechaFin}
          onChange={onChange}
          required
        />
      </div>

      {/* Descripción */}
      <div className="form-field">
        <label className="form-field__label">Descripción</label>
        <textarea
          name="descripcion"
          value={form.descripcion}
          onChange={onChange}
          rows={3}
          placeholder="Describe brevemente el puesto o área de práctica"
          className="form-field__textarea"
        />
      </div>

      <Button type="submit" fullWidth disabled={loading}>
        {loading ? 'Enviando...' : 'Enviar solicitud'}
      </Button>

    </form>
  )
}

export default FormularioSolicitud