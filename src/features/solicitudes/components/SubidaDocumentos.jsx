// src/features/solicitudes/components/SubidaDocumentos.jsx
import { useState } from 'react'
import { subirDocumento } from '../../../api/documentoApi'
import { useNotification } from '../../../context/NotificationContext'
import Button from '../../../components/common/Button/Button'
import './SubidaDocumentos.css'

const TIPOS = ['CARTA_PRESENTACION', 'CONVENIO', 'INFORME_FINAL', 'OTRO']

const SubidaDocumentos = ({ solicitudId, onSuccess }) => {
  const { success, error } = useNotification()
  const [file,    setFile]    = useState(null)
  const [tipo,    setTipo]    = useState('')
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!file || !tipo) { error('Selecciona un archivo y tipo de documento'); return }
    const fd = new FormData()
    fd.append('archivo', file)
    fd.append('tipo', tipo)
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
    <form onSubmit={onSubmit} className="subida-form">

      {/* Tipo de documento */}
      <div className="subida-field">
        <label className="subida-field__label">Tipo de documento</label>
        <select
          value={tipo}
          onChange={e => setTipo(e.target.value)}
          className="subida-field__select"
        >
          <option value="">Selecciona un tipo</option>
          {TIPOS.map(t => (
            <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>
          ))}
        </select>
      </div>

      {/* Dropzone */}
      <div className="subida-dropzone">
        <input
          type="file"
          accept=".pdf,.jpg,.png"
          onChange={e => setFile(e.target.files[0])}
          className="subida-dropzone__input"
          id="file-upload"
        />
        <label htmlFor="file-upload" className="subida-dropzone__label">
          <span className="subida-dropzone__icon">📎</span>
          <p className={`subida-dropzone__text ${file ? 'subida-dropzone__text--archivo' : ''}`}>
            {file ? file.name : 'Haz clic para seleccionar un archivo (PDF, JPG, PNG)'}
          </p>
        </label>
      </div>

      <Button type="submit" fullWidth disabled={loading}>
        {loading ? 'Subiendo...' : 'Subir documento'}
      </Button>

    </form>
  )
}

export default SubidaDocumentos