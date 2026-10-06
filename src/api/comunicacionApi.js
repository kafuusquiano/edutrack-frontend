// comunicacionApi — avisos, chat por práctica y adjuntos privados
import axiosInstance from './axiosInstance'

const MULTIPART = { headers: { 'Content-Type': 'multipart/form-data' } }

// ── Avisos ──
export const getOpcionesAviso = () => axiosInstance.get('/avisos/opciones')

/** datos: AvisoRequest; archivos: File[] (máx. 5) */
export const enviarAviso = (datos, archivos = []) => {
  const form = new FormData()
  form.append('datos', new Blob([JSON.stringify(datos)], { type: 'application/json' }))
  archivos.forEach(a => form.append('archivos', a))
  return axiosInstance.post('/avisos', form, MULTIPART)
}

export const getAvisosEnviados    = ()   => axiosInstance.get('/avisos/enviados')
export const getDestinatarios     = (id) => axiosInstance.get(`/avisos/${id}/destinatarios`)
export const retirarAviso         = (id) => axiosInstance.delete(`/avisos/${id}`)
export const getAvisosRecibidos   = ()   => axiosInstance.get('/avisos/recibidos')
export const contarAvisosNoLeidos = ()   => axiosInstance.get('/avisos/recibidos/no-leidos')
export const leerAviso            = (id) => axiosInstance.patch(`/avisos/${id}/leer`)
export const completarAviso       = (id, hecho = true) => axiosInstance.patch(`/avisos/${id}/completar`, null, { params: { hecho } })

// ── Conversaciones ──
export const getConversaciones      = () => axiosInstance.get('/conversaciones')
export const contarMensajesNoLeidos = () => axiosInstance.get('/conversaciones/no-leidos')

export const abrirConversacion = (solicitudId, canal, antesDe) =>
  axiosInstance.get(`/conversaciones/${solicitudId}/${canal}`, { params: antesDe ? { antesDe } : {} })

export const enviarMensaje = (solicitudId, canal, texto, archivos = []) => {
  const form = new FormData()
  if (texto) form.append('texto', texto)
  archivos.forEach(a => form.append('archivos', a))
  return axiosInstance.post(`/conversaciones/${solicitudId}/${canal}/mensajes`, form, MULTIPART)
}

export const solicitarDocumento = (solicitudId, canal, tipoDocumento, nota) =>
  axiosInstance.post(`/conversaciones/${solicitudId}/${canal}/solicitar-documento`, { tipoDocumento, nota })

export const marcarConversacionLeida = (solicitudId, canal, hastaId) =>
  axiosInstance.post(`/conversaciones/${solicitudId}/${canal}/leer`, { hastaId })

export const editarMensaje   = (id, texto) => axiosInstance.patch(`/conversaciones/mensajes/${id}`, { texto })
export const eliminarMensaje = (id)        => axiosInstance.delete(`/conversaciones/mensajes/${id}`)

export const entregarDocumento = (mensajeId, archivo) => {
  const form = new FormData()
  form.append('archivo', archivo)
  return axiosInstance.post(`/conversaciones/mensajes/${mensajeId}/entregar`, form, MULTIPART)
}

export const getEstadoDocumentos = (solicitudId) =>
  axiosInstance.get(`/conversaciones/solicitud/${solicitudId}/documentos`)

// ── Adjuntos (privados: se piden con la sesión y se abren como blob) ──
export const getArchivoAdjunto = (id) => axiosInstance.get(`/adjuntos/${id}/archivo`, { responseType: 'blob' })
