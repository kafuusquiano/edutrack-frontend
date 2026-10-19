// Fechas del chat: "14:32", "Ayer", "12/10/2026"
import { localeActual, t } from '../../../shared/i18n'
const mismoDia = (a, b) => a.toDateString() === b.toDateString()
const esAyer = (fecha) => { const ayer = new Date(); ayer.setDate(ayer.getDate() - 1); return mismoDia(fecha, ayer) }

export const hora = (iso) => new Date(iso).toLocaleTimeString(localeActual(), { hour: '2-digit', minute: '2-digit' })

export const dia = (iso) => {
  const fecha = new Date(iso)
  if (mismoDia(fecha, new Date())) return t('Hoy')
  if (esAyer(fecha)) return t('Ayer')
  return fecha.toLocaleDateString(localeActual(), { weekday: 'long', day: 'numeric', month: 'long' })
}

/** Para la lista de chats: hora si es de hoy, "Ayer" o la fecha corta. */
export const momentoCorto = (iso) => {
  if (!iso) return ''
  const fecha = new Date(iso)
  if (mismoDia(fecha, new Date())) return hora(iso)
  if (esAyer(fecha)) return t('Ayer')
  return fecha.toLocaleDateString(localeActual(), { day: '2-digit', month: '2-digit' })
}

export const mismoDiaIso = (a, b) => mismoDia(new Date(a), new Date(b))

/** Editar o eliminar un mensaje propio: los primeros 5 minutos (lo valida también el backend). */
export const VENTANA_EDICION_MS = 5 * 60 * 1000
export const esEditable = (mensaje, usuarioId) =>
  mensaje.autorId === usuarioId && mensaje.tipo !== 'SISTEMA' && !mensaje.eliminado && !mensaje.documentoId
  && Date.now() - new Date(mensaje.creadoEn).getTime() < VENTANA_EDICION_MS
