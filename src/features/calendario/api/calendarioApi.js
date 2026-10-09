// calendarioApi — fechas de avisos, prácticas y ofertas del usuario
import axiosInstance from '../../../shared/api/axiosInstance'

export const getCalendario = (desde, hasta) => axiosInstance.get('/calendario', { params: { desde, hasta } })
