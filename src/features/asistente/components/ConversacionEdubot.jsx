// Mensajes y caja de texto de EduBot (la usan el panel flotante y la página Asistente)
import { useEffect, useRef } from 'react'
import { Bot, CheckCircle2, Mic, MicOff, Send, VolumeX } from 'lucide-react'
import './ConversacionEdubot.css'
import { t } from '../../../shared/i18n'

const ConversacionEdubot = ({ bot, sugerencias = [], placeholder = 'Escribe tu mensaje', filas = 1, compacta = false }) => {
  const { mensajes, input, setInput, cargando, enviar, sinHistorial, voz } = bot
  const fin = useRef(null)
  const area = useRef(null)

  // Baja al último mensaje
  useEffect(() => {
    fin.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [mensajes, cargando])

  // Tras cada respuesta el foco vuelve a la caja de texto (no al cargar la página: no se le quita el foco a nadie)
  const respondio = useRef(false)
  useEffect(() => {
    if (cargando) { respondio.current = true; return }
    if (respondio.current) area.current?.focus({ preventScroll: true })
  }, [cargando])

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      enviar()
    }
  }

  return (
    <div className={`ebc${compacta ? ' ebc--compacta' : ''}`}>
      <div className="ebc-mensajes" aria-live="polite">
        {mensajes.map((m, i) => (
          <div key={i} className={`ebc-msj${m.rol === 'user' ? ' es-propio' : ''}`}>
            {m.rol === 'model' && <span className="ebc-msj__avatar" aria-hidden="true"><Bot size={16} /></span>}
            <div className="ebc-msj__burbuja">
              <p className="ebc-msj__texto">
                <span className="ds-oculto">{m.rol === 'user' ? `${t('Tú')}: ` : 'EduBot: '}</span>{m.rol === 'user' ? m.texto : t(m.texto)}
              </p>
              {m.accion && (
                <span className="ebc-msj__accion"><CheckCircle2 size={14} aria-hidden="true" /> {t('Acción ejecutada:')} {m.accion.replace(/_/g, ' ')}</span>
              )}
            </div>
          </div>
        ))}

        {cargando && (
          <div className="ebc-msj">
            <span className="ebc-msj__avatar" aria-hidden="true"><Bot size={16} /></span>
            <div className="ebc-msj__burbuja ebc-msj__burbuja--escribiendo" role="status">
              <span className="ebc-puntos" aria-hidden="true"><i /><i /><i /></span> {t('EduBot está escribiendo…')}
            </div>
          </div>
        )}
        <div ref={fin} />
      </div>

      {sinHistorial && sugerencias.length > 0 && (
        <div className="ebc-sugerencias" aria-label={t('Sugerencias')}>
          {sugerencias.map(s => (
            <button key={s} type="button" className="ebc-sugerencia" onClick={() => enviar(t(s))} disabled={cargando}>{t(s)}</button>
          ))}
        </div>
      )}

      {voz.errorVoz && (
        <p className="ebc-error-voz" role="alert">
          {t(voz.errorVoz)}
          <button type="button" onClick={voz.limpiarErrorVoz} aria-label={t('Cerrar aviso')}>×</button>
        </p>
      )}
      <div className="ebc-compositor">
        {voz.soportado && (
          <button type="button" className={`ebc-icono${voz.escuchando ? ' es-activo' : ''}`} onClick={voz.toggleEscucha}
            disabled={cargando} aria-pressed={voz.escuchando} aria-label={t(voz.escuchando ? 'Detener dictado' : 'Dictar por voz')}>
            {voz.escuchando ? <MicOff size={18} /> : <Mic size={18} />}
          </button>
        )}
        <textarea ref={area} className="ebc-texto" value={input} rows={filas} disabled={cargando}
          onChange={e => setInput(e.target.value)} onKeyDown={onKeyDown}
          placeholder={t(voz.escuchando ? 'Escuchando… habla ahora' : placeholder)} aria-label={t('Mensaje para EduBot')} />
        {voz.hablando && (
          <button type="button" className="ebc-icono" onClick={voz.detenerVoz} aria-label={t('Detener la lectura en voz alta')}>
            <VolumeX size={18} />
          </button>
        )}
        <button type="button" className="ebc-enviar" onClick={() => enviar()} disabled={!input.trim() || cargando} aria-label={t('Enviar')}>
          <Send size={18} />
        </button>
      </div>
    </div>
  )
}

export default ConversacionEdubot
