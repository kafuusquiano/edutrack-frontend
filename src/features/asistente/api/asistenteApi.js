import axiosInstance from '../../../shared/api/axiosInstance'

// voz: la respuesta se leerá en voz alta (el backend pide texto plano y breve)
export const enviarMensaje = (mensaje, historial = [], voz = false) =>
  axiosInstance.post('/asistente/chat', { mensaje, historial, voz })
