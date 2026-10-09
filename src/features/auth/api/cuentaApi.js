// cuentaApi — seguridad de la cuenta: cambio de contraseña y verificación en dos pasos
import axiosInstance from '../../../shared/api/axiosInstance'

export const solicitarCodigoPassword= ()         => axiosInstance.post('/usuarios/solicitar-codigo-password')
export const cambiarPassword        = (data)     => axiosInstance.post('/usuarios/cambiar-password', data)
export const toggle2FA              = (activar)  => axiosInstance.post('/usuarios/toggle-2fa', { activar })
