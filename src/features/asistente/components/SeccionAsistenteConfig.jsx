import { useState, useEffect } from 'react'
import { Bot, Save, Loader } from 'lucide-react'
import { getAsistenteConfig, updateAsistenteConfig } from '../../../api/asistenteConfigApi'

const Toggle = ({ label, descripcion, value, onChange }) => (
  <div className="asist-config__toggle-row">
    <div className="asist-config__toggle-info">
      <p className="asist-config__toggle-label">{label}</p>
      <p className="asist-config__toggle-desc">{descripcion}</p>
    </div>
    <button
      type="button"
      className={`asist-config__toggle-btn ${value ? 'asist-config__toggle-btn--on' : ''}`}
      onClick={() => onChange(!value)}
    >
      <span className="asist-config__toggle-thumb" />
    </button>
  </div>
)

const SeccionAsistenteConfig = () => {
  const [config,   setConfig]   = useState(null)
  const [loading,  setLoading]  = useState(true)
  const [saving,   setSaving]   = useState(false)
  const [saved,    setSaved]    = useState(false)

  useEffect(() => {
    getAsistenteConfig()
      .then(res => setConfig(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const setField = (key) => (val) =>
    setConfig(prev => ({ ...prev, [key]: val }))

  const handleSave = async () => {
    setSaving(true)
    try {
      await updateAsistenteConfig(config)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch {}
    finally { setSaving(false) }
  }

  if (loading) return (
    <div className="perfil__section">
      <h3 className="perfil__section-title">Asistente IA</h3>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#6b7280', fontSize: '0.85rem' }}>
        <Loader size={14} style={{ animation: 'spin 1s linear infinite' }} />
        Cargando configuración...
      </div>
    </div>
  )

  return (
    <div className="perfil__section">
      <div className="perfil__section-header">
        <h3 className="perfil__section-title">
          <Bot size={15} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} />
          Asistente IA — Permisos
        </h3>
      </div>

      <p className="asist-config__hint">
        Controla qué puede ver y hacer EduBot en tu nombre.
      </p>

      <div className="asist-config__group">
        <p className="asist-config__group-label">👁 Permisos de lectura</p>
        <Toggle
          label="Ver solicitudes"
          descripcion="EduBot puede consultar tus solicitudes y su estado"
          value={config?.puedeVerSolicitudes}
          onChange={setField('puedeVerSolicitudes')}
        />
        <Toggle
          label="Ver horas"
          descripcion="EduBot puede ver tus horas registradas"
          value={config?.puedeVerHoras}
          onChange={setField('puedeVerHoras')}
        />
        <Toggle
          label="Ver documentos"
          descripcion="EduBot puede consultar tus documentos subidos"
          value={config?.puedeVerDocumentos}
          onChange={setField('puedeVerDocumentos')}
        />
      </div>

      <div className="asist-config__group">
        <p className="asist-config__group-label">⚡ Permisos de acción</p>
        <Toggle
          label="Registrar horas"
          descripcion="EduBot puede registrar horas en tu nombre"
          value={config?.puedeCrearRegistros}
          onChange={setField('puedeCrearRegistros')}
        />
        <Toggle
          label="Cambiar estados"
          descripcion="EduBot puede cambiar el estado de solicitudes"
          value={config?.puedeCambiarEstados}
          onChange={setField('puedeCambiarEstados')}
        />
        <Toggle
          label="Eliminar registros"
          descripcion="EduBot puede eliminar registros en tu nombre"
          value={config?.puedeEliminar}
          onChange={setField('puedeEliminar')}
        />
      </div>

      {saved && (
        <div className="perfil__alert perfil__alert--success">
          ✅ Configuración guardada correctamente
        </div>
      )}

      <button
        className="perfil__btn perfil__btn--primary"
        onClick={handleSave}
        disabled={saving}
        style={{ alignSelf: 'flex-start' }}
      >
        {saving
          ? <><Loader size={14} /> Guardando...</>
          : <><Save size={14} /> Guardar configuración</>
        }
      </button>
    </div>
  )
}

export default SeccionAsistenteConfig