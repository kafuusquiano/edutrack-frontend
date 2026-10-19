// Estado y acciones de la página Solicitudes (todos los roles): lista, filtros, detalle y cambios de estado.
// El backend devuelve según el rol: estudiante = las suyas, empresa = las de su empresa, coordinación = todas.
import { useState, useMemo, useRef } from 'react'
import { getMisSolicitudes, updateEstadoSolicitud } from '../api/solicitudApi'
import { getConvenios } from '../../convenios'
import useFetch from '../../../shared/hooks/useFetch'
import { useNotification } from '../../../shared/context/NotificationContext'

/** Estados que cierran la práctica y exigen un motivo (se le comunica al estudiante) */
export const PIDEN_MOTIVO = ['RECHAZADA', 'CANCELADA']

/** Quién debe mover la solicitud: coordinación aprueba la pendiente, la empresa inicia la aprobada y, en curso,
 *  el estudiante avanza (horas y bitácora), igual que dice su Inicio. Los estados finales no esperan a nadie. */
export const parteQueActuaSolicitud = (s) => ({ PENDIENTE: 'institucion', APROBADA: 'empresa', EN_CURSO: 'estudiante' })[s.estado] || null

const useSolicitudes = () => {
  const { success, error } = useNotification()
  const [modalNueva, setModalNueva] = useState(false)
  const [detalle,    setDetalle]    = useState(null)
  const [cambiando,  setCambiando]  = useState(false)
  const enCurso = useRef(false)   // ref: dos clics en el mismo instante aún no ven el estado nuevo
  const [filtroEstado, setFiltroEstado] = useState('TODOS')
  const [busqueda,     setBusqueda]     = useState('')

  const { data: solicitudes, loading, error: errorCarga, refetch } = useFetch(getMisSolicitudes)
  const { data: convenios } = useFetch(getConvenios)

  const filtradas = useMemo(() => {
    if (!solicitudes) return []
    const texto = busqueda.trim().toLowerCase()
    return solicitudes.filter(s =>
      (filtroEstado === 'TODOS' || s.estado === filtroEstado)
      && (texto === '' || s.empresa?.nombre?.toLowerCase().includes(texto)
        || s.estudiante?.nombre?.toLowerCase().includes(texto)))
  }, [solicitudes, filtroEstado, busqueda])

  const conteoEstados = useMemo(() => (solicitudes || []).reduce((acc, s) => {
    acc[s.estado] = (acc[s.estado] || 0) + 1
    return acc
  }, {}), [solicitudes])

  const hayFiltros = filtroEstado !== 'TODOS' || busqueda.trim() !== ''
  const limpiarFiltros = () => { setFiltroEstado('TODOS'); setBusqueda('') }

  /**
   * Cambia el estado de una solicitud. Rechazar o cancelar exigen motivo (se pide en el detalle).
   * Lanza el error para que el diálogo lo muestre; los cambios sin diálogo lo avisan aquí.
   */
  const cambiarEstado = async (id, estado, motivo, { lanzar = false } = {}) => {
    if (enCurso.current) {   // un doble clic no envía el cambio dos veces
      if (lanzar) throw new Error('Hay otro cambio en curso. Espera un momento e inténtalo de nuevo.')
      return
    }
    enCurso.current = true
    setCambiando(true)
    try {
      await updateEstadoSolicitud(id, { estado, motivo: motivo?.trim() })
      success({ APROBADA: 'Solicitud aprobada correctamente', RECHAZADA: 'Solicitud rechazada correctamente', CANCELADA: 'Solicitud cancelada correctamente', EN_CURSO: 'Solicitud en_curso correctamente', FINALIZADA: 'Solicitud finalizada correctamente' }[estado] || `Solicitud ${estado.toLowerCase()} correctamente`)
      setDetalle(null)
      refetch()
    } catch (err) {
      if (lanzar) throw err
      error(err.response?.data?.message || 'Error al actualizar la solicitud')
    } finally {
      enCurso.current = false
      setCambiando(false)
    }
  }

  return {
    solicitudes: solicitudes || [], filtradas, cargando: loading, errorCarga, recargar: refetch,
    convenios: convenios || [], conteoEstados, hayFiltros, limpiarFiltros,
    filtroEstado, setFiltroEstado, busqueda, setBusqueda,
    detalle, setDetalle, modalNueva, setModalNueva, cambiarEstado, cambiando,
  }
}

export default useSolicitudes
