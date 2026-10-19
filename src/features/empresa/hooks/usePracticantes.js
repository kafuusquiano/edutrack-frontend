// Estado y acciones de Practicantes (empresa y supervisor): lista, filtros, detalle, supervisor y cambios de estado.
// El backend devuelve según el rol: la empresa ve todas las suyas, el supervisor solo las que tiene asignadas.
import { useMemo, useRef, useState } from 'react'
import { asignarSupervisor, getMisSolicitudes, updateEstadoSolicitud } from '../../solicitudes'
import { getSupervisores } from '../api/empresaApi'
import useFetch from '../../../shared/hooks/useFetch'
import { useNotification } from '../../../shared/context/NotificationContext'

const sinSupervisores = () => Promise.resolve({ data: [] })

const usePracticantes = ({ esEmpresa }) => {
  const { success, error } = useNotification()
  const [detalle, setDetalle] = useState(null)
  const [cambiando, setCambiando] = useState(false)
  const enCurso = useRef(false)   // ref: dos clics en el mismo instante aún no ven el estado nuevo
  const [filtroEstado, setFiltroEstado] = useState('TODOS')
  const [filtroCarrera, setFiltroCarrera] = useState('')
  const [busqueda, setBusqueda] = useState('')

  const { data: solicitudes, loading, error: errorCarga, refetch } = useFetch(getMisSolicitudes, [], { silencioso: true })
  // Solo la empresa (administrador) asigna supervisores
  const { data: supervisores } = useFetch(esEmpresa ? getSupervisores : sinSupervisores)

  const carreras = useMemo(
    () => [...new Set((solicitudes || []).map(s => s.estudiante?.carrera).filter(Boolean))].sort(),
    [solicitudes])

  const filtradas = useMemo(() => {
    if (!solicitudes) return []
    const q = busqueda.trim().toLowerCase()
    return solicitudes.filter(s =>
      (!q || (s.estudiante?.nombre || '').toLowerCase().includes(q))
      && (filtroEstado === 'TODOS' || s.estado === filtroEstado)
      && (!filtroCarrera || (s.estudiante?.carrera || '') === filtroCarrera))
  }, [solicitudes, busqueda, filtroEstado, filtroCarrera])

  const conteoEstados = useMemo(() => (solicitudes || []).reduce((acc, s) => {
    acc[s.estado] = (acc[s.estado] || 0) + 1
    return acc
  }, {}), [solicitudes])

  const hayFiltros = filtroEstado !== 'TODOS' || filtroCarrera !== '' || busqueda.trim() !== ''
  const limpiarFiltros = () => { setFiltroEstado('TODOS'); setFiltroCarrera(''); setBusqueda('') }

  /** Cambia el estado. Rechazar exige motivo (se pide en el detalle). Con lanzar, el error lo muestra el detalle. */
  const cambiarEstado = async (id, estado, motivo, { lanzar = false, nota } = {}) => {
    if (enCurso.current) {
      if (lanzar) throw new Error('Hay otro cambio en curso. Espera un momento e inténtalo de nuevo.')
      return
    }
    enCurso.current = true
    setCambiando(true)
    try {
      await updateEstadoSolicitud(id, { estado, motivo: motivo?.trim(), nota: nota?.trim() || undefined })
      success({ EN_CURSO: 'Práctica iniciada correctamente', FINALIZADA: 'Práctica finalizada correctamente', RECHAZADA: 'Práctica rechazada correctamente' }[estado] || `Práctica ${estado.toLowerCase()} correctamente`)
      setDetalle(null)
      refetch()
    } catch (err) {
      if (lanzar) throw err
      error(err?.response?.data?.message || 'Error al actualizar la práctica')
    } finally {
      enCurso.current = false
      setCambiando(false)
    }
  }

  const cambiarSupervisor = async (valor) => {
    try {
      const res = await asignarSupervisor(detalle.id, valor ? Number(valor) : null)
      setDetalle(res.data.data)
      success(valor ? 'Supervisor asignado' : 'Supervisor quitado')
      refetch()
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo asignar el supervisor')
    }
  }

  return {
    solicitudes: solicitudes || [], filtradas, cargando: loading && !solicitudes, errorCarga: solicitudes ? null : errorCarga,
    recargar: refetch, carreras, conteoEstados, hayFiltros, limpiarFiltros,
    filtroEstado, setFiltroEstado, filtroCarrera, setFiltroCarrera, busqueda, setBusqueda,
    supervisoresActivos: (supervisores || []).filter(s => s.activo),
    detalle, setDetalle, cambiarEstado, cambiando, cambiarSupervisor,
  }
}

export default usePracticantes
