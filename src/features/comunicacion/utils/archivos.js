// Reglas de adjuntos: las mismas que valida el backend (AdjuntoService), para avisar antes de subir.
// Los avisos aceptan además video (MP4, MOV, WebM) de hasta 50 MB; el chat no.
import { t } from '../../../shared/i18n'
export const MAX_ADJUNTOS = 5
export const MAX_BYTES = 10 * 1024 * 1024
export const MAX_BYTES_VIDEO = 50 * 1024 * 1024
export const MAX_BYTES_TOTAL = 100 * 1024 * 1024
export const EXTENSIONES = ['pdf', 'jpg', 'jpeg', 'png', 'webp', 'docx', 'xlsx']
export const EXTENSIONES_VIDEO = ['mp4', 'mov', 'webm']
export const ACCEPT = EXTENSIONES.map(e => `.${e}`).join(',')
export const ACCEPT_CON_VIDEO = [...EXTENSIONES, ...EXTENSIONES_VIDEO].map(e => `.${e}`).join(',')

export const tamanoLegible = (bytes) => {
  if (bytes == null) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

const extensionDe = (nombre) => nombre.split('.').pop()?.toLowerCase()
export const esVideo = (archivo) => EXTENSIONES_VIDEO.includes(extensionDe(archivo.name))

/**
 * Agrega archivos a la lista validando cantidad, tamaño, total y extensión. Devuelve { lista, errores }.
 * conVideo: acepta también videos (solo avisos).
 */
export const agregarArchivos = (actuales, nuevos, { conVideo = false } = {}) => {
  const errores = []
  const lista = [...actuales]
  const permitidas = conVideo ? [...EXTENSIONES, ...EXTENSIONES_VIDEO] : EXTENSIONES
  let total = lista.reduce((s, a) => s + a.size, 0)
  for (const archivo of nuevos) {
    const video = EXTENSIONES_VIDEO.includes(extensionDe(archivo.name))
    const limite = video ? MAX_BYTES_VIDEO : MAX_BYTES
    if (!permitidas.includes(extensionDe(archivo.name))) {
      errores.push(t('{{archivo}}: formato no permitido', { archivo: archivo.name }))
    } else if (archivo.size > limite) {
      errores.push(t('{{archivo}}: supera los {{mb}} MB', { archivo: archivo.name, mb: limite / (1024 * 1024) }))
    } else if (lista.length >= MAX_ADJUNTOS) {
      errores.push(t('Máximo {{n}} archivos', { n: MAX_ADJUNTOS }))
      break
    } else if (total + archivo.size > MAX_BYTES_TOTAL) {
      errores.push(t('{{archivo}}: entre todos los adjuntos no pueden pasar de 100 MB', { archivo: archivo.name }))
    } else {
      lista.push(archivo)
      total += archivo.size
    }
  }
  return { lista, errores }
}
