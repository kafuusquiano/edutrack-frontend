// Zona para adjuntar archivos (clic o arrastrar) con la lista de los elegidos
import { useRef, useState } from 'react'
import { Paperclip, X } from 'lucide-react'
import { ACCEPT, MAX_ADJUNTOS, agregarArchivos, tamanoLegible } from '../utils/archivos'
import './comunicacion.css'

const SelectorArchivos = ({ archivos, onChange, disabled = false }) => {
  const input = useRef(null)
  const [arrastrando, setArrastrando] = useState(false)
  const [errores, setErrores] = useState([])

  const agregar = (lista) => {
    const resultado = agregarArchivos(archivos, Array.from(lista))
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
          <strong>Adjuntar archivos</strong> o arrastrarlos aquí
          <small>PDF, imágenes, Word o Excel · hasta 10 MB · máximo {MAX_ADJUNTOS}</small>
        </span>
      </button>
      <input
        ref={input}
        type="file"
        multiple
        accept={ACCEPT}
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
              <span className="sel-archivos__nombre">{a.name}</span>
              <span className="sel-archivos__peso">{tamanoLegible(a.size)}</span>
              <button type="button" className="sel-archivos__quitar" aria-label={`Quitar ${a.name}`}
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
