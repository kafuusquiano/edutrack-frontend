// Voces en español del navegador (Web Speech API) y elección de la mejor según vozConfig.
import { VOCES_PREFERIDAS } from '../config/vozConfig'

export const haySintesis = typeof window !== 'undefined' && 'speechSynthesis' in window

export const vocesEnEspanol = () => (haySintesis ? window.speechSynthesis.getVoices() : [])
  .filter(v => v.lang?.toLowerCase().startsWith('es'))

// Chrome carga la lista de voces después del primer render: se espera el aviso, como máximo 1 s
export const esperarVoces = () => new Promise((resolver) => {
  if (!haySintesis || window.speechSynthesis.getVoices().length) { resolver(); return }
  const listo = () => { window.speechSynthesis.removeEventListener('voiceschanged', listo); resolver() }
  window.speechSynthesis.addEventListener('voiceschanged', listo)
  setTimeout(listo, 1000)
})

/** 'nav:<voiceURI>' devuelve esa voz si existe; en otro caso, la mejor en español (preferidas, luego en línea). */
export const elegirVozNavegador = (elegida) => {
  const voces = vocesEnEspanol()
  if (elegida?.startsWith('nav:')) {
    const exacta = voces.find(v => v.voiceURI === elegida.slice(4))
    if (exacta) return exacta
  }
  for (const patron of VOCES_PREFERIDAS) {
    const v = voces.find(x => patron.test(x.name))
    if (v) return v
  }
  return voces.find(v => !v.localService) || voces[0] || null
}
