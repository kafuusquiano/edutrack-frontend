// src/routes/routesConfig.js  (también aplica a la parte de constants.js donde estén ROUTES)
export const ROUTES = {
  LOGIN:              '/login',
  REGISTER:           '/register',
  RECUPERAR_PASSWORD: '/recuperar-password',

  // Estudiante
  ESTUDIANTE_DASHBOARD:    '/estudiante/dashboard',
  ESTUDIANTE_SOLICITUDES:  '/estudiante/solicitudes',
  ESTUDIANTE_HORAS:        '/estudiante/horas',
  ESTUDIANTE_DOCUMENTOS:   '/estudiante/documentos',
  ESTUDIANTE_EVALUACIONES: '/estudiante/evaluaciones',
  ESTUDIANTE_ASISTENTE:    '/estudiante/asistente',   // ← solo aquí

  // Empresa  (sin asistente)
  EMPRESA_DASHBOARD:    '/empresa/dashboard',
  EMPRESA_PRACTICANTES: '/empresa/practicantes',
  EMPRESA_EVALUACIONES: '/empresa/evaluaciones',

  // Coordinador  (sin asistente)
  COORDINADOR_DASHBOARD:   '/coordinador/dashboard',
  COORDINADOR_SOLICITUDES: '/coordinador/solicitudes',
  COORDINADOR_CONVENIOS:   '/coordinador/convenios',
  COORDINADOR_REPORTES:    '/coordinador/reportes',
}

export const ROLES_PERMITIDOS = {
  [ROUTES.ESTUDIANTE_DASHBOARD]:    [ROLES.ESTUDIANTE],
  [ROUTES.ESTUDIANTE_SOLICITUDES]:  [ROLES.ESTUDIANTE],
  [ROUTES.ESTUDIANTE_HORAS]:        [ROLES.ESTUDIANTE],
  [ROUTES.ESTUDIANTE_DOCUMENTOS]:   [ROLES.ESTUDIANTE],
  [ROUTES.ESTUDIANTE_EVALUACIONES]: [ROLES.ESTUDIANTE],
  [ROUTES.ESTUDIANTE_ASISTENTE]:    [ROLES.ESTUDIANTE],  // ← solo estudiante

  [ROUTES.EMPRESA_DASHBOARD]:       [ROLES.EMPRESA],
  [ROUTES.EMPRESA_PRACTICANTES]:    [ROLES.EMPRESA],
  [ROUTES.EMPRESA_EVALUACIONES]:    [ROLES.EMPRESA],

  [ROUTES.COORDINADOR_DASHBOARD]:   [ROLES.COORDINADOR],
  [ROUTES.COORDINADOR_SOLICITUDES]: [ROLES.COORDINADOR],
  [ROUTES.COORDINADOR_CONVENIOS]:   [ROLES.COORDINADOR],
  [ROUTES.COORDINADOR_REPORTES]:    [ROLES.COORDINADOR],
}