// convenioApi
import axiosInstance from '../../../shared/api/axiosInstance'

export const getConvenios    = ()         => axiosInstance.get('/convenios')
export const createConvenio  = (data)     => axiosInstance.post('/convenios', data)
export const deleteConvenio  = (id)       => axiosInstance.delete(`/convenios/${id}`)
export const getConveniosPorVencer = ()   => axiosInstance.get('/convenios/por-vencer')
export const toggleConvenio  = (id) => axiosInstance.patch(`/convenios/${id}/toggle`)
export const renovarConvenio = (id, fechaFin) => axiosInstance.patch(`/convenios/${id}/renovar`, { fechaFin })
