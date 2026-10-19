// Formulario para subir un documento a la práctica: tipo y archivo (clic o arrastrar)
import { useState, useRef } from 'react'
import { FileText, Upload, X } from 'lucide-react'
import { subirDocumento } from '../api/documentoApi'
import { useNotification } from '../../../shared/context/NotificationContext'
import { Boton, Campo } from '../../../shared/ui'
import './SubidaDocumentos.css'
import { t } from '../../../shared/i18n'

const TIPOS = [
  { value: 'CARTA_PRESENTACION', label: 'Carta de presentación' },
  { value: 'CONVENIO',           label: 'Convenio'              },
  { value: 'INFORME_FINAL',      label: 'Informe final'         },
  { value: 'OTRO',               label: 'Otro'                  },
]

/* Tamaño legible */
const tamano = (bytes) => {
  if (bytes < 1024)        return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

const SubidaDocumentos = ({ solicitudId, onSuccess }) => {
  const { success, error } = useNotification()
  const inputRef = useRef(null)
  const [file, setFile] = useState(null)
  const [tipo, setTipo] = useState('')
  const [drag, setDrag] = useState(false)
  const [loading, setLoading] = useState(false)

  const onDrop = e => {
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

  return (
    <form onSubmit={onSubmit} className="sdoc">
      <Campo como="select" etiqueta="Tipo de documento" requerido value={tipo} onChange={e => setTipo(e.target.value)}>
        <option value="">{t('Selecciona un tipo')}</option>
        {TIPOS.map(o => <option key={o.value} value={o.value}>{t(o.label)}</option>)}
      </Campo>

      <input ref={inputRef} type="file" accept=".pdf,.jpg,.jpeg,.png" hidden
        onChange={e => { setFile(e.target.files[0] || null); e.target.value = '' }} />
      {!file ? (
        <button type="button" className={`sdoc-zona${drag ? ' es-activa' : ''}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={e => { e.preventDefault(); setDrag(true) }}
          onDragLeave={() => setDrag(false)}
          onDrop={onDrop}>
          <Upload size={24} aria-hidden="true" />
          <span className="sdoc-zona__textos">
            <strong>{t('Elegir archivo')}</strong> {t('o arrastrarlo aquí')}
            <small>{t('PDF, JPG o PNG · máx. 10 MB')}</small>
          </span>
        </button>
      ) : (
        <div className="sdoc-archivo">
          <FileText size={20} aria-hidden="true" />
          <span className="sdoc-archivo__textos">
            <span className="sdoc-archivo__nombre">{file.name}</span>
            <span className="sdoc-archivo__peso">{tamano(file.size)}</span>
          </span>
          <Boton tamano="sm" variante="fantasma" icono={X} onClick={() => setFile(null)} aria-label={t('Quitar {{nombre}}', { nombre: file.name })} />
        </div>
      )}

      <Boton type="submit" icono={Upload} cargando={loading} disabled={!file || !tipo} anchoCompleto>Subir documento</Boton>
    </form>
  )
}

export default SubidaDocumentos
