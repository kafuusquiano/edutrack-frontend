// Conversación con EduBot: mensajes, historial que se envía al backend, voz (dictado y lectura) y reinicio.
// La comparten el botón flotante (ChatWidget) y la página Asistente.
import { useCallback, useState } from 'react'
import { enviarMensaje } from '../api/asistenteApi'
import useVoz from './useVoz'

const useEdubot = ({ bienvenida, textoError }) => {
  const [mensajes,  setMensajes]  = useState(() => (bienvenida ? [{ rol: 'model', texto: bienvenida }] : []))
  const [input,     setInput]     = useState('')
  const [cargando,  setCargando]  = useState(false)
  const [historial, setHistorial] = useState([])

  const voz = useVoz({ onTranscripcion: useCallback((texto) => setInput(texto), []) })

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

      // Leer respuesta en voz alta si modo voz está activo
      if (voz.modoVoz) voz.hablar(respuesta)
    } catch {
      setMensajes(prev => [...prev, { rol: 'model', texto: textoError }])
    } finally {
      setCargando(false)
    }
  }

  const limpiar = (texto) => {
    voz.detenerVoz()
    setMensajes([{ rol: 'model', texto }])
    setHistorial([])
  }

  return { mensajes, input, setInput, cargando, enviar, limpiar, sinHistorial: historial.length === 0, voz }
}

export default useEdubot
