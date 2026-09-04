// src/api/usuarioApi.js
import axiosInstance from './axiosInstance'

export const getPerfil              = ()         => axiosInstance.get('/usuarios/perfil')
export const updatePerfil           = (id, data) => axiosInstance.put(`/usuarios/${id}`, data)
export const solicitarCodigoPassword= ()         => axiosInstance.post('/usuarios/solicitar-codigo-password')
export const cambiarPassword        = (data)     => axiosInstance.post('/usuarios/cambiar-password', data)
export const toggle2FA              = (activar)  => axiosInstance.post('/usuarios/toggle-2fa', { activar })

export const uploadFotoPerfil = (id, file) => {
  const formData = new FormData()
  formData.append('file', file)
  return axiosInstance.post(`/usuarios/${id}/foto`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}
export const eliminarFotoPerfil = (id) => axiosInstance.delete(`/usuarios/${id}/foto`)