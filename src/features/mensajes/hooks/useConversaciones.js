// Lista de conversaciones del usuario, al día con los eventos en tiempo real
import { useCallback, useEffect, useRef, useState } from 'react'
import { getConversaciones } from '../../../api/comunicacionApi'
import { useEventosTiempoReal } from '../../../context/TiempoRealContext'

const EVENTOS = ['MENSAJE', 'MENSAJE_ACTUALIZADO', 'LEIDO']

const useConversaciones = () => {
  const [conversaciones, setConversaciones] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const espera = useRef(null)

  const cargar = useCallback(async () => {
    try {
      const res = await getConversaciones()
      setConversaciones(res.data?.data || [])
      setError(null)
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudieron cargar las conversaciones')
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => { cargar() }, [cargar])

  // Ráfagas de eventos (mensaje + leído) → una sola recarga
  useEventosTiempoReal(EVENTOS, () => {
    clearTimeout(espera.current)
    espera.current = setTimeout(cargar, 500)
  })
  useEffect(() => () => clearTimeout(espera.current), [])

  /** Al abrir un chat sus no leídos pasan a 0 sin esperar a la recarga. */
  const marcarAbierta = useCallback((solicitudId, canal) => {
    setConversaciones(lista => lista.map(c =>
      (c.solicitudId === solicitudId && c.canal === canal ? { ...c, noLeidos: 0 } : c)))
  }, [])

  return { conversaciones, cargando, error, recargar: cargar, marcarAbierta }
}

export default useConversaciones
