import axiosInstance from './axiosInstance'

export const getEmpresas      = ()         => axiosInstance.get('/empresas')
export const getMiEmpresa     = ()         => axiosInstance.get('/empresas/mi-empresa')
export const updateMiEmpresa  = (data)     => axiosInstance.put('/empresas/mi-empresa', data)
export const getEmpresaById   = (id)       => axiosInstance.get(`/empresas/${id}`)
export const createEmpresa    = (data)     => axiosInstance.post('/empresas', data)
export const updateEmpresa    = (id, data) => axiosInstance.put(`/empresas/${id}`, data)
export const deleteEmpresa    = (id)       => axiosInstance.delete(`/empresas/${id}`)

// Supervisores de la propia empresa
export const getSupervisores   = ()     => axiosInstance.get('/empresas/mi-empresa/supervisores')
export const invitarSupervisor = (data) => axiosInstance.post('/empresas/mi-empresa/supervisores', data)
export const toggleSupervisor  = (id)   => axiosInstance.patch(`/empresas/mi-empresa/supervisores/${id}/activo`)
