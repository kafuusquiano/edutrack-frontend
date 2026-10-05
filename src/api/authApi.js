// src/api/authApi.js
import axiosInstance from './axiosInstance'

export const login                = (data) => axiosInstance.post('/auth/login', data)
export const register             = (data) => axiosInstance.post('/auth/register', data)
export const getMe                = ()     => axiosInstance.get('/auth/me')
export const solicitarRecuperacion= (data) => axiosInstance.post('/auth/solicitar-recuperacion', data)
export const confirmarRecuperacion= (data) => axiosInstance.post('/auth/confirmar-recuperacion', data)
export const googleAuth           = (data) => axiosInstance.post('/auth/google', data)

// ── Verificación de email ──
export const verificarEmail       = (data) => axiosInstance.post('/auth/verificar-email', data)
export const reenviarVerificacion = (data) => axiosInstance.post('/auth/reenviar-verificacion', data)

// ── 2FA ──
export const verificar2FA         = (data) => axiosInstance.post('/auth/verificar-2fa', data)

// ── Completar perfil Google ──
export const completarPerfil      = (usuarioId, data) =>
  axiosInstance.post(`/auth/completar-perfil?usuarioId=${usuarioId}`, data)

// ── Activar cuenta invitada (supervisores, coordinadores) ──
export const activarInvitacion    = (data) => axiosInstance.post('/auth/activar-invitacion', data)
