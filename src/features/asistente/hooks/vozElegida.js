// Voz elegida para EduBot y progreso de descarga de las voces Piper, compartidos entre el panel flotante y la página
// Asistente (cambiar la voz en uno se refleja en el otro). Se guarda en este navegador.
import { useSyncExternalStore } from 'react'
import { CLAVE_ALMACEN, VOZ_POR_DEFECTO } from '../config/vozConfig'

const oyentes = new Set()
const avisar = () => oyentes.forEach(fn => fn())
const suscribir = (fn) => { oyentes.add(fn); return () => oyentes.delete(fn) }

const leerGuardada = () => {
  try { return localStorage.getItem(CLAVE_ALMACEN) || VOZ_POR_DEFECTO } catch { return VOZ_POR_DEFECTO }
}

let elegida = leerGuardada()
// Descarga en curso de una voz Piper: { id, porcentaje } o null
let descarga = null

export const leerVozElegida = () => elegida
export const guardarVozElegida = (valor) => {
  elegida = valor || VOZ_POR_DEFECTO
  try { localStorage.setItem(CLAVE_ALMACEN, elegida) } catch { /* se usa igual en esta visita */ }
  avisar()
}

export const leerDescarga = () => descarga
export const avisarDescarga = (valor) => { descarga = valor; avisar() }

export const useVozElegida = () => [useSyncExternalStore(suscribir, leerVozElegida), guardarVozElegida]
export const useDescargaVoz = () => useSyncExternalStore(suscribir, leerDescarga)
