// Utilidades de formato de fechas
import { localeActual } from '../i18n'

/**
 * Convierte lo que envía la API en Date. Una fecha sin hora ('2027-04-12') se toma como día LOCAL: new Date() la
 * leería como medianoche UTC y en Perú (UTC-5) se mostraba el día anterior (11/04) en todo el sistema.
 */
export const aFecha = (valor) => {
  const s = String(valor)
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const [a, m, d] = s.split('-').map(Number)
    return new Date(a, m - 1, d)
  }
  return new Date(valor)
}

/** Hoy en formato yyyy-mm-dd según el reloj local (toISOString daría la fecha UTC: después de las 19:00, mañana) */
export const hoyISO = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export const formatDate = (dateString) => {
  if (!dateString) return '—'
  return aFecha(dateString).toLocaleDateString(localeActual(), {
    day:   '2-digit',
    month: '2-digit',
    year:  'numeric',
  })
}

export const formatDateTime = (dateString) => {
  if (!dateString) return '—'
  return new Date(dateString).toLocaleString(localeActual(), {
    day:    '2-digit',
    month:  '2-digit',
    year:   'numeric',
    hour:   '2-digit',
    minute: '2-digit',
  })
}

export const diasRestantes = (dateString) => {
  if (!dateString) return null
  // La API envía fechas (yyyy-mm-dd): se comparan como días locales. new Date('2026-10-09') sería medianoche UTC,
  // y en Lima, después de las 19:00, un convenio que vence hoy aparecía como vencido.
  const [a, m, d] = String(dateString).slice(0, 10).split('-').map(Number)
  const hoy = new Date()
  const inicioHoy = Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())
  return Math.round((Date.UTC(a, m - 1, d) - inicioHoy) / 86400000)
}