// solicitudApi
import axiosInstance from '../../../shared/api/axiosInstance'

export const getSolicitudes        = ()         => axiosInstance.get('/solicitudes')
export const createSolicitud       = (data)     => axiosInstance.post('/solicitudes', data)
export const updateEstadoSolicitud = (id, data) => axiosInstance.patch(`/solicitudes/${id}/estado`, data)
export const getMisSolicitudes     = ()         => axiosInstance.get('/solicitudes/mis-solicitudes')
export const asignarSupervisor     = (id, supervisorId) =>
  axiosInstance.patch(`/solicitudes/${id}/supervisor`, { supervisorId })
