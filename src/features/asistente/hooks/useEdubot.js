// Conversación con EduBot: mensajes, historial que se envía al backend, voz (dictado y lectura) y reinicio.
// En el modo conversación cada frase dicha se envía sola y la respuesta se lee antes de volver a escuchar.
// La comparten el botón flotante (ChatWidget) y la página Asistente.
import { useCallback, useRef, useState } from 'react'
import { enviarMensaje } from '../api/asistenteApi'
import useVoz from './useVoz'

const useEdubot = ({ bienvenida, textoError }) => {
  const [mensajes,  setMensajes]  = useState(() => (bienvenida ? [{ rol: 'model', texto: bienvenida }] : []))
  const [input,     setInput]     = useState('')
  const [cargando,  setCargando]  = useState(false)
  const [historial, setHistorial] = useState([])

  const enviarRef = useRef(null)
  const voz = useVoz({
    onTranscripcion: useCallback((texto) => setInput(texto), []),
    onFrase:         useCallback((texto) => enviarRef.current?.(texto), []),
  })

  const enviar = async (textoOverride) => {
    const texto = (textoOverride || input).trim()
    if (!texto || cargando) return

    setMensajes(prev => [...prev, { rol: 'user', texto }])
    setInput('')
    setCargando(true)

    try {
      const res = await enviarMensaje(texto, historial, voz.conversando || voz.modoVoz)
      const respuesta = res.data?.data?.respuesta || 'No pude procesar tu mensaje.'
      const accion    = res.data?.data?.accionEjecutada
      const fuentes   = res.data?.data?.fuentes

      setMensajes(prev => [...prev, { rol: 'model', texto: respuesta, accion, fuentes }])
      setHistorial(prev => [
        ...prev,
        { rol: 'user',  texto },
        { rol: 'model', texto: respuesta },
      ])

      // En conversación se lee y se vuelve a escuchar; con modo voz solo se lee
      if (voz.estaConversando()) voz.responderEnConversacion(respuesta)
      else if (voz.modoVoz) voz.hablar(respuesta)
    } catch {
      setMensajes(prev => [...prev, { rol: 'model', texto: textoError }])
      if (voz.estaConversando()) voz.responderEnConversacion(textoError)
    } finally {
      setCargando(false)
    }
  }

  enviarRef.current = enviar

  const limpiar = (texto) => {
    voz.terminarConversacion()
    setMensajes([{ rol: 'model', texto }])
    setHistorial([])
  }

  return { mensajes, input, setInput, cargando, enviar, limpiar, sinHistorial: historial.length === 0, voz }
}

export default useEdubot
