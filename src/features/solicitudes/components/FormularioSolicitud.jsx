import { useState } from 'react'
import { createSolicitud } from '../api/solicitudApi'
import { useNotification } from '../../../shared/context/NotificationContext'
import Input from '../../../shared/components/Input/Input'
import './FormularioSolicitud.css'

/* ── Íconos ── */
const IconEmpresa = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="7" width="20" height="14" rx="2"/>
    <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
  </svg>
)
const IconCalendario = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8" y1="2" x2="8" y2="6"/>
    <line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
)
const IconTexto = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="8" y1="6" x2="21" y2="6"/>
    <line x1="8" y1="12" x2="21" y2="12"/>
    <line x1="8" y1="18" x2="21" y2="18"/>
    <line x1="3" y1="6" x2="3.01" y2="6"/>
    <line x1="3" y1="12" x2="3.01" y2="12"/>
    <line x1="3" y1="18" x2="3.01" y2="18"/>
  </svg>
)
const IconEnviar = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13"/>
    <polygon points="22 2 15 22 11 13 2 9 22 2"/>
  </svg>
)

const FormularioSolicitud = ({ convenios = [], onSuccess }) => {
  const { success, error } = useNotification()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    convenioId:  '',
    fechaInicio: '',
    fechaFin:    '',
    descripcion: '',
  })

  const onChange = e =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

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
    <form onSubmit={onSubmit} className="solicitud-form">

      {/* ── Empresa / Convenio ── */}
      <div className="sf-field">
        <label className="sf-label">
          <span className="sf-label__icon"><IconEmpresa /></span>
          Empresa / Convenio
          <span className="sf-label__req">*</span>
        </label>
        <div className="sf-select-wrap">
          <select
            name="convenioId"
            value={form.convenioId}
            onChange={onChange}
            className="sf-select"
            required
          >
            <option value="">Selecciona un convenio</option>
            {convenios.map(c => (
              <option key={c.id} value={c.id}>
                {c.empresa?.nombre} — {c.descripcion}
              </option>
            ))}
          </select>
        </div>
        {convenios.length === 0 && (
          <p className="sf-hint">No hay convenios activos disponibles.</p>
        )}
      </div>

      {/* ── Fechas ── */}
      <div className="sf-section-label">
        <span className="sf-label__icon"><IconCalendario /></span>
        Período de práctica
      </div>
      <div className="sf-fechas">
        <div className="sf-field">
          <label className="sf-label">
            Fecha inicio <span className="sf-label__req">*</span>
          </label>
          <input
            type="date"
            name="fechaInicio"
            value={form.fechaInicio}
            onChange={onChange}
            className="sf-input"
            required
          />
        </div>
        <div className="sf-field">
          <label className="sf-label">
            Fecha fin <span className="sf-label__req">*</span>
          </label>
          <input
            type="date"
            name="fechaFin"
            value={form.fechaFin}
            min={form.fechaInicio || undefined}
            onChange={onChange}
            className="sf-input"
            required
          />
        </div>
      </div>

      {/* ── Descripción ── */}
      <div className="sf-field">
        <label className="sf-label">
          <span className="sf-label__icon"><IconTexto /></span>
          Descripción
          <span className="sf-label__opt">Opcional</span>
        </label>
        <textarea
          name="descripcion"
          value={form.descripcion}
          onChange={onChange}
          rows={3}
          placeholder="Describe brevemente el puesto o área de práctica..."
          className="sf-textarea"
        />
      </div>

      {/* ── Submit ── */}
      <button
        type="submit"
        className="sf-submit"
        disabled={loading}
      >
        {loading ? (
          <>
            <span className="sf-spinner" />
            Enviando...
          </>
        ) : (
          <>
            <IconEnviar />
            Enviar solicitud
          </>
        )}
      </button>

    </form>
  )
}

export default FormularioSolicitud