// Adjuntos de un aviso o mensaje. Son privados: se piden con la sesión (no hay URL pública)
import { useEffect, useState } from 'react'
import { FileText, FileSpreadsheet, File as FileIcon, Image as ImageIcon } from 'lucide-react'
import { getArchivoAdjunto } from '../api/comunicacionApi'
import { abrirArchivo } from '../../../shared/utils/abrirArchivo'
import { useNotification } from '../../../shared/context/NotificationContext'
import { tamanoLegible } from '../utils/archivos'
import './comunicacion.css'

const ICONO = { pdf: FileText, docx: FileText, xlsx: FileSpreadsheet }

const Miniatura = ({ adjunto, onAbrir }) => {
  const [url, setUrl] = useState(null)
  useEffect(() => {
    let vigente = true
    let creada = null
    getArchivoAdjunto(adjunto.id)
      .then(res => {
        creada = URL.createObjectURL(res.data)
        if (vigente) setUrl(creada)
      })
      .catch(() => {})
    return () => {
      vigente = false
      if (creada) URL.revokeObjectURL(creada)
    }
  }, [adjunto.id])

  return (
    <button type="button" className="adj-miniatura" onClick={onAbrir} title={adjunto.nombre}>
      {url
        ? <img src={url} alt={adjunto.nombre} />
        : <span className="adj-miniatura__carga"><ImageIcon size={18} aria-hidden="true" /></span>}
    </button>
  )
}

const ListaAdjuntos = ({ adjuntos = [], compacta = false }) => {
  const { error } = useNotification()
  if (!adjuntos.length) return null

  const abrir = (a) => abrirArchivo(() => getArchivoAdjunto(a.id))
    .catch(() => error('No se pudo abrir el archivo'))

  const imagenes = adjuntos.filter(a => a.esImagen)
  const archivos = adjuntos.filter(a => !a.esImagen)

  return (
    <div className={`adj-lista${compacta ? ' adj-lista--compacta' : ''}`}>
      {imagenes.length > 0 && (
        <div className="adj-imagenes">
          {imagenes.map(a => <Miniatura key={a.id} adjunto={a} onAbrir={() => abrir(a)} />)}
        </div>
      )}
      {archivos.map(a => {
        const Icono = ICONO[a.formato] || FileIcon
        return (
          <button key={a.id} type="button" className="adj-chip" onClick={() => abrir(a)} title="Abrir">
            <Icono size={15} aria-hidden="true" />
            <span className="adj-chip__nombre">{a.nombre}</span>
            <span className="adj-chip__peso">{tamanoLegible(a.tamanoBytes)}</span>
          </button>
        )
      })}
    </div>
  )
}

export default ListaAdjuntos
