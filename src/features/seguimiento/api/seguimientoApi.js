// seguimientoApi — plan de prácticas, bitácora semanal y constancia
import axiosInstance from '../../../shared/api/axiosInstance'

// ── Plan ──
export const getPlan          = (solicitudId)        => axiosInstance.get(`/seguimiento/${solicitudId}/plan`)
export const guardarPlan      = (solicitudId, datos) => axiosInstance.put(`/seguimiento/${solicitudId}/plan`, datos)
export const enviarPlan       = (solicitudId)        => axiosInstance.post(`/seguimiento/${solicitudId}/plan/enviar`)
export const revisarPlan      = (solicitudId, aprobar, comentario) =>
  axiosInstance.post(`/seguimiento/${solicitudId}/plan/revision`, { aprobar, comentario })
export const getPlanesPorRevisar = () => axiosInstance.get('/seguimiento/planes/por-revisar')

// ── Bitácora ──
export const getInformes       = (solicitudId)        => axiosInstance.get(`/seguimiento/${solicitudId}/informes`)
export const guardarInforme    = (solicitudId, datos) => axiosInstance.put(`/seguimiento/${solicitudId}/informes`, datos)
export const eliminarInforme   = (id)                 => axiosInstance.delete(`/seguimiento/informes/${id}`)
export const revisarInforme    = (id, comentario)     => axiosInstance.post(`/seguimiento/informes/${id}/revision`, { comentario })
export const getInformesPorRevisar = () => axiosInstance.get('/seguimiento/informes/por-revisar')

// ── Constancia ──
export const getConstancia    = (solicitudId) => axiosInstance.get(`/constancias/solicitud/${solicitudId}`)
export const getConstanciaPdf = (solicitudId) =>
  axiosInstance.get(`/constancias/solicitud/${solicitudId}/pdf`, { responseType: 'blob' })
export const anularConstancia = (solicitudId, motivo) =>
  axiosInstance.patch(`/constancias/solicitud/${solicitudId}/anular`, { motivo })
export const verificarConstancia = (codigo) =>
  axiosInstance.get(`/public/constancias/${encodeURIComponent(codigo)}`)
