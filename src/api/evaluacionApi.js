// evaluacionApi
import axiosInstance from './axiosInstance'

export const getEvaluacionBySolicitud = (solicitudId) =>
  axiosInstance.get(`/evaluaciones/solicitud/${solicitudId}`)

export const createEvaluacion = (data) =>
  axiosInstance.post('/evaluaciones', data)