// Subida de archivos a Cloudinary
import { useState } from 'react'
import { subirDocumento } from '../../../api/documentoApi'
import { useNotification } from '../../../context/NotificationContext'
import Button from '../../../components/common/Button/Button'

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
      setFile(null); setTipo('')
      onSuccess?.()
    } catch {
      error('Error al subir el documento')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-slate-600">Tipo de documento</label>
        <select
          value={tipo}
          onChange={e => setTipo(e.target.value)}
          className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400"
        >
          <option value="">Selecciona un tipo</option>
          {TIPOS.map(t => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
        </select>
      </div>

      <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center">
        <input
          type="file"
          accept=".pdf,.jpg,.png"
          onChange={e => setFile(e.target.files[0])}
          className="hidden"
          id="file-upload"
        />
        <label htmlFor="file-upload" className="cursor-pointer">
          <div className="text-3xl mb-2">📎</div>
          <p className="text-sm text-slate-500">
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