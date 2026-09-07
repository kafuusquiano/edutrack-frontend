import axiosInstance from './axiosInstance'

export const enviarMensaje = (mensaje, historial = []) =>
  axiosInstance.post('/asistente/chat', { mensaje, historial })