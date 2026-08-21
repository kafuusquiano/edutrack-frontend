// documentoApi
import axiosInstance from './axiosInstance'

export const getDocumentosBySolicitud = (solicitudId) =>
  axiosInstance.get(`/documentos/solicitud/${solicitudId}`)

export const subirDocumento = (formData) =>
  axiosInstance.post('/documentos/subir', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const deleteDocumento = (id) =>
  axiosInstance.delete(`/documentos/${id}`)