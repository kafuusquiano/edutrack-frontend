// Abre en una pestaña nueva un archivo privado servido por el backend (documentos, CV).
// El archivo se pide con el token de sesión: no existe una URL pública que se pueda compartir.

/**
 * @param {() => Promise} peticion llamada axios con responseType 'blob'
 */
export const abrirArchivo = async (peticion) => {
  // La pestaña se abre ANTES de esperar la descarga: si se abre después,
  // el navegador la considera una ventana emergente y la bloquea
  const pestana = window.open('', '_blank')
  try {
    const res = await peticion()
    const url = URL.createObjectURL(res.data)
    if (pestana) {
      pestana.location.href = url
    } else {
      const enlace = document.createElement('a')
      enlace.href = url
      enlace.target = '_blank'
      enlace.rel = 'noopener'
      enlace.click()
    }
    // Se libera la memoria cuando la pestaña ya cargó el archivo
    setTimeout(() => URL.revokeObjectURL(url), 60_000)
  } catch (err) {
    pestana?.close()
    throw err
  }
}
