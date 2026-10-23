// Mensajes y caja de texto de EduBot (la usan el panel flotante y la página Asistente), con el modo conversación por
// voz y las fuentes de las respuestas que vienen de la búsqueda de Google
import { useEffect, useRef } from 'react'
import { AudioLines, Bot, CheckCircle2, ExternalLink, Mic, MicOff, PhoneOff, Send, VolumeX } from 'lucide-react'
import './ConversacionEdubot.css'
import { t } from '../../../shared/i18n'

// Gemini marca lo importante con **texto**: se muestra en negrita en lugar de dejar los asteriscos
const conNegritas = (texto) => texto.split(/\*\*(.+?)\*\*/g)
  .map((parte, i) => (i % 2 ? <strong key={i}>{parte}</strong> : parte))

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
                <span className="ds-oculto">{m.rol === 'user' ? `${t('Tú')}: ` : 'EduBot: '}</span>{m.rol === 'user' ? m.texto : conNegritas(t(m.texto))}
              </p>
              {m.fuentes?.some(f => f.url?.startsWith('https://')) && (
                <ul className="ebc-msj__fuentes" aria-label={t('Fuentes')}>
                  {m.fuentes.filter(f => f.url?.startsWith('https://')).map(f => (
                    <li key={f.url}>
                      <a href={f.url} target="_blank" rel="noopener noreferrer"><ExternalLink size={12} aria-hidden="true" /> {f.titulo || f.url}</a>
                    </li>
                  ))}
                </ul>
              )}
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
      {voz.conversando && (
        <div className="ebc-conversacion" role="status">
          <span className={`ebc-conversacion__onda${voz.escuchando ? ' es-activa' : ''}`} aria-hidden="true"><AudioLines size={18} /></span>
          <span className="ebc-conversacion__estado">
            {t(voz.escuchando ? 'Te escucho… habla ahora' : voz.hablando ? 'EduBot está hablando' : voz.preparandoVoz ? 'Preparando la voz…'
              : cargando ? 'EduBot está pensando…' : 'Conversación por voz')}
          </span>
          {(voz.hablando || voz.preparandoVoz) && (
            <button type="button" className="ebc-conversacion__boton" onClick={voz.interrumpir}>{t('Interrumpir')}</button>
          )}
          <button type="button" className="ebc-conversacion__boton ebc-conversacion__boton--fin" onClick={voz.terminarConversacion}>
            <PhoneOff size={14} aria-hidden="true" /> {t('Terminar')}
          </button>
        </div>
      )}
      <div className="ebc-compositor">
        {voz.soportado && !voz.conversando && (
          <button type="button" className="ebc-icono" onClick={voz.iniciarConversacion} disabled={cargando}
            aria-label={t('Conversar por voz')} title={t('Conversar por voz')}>
            <AudioLines size={18} />
          </button>
        )}
        {voz.soportado && !voz.conversando && (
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
