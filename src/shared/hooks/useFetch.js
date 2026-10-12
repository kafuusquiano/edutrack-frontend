// Hook genérico para peticiones HTTP
import { useState, useEffect, useCallback } from 'react'
import { useNotification } from '../context/NotificationContext'

// opciones.silencioso: no muestra el aviso global de error (para pantallas que ya muestran el suyo)
const useFetch = (fetchFn, deps = [], { silencioso = false } = {}) => {
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)
  const avisos = useNotification()

  const execute = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetchFn()
      // La API responde { success, message, data }: se desenvuelve siempre que exista la clave data, aunque sea null
      // ("no hay plan"). Antes, data null devolvía el sobre entero y la pantalla creía que había un dato vacío.
      const cuerpo = res.data
      setData(cuerpo && typeof cuerpo === 'object' && !Array.isArray(cuerpo) && 'data' in cuerpo ? cuerpo.data : cuerpo)
    } catch (err) {
      const mensaje = err.response?.data?.message || 'No se pudieron cargar los datos. Revisa tu conexión e inténtalo de nuevo.'
      setError(mensaje)
      // Ninguna pantalla mostraba este error: se avisa aquí para todas (el 401 ya redirige al login)
      if (err.response?.status !== 401 && !silencioso) avisos?.error(mensaje)
    } finally {
      setLoading(false)
    }
  }, deps)

  useEffect(() => { execute() }, [execute])

  return { data, loading, error, refetch: execute }
}

export default useFetch
