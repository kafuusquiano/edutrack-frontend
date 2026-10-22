// src/features/asistente/hooks/useVoz.js
// Voz de EduBot con la Web Speech API del navegador (Chrome y Edge; Firefox no tiene reconocimiento de voz):
// - Dictado: el micrófono escribe en la caja de texto y el usuario decide cuándo enviar.
// - Lectura: con «modo voz» las respuestas se leen en voz alta.
// - Conversación: escucha, envía sola la frase al detectar silencio, lee la respuesta y vuelve a escuchar, hasta que
//   el usuario la termina. «Interrumpir» corta la lectura y vuelve a escuchar.
import { useState, useRef, useCallback, useEffect } from 'react'

const usarSintesis  = typeof window !== 'undefined' && 'speechSynthesis' in window
const usarReconocimiento = typeof window !== 'undefined' &&
  ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)

const MENSAJES_ERROR = {
  'not-allowed':   'Permite el uso del micrófono en tu navegador para dictar.',
  'service-not-allowed': 'Permite el uso del micrófono en tu navegador para dictar.',
  'audio-capture': 'No encontramos un micrófono conectado.',
  'no-speech':     'No te escuchamos. Pulsa el micrófono y vuelve a intentarlo.',
  'network':       'El dictado necesita conexión a internet.',
}

