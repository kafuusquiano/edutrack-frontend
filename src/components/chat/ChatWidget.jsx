import { useState, useRef, useEffect } from 'react'
import { MessageCircle, X, Send, Bot, Loader } from 'lucide-react'
import { enviarMensaje } from '../../api/asistenteApi'
import './ChatWidget.css'

const ChatWidget = () => {
  const [abierto, setAbierto]       = useState(false)
  const [mensajes, setMensajes]     = useState([])
  const [input, setInput]           = useState('')
  const [cargando, setCargando]     = useState(false)
  const [historial, setHistorial]   = useState([])
  const bottomRef                   = useRef(null)

  // Mensaje de bienvenida
  useEffect(() => {
    if (abierto && mensajes.length === 0) {
      setMensajes([{
        rol: 'model',
        texto: '¡Hola! Soy EduBot 🤖, tu asistente de EduTrack. Puedo ayudarte a consultar tus solicitudes, registrar horas y más. ¿En qué te puedo ayudar?'
      }])
    }
  }, [abierto])

  // Auto-scroll al último mensaje
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [mensajes, cargando])

  const enviar = async () => {
    const texto = input.trim()
    if (!texto || cargando) return

    const nuevoMensajeUsuario = { rol: 'user', texto }
    const nuevosMensajes = [...mensajes, nuevoMensajeUsuario]
    setMensajes(nuevosMensajes)
    setInput('')
    setCargando(true)

    try {
      const res = await enviarMensaje(texto, historial)
      const respuesta = res.data?.data?.respuesta || 'No pude procesar tu mensaje.'
      const accion    = res.data?.data?.accionEjecutada

      const mensajeBot = {
        rol: 'model',
        texto: respuesta,
        accion,
      }

      setMensajes(prev => [...prev, mensajeBot])
      setHistorial(prev => [
        ...prev,
        { rol: 'user',  texto },
        { rol: 'model', texto: respuesta },
      ])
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

      {/* Panel del chat */}
      {abierto && (
        <div className="chatwidget__panel">

          {/* Header */}
          <div className="chatwidget__header">
            <div className="chatwidget__header-avatar">
              <Bot size={18} />
            </div>
            <div>
              <p className="chatwidget__header-name">EduBot</p>
              <p className="chatwidget__header-sub">Asistente de EduTrack</p>
            </div>
            <button
              className="chatwidget__header-close"
              onClick={() => setAbierto(false)}
            >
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
                  <div className="chatwidget__msg-avatar">
                    <Bot size={14} />
                  </div>
                )}
                <div className="chatwidget__msg-bubble">
                  <p className="chatwidget__msg-text">{m.texto}</p>
                  {m.accion && (
                    <span className="chatwidget__msg-accion">
                      ✅ Acción ejecutada: {m.accion.replace('_', ' ')}
                    </span>
                  )}
                </div>
              </div>
            ))}

            {cargando && (
              <div className="chatwidget__msg chatwidget__msg--bot">
                <div className="chatwidget__msg-avatar">
                  <Bot size={14} />
                </div>
                <div className="chatwidget__msg-bubble chatwidget__msg-bubble--typing">
                  <Loader size={14} className="chatwidget__typing-icon" />
                  <span>EduBot está escribiendo...</span>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="chatwidget__footer">
            <textarea
              className="chatwidget__input"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Escribe tu mensaje..."
              rows={1}
              disabled={cargando}
            />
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