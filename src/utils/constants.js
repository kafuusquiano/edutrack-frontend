// Constantes globales (roles, estados, etc.)
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

export const ROLES = {
  ESTUDIANTE:   'ESTUDIANTE',
  EMPRESA:      'EMPRESA',
  COORDINADOR:  'COORDINADOR',
  SUPERVISOR_EMPRESA: 'SUPERVISOR_EMPRESA',
  ADMIN_INSTITUCION:  'ADMIN_INSTITUCION',
  PLATAFORMA:         'PLATAFORMA',   // dueño del servicio: administra instituciones
}

export const ESTADO_SOLICITUD = {
  PENDIENTE:  'PENDIENTE',
  APROBADA:   'APROBADA',
  RECHAZADA:  'RECHAZADA',
  EN_CURSO:   'EN_CURSO',
  FINALIZADA: 'FINALIZADA',
  CANCELADA:  'CANCELADA',
}

export const TIPO_DOCUMENTO = {
  CARTA_PRESENTACION: 'CARTA_PRESENTACION',
  CONVENIO:           'CONVENIO',
  INFORME_FINAL:      'INFORME_FINAL',
  OTRO:               'OTRO',
}

// Carreras para el registro y para dirigir ofertas de prácticas
export const CARRERAS = [
  'Ingeniería de Sistemas', 'Ingeniería de Software', 'Ingeniería de Computación', 'Ingeniería Industrial',
  'Administración de Empresas', 'Contabilidad', 'Derecho', 'Psicología', 'Enfermería', 'Arquitectura',
]
