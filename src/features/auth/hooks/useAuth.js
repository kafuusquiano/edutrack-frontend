// Hook para login, logout y estado de sesión
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { login as loginApi, register as registerApi } from '../../../api/authApi'
import { useAuthContext } from '../AuthContext'
import { validateLogin, validateRegister } from '../../../utils/validators'

export const useAuth = () => {
  const { login, logout } = useAuthContext()
  const navigate = useNavigate()
  const [errors,  setErrors]  = useState({})
  const [loading, setLoading] = useState(false)

  const handleLogin = async (formData) => {
    const validationErrors = validateLogin(formData)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }
    setLoading(true)
    try {
      const res = await loginApi(formData)
      login(res.data.token, res.data.user)
      const rol = res.data.user.rol
      if (rol === 'ESTUDIANTE')  navigate('/estudiante/dashboard')
      if (rol === 'EMPRESA')     navigate('/empresa/dashboard')
      if (rol === 'COORDINADOR') navigate('/coordinador/dashboard')
    } catch (err) {
      setErrors({ general: err.response?.data?.message || 'Credenciales incorrectas' })
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (formData) => {
    const validationErrors = validateRegister(formData)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }
    setLoading(true)
    try {
      await registerApi(formData)
      navigate('/login')
    } catch (err) {
      setErrors({ general: err.response?.data?.message || 'Error al registrarse' })
    } finally {
      setLoading(false)
    }
  }

  return { handleLogin, handleRegister, errors, loading, logout }
}