// Lo que no tiene sentido leer en voz alta: enlaces, viñetas y marcas de formato
const textoParaVoz = (texto) => texto
  .replace(/https?:\/\/\S+/g, '')
  .replace(/[*_#`>•]+/g, '')
  .replace(/\s+/g, ' ')
  .trim()

const useVoz = ({ onTranscripcion, onFrase } = {}) => {
  const [escuchando,  setEscuchando]  = useState(false)
  const [hablando,    setHablando]    = useState(false)
  const [soportado,   setSoportado]   = useState(false)
  const [modoVoz,     setModoVoz]     = useState(false)
  const [conversando, setConversando] = useState(false)
  const [errorVoz,    setErrorVoz]    = useState('')

  const reconocimientoRef = useRef(null)
  const sintesisRef       = useRef(null)
  const conversandoRef    = useRef(false)
  // Últimas funciones recibidas: el reconocimiento vive más que un render
  const alTranscribir = useRef(onTranscripcion)
  const alFrase       = useRef(onFrase)
  alTranscribir.current = onTranscripcion
  alFrase.current       = onFrase

  // Verificar soporte al montar
  useEffect(() => {
    setSoportado(usarReconocimiento && usarSintesis)
  }, [])

  // ── Escuchar: dictado (escribe en la caja) o conversación (envía la frase) ──
  const escuchar = useCallback((conversacion) => {
    if (!usarReconocimiento) return

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    setErrorVoz('')
    reconocimientoRef.current?.abort()
    const rec = new SR()
    rec.lang           = 'es-PE'
    rec.continuous     = false            // termina solo al detectar silencio
    rec.interimResults = conversacion     // en conversación se ve lo que va entendiendo
    rec.maxAlternatives = 1

    let final = ''
    rec.onstart  = () => setEscuchando(true)
    rec.onend    = () => {
      setEscuchando(false)
      if (conversacion && conversandoRef.current && final.trim()) alFrase.current?.(final.trim())
    }
    rec.onerror  = (e) => {
      setEscuchando(false)
      if (e.error === 'aborted') return
      if (conversacion) {
        // Sin voz o sin permiso: la conversación se pausa en lugar de quedar escuchando en bucle
        conversandoRef.current = false
        setConversando(false)
        setErrorVoz(e.error === 'no-speech'
          ? 'Conversación en pausa: no te escuchamos. Pulsa «Conversar por voz» para seguir.'
          : MENSAJES_ERROR[e.error] || 'No se pudo usar la voz.')
        return
      }
      setErrorVoz(MENSAJES_ERROR[e.error] || 'No se pudo usar el dictado por voz.')
    }

    rec.onresult = (e) => {
      let texto = ''
      for (let i = 0; i < e.results.length; i++) {
        texto += e.results[i][0].transcript
        if (e.results[i].isFinal) final = texto
      }
      alTranscribir.current?.(texto)
    }

    reconocimientoRef.current = rec
    try { rec.start() } catch { setErrorVoz('No se pudo usar el dictado por voz.') }
  }, [])

  const iniciarEscucha = useCallback(() => escuchar(false), [escuchar])

  // ── Detener escucha ────────────────────────────────────────────
  const detenerEscucha = useCallback(() => {
    reconocimientoRef.current?.stop()
    setEscuchando(false)
  }, [])

  // ── Hablar (síntesis de voz); alTerminar se llama al acabar de leer ─────
  const hablar = useCallback((texto, alTerminar) => {
    const limpio = textoParaVoz(texto || '')
    if (!usarSintesis || !limpio) { alTerminar?.(); return }

    // Cancelar cualquier voz en curso (sin disparar lo que esperaba al terminar)
    if (sintesisRef.current) {
      sintesisRef.current.onend = null
      sintesisRef.current.onerror = null
    }
    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(limpio)
    utterance.lang   = 'es-PE'
    utterance.rate   = 1.0
    utterance.pitch  = 1.0
    utterance.volume = 1.0

    // Elegir voz en español si está disponible
    const voces = window.speechSynthesis.getVoices()
    const vozEs  = voces.find(v => v.lang.startsWith('es')) || voces[0]
    if (vozEs) utterance.voice = vozEs

    let terminada = false
    const fin = () => {
      if (terminada) return
      terminada = true
      setHablando(false)
      alTerminar?.()
    }
    utterance.onstart = () => setHablando(true)
    utterance.onend   = fin
    utterance.onerror = fin

    sintesisRef.current = utterance
    window.speechSynthesis.speak(utterance)
  }, [])

  // ── Detener voz ────────────────────────────────────────────────
  const detenerVoz = useCallback(() => {
    if (sintesisRef.current) {
      sintesisRef.current.onend = null
      sintesisRef.current.onerror = null
    }
    window.speechSynthesis?.cancel()
    setHablando(false)
  }, [])

  // ── Conversación por voz ───────────────────────────────────────
  const iniciarConversacion = useCallback(() => {
    detenerVoz()
    conversandoRef.current = true
    setConversando(true)
    escuchar(true)
  }, [detenerVoz, escuchar])

  const terminarConversacion = useCallback(() => {
    conversandoRef.current = false
    setConversando(false)
    reconocimientoRef.current?.abort()
    setEscuchando(false)
    detenerVoz()
  }, [detenerVoz])

  // Lee la respuesta y, si la conversación sigue, vuelve a escuchar
  const responderEnConversacion = useCallback((texto) => {
    hablar(texto, () => { if (conversandoRef.current) escuchar(true) })
  }, [hablar, escuchar])

  // Corta la lectura y deja hablar al usuario
  const interrumpir = useCallback(() => {
    detenerVoz()
    if (conversandoRef.current) escuchar(true)
  }, [detenerVoz, escuchar])

  // ── Toggle micrófono ───────────────────────────────────────────
  const toggleEscucha = useCallback(() => {
    if (escuchando) detenerEscucha()
    else iniciarEscucha()
  }, [escuchando, iniciarEscucha, detenerEscucha])

  // ── Toggle modo voz completo ───────────────────────────────────
  const toggleModoVoz = useCallback(() => {
    setModoVoz(v => {
      if (v) {
        detenerEscucha()
        detenerVoz()
      }
      return !v
    })
  }, [detenerEscucha, detenerVoz])

  // Limpiar al desmontar
  useEffect(() => {
    return () => {
      conversandoRef.current = false
      reconocimientoRef.current?.abort()
      window.speechSynthesis?.cancel()
    }
  }, [])

  return {
    errorVoz,
    limpiarErrorVoz: () => setErrorVoz(''),
    escuchando,
    hablando,
    soportado,
    modoVoz,
    conversando,
    estaConversando: () => conversandoRef.current,
    iniciarEscucha,
    detenerEscucha,
    toggleEscucha,
    hablar,
    detenerVoz,
    toggleModoVoz,
    iniciarConversacion,
    terminarConversacion,
    responderEnConversacion,
    interrumpir,
  }
}

export default useVoz
