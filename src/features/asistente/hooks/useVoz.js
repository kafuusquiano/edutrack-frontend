// src/features/asistente/hooks/useVoz.js
import { useState, useRef, useCallback, useEffect } from 'react'

const usarSintesis  = typeof window !== 'undefined' && 'speechSynthesis' in window
const usarReconocimiento = typeof window !== 'undefined' &&
  ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)

const useVoz = ({ onTranscripcion } = {}) => {
  const [escuchando,  setEscuchando]  = useState(false)
  const [hablando,    setHablando]    = useState(false)
  const [soportado,   setSoportado]   = useState(false)
  const [modoVoz,     setModoVoz]     = useState(false)
  const [errorVoz,    setErrorVoz]    = useState('')

  const reconocimientoRef = useRef(null)
  const sintesisRef       = useRef(null)

  // Verificar soporte al montar
  useEffect(() => {
    setSoportado(usarReconocimiento && usarSintesis)
  }, [])

  // ── Iniciar escucha (dictado) ──────────────────────────────────
  const iniciarEscucha = useCallback(() => {
    if (!usarReconocimiento) return

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    setErrorVoz('')
    const rec = new SR()
    rec.lang           = 'es-PE'
    rec.continuous     = false
    rec.interimResults = false
    rec.maxAlternatives = 1

    rec.onstart  = () => setEscuchando(true)
    rec.onend    = () => setEscuchando(false)
    rec.onerror  = (e) => {
      setEscuchando(false)
      setErrorVoz({
        'not-allowed':   'Permite el uso del micrófono en tu navegador para dictar.',
        'service-not-allowed': 'Permite el uso del micrófono en tu navegador para dictar.',
        'audio-capture': 'No encontramos un micrófono conectado.',
        'no-speech':     'No te escuchamos. Pulsa el micrófono y vuelve a intentarlo.',
        'network':       'El dictado necesita conexión a internet.',
      }[e.error] || (e.error === 'aborted' ? '' : 'No se pudo usar el dictado por voz.'))
    }

    rec.onresult = (e) => {
      const texto = e.results[0][0].transcript
      onTranscripcion?.(texto)
    }

    reconocimientoRef.current = rec
    try { rec.start() } catch { setErrorVoz('No se pudo usar el dictado por voz.') }
  }, [onTranscripcion])

  // ── Detener escucha ────────────────────────────────────────────
  const detenerEscucha = useCallback(() => {
    reconocimientoRef.current?.stop()
    setEscuchando(false)
  }, [])

  // ── Hablar (síntesis de voz) ───────────────────────────────────
  const hablar = useCallback((texto) => {
    if (!usarSintesis || !texto) return

    // Cancelar cualquier voz en curso
    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(texto)
    utterance.lang   = 'es-PE'
    utterance.rate   = 1.0
    utterance.pitch  = 1.0
    utterance.volume = 1.0

    // Elegir voz en español si está disponible
    const voces = window.speechSynthesis.getVoices()
    const vozEs  = voces.find(v => v.lang.startsWith('es')) || voces[0]
    if (vozEs) utterance.voice = vozEs

    utterance.onstart = () => setHablando(true)
    utterance.onend   = () => setHablando(false)
    utterance.onerror = () => setHablando(false)

    sintesisRef.current = utterance
    window.speechSynthesis.speak(utterance)
  }, [])

  // ── Detener voz ────────────────────────────────────────────────
  const detenerVoz = useCallback(() => {
    window.speechSynthesis?.cancel()
    setHablando(false)
  }, [])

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
      reconocimientoRef.current?.stop()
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
    iniciarEscucha,
    detenerEscucha,
    toggleEscucha,
    hablar,
    detenerVoz,
    toggleModoVoz,
  }
}

export default useVoz