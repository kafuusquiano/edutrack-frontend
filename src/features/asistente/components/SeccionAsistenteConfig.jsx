import { useState, useEffect } from 'react'
import { Bot, Save, Loader } from 'lucide-react'
import { getAsistenteConfig, updateAsistenteConfig } from '../../../api/asistenteConfigApi'
import { useAuthContext } from '../../auth/AuthContext'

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

// ── Permisos por rol ────────────────────────────────────────────────────────

const PERMISOS_POR_ROL = {
  ESTUDIANTE: {
    lectura: [
      { key: 'puedeVerSolicitudes', label: 'Ver mis solicitudes',  descripcion: 'EduBot puede consultar tus solicitudes y su estado' },
      { key: 'puedeVerHoras',       label: 'Ver mis horas',        descripcion: 'EduBot puede ver tu progreso y horas registradas' },
      { key: 'puedeVerDocumentos',  label: 'Ver mis documentos',   descripcion: 'EduBot puede consultar los documentos que has subido' },
    ],
    accion: [
      { key: 'puedeCrearRegistros', label: 'Registrar horas',      descripcion: 'EduBot puede registrar horas de práctica en tu nombre' },
    ],
  },
  EMPRESA: {
    lectura: [
      { key: 'puedeVerSolicitudes', label: 'Ver practicantes',     descripcion: 'EduBot puede consultar la lista de practicantes activos' },
      { key: 'puedeVerHoras',       label: 'Ver horas de practicantes', descripcion: 'EduBot puede ver las horas registradas de tus practicantes' },
    ],
    accion: [
      { key: 'puedeCambiarEstados', label: 'Cambiar estado de solicitudes', descripcion: 'EduBot puede aprobar, rechazar o actualizar solicitudes' },
    ],
  },
  COORDINADOR: {
    lectura: [
      { key: 'puedeVerSolicitudes', label: 'Ver todas las solicitudes', descripcion: 'EduBot puede consultar y filtrar solicitudes del sistema' },
      { key: 'puedeVerHoras',       label: 'Ver horas de estudiantes',  descripcion: 'EduBot puede ver el progreso de horas de los estudiantes' },
      { key: 'puedeVerDocumentos',  label: 'Ver documentos',            descripcion: 'EduBot puede consultar documentos subidos al sistema' },
      { key: 'puedeVerUsuarios',    label: 'Ver usuarios del sistema',  descripcion: 'EduBot puede consultar información de estudiantes y empresas' },
    ],
    accion: [
      { key: 'puedeCambiarEstados', label: 'Cambiar estado de solicitudes', descripcion: 'EduBot puede aprobar, rechazar o finalizar solicitudes' },
      { key: 'puedeEliminar',       label: 'Eliminar registros',            descripcion: 'EduBot puede eliminar registros en tu nombre' },
    ],
  },
}

// ── Componente ───────────────────────────────────────────────────────────────

const SeccionAsistenteConfig = () => {
  const { user }                          = useAuthContext()
  const [config,  setConfig]              = useState(null)
  const [loading, setLoading]             = useState(true)
  const [saving,  setSaving]              = useState(false)
  const [saved,   setSaved]               = useState(false)

  const rol     = user?.rol || 'ESTUDIANTE'
  const permisos = PERMISOS_POR_ROL[rol] || PERMISOS_POR_ROL.ESTUDIANTE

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

      {/* Permisos de lectura */}
      {permisos.lectura.length > 0 && (
        <div className="asist-config__group">
          <p className="asist-config__group-label">👁 Permisos de lectura</p>
          {permisos.lectura.map(({ key, label, descripcion }) => (
            <Toggle
              key={key}
              label={label}
              descripcion={descripcion}
              value={config?.[key] ?? false}
              onChange={setField(key)}
            />
          ))}
        </div>
      )}

      {/* Permisos de acción */}
      {permisos.accion.length > 0 && (
        <div className="asist-config__group">
          <p className="asist-config__group-label">⚡ Permisos de acción</p>
          {permisos.accion.map(({ key, label, descripcion }) => (
            <Toggle
              key={key}
              label={label}
              descripcion={descripcion}
              value={config?.[key] ?? false}
              onChange={setField(key)}
            />
          ))}
        </div>
      )}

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