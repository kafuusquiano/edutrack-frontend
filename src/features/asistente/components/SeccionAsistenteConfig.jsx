// src/features/asistente/components/SeccionAsistenteConfig.jsx
import { useState, useEffect } from 'react'
import { Save, Loader, CheckCircle2, AlertCircle } from 'lucide-react'
import { getAsistenteConfig, updateAsistenteConfig } from '../../../api/asistenteConfigApi'
import { useAuthContext } from '../../auth/AuthContext'

const Toggle = ({ label, descripcion, value, onChange, disabled }) => (
  <div className="asist-config__toggle-row">
    <div className="asist-config__toggle-info">
      <p className="asist-config__toggle-label">{label}</p>
      <p className="asist-config__toggle-desc">{descripcion}</p>
    </div>
    <button
      type="button"
      className={`asist-config__toggle-btn ${value ? 'asist-config__toggle-btn--on' : ''}`}
      onClick={() => !disabled && onChange(!value)}
      disabled={disabled}
      aria-checked={value}
      role="switch"
    >
      <span className="asist-config__toggle-thumb" />
    </button>
  </div>
)

/* ── Permisos por rol ── */
const PERMISOS_POR_ROL = {
  ESTUDIANTE: {
    lectura: [
      { key: 'puedeVerSolicitudes', label: 'Ver mis solicitudes',  descripcion: 'EduBot puede consultar tus solicitudes y su estado' },
      { key: 'puedeVerHoras',       label: 'Ver mis horas',        descripcion: 'EduBot puede ver tu progreso y horas registradas' },
      { key: 'puedeVerDocumentos',  label: 'Ver mis documentos',   descripcion: 'EduBot puede consultar los documentos que has subido' },
    ],
    accion: [
      { key: 'puedeCrearRegistros', label: 'Registrar horas', descripcion: 'EduBot puede registrar horas de práctica en tu nombre' },
    ],
  },
  EMPRESA: {
    lectura: [
      { key: 'puedeVerSolicitudes', label: 'Ver practicantes',          descripcion: 'EduBot puede consultar la lista de practicantes activos' },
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

/* ── Componente ── */
const SeccionAsistenteConfig = () => {
  const { user }                = useAuthContext()
  const [config,  setConfig]    = useState(null)
  const [loading, setLoading]   = useState(true)
  const [saving,  setSaving]    = useState(false)
  const [status,  setStatus]    = useState(null) // 'ok' | 'error' | null

  const rol      = user?.rol || 'ESTUDIANTE'
  const permisos = PERMISOS_POR_ROL[rol] || PERMISOS_POR_ROL.ESTUDIANTE

  useEffect(() => {
    getAsistenteConfig()
      .then(res => setConfig(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const setField = (key) => (val) => {
    setConfig(prev => ({ ...prev, [key]: val }))
    setStatus(null)
  }

  const handleSave = async () => {
    setSaving(true); setStatus(null)
    try {
      await updateAsistenteConfig(config)
      setStatus('ok')
      setTimeout(() => setStatus(null), 3500)
    } catch {
      setStatus('error')
    } finally { setSaving(false) }
  }

  if (loading) return (
    <div className="perfil__section">
      <h3 className="perfil__section-title">Asistente IA</h3>
      <div className="asist-config__loading">
        <Loader size={14} className="asist-config__spin" />
        <span>Cargando configuración...</span>
      </div>
    </div>
  )

  return (
    <div className="perfil__section">
      <div className="perfil__section-header">
        <h3 className="perfil__section-title">Asistente IA — Permisos</h3>
      </div>

      <p className="asist-config__hint">
        Controla qué puede ver y hacer EduBot en tu nombre.
      </p>

      {permisos.lectura.length > 0 && (
        <div className="asist-config__group">
          <p className="asist-config__group-label">Permisos de lectura</p>
          {permisos.lectura.map(({ key, label, descripcion }) => (
            <Toggle
              key={key}
              label={label}
              descripcion={descripcion}
              value={config?.[key] ?? false}
              onChange={setField(key)}
              disabled={saving}
            />
          ))}
        </div>
      )}

      {permisos.accion.length > 0 && (
        <div className="asist-config__group">
          <p className="asist-config__group-label">Permisos de acción</p>
          {permisos.accion.map(({ key, label, descripcion }) => (
            <Toggle
              key={key}
              label={label}
              descripcion={descripcion}
              value={config?.[key] ?? false}
              onChange={setField(key)}
              disabled={saving}
            />
          ))}
        </div>
      )}

      {status === 'ok' && (
        <div className="asist-config__alert asist-config__alert--ok">
          <CheckCircle2 size={14} /><span>Configuración guardada correctamente</span>
        </div>
      )}
      {status === 'error' && (
        <div className="asist-config__alert asist-config__alert--error">
          <AlertCircle size={14} /><span>Error al guardar. Intenta de nuevo.</span>
        </div>
      )}

      <button
        className="perfil__btn perfil__btn--primary asist-config__save-btn"
        onClick={handleSave}
        disabled={saving}
      >
        {saving
          ? <><Loader size={14} className="asist-config__spin" /> Guardando...</>
          : <><Save size={14} /> Guardar configuración</>
        }
      </button>
    </div>
  )
}

export default SeccionAsistenteConfig