// Estado y acciones de "Mis horas" (estudiante): prácticas, total aprobado, registros y formulario.
// Lógica movida tal cual desde HorasPage; la página solo presenta.
import { useState, useMemo, useEffect, useRef } from 'react'
import { editarHoras, eliminarHoras, getHorasBySolicitud, getTotalHoras, registrarHoras } from '../api/horasApi'
import { getMisSolicitudes } from '../../solicitudes'
import useFetch from '../../../shared/hooks/useFetch'
import { useNotification } from '../../../shared/context/NotificationContext'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { derivarHoras, hoyLocal } from '../utils/horas'

/* ── Clave localStorage por práctica ── */
const celebrationKey = (solicitudId) => `hp_celebrated_${solicitudId}`

// Debe coincidir con RegistroHorasService.MAX_HORAS_DIA del backend
export const MAX_HORAS_DIA = 12

const FORM_VACIO = { fecha: '', horas: '', descripcion: '' }

const useHoras = () => {
  const { success, error } = useNotification()
  const { user } = useAuthContext()
  const [modalOpen,    setModalOpen]    = useState(false)
  const [editandoId,   setEditandoId]   = useState(null)
  const [loading,      setLoading]      = useState(false)
  const [celebrating,  setCelebrating]  = useState(false)
  const [selectedId,   setSelectedId]   = useState(null)
  const [form, setForm] = useState(FORM_VACIO)

  // Ref para saber si el total ya fue cargado al menos una vez (evita falso disparo en mount)
  const totalLoaded = useRef(false)

  const { data: solicitudes, loading: cargandoSolicitudes, error: errorSolicitudes, refetch: recargarSolicitudes } = useFetch(getMisSolicitudes)

  const todasSolicitudes = useMemo(
    () => (solicitudes || []).filter(s =>
      s.estado === 'EN_CURSO' || s.estado === 'APROBADA' || s.estado === 'FINALIZADA'
    ).sort((a, b) => b.id - a.id),
    [solicitudes]
  )

  useEffect(() => {
    if (todasSolicitudes.length > 0 && !selectedId) {
      setSelectedId(todasSolicitudes[0].id)
    }
  }, [todasSolicitudes, selectedId])

  const solicitudActiva = todasSolicitudes.find(s => s.id === selectedId) || todasSolicitudes[0]
  const estaActiva = solicitudActiva && (solicitudActiva.estado === 'EN_CURSO' || solicitudActiva.estado === 'APROBADA')

  const { data: totalData, loading: cargandoTotal, error: errorTotal, refetch: refetchTotal } = useFetch(
    () => solicitudActiva
      ? getTotalHoras(solicitudActiva.id)
      : Promise.resolve({ data: { total: 0 } }),
    [solicitudActiva?.id]
  )
  // Solo cuentan las horas aprobadas por la empresa, el supervisor o la coordinación
  const { requeridas: horasRequeridas, aprobadas: total, pendientes, restantes, completada } = derivarHoras(totalData, user)

  // Celebración: solo cuando el total aprobado cruza lo requerido mientras el estudiante está en la página.
  // Al cambiar de práctica, el total que llega primero es el de la anterior: se ignora hasta el siguiente.
  const practicaDelTotal = useRef(undefined)
  const totalAlCambiar = useRef(null)
  useEffect(() => {
    if (practicaDelTotal.current !== solicitudActiva?.id) {
      // Cambió la práctica: el total en pantalla aún es el de la anterior
      practicaDelTotal.current = solicitudActiva?.id
      totalAlCambiar.current = totalData
      totalLoaded.current = false
      return
    }
    if (totalData === undefined || totalData === null || totalData === totalAlCambiar.current) return
    const key = celebrationKey(solicitudActiva?.id)
    if (!totalLoaded.current) {
      // Primera carga de esta práctica: marcar como cargado, sin celebrar
      totalLoaded.current = true
      return
    }
    if (total >= horasRequeridas && !localStorage.getItem(key)) {
      localStorage.setItem(key, '1')
      setCelebrating(true)
      setTimeout(() => setCelebrating(false), 5000)
    }
  }, [total, totalData, solicitudActiva?.id, horasRequeridas])

  const { data: registros, loading: cargandoRegistros, error: errorRegistros, refetch } = useFetch(
    () => solicitudActiva
      ? getHorasBySolicitud(solicitudActiva.id)
      : Promise.resolve({ data: [] }),
    [solicitudActiva?.id]
  )

  const diasRegistrados = useMemo(() => {
    if (!registros?.length) return 0
    return new Set(registros.map(r => r.fecha?.split('T')[0])).size
  }, [registros])

  const onChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }))

  const guardar = async (e) => {
    e.preventDefault()
    if (!form.fecha || !form.horas || !form.descripcion) { error('Completa todos los campos'); return }
    if (!solicitudActiva) { error('No tienes una práctica activa'); return }
    if (Number(form.horas) <= 0 || Number(form.horas) > MAX_HORAS_DIA) { error(`Ingresa entre 1 y ${MAX_HORAS_DIA} horas`); return }
    setLoading(true)
    try {
      const datos = { ...form, horas: Number(form.horas), solicitudId: solicitudActiva.id }
      if (editandoId) await editarHoras(editandoId, datos)
      else await registrarHoras(datos)
      success(editandoId ? 'Registro corregido: vuelve a revisión' : 'Horas enviadas: quedan pendientes de aprobación')
      setModalOpen(false)
      setEditandoId(null)
      setForm(FORM_VACIO)
      refetch()
      refetchTotal()
    } catch (err) { error(err.response?.data?.message || 'No se pudo guardar el registro') }
    finally  { setLoading(false) }
  }

  const abrirNuevo = () => {
    const hoy = hoyLocal()
    setEditandoId(null)
    setForm({ fecha: hoy, horas: '', descripcion: '' })
    setModalOpen(true)
  }

  const abrirEdicion = (r) => {
    setEditandoId(r.id)
    setForm({ fecha: r.fecha, horas: String(r.horas), descripcion: r.descripcion || '' })
    setModalOpen(true)
  }

  const cerrarFormulario = () => { setModalOpen(false); setEditandoId(null) }

  /** Lanza si falla: el diálogo de confirmación muestra el error */
  const eliminar = async (r) => {
    await eliminarHoras(r.id)
    success('Registro eliminado')
    refetch()
    refetchTotal()
  }

  return {
    cargandoSolicitudes, errorSolicitudes, recargarSolicitudes,
    todasSolicitudes, solicitudActiva, selectedId, setSelectedId, estaActiva,
    total, pendientes, restantes, horasRequeridas, completada, cargandoTotal, errorTotal, recargarTotal: refetchTotal, diasRegistrados, celebrating,
    registros: registros || [], cargandoRegistros, errorRegistros, recargarRegistros: refetch,
    form, onChange, guardar, guardando: loading, editandoId, modalOpen,
    abrirNuevo, abrirEdicion, cerrarFormulario, eliminar,
  }
}

export default useHoras
