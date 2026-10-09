// documentoApi
import axiosInstance from '../../../shared/api/axiosInstance'

export const getDocumentosBySolicitud = (solicitudId) =>
  axiosInstance.get(`/documentos/solicitud/${solicitudId}`)

export const subirDocumento = (formData) =>
  axiosInstance.post('/documentos/subir', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const deleteDocumento = (id) =>
  axiosInstance.delete(`/documentos/${id}`)

// Contenido del documento (privado): se pide con el token y se abre como blob
export const getArchivoDocumento = (id) =>
  axiosInstance.get(`/documentos/${id}/archivo`, { responseType: 'blob' })
