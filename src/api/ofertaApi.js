// ofertaApi — ofertas de prácticas y calendario
import axiosInstance from './axiosInstance'

export const getOfertas       = ()          => axiosInstance.get('/ofertas')
export const crearOferta      = (datos)     => axiosInstance.post('/ofertas', datos)
export const editarOferta     = (id, datos) => axiosInstance.put(`/ofertas/${id}`, datos)
export const cerrarOferta     = (id)        => axiosInstance.patch(`/ofertas/${id}/cerrar`)
export const postularOferta   = (id, mensaje) => axiosInstance.post(`/ofertas/${id}/postular`, { mensaje })
export const getPostulantes   = (id)        => axiosInstance.get(`/ofertas/${id}/postulantes`)

export const getCalendario = (desde, hasta) => axiosInstance.get('/calendario', { params: { desde, hasta } })
