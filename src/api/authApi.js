// src/api/authApi.js
import axiosInstance from './axiosInstance'

export const login = (data) =>
  axiosInstance.post('/auth/login', data)

export const register = (data) =>
  axiosInstance.post('/auth/register', data)

export const getMe = () =>
  axiosInstance.get('/auth/me')

export const solicitarRecuperacion = (data) =>
  axiosInstance.post('/auth/solicitar-recuperacion', data)

export const confirmarRecuperacion = (data) =>
  axiosInstance.post('/auth/confirmar-recuperacion', data)

// ── Google OAuth ──
export const googleAuth = (data) =>
  axiosInstance.post('/auth/google', data)