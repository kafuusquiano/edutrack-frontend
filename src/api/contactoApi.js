// contactoApi — formulario de contacto público de la landing
import axiosInstance from './axiosInstance'

export const enviarMensajeContacto = (data) => axiosInstance.post('/public/contacto', data)
