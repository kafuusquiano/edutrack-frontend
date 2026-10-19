// Caja para escribir: Enter envía, Shift+Enter salta de línea; adjuntos con el clip
import { useRef, useState } from 'react'
import { Paperclip, SendHorizontal, X } from 'lucide-react'
import { ACCEPT, agregarArchivos, tamanoLegible } from '../../comunicacion'
import { useNotification } from '../../../shared/context/NotificationContext'
import './mensajes.css'
import { t } from '../../../shared/i18n'

const MAX_TEXTO = 4000

const Compositor = ({ onEnviar, onEscribiendo }) => {
  const { error } = useNotification()
  const [texto, setTexto] = useState('')
  const [archivos, setArchivos] = useState([])
  const [enviando, setEnviando] = useState(false)
  const input = useRef(null)
  const area = useRef(null)

  const ajustarAltura = () => {
    const el = area.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
  }

  const agregar = (lista) => {
    const r = agregarArchivos(archivos, Array.from(lista))
    r.errores.forEach(error)
    setArchivos(r.lista)
  }

  const enviar = async () => {
    const limpio = texto.trim()
    if ((!limpio && !archivos.length) || enviando) return
    setEnviando(true)
    try {
      await onEnviar(limpio, archivos)
      setTexto('')
      setArchivos([])
      requestAnimationFrame(ajustarAltura)
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo enviar el mensaje')
    } finally {
      setEnviando(false)
      area.current?.focus()
    }
  }

  return (
    <div className="msj-compositor"
      onDragOver={e => e.preventDefault()}
      onDrop={e => { e.preventDefault(); agregar(e.dataTransfer.files) }}>
      {archivos.length > 0 && (
        <ul className="msj-compositor__adjuntos">
          {archivos.map((a, i) => (
            <li key={`${a.name}-${i}`} className="msj-compositor__adjunto">
              <span className="sel-archivos__nombre">{a.name}</span>
              <span className="sel-archivos__peso">{tamanoLegible(a.size)}</span>
              <button type="button" aria-label={t('Quitar {{nombre}}', { nombre: a.name })} onClick={() => setArchivos(archivos.filter((_, j) => j !== i))}>
                <X size={13} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="msj-compositor__fila">
        <button type="button" className="msj-compositor__icono" onClick={() => input.current?.click()}
          aria-label={t('Adjuntar archivos')} title={t('Adjuntar (PDF, imágenes, Word, Excel)')} disabled={enviando}>
          <Paperclip size={18} />
        </button>
        <input ref={input} type="file" multiple accept={ACCEPT} hidden
          onChange={e => { agregar(e.target.files); e.target.value = '' }} />
        <textarea
          ref={area}
          className="msj-compositor__texto"
          rows={1}
          maxLength={MAX_TEXTO}
          placeholder={t('Escribe un mensaje')}
          aria-label={t('Escribe un mensaje')}
          value={texto}
          onChange={e => { setTexto(e.target.value); ajustarAltura(); onEscribiendo() }}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar() } }}
        />
        <button type="button" className="msj-compositor__enviar" onClick={enviar}
          disabled={enviando || (!texto.trim() && !archivos.length)} aria-label={t('Enviar')}>
          <SendHorizontal size={18} />
        </button>
      </div>
      {texto.length > MAX_TEXTO - 200 && (
        <p className="msj-compositor__limite">{t('{{count}} caracteres restantes', { count: MAX_TEXTO - texto.length })}</p>
      )}
    </div>
  )
}

export default Compositor
