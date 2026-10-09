// Abre el CV (privado) de un estudiante. El backend decide si quien lo pide tiene acceso.
import { useState } from 'react'
import { FileText } from 'lucide-react'
import Button from '../../../shared/components/Button/Button'
import { getArchivoCv } from '../api/cvApi'
import { abrirArchivo } from '../../../shared/utils/abrirArchivo'
import { useNotification } from '../../../shared/context/NotificationContext'

const BotonVerCv = ({ estudianteId, size = 'sm', fullWidth = false }) => {
  const { error } = useNotification()
  const [abriendo, setAbriendo] = useState(false)

  const ver = async () => {
    setAbriendo(true)
    try {
      await abrirArchivo(() => getArchivoCv(estudianteId))
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo abrir el CV')
    } finally { setAbriendo(false) }
  }

  return (
    <Button size={size} variant="outline" fullWidth={fullWidth} onClick={ver} disabled={abriendo}>
      <FileText size={14} style={{ marginRight: '.35rem' }} />
      {abriendo ? 'Abriendo…' : 'Ver CV'}
    </Button>
  )
}

export default BotonVerCv
