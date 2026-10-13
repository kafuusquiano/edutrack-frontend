// src/shared/realtime/TiempoRealContext.jsx
// Una conexión WebSocket (STOMP) por sesión: chat, "escribiendo…", campana y contadores del menú en vivo.
// Si el WebSocket no está disponible, los contadores se actualizan consultando la API cada cierto tiempo.
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { Client } from '@stomp/stompjs'
import { useAuthContext } from '../sesion/AuthContext'
import { API_URL } from '../../config/constants'

// http://host/api → ws://host/ws  (https → wss)
const WS_URL = API_URL.replace(/^http/, 'ws').replace(/\/api\/?$/, '') + '/ws'

const CON_CONTADORES = ['MENSAJE', 'MENSAJE_ACTUALIZADO', 'LEIDO', 'AVISO', 'NOTIFICACION']
const CONSULTA_SIN_CONEXION_MS = 30_000
const CONSULTA_CON_CONEXION_MS = 120_000

const TiempoRealContext = createContext(null)

const CERO = { data: { data: 0 } }
const valor = (resultado) => (resultado.status === 'fulfilled' ? resultado.value.data?.data ?? 0 : null)

/**
 * consultas: { notificaciones, mensajes, avisos } — cada una (user) => promesa de axios con el conteo, o null si ese
 * contador no aplica al rol. Las define app/ (shared no conoce las features).
 */
export const TiempoRealProvider = ({ children, consultas = {} }) => {
  const { user } = useAuthContext()
  const consultasRef = useRef(consultas)
  consultasRef.current = consultas
  const clienteRef = useRef(null)
  const oyentes    = useRef(new Set())
  const espera     = useRef(null)
  const conexiones = useRef(0)
  const [conectado,  setConectado]  = useState(false)
  const [contadores, setContadores] = useState({ notificaciones: 0, mensajes: 0, avisos: 0 })

  const refrescarContadores = useCallback(async () => {
    if (!user) return
    const pedir = (clave) => consultasRef.current[clave]?.(user) ?? Promise.resolve(CERO)
    const [n, m, a] = await Promise.allSettled([pedir('notificaciones'), pedir('mensajes'), pedir('avisos')])
    setContadores(prev => ({
      notificaciones: valor(n) ?? prev.notificaciones,
      mensajes:       valor(m) ?? prev.mensajes,
      avisos:         valor(a) ?? prev.avisos,
    }))
  }, [user?.id, user?.rol])

  // Varios eventos seguidos (un aviso trae su notificación) → una sola consulta
  const refrescarPronto = useCallback(() => {
    clearTimeout(espera.current)
    espera.current = setTimeout(refrescarContadores, 400)
  }, [refrescarContadores])

  // Conexión: se abre al iniciar sesión y se cierra al salir
  useEffect(() => {
    if (!user || !localStorage.getItem('token')) return undefined
    const cliente = new Client({
      brokerURL: WS_URL,
      reconnectDelay: 5000,
      heartbeatIncoming: 20000,
      heartbeatOutgoing: 20000,
      // El token se lee en cada (re)conexión: tras cambiar la contraseña llega uno nuevo
      beforeConnect: () => {
        cliente.connectHeaders = { Authorization: `Bearer ${localStorage.getItem('token')}` }
      },
      onConnect: () => {
        setConectado(true)
        cliente.subscribe('/user/queue/eventos', (frame) => {
          let evento
          try { evento = JSON.parse(frame.body) } catch { return }
          oyentes.current.forEach(fn => fn(evento))
          if (CON_CONTADORES.includes(evento.tipo)) refrescarPronto()
        })
        // Al reconectar se pudieron perder eventos: se vuelve a contar. La primera vez ya contó el efecto de entrada
        if (conexiones.current++ > 0) refrescarContadores()
      },
      onWebSocketClose: () => setConectado(false),
      onStompError:     () => setConectado(false),
    })
    cliente.activate()
    clienteRef.current = cliente
    return () => {
      cliente.deactivate()
      clienteRef.current = null
      setConectado(false)
    }
  }, [user?.id])

  // Contadores al entrar (una sola vez por sesión; antes se pedían tres veces al cargar)
  useEffect(() => {
    conexiones.current = 0
    if (!user) {
      setContadores({ notificaciones: 0, mensajes: 0, avisos: 0 })
      return
    }
    refrescarContadores()
  }, [user?.id, refrescarContadores]) // eslint-disable-line react-hooks/exhaustive-deps

  // Respaldo: cada cierto tiempo (más seguido si no hay WebSocket); cambiar de modo no vuelve a contar enseguida
  useEffect(() => {
    if (!user) return undefined
    const intervalo = setInterval(refrescarContadores, conectado ? CONSULTA_CON_CONEXION_MS : CONSULTA_SIN_CONEXION_MS)
    return () => clearInterval(intervalo)
  }, [user?.id, conectado, refrescarContadores]) // eslint-disable-line react-hooks/exhaustive-deps

  /** Escucha todos los eventos; devuelve la función para dejar de escuchar. */
  const suscribir = useCallback((fn) => {
    oyentes.current.add(fn)
    return () => oyentes.current.delete(fn)
  }, [])

  /** Envía un mensaje STOMP (solo "escribiendo…"; lo demás va por la API). */
  const publicar = useCallback((destino, datos) => {
    const cliente = clienteRef.current
    if (cliente?.connected) cliente.publish({ destination: destino, body: JSON.stringify(datos) })
  }, [])

  return (
    <TiempoRealContext.Provider value={{ conectado, suscribir, publicar, contadores, refrescarContadores }}>
      {children}
    </TiempoRealContext.Provider>
  )
}

export const useTiempoReal = () => useContext(TiempoRealContext)

/** Ejecuta fn con cada evento del tipo indicado (o de todos si tipos es null). */
export const useEventosTiempoReal = (tipos, fn) => {
  const { suscribir } = useTiempoReal()
  const ref = useRef(fn)
  ref.current = fn
  useEffect(() => suscribir((evento) => {
    if (!tipos || tipos.includes(evento.tipo)) ref.current(evento)
  }), [suscribir, tipos?.join(',')])
}
