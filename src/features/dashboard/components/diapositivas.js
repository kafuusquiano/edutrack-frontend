// Mensajes del carrusel del Inicio, armados con el estado real de las prácticas (nada inventado ni con fechas fijas).
// Fotos reales del proyecto: banners/ (estudiante) y banners/empresa-banner* (empresa).
import fotoHoras from '../../../assets/images/banners/banner1.webp'
import fotoPapeles from '../../../assets/images/banners/banner2.webp'
import fotoCiudad from '../../../assets/images/banners/banner3.webp'
import fotoFirma from '../../../assets/images/banners/banner4.webp'
import fotoConstancia from '../../../assets/images/banners/banner5.webp'
import fotoOficina from '../../../assets/images/banners/banner6.webp'
import fotoUniversidad from '../../../assets/images/banners/banner7.webp'
import fotoBienvenida from '../../../assets/images/banners/empresa-banner1.webp'
import fotoPracticante from '../../../assets/images/banners/empresa-banner2.webp'
import fotoPresentacion from '../../../assets/images/banners/empresa-banner3.webp'
import fotoLaptop from '../../../assets/images/banners/empresa-banner4.webp'
import fotoEquipo from '../../../assets/images/banners/empresa-banner5.webp'
import fotoSaludo from '../../../assets/images/banners/empresa-banner6.webp'

