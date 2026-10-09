// contactoApi — formulario de contacto público de la landing
import axiosInstance from '../../../shared/api/axiosInstance'

export const enviarMensajeContacto = (data) => axiosInstance.post('/public/contacto', data)
