// Cálculos de horas compartidos por Mis horas y el Inicio del estudiante (un solo lugar para los valores por defecto).

/** Totales de una práctica a partir de GET /horas/total/{id}. Solo cuentan las horas aprobadas. */
export const derivarHoras = (totalData, user) => {
  const requeridas = totalData?.requeridas ?? user?.horasRequeridas ?? 480
  const aprobadas = totalData?.aprobadas ?? totalData?.total ?? 0
  const pendientes = totalData?.pendientes || 0
  return { requeridas, aprobadas, pendientes, restantes: Math.max(requeridas - aprobadas, 0), completada: aprobadas >= requeridas }
}

/** Fecha de hoy en la zona del navegador (yyyy-mm-dd). toISOString usaría UTC: en Lima, después de las 19:00 ya sería mañana. */
export const hoyLocal = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Un registro sin estado (datos anteriores a la revisión de horas) cuenta como aprobado */
export const estadoRegistro = (r) => r.estado || 'APROBADO'

/** Quién debe actuar sobre un registro de horas: la empresa lo aprueba; si se rechazó, el estudiante lo corrige */
export const parteQueActuaRegistro = (r) => ({ PENDIENTE: 'empresa', RECHAZADO: 'estudiante' })[estadoRegistro(r)] || null
