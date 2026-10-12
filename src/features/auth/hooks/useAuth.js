// src/features/auth/hooks/useAuth.js
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { olvidarDestino, rutaTrasLogin } from '../../../config/rutasPorRol'
import { login as loginApi, register as registerApi } from '../api/authApi'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { validateLogin, validateRegister } from '../../../shared/utils/validators'

export const useAuth = () => {
  const { login, logout } = useAuthContext()
  const navigate          = useNavigate()
  const [errors,  setErrors]  = useState({})
  const [loading, setLoading] = useState(false)

  const handleLogin = async (formData) => {
    const validationErrors = validateLogin(formData)
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); return }
    setLoading(true)
    try {
      const res = await loginApi(formData)
      const data = res.data.data

      // Email no verificado → redirigir a verificar
      if (data?.requiere2FA) {
        navigate('/verificar-2fa', { state: { email: data.emailPendiente2FA } })
        return
      }

      const { token, user } = data
      login(token, user)
      redirigirPorRol(user.rol)
    } catch (err) {
      const msg = err.response?.data?.message || 'Credenciales incorrectas'
      if (msg === 'EMAIL_NO_VERIFICADO') {
        // Extraer email del form para pasarlo a la pantalla de verificación
        navigate('/verificar-email', { state: { email: formData.email, desdeLogin: true } })
        return
      }
      setErrors({ general: msg })
    } finally { setLoading(false) }
  }

  const handleRegister = async (formData) => {
    const validationErrors = validateRegister(formData)
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); return }
    setLoading(true)
    try {
      await registerApi(formData)
      // Registro OK → ir a verificar email
      navigate('/verificar-email', { state: { email: formData.email } })
    } catch (err) {
      setErrors({ general: err.response?.data?.message || 'Error al registrarse' })
    } finally { setLoading(false) }
  }

  // La página actual se vuelve a proteger al cerrar sesión: no se guarda como destino del próximo inicio
  const handleLogout = () => { logout(); navigate('/login'); setTimeout(olvidarDestino, 0) }

  const redirigirPorRol = (rol) => navigate(rutaTrasLogin(rol))

  return { handleLogin, handleRegister, handleLogout, errors, loading, logout }
}