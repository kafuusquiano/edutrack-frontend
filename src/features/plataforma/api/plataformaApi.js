// plataformaApi — panel del dueño del servicio: instituciones clientes
import axiosInstance from '../../../shared/api/axiosInstance'

export const getResumenPlataforma = ()          => axiosInstance.get('/plataforma/resumen')
export const getInstituciones     = ()          => axiosInstance.get('/plataforma/instituciones')
export const crearInstitucion     = (datos)     => axiosInstance.post('/plataforma/instituciones', datos)
export const editarInstitucion    = (id, datos) => axiosInstance.put(`/plataforma/instituciones/${id}`, datos)
export const cambiarEstadoInstitucion = (id, activa) => axiosInstance.patch(`/plataforma/instituciones/${id}/estado`, { activa })
export const invitarAdministrador = (id, nombre, email) =>
  axiosInstance.post(`/plataforma/instituciones/${id}/administradores`, { nombre, email })
export const reenviarInvitacionAdmin = (usuarioId) => axiosInstance.post(`/plataforma/administradores/${usuarioId}/reenviar`)
