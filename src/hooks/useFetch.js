// Hook genérico para peticiones HTTP
import { useState, useEffect } from 'react'

const useFetch = (fetchFn, deps = []) => {
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  const execute = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetchFn()
      setData(res.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar datos')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { execute() }, deps)

  return { data, loading, error, refetch: execute }
}

export default useFetch