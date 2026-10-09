import axiosInstance from '../../../shared/api/axiosInstance'

export const getEmpresas      = ()         => axiosInstance.get('/empresas')
export const getMiEmpresa     = ()         => axiosInstance.get('/empresas/mi-empresa')
export const updateMiEmpresa  = (data)     => axiosInstance.put('/empresas/mi-empresa', data)
// Supervisores de la propia empresa
export const getSupervisores   = ()     => axiosInstance.get('/empresas/mi-empresa/supervisores')
export const invitarSupervisor = (data) => axiosInstance.post('/empresas/mi-empresa/supervisores', data)
export const toggleSupervisor  = (id)   => axiosInstance.patch(`/empresas/mi-empresa/supervisores/${id}/activo`)
