// horasApi
import axiosInstance from '../../../shared/api/axiosInstance'

export const getHorasBySolicitud = (solicitudId) =>
  axiosInstance.get(`/horas/solicitud/${solicitudId}`)

export const registrarHoras = (data) =>
  axiosInstance.post('/horas', data)

export const getTotalHoras = (solicitudId) =>
  axiosInstance.get(`/horas/total/${solicitudId}`)

// Corregir un registro pendiente o rechazado (vuelve a revisión)
export const editarHoras = (id, data) =>
  axiosInstance.put(`/horas/${id}`, data)

export const eliminarHoras = (id) =>
  axiosInstance.delete(`/horas/${id}`)

// Revisión (empresa, supervisor asignado, coordinación)
export const getHorasPendientes = () =>
  axiosInstance.get('/horas/pendientes')

export const revisarHoras = (ids, estado, comentario) =>
  axiosInstance.post('/horas/revision', { ids, estado, comentario })
