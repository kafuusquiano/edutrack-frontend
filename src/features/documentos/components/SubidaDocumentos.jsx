import { useState, useRef } from 'react'
import { subirDocumento } from '../api/documentoApi'
import { useNotification } from '../../../shared/context/NotificationContext'
import './SubidaDocumentos.css'

/* ── Íconos ── */
const IconUpload = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="17 8 12 3 7 8"/>
    <line x1="12" y1="3" x2="12" y2="15"/>
  </svg>
)
const IconArchivo = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
  </svg>
)
const IconX = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/>
    <line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
)
const IconEnviar = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="17 8 12 3 7 8"/>
    <line x1="12" y1="3" x2="12" y2="15"/>
  </svg>
)

const TIPOS = [
  { value: 'CARTA_PRESENTACION', label: 'Carta de presentación' },
  { value: 'CONVENIO',           label: 'Convenio'              },
  { value: 'INFORME_FINAL',      label: 'Informe final'         },
  { value: 'OTRO',               label: 'Otro'                  },
]

const SubidaDocumentos = ({ solicitudId, onSuccess }) => {
  const { success, error } = useNotification()
  const inputRef           = useRef(null)
  const [file,     setFile]    = useState(null)
  const [tipo,     setTipo]    = useState('')
  const [drag,     setDrag]    = useState(false)
  const [loading,  setLoading] = useState(false)

  /* ── Drag & drop handlers ── */
  const onDragOver  = e => { e.preventDefault(); setDrag(true)  }
  const onDragLeave = ()  => setDrag(false)
  const onDrop      = e => {
    e.preventDefault()
    setDrag(false)
    const dropped = e.dataTransfer.files[0]
    if (dropped) setFile(dropped)
  }

  const onSubmit = async e => {
    e.preventDefault()
    if (!file || !tipo) {
      error('Selecciona un archivo y el tipo de documento')
      return
    }
    const fd = new FormData()
    fd.append('archivo',     file)
    fd.append('tipo',        tipo)
    fd.append('solicitudId', solicitudId)
    setLoading(true)
    try {
      await subirDocumento(fd)
      success('Documento subido correctamente')
      setFile(null)
      setTipo('')
      onSuccess?.()
    } catch {
      error('Error al subir el documento')
    } finally {
      setLoading(false)
    }
  }

  /* Tamaño legible */
  const fileSize = (bytes) => {
    if (bytes < 1024)       return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <form onSubmit={onSubmit} className="subida-form">

      {/* ── Tipo de documento ── */}
      <div className="sf-field">
        <label className="sf-label">
          Tipo de documento
          <span className="sf-label__req">*</span>
        </label>
        <select
          value={tipo}
          onChange={e => setTipo(e.target.value)}
          className="sf-select"
          required
        >
          <option value="">Selecciona un tipo</option>
          {TIPOS.map(t => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
      </div>

      {/* ── Dropzone ── */}
      {!file ? (
        <div
          className={`sd-dropzone ${drag ? 'sd-dropzone--drag' : ''}`}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={e => setFile(e.target.files[0])}
            className="sd-input-hidden"
          />
          <span className="sd-dropzone__icon"><IconUpload /></span>
          <p className="sd-dropzone__title">
            Arrastra el archivo aquí o{' '}
            <span className="sd-dropzone__link">haz clic para seleccionar</span>
          </p>
          <p className="sd-dropzone__hint">PDF, JPG o PNG · Máx. 10 MB</p>
        </div>
      ) : (
        /* ── Preview del archivo seleccionado ── */
        <div className="sd-preview">
          <span className="sd-preview__icon"><IconArchivo /></span>
          <div className="sd-preview__info">
            <p className="sd-preview__name">{file.name}</p>
            <p className="sd-preview__size">{fileSize(file.size)}</p>
          </div>
          <button
            type="button"
            className="sd-preview__remove"
            onClick={() => setFile(null)}
            title="Quitar archivo"
          >
            <IconX />
          </button>
        </div>
      )}

      {/* ── Submit ── */}
      <button
        type="submit"
        className="sf-submit"
        disabled={loading || !file || !tipo}
      >
        {loading ? (
          <>
            <span className="sf-spinner" />
            Subiendo...
          </>
        ) : (
          <>
            <IconEnviar />
            Subir documento
          </>
        )}
      </button>

    </form>
  )
}

export default SubidaDocumentos