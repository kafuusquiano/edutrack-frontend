// Adjuntos de un aviso o mensaje. Son privados: se piden con la sesión (no hay URL pública).
// ampliada: vista de lectura de un aviso; las imágenes se ven grandes y los videos se reproducen en la página
// (el video se descarga solo al pulsar «Reproducir»: puede pesar hasta 50 MB).
import { useEffect, useRef, useState } from 'react'
import { Download, FileText, FileSpreadsheet, File as FileIcon, Film, Image as ImageIcon, Play } from 'lucide-react'
import { getArchivoAdjunto } from '../api/comunicacionApi'
import { abrirArchivo } from '../../../shared/utils/abrirArchivo'
import { useNotification } from '../../../shared/context/NotificationContext'
import { tamanoLegible } from '../utils/archivos'
import './comunicacion.css'
import { t } from '../../../shared/i18n'

const ICONO = { pdf: FileText, docx: FileText, xlsx: FileSpreadsheet, mp4: Film, mov: Film, webm: Film }

/** Pide el archivo con la sesión y devuelve una URL local (blob) que se libera al desmontar. */
const useUrlLocal = (id, activo = true) => {
  const [estado, setEstado] = useState({ url: null, error: false })
  useEffect(() => {
    if (!activo) return undefined
    let vigente = true
    let creada = null
    getArchivoAdjunto(id)
      .then(res => {
        creada = URL.createObjectURL(res.data)
        if (vigente) setEstado({ url: creada, error: false })
      })
      .catch(() => { if (vigente) setEstado({ url: null, error: true }) })
    return () => {
      vigente = false
      if (creada) URL.revokeObjectURL(creada)
    }
  }, [id, activo])
  return estado
}

const Miniatura = ({ adjunto, onAbrir }) => {
  const { url } = useUrlLocal(adjunto.id)
  return (
    <button type="button" className="adj-miniatura" onClick={onAbrir} title={adjunto.nombre}>
      {url
        ? <img src={url} alt={adjunto.nombre} />
        : <span className="adj-miniatura__carga"><ImageIcon size={18} aria-hidden="true" /></span>}
    </button>
  )
}

/** Imagen a lo ancho del aviso; al pulsarla se abre en una pestaña nueva */
const ImagenAmpliada = ({ adjunto, onAbrir }) => {
  const { url } = useUrlLocal(adjunto.id)
  return (
    <button type="button" className="adj-imagen" onClick={onAbrir} title={t('Abrir {{nombre}}', { nombre: adjunto.nombre })}>
      {url ? <img src={url} alt={adjunto.nombre} /> : <span className="adj-imagen__carga" aria-label={t('Cargando imagen')} />}
    </button>
  )
}

/** Video: primero una portada con su nombre y peso; al reproducir se descarga y empieza solo */
const Video = ({ adjunto, onDescargar }) => {
  const [pedido, setPedido] = useState(false)
  const { url, error } = useUrlLocal(adjunto.id, pedido)
  const video = useRef(null)

  useEffect(() => { if (url) video.current?.play().catch(() => {}) }, [url])

  if (url) {
    return (
      <figure className="adj-video">
        <video ref={video} src={url} controls playsInline preload="metadata" className="adj-video__reproductor">
          {t('Tu navegador no puede reproducir este video.')} <a href={url} download={adjunto.nombre}>{t('Descárgalo')}</a>.
        </video>
        <figcaption className="adj-video__pie">
          <span className="adj-video__nombre">{adjunto.nombre}</span>
          <button type="button" className="adj-video__descargar" onClick={onDescargar}><Download size={14} aria-hidden="true" /> Abrir</button>
        </figcaption>
      </figure>
    )
  }
  return (
    <button type="button" className={`adj-video adj-video--portada${pedido && !error ? ' es-cargando' : ''}`}
      onClick={() => setPedido(true)} disabled={pedido && !error} aria-label={t('Reproducir {{nombre}}', { nombre: adjunto.nombre })}>
      <span className="adj-video__play" aria-hidden="true"><Play size={28} fill="currentColor" /></span>
      <span className="adj-video__datos">
        <span className="adj-video__nombre">{adjunto.nombre}</span>
        <span className="adj-video__peso">
          {error ? t('No se pudo cargar. Pulsa para reintentar.') : pedido ? t('Cargando video…') : `${t('Video')} · ${tamanoLegible(adjunto.tamanoBytes)}`}
        </span>
      </span>
    </button>
  )
}

const ListaAdjuntos = ({ adjuntos = [], compacta = false, ampliada = false }) => {
  const { error } = useNotification()
  if (!adjuntos.length) return null

  const abrir = (a) => abrirArchivo(() => getArchivoAdjunto(a.id))
    .catch(() => error('No se pudo abrir el archivo'))

  const imagenes = adjuntos.filter(a => a.esImagen)
  const videos = ampliada ? adjuntos.filter(a => a.esVideo) : []
  const archivos = adjuntos.filter(a => !a.esImagen && !(ampliada && a.esVideo))

  return (
    <div className={`adj-lista${compacta ? ' adj-lista--compacta' : ''}${ampliada ? ' adj-lista--ampliada' : ''}`}>
      {videos.map(a => <Video key={a.id} adjunto={a} onDescargar={() => abrir(a)} />)}
      {imagenes.length > 0 && (ampliada
        ? imagenes.map(a => <ImagenAmpliada key={a.id} adjunto={a} onAbrir={() => abrir(a)} />)
        : (
          <div className="adj-imagenes">
            {imagenes.map(a => <Miniatura key={a.id} adjunto={a} onAbrir={() => abrir(a)} />)}
          </div>
        ))}
      {archivos.length > 0 && (
        <div className="adj-chips">
          {archivos.map(a => {
            const Icono = ICONO[a.formato] || FileIcon
            return (
              <button key={a.id} type="button" className={`adj-chip adj-chip--${a.formato}`} onClick={() => abrir(a)} title={t('Abrir')}>
                <Icono size={15} aria-hidden="true" />
                <span className="adj-chip__nombre">{a.nombre}</span>
                <span className="adj-chip__peso">{tamanoLegible(a.tamanoBytes)}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default ListaAdjuntos
