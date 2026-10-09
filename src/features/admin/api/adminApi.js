// adminApi — administrador de la institución
import axiosInstance from '../../../shared/api/axiosInstance'

export const getUsuariosInstitucion = ()     => axiosInstance.get('/admin/usuarios')
export const invitarUsuario         = (data) => axiosInstance.post('/admin/usuarios/invitar', data)
export const toggleUsuarioActivo    = (id)   => axiosInstance.patch(`/admin/usuarios/${id}/activo`)

export const getInstitucion         = ()     => axiosInstance.get('/admin/institucion')
export const updateInstitucion      = (data) => axiosInstance.put('/admin/institucion', data)
