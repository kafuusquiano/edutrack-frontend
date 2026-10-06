// Estado de un chat abierto: mensajes (paginados hacia atrás), tiempo real, "visto", "escribiendo…" y lectura
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  abrirConversacion, editarMensaje, eliminarMensaje, enviarMensaje, entregarDocumento,
  marcarConversacionLeida, solicitarDocumento,
} from '../../../api/comunicacionApi'
import { useEventosTiempoReal, useTiempoReal } from '../../../context/TiempoRealContext'

const EVENTOS = ['MENSAJE', 'MENSAJE_ACTUALIZADO', 'LEIDO', 'ESCRIBIENDO']
const ESCRIBIENDO_MS = 4000

const ordenar = (lista) => [...lista].sort((a, b) => a.id - b.id)

/** Inserta o reemplaza por id (el mismo mensaje llega por la API y por el WebSocket). */
const fusionar = (lista, mensaje) => {
  const i = lista.findIndex(m => m.id === mensaje.id)
  if (i === -1) return ordenar([...lista, mensaje])
  const copia = [...lista]
  copia[i] = mensaje
  return copia
}

const useChat = (solicitudId, canal, usuarioId) => {
  const { publicar, refrescarContadores } = useTiempoReal()
  const [info, setInfo] = useState(null)
  const [mensajes, setMensajes] = useState([])
  const [hayMas, setHayMas] = useState(false)
  const [cargando, setCargando] = useState(true)
  const [cargandoMas, setCargandoMas] = useState(false)
  const [error, setError] = useState(null)
  const [vistoHastaId, setVistoHastaId] = useState(0)
  const [escribiendo, setEscribiendo] = useState({})
  const temporizadores = useRef({})
  const ultimoLeido = useRef(0)
  const ultimoAvisoEscribiendo = useRef(0)

  const esDeEsteChat = (d) => d && d.solicitudId === solicitudId && d.canal === canal

  // ── Carga inicial ──
  useEffect(() => {
    if (!solicitudId || !canal) return undefined
    let vigente = true
    setCargando(true)
    setMensajes([])
    setEscribiendo({})
    ultimoLeido.current = 0
    abrirConversacion(solicitudId, canal)
      .then(res => {
        if (!vigente) return
        const datos = res.data.data
        setInfo(datos)
        setMensajes(datos.mensajes || [])
        setHayMas(Boolean(datos.hayMasAnteriores))
        setVistoHastaId(datos.vistoHastaId || 0)
        setError(null)
      })
      .catch(err => vigente && setError(err.response?.data?.message || 'No se pudo abrir la conversación'))
      .finally(() => vigente && setCargando(false))
    return () => { vigente = false }
  }, [solicitudId, canal])

  // ── Marcar leído lo que se ve (solo si la pestaña está visible) ──
  const marcarLeido = useCallback(() => {
    const ultimo = mensajes[mensajes.length - 1]
    if (!ultimo || ultimo.id <= ultimoLeido.current || document.visibilityState !== 'visible') return
    ultimoLeido.current = ultimo.id
    marcarConversacionLeida(solicitudId, canal, ultimo.id).then(refrescarContadores).catch(() => {
      ultimoLeido.current = 0
    })
  }, [mensajes, solicitudId, canal, refrescarContadores])

  useEffect(() => { marcarLeido() }, [marcarLeido])
  useEffect(() => {
    document.addEventListener('visibilitychange', marcarLeido)
    return () => document.removeEventListener('visibilitychange', marcarLeido)
  }, [marcarLeido])

  // ── Tiempo real ──
  useEventosTiempoReal(EVENTOS, ({ tipo, datos }) => {
    if (!esDeEsteChat(datos)) return
    if (tipo === 'MENSAJE' || tipo === 'MENSAJE_ACTUALIZADO') {
      setMensajes(lista => fusionar(lista, datos))
      // Quien escribió ya no está escribiendo
      if (datos.autorId) quitarEscribiendo(datos.autorId)
    } else if (tipo === 'LEIDO' && datos.usuarioId !== usuarioId) {
      setVistoHastaId(actual => Math.max(actual, datos.hastaId))
    } else if (tipo === 'ESCRIBIENDO' && datos.usuarioId !== usuarioId) {
      setEscribiendo(e => ({ ...e, [datos.usuarioId]: datos.nombre }))
      clearTimeout(temporizadores.current[datos.usuarioId])
      temporizadores.current[datos.usuarioId] = setTimeout(() => quitarEscribiendo(datos.usuarioId), ESCRIBIENDO_MS)
    }
  })

  const quitarEscribiendo = (id) => setEscribiendo(e => {
    if (!(id in e)) return e
    const { [id]: _, ...resto } = e
    return resto
  })

  useEffect(() => () => Object.values(temporizadores.current).forEach(clearTimeout), [])

  // ── Acciones ──
  const cargarAnteriores = async () => {
    if (!hayMas || cargandoMas || !mensajes.length) return
    setCargandoMas(true)
    try {
      const res = await abrirConversacion(solicitudId, canal, mensajes[0].id)
      setMensajes(lista => ordenar([...(res.data.data.mensajes || []), ...lista]))
      setHayMas(Boolean(res.data.data.hayMasAnteriores))
    } finally {
      setCargandoMas(false)
    }
  }

  const aplicar = (res) => {
    setMensajes(lista => fusionar(lista, res.data.data))
    return res.data.data
  }

  const enviar = (texto, archivos) => enviarMensaje(solicitudId, canal, texto, archivos).then(aplicar)
  const editar = (id, texto) => editarMensaje(id, texto).then(aplicar)
  const eliminar = (id) => eliminarMensaje(id).then(aplicar)
  const entregar = (mensajeId, archivo) => entregarDocumento(mensajeId, archivo).then(aplicar)
  const pedirDocumento = (tipo, nota) => solicitarDocumento(solicitudId, canal, tipo, nota).then(aplicar)

  /** "Estoy escribiendo": como mucho un aviso cada 3 s. */
  const avisarEscribiendo = useCallback(() => {
    const ahora = Date.now()
    if (ahora - ultimoAvisoEscribiendo.current < 3000) return
    ultimoAvisoEscribiendo.current = ahora
    publicar('/app/escribiendo', { solicitudId, canal })
  }, [publicar, solicitudId, canal])

  return {
    info, mensajes, hayMas, cargando, cargandoMas, error, vistoHastaId,
    escribiendo: Object.values(escribiendo),
    cargarAnteriores, enviar, editar, eliminar, entregar, pedirDocumento, avisarEscribiendo,
  }
}

export default useChat
