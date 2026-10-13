// Precarga en segundo plano el código de las pantallas del rol que inició sesión: así, al navegar por el menú,
// la pantalla abre sin el indicador de carga. Se hace en ratos libres del navegador, de a una, y no con
// «ahorro de datos» o conexiones lentas.
import { useEffect } from 'react'
import { useAuthContext } from '../../shared/sesion/AuthContext'
import { RUTAS_PRIVADAS } from './rutas'

const enRatoLibre = (fn) => (window.requestIdleCallback ? window.requestIdleCallback(fn, { timeout: 3000 }) : setTimeout(fn, 1200))
const cancelarRatoLibre = (id) => (window.cancelIdleCallback ? window.cancelIdleCallback(id) : clearTimeout(id))

const conexionLimitada = () => {
  const c = navigator.connection
  return Boolean(c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || '')))
}

const PrecargaPantallas = () => {
  const { user } = useAuthContext()

  useEffect(() => {
    if (!user?.rol || conexionLimitada()) return undefined
    const cargas = [...new Set(RUTAS_PRIVADAS
      .filter(r => !r.roles || r.roles.includes(user.rol))
      .map(r => r.Pagina.precargar)
      .filter(Boolean))]
    let id = null
    let vigente = true
    const siguiente = () => {
      const cargar = cargas.shift()
      if (!cargar || !vigente) return
      id = enRatoLibre(() => { cargar().catch(() => {}).finally(siguiente) })
    }
    // Primero que termine de pintar la pantalla actual
    const inicio = setTimeout(siguiente, 1500)
    return () => { vigente = false; clearTimeout(inicio); if (id) cancelarRatoLibre(id) }
  }, [user?.rol])

  return null
}

export default PrecargaPantallas
