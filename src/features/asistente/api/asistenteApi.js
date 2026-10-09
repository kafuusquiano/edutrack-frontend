import axiosInstance from '../../../shared/api/axiosInstance'

export const enviarMensaje = (mensaje, historial = []) =>
  axiosInstance.post('/asistente/chat', { mensaje, historial })