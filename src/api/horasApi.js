// horasApi
import axiosInstance from './axiosInstance'

export const getHorasBySolicitud = (solicitudId) =>
  axiosInstance.get(`/horas/solicitud/${solicitudId}`)

export const registrarHoras = (data) =>
  axiosInstance.post('/horas', data)

export const getTotalHoras = (solicitudId) =>
  axiosInstance.get(`/horas/total/${solicitudId}`)