// Reglas de adjuntos: las mismas que valida el backend (AdjuntoService), para avisar antes de subir
export const MAX_ADJUNTOS = 5
export const MAX_BYTES = 10 * 1024 * 1024
export const EXTENSIONES = ['pdf', 'jpg', 'jpeg', 'png', 'webp', 'docx', 'xlsx']
export const ACCEPT = EXTENSIONES.map(e => `.${e}`).join(',')

export const tamanoLegible = (bytes) => {
  if (bytes == null) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/** Agrega archivos a la lista validando cantidad, tamaño y extensión. Devuelve { lista, errores }. */
export const agregarArchivos = (actuales, nuevos) => {
  const errores = []
  const lista = [...actuales]
  for (const archivo of nuevos) {
    const extension = archivo.name.split('.').pop()?.toLowerCase()
    if (!EXTENSIONES.includes(extension)) {
      errores.push(`${archivo.name}: formato no permitido`)
    } else if (archivo.size > MAX_BYTES) {
      errores.push(`${archivo.name}: supera los 10 MB`)
    } else if (lista.length >= MAX_ADJUNTOS) {
      errores.push(`Máximo ${MAX_ADJUNTOS} archivos`)
      break
    } else {
      lista.push(archivo)
    }
  }
  return { lista, errores }
}
