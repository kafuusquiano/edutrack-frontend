// Botón flotante de EduBot (solo estudiantes): abre un panel con la conversación
import { useEffect, useRef, useState } from 'react'
import { AudioLines, Bot, MessageCircle, Volume2, VolumeX, X } from 'lucide-react'
import useEdubot from '../hooks/useEdubot'
import ConversacionEdubot from './ConversacionEdubot'
import SelectorVoz from './SelectorVoz'
import './ChatWidget.css'
import { t } from '../../../shared/i18n'

const ChatWidget = () => {
  const [abierto, setAbierto] = useState(false)
  const [verVoces, setVerVoces] = useState(false)
  const boton = useRef(null)
  const bot = useEdubot({
    bienvenida: '¡Hola! Soy EduBot, tu asistente de EduTrack. ¿En qué te puedo ayudar?',
    textoError: 'Ocurrió un error. Por favor intenta de nuevo.',
  })
  const { voz } = bot

  // Al cerrar el panel termina la conversación por voz (no sigue escuchando con el panel oculto)
  const { terminarConversacion } = voz
  useEffect(() => { if (!abierto) terminarConversacion() }, [abierto, terminarConversacion])

  // Escape cierra el panel y el foco vuelve al botón
  useEffect(() => {
    if (!abierto) return undefined
    const alTeclear = (e) => { if (e.key === 'Escape') { setAbierto(false); boton.current?.focus() } }
    document.addEventListener('keydown', alTeclear)
    return () => document.removeEventListener('keydown', alTeclear)
  }, [abierto])

  return (
    <>
      <button ref={boton} type="button" className={`chatwidget__fab${abierto ? ' es-abierto' : ''}`}
        onClick={() => setAbierto(o => !o)} aria-expanded={abierto} aria-controls="edubot-panel"
        aria-label={t(abierto ? 'Cerrar EduBot' : 'Abrir EduBot, tu asistente')}>
        {abierto ? <X size={22} aria-hidden="true" /> : <MessageCircle size={22} aria-hidden="true" />}
      </button>

      {abierto && (
        <section id="edubot-panel" className="chatwidget__panel" aria-label="EduBot">
          <header className="chatwidget__cabecera">
            <span className="chatwidget__avatar" aria-hidden="true"><Bot size={18} /></span>
            <div className="chatwidget__titulos">
              <p className="chatwidget__nombre">EduBot</p>
              <p className="chatwidget__sub">{t(voz.conversando ? 'Conversación por voz' : voz.modoVoz ? 'Modo voz activo' : 'Asistente de EduTrack')}</p>
            </div>
            {voz.soportado && (
              <button type="button" className={`chatwidget__boton${verVoces ? ' es-activo' : ''}`} onClick={() => setVerVoces(v => !v)}
                aria-expanded={verVoces} aria-label={t('Elegir la voz de EduBot')} title={t('Elegir la voz de EduBot')}>
                <AudioLines size={16} />
              </button>
            )}
            {voz.soportado && (
              <button type="button" className={`chatwidget__boton${voz.modoVoz ? ' es-activo' : ''}`} onClick={voz.toggleModoVoz}
                aria-pressed={voz.modoVoz} aria-label={t('Leer las respuestas en voz alta')}>
                {voz.modoVoz ? <Volume2 size={16} /> : <VolumeX size={16} />}
              </button>
            )}
            <button type="button" className="chatwidget__boton" onClick={() => { setAbierto(false); boton.current?.focus() }} aria-label={t('Cerrar EduBot')}>
              <X size={16} />
            </button>
          </header>
          {verVoces && <SelectorVoz voz={voz} compacto />}
          <ConversacionEdubot bot={bot} compacta />
        </section>
      )}
    </>
  )
}

export default ChatWidget