const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`

/** Estudiante: según su práctica activa, sus horas y sus solicitudes */
export const diapositivasEstudiante = ({ activa, solicitudes, horas }) => {
  const d = []
  const empresa = activa?.empresa?.nombre || 'Tu empresa'
  const finalizada = !activa && solicitudes.find(s => s.estado === 'FINALIZADA')

  if (activa?.estado === 'EN_CURSO' && horas) {
    d.push(horas.completada
      ? {
        id: 'horas', foto: fotoHoras, titulo: 'Completaste tus horas',
        texto: `${empresa} ya puede finalizar tu práctica. Después podrás evaluarla y descargar tu constancia.`,
        a: '/estudiante/horas', accion: 'Ver mis horas',
      }
      : {
        id: 'horas', foto: fotoHoras, titulo: `Llevas ${horas.aprobadas} de ${horas.requeridas} horas aprobadas`,
        texto: horas.pendientes > 0
          ? `${horas.pendientes} h esperan la aprobación de tu supervisor. Registra las de hoy para no perder el ritmo.`
          : 'Registra las horas de hoy: solo cuentan las que aprueba tu supervisor.',
        a: '/estudiante/horas', accion: 'Registrar horas',
      })
    d.push({
      id: 'bitacora', foto: fotoPapeles, titulo: 'Tu informe de esta semana',
      texto: 'Cuenta en la bitácora lo que hiciste y aprendiste; tu supervisor lo revisa.',
      a: '/estudiante/seguimiento', accion: 'Ir a la bitácora',
    })
  }
  if (activa?.estado === 'APROBADA') {
    d.push({
      id: 'plan', foto: fotoPapeles, titulo: 'Prepara tu plan de prácticas',
      texto: `Tu práctica en ${empresa} fue aprobada. Presenta tu plan para que coordinación lo revise.`,
      a: '/estudiante/seguimiento', accion: 'Ir a mi plan',
    })
  }
  if (finalizada) {
    d.push({
      id: 'constancia', foto: fotoConstancia, titulo: 'Tu constancia está lista',
      texto: 'Descárgala o comparte su código: cualquiera puede verificarla.',
      a: `/estudiante/seguimiento?solicitud=${finalizada.id}&pestana=constancia`, accion: 'Ver mi constancia',
    })
    d.push({
      id: 'evaluar', foto: fotoOficina, titulo: '¿Cómo te fue en tu práctica?',
      texto: `Evalúa a ${finalizada.empresa?.nombre || 'la empresa'}: tu opinión ayuda a los estudiantes que vienen.`,
      a: '/estudiante/evaluaciones', accion: 'Evaluar a la empresa',
    })
  }
  if (!solicitudes.length) {
    d.push({
      id: 'solicitud', foto: fotoUniversidad, titulo: 'Empieza tu práctica',
      texto: 'Crea tu solicitud con una empresa que tenga convenio vigente con tu institución.',
      a: '/estudiante/solicitudes', accion: 'Crear mi solicitud',
    })
  } else if (!activa && solicitudes.some(s => s.estado === 'PENDIENTE')) {
    d.push({
      id: 'revision', foto: fotoUniversidad, titulo: 'Tu solicitud está en revisión',
      texto: 'Coordinación la aprobará o te dirá qué falta.',
      a: '/estudiante/solicitudes', accion: 'Ver mi solicitud',
    })
  }
  if (activa) {
    d.push({
      id: 'documentos', foto: fotoFirma, titulo: '¿Tienes tus documentos al día?',
      texto: 'Revisa lo que pide tu práctica antes de que cierren los plazos.',
      a: '/estudiante/documentos', accion: 'Ir a documentos',
    })
  }
  d.push({ id: 'carrera', foto: fotoCiudad, titulo: 'Tu práctica es el primer paso de tu carrera', texto: 'EduTrack te acompaña desde la solicitud hasta la constancia.' })
  return d
}

/** Empresa: según sus practicantes (mismas reglas que la cola de pendientes del Inicio) */
export const diapositivasEmpresa = (solicitudes) => {
  const d = []
  const n = (f) => solicitudes.filter(f).length
  const porFinalizar = n(s => s.horasCompletas)
  const porIniciar = n(s => s.estado === 'APROBADA')
  const sinSupervisor = n(s => s.estado === 'EN_CURSO' && !s.supervisor)
  const enCurso = n(s => s.estado === 'EN_CURSO')
  const finalizadas = n(s => s.estado === 'FINALIZADA')

  if (porFinalizar) {
    d.push({
      id: 'finalizar', foto: fotoSaludo, titulo: `${plural(porFinalizar, 'práctica', 'prácticas')} por finalizar`,
      texto: 'Completaron sus horas aprobadas. Al finalizar se avisa al estudiante y se emite su constancia.',
      a: '/empresa/practicantes', accion: 'Ver practicantes',
    })
  }
  if (porIniciar) {
    d.push({
      id: 'iniciar', foto: fotoBienvenida, titulo: `${plural(porIniciar, 'práctica', 'prácticas')} por iniciar`,
      texto: 'La institución ya las aprobó. Inicia cada una para que empiecen a registrar horas.',
      a: '/empresa/practicantes', accion: 'Iniciar prácticas',
    })
  }
  if (sinSupervisor) {
    d.push({
      id: 'supervisor', foto: fotoPresentacion, titulo: `${plural(sinSupervisor, 'practicante', 'practicantes')} sin supervisor`,
      texto: 'Asigna a quien validará sus horas e informes semanales.',
      a: '/empresa/practicantes', accion: 'Asignar supervisor',
    })
  }
  if (enCurso) {
    d.push({
      id: 'revisar', foto: fotoLaptop, titulo: 'Horas e informes por revisar',
      texto: 'Aprueba en bloque las horas, planes y bitácoras de tus practicantes.',
      a: '/empresa/revision', accion: 'Ir a revisar',
    })
  }
  if (finalizadas) {
    d.push({
      id: 'evaluar', foto: fotoPracticante, titulo: 'Evalúa a tus practicantes',
      texto: 'Al terminar cada práctica, cuéntale a la institución cómo les fue.',
      a: '/empresa/evaluaciones', accion: 'Ver evaluaciones',
    })
  }
  d.push({
    id: 'equipo', foto: fotoEquipo,
    titulo: enCurso ? `${plural(enCurso, 'practicante', 'practicantes')} en curso` : 'Forma a los profesionales que vienen',
    texto: 'Invita supervisores de tu equipo para acompañar a cada practicante.',
    a: '/empresa/supervisores', accion: 'Ver supervisores',
  })
  return d
}
