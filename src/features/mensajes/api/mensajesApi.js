// mensajesApi — chat por práctica (conversaciones, mensajes, documentos pedidos desde el chat)
import axiosInstance from '../../../shared/api/axiosInstance'
const MULTIPART = { headers: { 'Content-Type': 'multipart/form-data' } }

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
