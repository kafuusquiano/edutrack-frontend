// src/features/asistente/components/SeccionAsistenteConfig.jsx
// Permisos de EduBot: qué puede ver y qué puede hacer en nombre del estudiante
import { useState, useEffect } from 'react'
import { Save } from 'lucide-react'
import { getAsistenteConfig, updateAsistenteConfig } from '../api/asistenteConfigApi'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { Aviso, Boton } from '../../../shared/ui'
import './SeccionAsistenteConfig.css'
import { t } from '../../../shared/i18n'

const Interruptor = ({ label, descripcion, value, onChange, disabled }) => (
  <label className="asc-interruptor">
    <span className="asc-interruptor__textos">
      <span className="asc-interruptor__titulo">{t(label)}</span>
      <span className="asc-interruptor__desc">{t(descripcion)}</span>
    </span>
    <input type="checkbox" role="switch" checked={value} disabled={disabled}
      onChange={(e) => onChange(e.target.checked)} className="asc-interruptor__control" />
  </label>
)

/* ── Permisos por rol ── */
const PERMISOS_POR_ROL = {
  ESTUDIANTE: {
    lectura: [
      { key: 'puedeVerSolicitudes', label: 'Ver mis solicitudes',  descripcion: 'EduBot puede consultar tus solicitudes y su estado' },
      { key: 'puedeVerHoras',       label: 'Ver mis horas',        descripcion: 'EduBot puede ver tu progreso y horas registradas'   },
      { key: 'puedeVerDocumentos',  label: 'Ver mis documentos',   descripcion: 'EduBot puede consultar los documentos que has subido' },
    ],
    accion: [
      { key: 'puedeCrearRegistros', label: 'Registrar horas', descripcion: 'EduBot puede registrar horas de práctica en tu nombre' },
    ],
  },
}

/* ── Componente ── */
const SeccionAsistenteConfig = ({ embedded = false }) => {
  const { user }             = useAuthContext()
  const [config,  setConfig] = useState(null)
  const [loading, setLoading]= useState(true)
  const [saving,  setSaving] = useState(false)
  const [status,  setStatus] = useState(null) // 'ok' | 'error' | null

  const rol      = user?.rol || 'ESTUDIANTE'
  const permisos = PERMISOS_POR_ROL[rol] || PERMISOS_POR_ROL.ESTUDIANTE

  useEffect(() => {
    getAsistenteConfig()
      .then(res => setConfig(res.data.data))
      .catch(() => setConfig({}))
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

  if (loading) return <div className="asc-cargando" role="status" aria-label={t('Cargando configuración')} />

  const grupo = (titulo, lista) => lista.length > 0 && (
    <fieldset className="asc-grupo">
      <legend className="asc-grupo__titulo">{t(titulo)}</legend>
      {lista.map(({ key, label, descripcion }) => (
        <Interruptor key={key} label={label} descripcion={descripcion}
          value={config?.[key] ?? false} onChange={setField(key)} disabled={saving} />
      ))}
    </fieldset>
  )

  return (
    <div className={`asc${embedded ? ' asc--incrustada' : ''}`}>
      {grupo('Puede ver', permisos.lectura)}
      {grupo('Puede hacer', permisos.accion)}
      {status === 'ok' && <Aviso tono="ok">Configuración guardada correctamente</Aviso>}
      {status === 'error' && <Aviso tono="peligro">Error al guardar. Intenta de nuevo.</Aviso>}
      <div><Boton icono={Save} cargando={saving} onClick={handleSave}>Guardar configuración</Boton></div>
    </div>
  )
}

export default SeccionAsistenteConfig
