// Zona para adjuntar archivos (clic o arrastrar) con la lista de los elegidos. conVideo: también MP4, MOV y WebM (avisos)
import { useRef, useState } from 'react'
import { Film, Paperclip, X } from 'lucide-react'
import { ACCEPT, ACCEPT_CON_VIDEO, MAX_ADJUNTOS, agregarArchivos, esVideo, tamanoLegible } from '../utils/archivos'
import './comunicacion.css'
import { t } from '../../../shared/i18n'

const SelectorArchivos = ({ archivos, onChange, disabled = false, conVideo = false }) => {
  const input = useRef(null)
  const [arrastrando, setArrastrando] = useState(false)
  const [errores, setErrores] = useState([])

  const agregar = (lista) => {
    const resultado = agregarArchivos(archivos, Array.from(lista), { conVideo })
    setErrores(resultado.errores)
    onChange(resultado.lista)
  }

  const onDrop = (e) => {
    e.preventDefault()
    setArrastrando(false)
    if (!disabled) agregar(e.dataTransfer.files)
  }

  return (
    <div className="sel-archivos">
      <button
        type="button"
        className={`sel-archivos__zona${arrastrando ? ' sel-archivos__zona--activa' : ''}`}
        onClick={() => input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setArrastrando(true) }}
        onDragLeave={() => setArrastrando(false)}
        onDrop={onDrop}
        disabled={disabled || archivos.length >= MAX_ADJUNTOS}
      >
        <Paperclip size={16} aria-hidden="true" />
        <span>
          <strong>{t('Adjuntar archivos')}</strong> {t('o arrastrarlos aquí')}
          <small>{conVideo
            ? t('PDF, imágenes, Word, Excel o video (MP4, MOV, WebM) · 10 MB, videos 50 MB · máximo {{n}}', { n: MAX_ADJUNTOS })
            : t('PDF, imágenes, Word o Excel · hasta 10 MB · máximo {{n}}', { n: MAX_ADJUNTOS })}</small>
        </span>
      </button>
      <input
        ref={input}
        type="file"
        multiple
        accept={conVideo ? ACCEPT_CON_VIDEO : ACCEPT}
        hidden
        onChange={(e) => { agregar(e.target.files); e.target.value = '' }}
      />

      {errores.length > 0 && (
        <ul className="sel-archivos__errores" role="alert">
          {errores.map(e => <li key={e}>{e}</li>)}
        </ul>
      )}

      {archivos.length > 0 && (
        <ul className="sel-archivos__lista">
          {archivos.map((a, i) => (
            <li key={`${a.name}-${i}`} className="sel-archivos__item">
              {esVideo(a) && <Film size={14} aria-hidden="true" className="sel-archivos__video" />}
              <span className="sel-archivos__nombre">{a.name}</span>
              <span className="sel-archivos__peso">{tamanoLegible(a.size)}</span>
              <button type="button" className="sel-archivos__quitar" aria-label={t('Quitar {{nombre}}', { nombre: a.name })}
                onClick={() => onChange(archivos.filter((_, j) => j !== i))} disabled={disabled}>
                <X size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default SelectorArchivos
