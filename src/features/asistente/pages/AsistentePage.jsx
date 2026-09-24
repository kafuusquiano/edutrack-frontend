// src/features/asistente/pages/AsistentePage.jsx
import { useState, useRef, useEffect, useCallback } from 'react'
import { Send, Bot, Loader, Trash2, Mic, MicOff, Volume2, VolumeX } from 'lucide-react'
import MainLayout from '../../../components/layout/MainLayout'
import Button from '../../../components/common/Button/Button'
import { enviarMensaje } from '../../../api/asistenteApi'
import useVoz from '../../../hooks/useVoz'
import './AsistentePage.css'

const SUGERENCIAS = [
  '¿Cuál es el estado de mis solicitudes?',
  '¿Cuántas horas llevo registradas?',
  'Quiero registrar 8 horas de hoy',
  '¿Qué documentos tengo subidos?',
]

const AsistentePage = () => {
  const [mensajes,  setMensajes]  = useState([{
    rol: 'model',
    texto: '¡Hola! Soy EduBot, tu asistente de EduTrack.\n\nPuedo ayudarte a:\n• Consultar tus solicitudes y su estado\n• Ver tus horas registradas\n• Registrar nuevas horas\n• Responder preguntas sobre el sistema\n\n¿En qué te puedo ayudar hoy?'
  }])
  const [input,     setInput]     = useState('')
  const [cargando,  setCargando]  = useState(false)
  const [historial, setHistorial] = useState([])
  const bottomRef                 = useRef(null)
  const textareaRef               = useRef(null)

  const { escuchando, hablando, soportado, modoVoz,
          toggleEscucha, hablar, detenerVoz, toggleModoVoz } = useVoz({
    onTranscripcion: useCallback((texto) => {
      setInput(texto)
    }, []),
  })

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

      if (modoVoz) hablar(respuesta)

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
    detenerVoz()
    setMensajes([{ rol: 'model', texto: 'Chat reiniciado. ¿En qué te puedo ayudar?' }])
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
            <div className="asistente-header__avatar"><Bot size={24} /></div>
            <div>
              <h2 className="asistente-header__title">EduBot</h2>
              <p className="asistente-header__sub">
                {modoVoz ? 'Modo voz activo — Gemini AI' : 'Asistente inteligente · Gemini AI'}
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            {soportado && (
              <button
                className={`asistente-voz-toggle ${modoVoz ? 'asistente-voz-toggle--on' : ''}`}
                onClick={toggleModoVoz}
                title={modoVoz ? 'Desactivar modo voz' : 'Activar modo voz'}
              >
                {modoVoz ? <Volume2 size={15} /> : <VolumeX size={15} />}
                {modoVoz ? 'Voz ON' : 'Voz OFF'}
              </button>
            )}
            <Button variant="outline" size="sm" onClick={limpiarChat}>
              <Trash2 size={14} style={{ marginRight: '.3rem' }} /> Limpiar
            </Button>
          </div>
        </div>

        {/* Chat */}
        <div className="asistente-chat">

          <div className="asistente-chat__body">
            {mensajes.map((m, i) => (
              <div
                key={i}
                className={`asistente-msg ${m.rol === 'user' ? 'asistente-msg--user' : 'asistente-msg--bot'}`}
              >
                {m.rol === 'model' && (
                  <div className="asistente-msg__avatar"><Bot size={16} /></div>
                )}
                <div className="asistente-msg__bubble">
                  <p className="asistente-msg__text">{m.texto}</p>
                  {m.accion && (
                    <span className="asistente-msg__accion">
                      Acción ejecutada: {m.accion.replace(/_/g, ' ')}
                    </span>
                  )}
                </div>
              </div>
            ))}

            {cargando && (
              <div className="asistente-msg asistente-msg--bot">
                <div className="asistente-msg__avatar"><Bot size={16} /></div>
                <div className="asistente-msg__bubble asistente-msg__bubble--typing">
                  <Loader size={14} className="asistente-typing-icon" />
                  <span>EduBot está pensando...</span>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Sugerencias */}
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

          {/* Footer */}
          <div className="asistente-chat__footer">
            {soportado && (
              <button
                className={`asistente-mic ${escuchando ? 'asistente-mic--active' : ''}`}
                onClick={toggleEscucha}
                title={escuchando ? 'Detener dictado' : 'Dictado por voz'}
                disabled={cargando}
              >
                {escuchando ? <MicOff size={16} /> : <Mic size={16} />}
              </button>
            )}

            <textarea
              ref={textareaRef}
              className="asistente-chat__input"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={escuchando ? 'Escuchando... habla ahora' : 'Escribe tu mensaje... (Enter para enviar)'}
              rows={2}
              disabled={cargando}
            />

            {hablando && (
              <button
                className="asistente-stop-voz"
                onClick={detenerVoz}
                title="Detener voz"
              >
                <VolumeX size={16} />
              </button>
            )}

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