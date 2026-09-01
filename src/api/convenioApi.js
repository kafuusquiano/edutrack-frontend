// convenioApi
import axiosInstance from './axiosInstance'

export const getConvenios    = ()         => axiosInstance.get('/convenios')
export const getConvenioById = (id)       => axiosInstance.get(`/convenios/${id}`)
export const createConvenio  = (data)     => axiosInstance.post('/convenios', data)
export const updateConvenio  = (id, data) => axiosInstance.put(`/convenios/${id}`, data)
export const deleteConvenio  = (id)       => axiosInstance.delete(`/convenios/${id}`)
export const getConveniosPorVencer = ()   => axiosInstance.get('/convenios/por-vencer')
export const toggleConvenio  = (id) => axiosInstance.patch(`/convenios/${id}/toggle`)