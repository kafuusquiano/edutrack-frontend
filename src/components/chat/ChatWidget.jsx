import { useState, useRef, useEffect, useCallback } from 'react'
import { MessageCircle, X, Send, Bot, Loader, Mic, MicOff, Volume2, VolumeX } from 'lucide-react'
import { enviarMensaje } from '../../api/asistenteApi'
import useVoz from '../../hooks/useVoz'
import './ChatWidget.css'

const ChatWidget = () => {
  const [abierto,   setAbierto]   = useState(false)
  const [mensajes,  setMensajes]  = useState([])
  const [input,     setInput]     = useState('')
  const [cargando,  setCargando]  = useState(false)
  const [historial, setHistorial] = useState([])
  const bottomRef                 = useRef(null)

  const { escuchando, hablando, soportado, modoVoz,
          toggleEscucha, hablar, detenerVoz, toggleModoVoz } = useVoz({
    onTranscripcion: useCallback((texto) => {
      setInput(texto)
    }, []),
  })

  // Mensaje de bienvenida
  useEffect(() => {
    if (abierto && mensajes.length === 0) {
      setMensajes([{
        rol: 'model',
        texto: '¡Hola! Soy EduBot 🤖, tu asistente de EduTrack. ¿En qué te puedo ayudar?'
      }])
    }
  }, [abierto])

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [mensajes, cargando])

  const enviar = async () => {
    const texto = input.trim()
    if (!texto || cargando) return

    setMensajes(prev => [...prev, { rol: 'user', texto }])
    setInput('')
    setCargando(true)

    try {
      const res = await enviarMensaje(texto, historial)
      const respuesta = res.data?.data?.respuesta || 'No pude procesar tu mensaje.'
      const accion    = res.data?.data?.accionEjecutada

      setMensajes(prev => [...prev, { rol: 'model', texto: respuesta, accion }])
      setHistorial(prev => [
        ...prev,
        { rol: 'user',  texto },
        { rol: 'model', texto: respuesta },
      ])

      // Leer respuesta en voz alta si modo voz está activo
      if (modoVoz) hablar(respuesta)

    } catch {
      setMensajes(prev => [...prev, {
        rol: 'model',
        texto: 'Ocurrió un error. Por favor intenta de nuevo.'
      }])
    } finally {
      setCargando(false)
    }
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      enviar()
    }
  }

  return (
    <>
      {/* Botón flotante */}
      <button
        className={`chatwidget__fab ${abierto ? 'chatwidget__fab--open' : ''}`}
        onClick={() => setAbierto(o => !o)}
        aria-label="Abrir asistente"
      >
        {abierto ? <X size={22} /> : <MessageCircle size={22} />}
      </button>

      {abierto && (
        <div className="chatwidget__panel">

          {/* Header */}
          <div className="chatwidget__header">
            <div className="chatwidget__header-avatar"><Bot size={18} /></div>
            <div>
              <p className="chatwidget__header-name">EduBot</p>
              <p className="chatwidget__header-sub">
                {modoVoz ? '🎙 Modo voz activo' : 'Asistente de EduTrack'}
              </p>
            </div>

            {/* Toggle modo voz */}
            {soportado && (
              <button
                className={`chatwidget__voz-toggle ${modoVoz ? 'chatwidget__voz-toggle--on' : ''}`}
                onClick={toggleModoVoz}
                title={modoVoz ? 'Desactivar modo voz' : 'Activar modo voz'}
              >
                {modoVoz ? <Volume2 size={15} /> : <VolumeX size={15} />}
              </button>
            )}

            <button className="chatwidget__header-close" onClick={() => setAbierto(false)}>
              <X size={16} />
            </button>
          </div>

          {/* Mensajes */}
          <div className="chatwidget__body">
            {mensajes.map((m, i) => (
              <div
                key={i}
                className={`chatwidget__msg ${m.rol === 'user' ? 'chatwidget__msg--user' : 'chatwidget__msg--bot'}`}
              >
                {m.rol === 'model' && (
                  <div className="chatwidget__msg-avatar"><Bot size={14} /></div>
                )}
                <div className="chatwidget__msg-bubble">
                  <p className="chatwidget__msg-text">{m.texto}</p>
                  {m.accion && (
                    <span className="chatwidget__msg-accion">
                      ✅ {m.accion.replace(/_/g, ' ')}
                    </span>
                  )}
                </div>
              </div>
            ))}

            {cargando && (
              <div className="chatwidget__msg chatwidget__msg--bot">
                <div className="chatwidget__msg-avatar"><Bot size={14} /></div>
                <div className="chatwidget__msg-bubble chatwidget__msg-bubble--typing">
                  <Loader size={14} className="chatwidget__typing-icon" />
                  <span>EduBot está escribiendo...</span>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Footer */}
          <div className="chatwidget__footer">

            {/* Botón micrófono */}
            {soportado && (
              <button
                className={`chatwidget__mic ${escuchando ? 'chatwidget__mic--active' : ''}`}
                onClick={toggleEscucha}
                title={escuchando ? 'Detener dictado' : 'Hablar'}
                disabled={cargando}
              >
                {escuchando ? <MicOff size={15} /> : <Mic size={15} />}
              </button>
            )}

            <textarea
              className="chatwidget__input"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={escuchando ? '🎙 Escuchando...' : 'Escribe tu mensaje...'}
              rows={1}
              disabled={cargando}
            />

            {/* Botón detener voz */}
            {hablando && (
              <button
                className="chatwidget__stop-voz"
                onClick={detenerVoz}
                title="Detener voz"
              >
                <VolumeX size={15} />
              </button>
            )}

            <button
              className="chatwidget__send"
              onClick={enviar}
              disabled={!input.trim() || cargando}
            >
              <Send size={16} />
            </button>
          </div>

        </div>
      )}
    </>
  )
}

export default ChatWidget