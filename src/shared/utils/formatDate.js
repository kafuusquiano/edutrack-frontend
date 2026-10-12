// Utilidades de formato de fechas
export const formatDate = (dateString) => {
  if (!dateString) return '—'
  return new Date(dateString).toLocaleDateString('es-PE', {
    day:   '2-digit',
    month: '2-digit',
    year:  'numeric',
  })
}

export const formatDateTime = (dateString) => {
  if (!dateString) return '—'
  return new Date(dateString).toLocaleString('es-PE', {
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