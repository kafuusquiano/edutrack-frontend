// src/api/usuarioApi.js
import axiosInstance from './axiosInstance'

export const getPerfil = () =>
  axiosInstance.get('/usuarios/perfil')

export const updatePerfil = (id, data) =>
  axiosInstance.put(`/usuarios/${id}`, data)

export const solicitarCodigoPassword = () =>
  axiosInstance.post('/usuarios/solicitar-codigo-password')

export const cambiarPassword = (data) =>
  axiosInstance.post('/usuarios/cambiar-password', data)