// Cómo se presenta quien envió un aviso
const ROL = {
  COORDINADOR:        'Coordinación',
  ADMIN_INSTITUCION:  'Coordinación',
  EMPRESA:            'Empresa',
  SUPERVISOR_EMPRESA: 'Supervisor',
}

export const etiquetaAutor = (aviso) => {
  const rol = ROL[aviso.autorRol]
  if (aviso.autorRol === 'SUPERVISOR_EMPRESA' && aviso.autorEmpresa) return `${aviso.autorNombre} · ${aviso.autorEmpresa}`
  return rol && rol !== 'Empresa' ? `${aviso.autorNombre} · ${rol}` : aviso.autorNombre
}

export const porcentaje = (parte, total) => (total ? Math.round((parte / total) * 100) : 0)
