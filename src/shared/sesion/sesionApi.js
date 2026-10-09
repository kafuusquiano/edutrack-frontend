// sesionApi — usuario de la sesión actual (lo usa AuthContext al iniciar la app)
import axiosInstance from '../api/axiosInstance'

export const getMe                = ()     => axiosInstance.get('/auth/me')
