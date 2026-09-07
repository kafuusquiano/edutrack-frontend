import { useState, useRef, useEffect } from 'react'
import { Send, Bot, Loader, Trash2 } from 'lucide-react'
import MainLayout from '../../../components/layout/MainLayout'
import Button from '../../../components/common/Button/Button'
import { enviarMensaje } from '../../../api/asistenteApi'
import './AsistentePage.css'

const SUGERENCIAS = [
  '¿Cuál es el estado de mis solicitudes?',
  '¿Cuántas horas llevo registradas?',
  'Quiero registrar 8 horas de hoy',
  '¿Qué documentos tengo subidos?',
]

const AsistentePage = () => {
  const [mensajes, setMensajes]   = useState([{
    rol: 'model',
    texto: '¡Hola! Soy EduBot 🤖, tu asistente de EduTrack.\n\nPuedo ayudarte a:\n• Consultar tus solicitudes y su estado\n• Ver tus horas registradas\n• Registrar nuevas horas\n• Responder preguntas sobre el sistema\n\n¿En qué te puedo ayudar hoy?'
  }])
  const [input, setInput]         = useState('')
  const [cargando, setCargando]   = useState(false)
  const [historial, setHistorial] = useState([])
  const bottomRef                 = useRef(null)
  const textareaRef               = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [mensajes, cargando])

  const enviar = async (textoOverride) => {
    const texto = (textoOverride || input).trim()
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
    } catch {
      setMensajes(prev => [...prev, {
        rol: 'model',
        texto: 'Ocurrió un error al conectar con el asistente. Intenta de nuevo.'
      }])
    } finally {
      setCargando(false)
      textareaRef.current?.focus()
    }
  }

  const limpiarChat = () => {
    setMensajes([{
      rol: 'model',
      texto: 'Chat reiniciado. ¿En qué te puedo ayudar?'
    }])
    setHistorial([])
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      enviar()
    }
  }

  return (
    <MainLayout title="Asistente IA">
      <div className="asistente-page">

        {/* Header */}
        <div className="asistente-header">
          <div className="asistente-header__info">
            <div className="asistente-header__avatar">
              <Bot size={24} />
            </div>
            <div>
              <h2 className="asistente-header__title">EduBot</h2>
              <p className="asistente-header__sub">Asistente inteligente de EduTrack · Gemini AI</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={limpiarChat}>
            <Trash2 size={14} style={{ marginRight: '.3rem' }} /> Limpiar chat
          </Button>
        </div>

        {/* Chat */}
        <div className="asistente-chat">

          {/* Mensajes */}
          <div className="asistente-chat__body">
            {mensajes.map((m, i) => (
              <div
                key={i}
                className={`asistente-msg ${m.rol === 'user' ? 'asistente-msg--user' : 'asistente-msg--bot'}`}
              >
                {m.rol === 'model' && (
                  <div className="asistente-msg__avatar">
                    <Bot size={16} />
                  </div>
                )}
                <div className="asistente-msg__bubble">
                  <p className="asistente-msg__text">{m.texto}</p>
                  {m.accion && (
                    <span className="asistente-msg__accion">
                      ✅ Acción ejecutada: {m.accion.replace(/_/g, ' ')}
                    </span>
                  )}
                </div>
              </div>
            ))}

            {cargando && (
              <div className="asistente-msg asistente-msg--bot">
                <div className="asistente-msg__avatar">
                  <Bot size={16} />
                </div>
                <div className="asistente-msg__bubble asistente-msg__bubble--typing">
                  <Loader size={14} className="asistente-typing-icon" />
                  <span>EduBot está pensando...</span>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Sugerencias — solo si no hay historial */}
          {historial.length === 0 && (
            <div className="asistente-sugerencias">
              {SUGERENCIAS.map((s, i) => (
                <button
                  key={i}
                  className="asistente-sugerencia"
                  onClick={() => enviar(s)}
                  disabled={cargando}
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="asistente-chat__footer">
            <textarea
              ref={textareaRef}
              className="asistente-chat__input"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Escribe tu mensaje... (Enter para enviar)"
              rows={2}
              disabled={cargando}
            />
            <button
              className="asistente-chat__send"
              onClick={() => enviar()}
              disabled={!input.trim() || cargando}
            >
              <Send size={18} />
            </button>
          </div>

        </div>
      </div>
    </MainLayout>
  )
}

export default AsistentePage