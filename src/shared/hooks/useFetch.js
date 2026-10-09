// Hook genérico para peticiones HTTP
import { useState, useEffect, useCallback } from 'react'
import { useNotification } from '../context/NotificationContext'

const useFetch = (fetchFn, deps = []) => {
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)
  const avisos = useNotification()

  const execute = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetchFn()
      setData(res.data?.data ?? res.data)  // ← única línea que cambia
    } catch (err) {
      const mensaje = err.response?.data?.message || 'No se pudieron cargar los datos. Revisa tu conexión e inténtalo de nuevo.'
      setError(mensaje)
      // Ninguna pantalla mostraba este error: se avisa aquí para todas (el 401 ya redirige al login)
      if (err.response?.status !== 401) avisos?.error(mensaje)
    } finally {
      setLoading(false)
    }
  }, deps)

  useEffect(() => { execute() }, [execute])

  return { data, loading, error, refetch: execute }
}

export default useFetch
