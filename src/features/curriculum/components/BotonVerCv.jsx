// Abre el CV (privado) de un estudiante. El backend decide si quien lo pide tiene acceso.
import { useState } from 'react'
import { FileText } from 'lucide-react'
import { Boton } from '../../../shared/ui'
import { getArchivoCv } from '../api/cvApi'
import { abrirArchivo } from '../../../shared/utils/abrirArchivo'
import { useNotification } from '../../../shared/context/NotificationContext'
import { t } from '../../../shared/i18n'

const BotonVerCv = ({ estudianteId, tamano = 'sm', anchoCompleto = false, nombre }) => {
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
    <Boton tamano={tamano} variante="secundario" icono={FileText} anchoCompleto={anchoCompleto} cargando={abriendo} onClick={ver}
      aria-label={nombre ? t('Ver CV de {{nombre}}', { nombre }) : undefined}>
      Ver CV
    </Boton>
  )
}

export default BotonVerCv
