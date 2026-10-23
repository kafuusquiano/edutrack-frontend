// Voces neuronales Piper en el navegador (@mintplex-labs/piper-tts-web, ONNX Runtime en WebAssembly).
// La librería se carga solo cuando alguien elige una voz Piper, para no agrandar la aplicación.
import { avisarDescarga } from './vozElegida'

let libreria = null
const cargar = () => (libreria ??= import('@mintplex-labs/piper-tts-web'))

/** Genera el audio (WAV) del texto con la voz Piper; la primera vez descarga el modelo y avisa el progreso. */
export const sintetizarPiper = async (id, texto) => {
  const tts = await cargar()
  try {
    return await tts.predict({ text: texto, voiceId: id }, (p) => {
      // Se descargan el modelo (.onnx) y su configuración (.onnx.json): el progreso que importa es el del modelo
      if (p?.url?.endsWith('.onnx') && p.total) avisarDescarga({ id, porcentaje: Math.round((p.loaded * 100) / p.total) })
    })
  } finally {
    avisarDescarga(null)
  }
}

/** IDs de las voces Piper ya descargadas en este navegador (lista vacía si no se puede saber). */
export const vocesPiperGuardadas = async () => {
  try { return await (await cargar()).stored() } catch { return [] }
}
