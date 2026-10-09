// avisosApi — avisos y tareas (redactar, enviados, recibidos, leídos y completados)
import axiosInstance from '../../../shared/api/axiosInstance'
const MULTIPART = { headers: { 'Content-Type': 'multipart/form-data' } }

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
