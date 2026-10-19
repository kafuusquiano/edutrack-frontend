// Cómo se presenta quien envió un aviso y a quién va dirigido
import { ETIQUETA_ROL_AUTOR } from '../../../config/etiquetas'
import { t } from '../../../shared/i18n'
const ROL = ETIQUETA_ROL_AUTOR

/** «Coordinación · Ana Pérez», «Supervisor · Luis Díaz (Innovatek)» o «Empresa · Innovatek» */
export const etiquetaAutor = (aviso) => {
  const rol = ROL[aviso.autorRol]
  const empresa = aviso.autorEmpresa && aviso.autorEmpresa !== aviso.autorNombre ? ` (${aviso.autorEmpresa})` : ''
  return rol ? `${rol} · ${aviso.autorNombre}${empresa}` : `${aviso.autorNombre}${empresa}`
}

/** Rol de un destinatario o de una persona elegible, con su dato más útil (carrera o empresa) */
export const detallePersona = (p) => {
  if (p.rol === 'ESTUDIANTE') return p.carrera || t('Estudiante')
  const rol = ROL[p.rol] || ''
  return p.empresa && p.empresa !== p.nombre ? `${rol} · ${p.empresa}` : rol
}
