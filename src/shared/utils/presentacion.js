// Utilidades de presentación del perfil
import { aFecha } from './formatDate'
import { localeActual } from '../i18n'

export const getInitials = (nombre) =>
  nombre ? nombre.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : '?'

/** Fecha larga en español: "5 de octubre de 2026". */
export const formatFechaLarga = (dateStr) => {
  if (!dateStr) return null
  return aFecha(dateStr).toLocaleDateString(localeActual(), {
    year: 'numeric', month: 'long', day: 'numeric'
  })
}
