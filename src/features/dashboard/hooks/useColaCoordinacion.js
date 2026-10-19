// Cola «Te toca» de coordinación: todo lo que espera una acción en la institución, con la parte que debe moverse.
// Solo lectura: cada ítem enlaza a la pantalla donde se resuelve (la lógica vive ahí).
// Si una fuente falla, el resto de la cola se muestra igual y se avisa de lo que falta.
import { useMemo } from 'react'
import useFetch from '../../../shared/hooks/useFetch'
import { getSolicitudes } from '../../solicitudes'
import { getHorasPendientes } from '../../horas'
import { getInformesPorRevisar, getPlanesPorRevisar } from '../../seguimiento'
import { getConveniosPorVencer } from '../../convenios'
import { getEmpresas } from '../../empresa'
import { getEstudiantesRiesgo, getKPIs } from '../../reportes'
import { diasRestantes } from '../../../shared/utils/formatDate'
import { t } from '../../../shared/i18n'

// La pantalla muestra sus propios errores por fuente: sin avisos globales repetidos
const SILENCIOSO = { silencioso: true }

const useColaCoordinacion = () => {
  const fuentes = {
    solicitudes: { nombre: 'solicitudes', ...useFetch(getSolicitudes, [], SILENCIOSO) },
    planes: { nombre: 'planes de prácticas', ...useFetch(getPlanesPorRevisar, [], SILENCIOSO) },
    horas: { nombre: 'horas por validar', ...useFetch(getHorasPendientes, [], SILENCIOSO) },
    informes: { nombre: 'informes semanales', ...useFetch(getInformesPorRevisar, [], SILENCIOSO) },
    convenios: { nombre: 'convenios por vencer', ...useFetch(getConveniosPorVencer, [], SILENCIOSO) },
  }
  const riesgo = useFetch(getEstudiantesRiesgo, [], SILENCIOSO)
  const kpis = useFetch(getKPIs, [], SILENCIOSO)
  const empresas = useFetch(getEmpresas, [], SILENCIOSO)

  const lista = Object.values(fuentes)
  const cargando = lista.some(f => f.loading)
  const fallidas = lista.filter(f => f.error)
  const recargarFallidas = () => fallidas.forEach(f => f.refetch())

  const { cola, resumen } = useMemo(() => {
    const items = []
    const pendientes = (fuentes.solicitudes.data || []).filter(s => s.estado === 'PENDIENTE')
    pendientes.forEach(s => items.push({
      id: `sol-${s.id}`, tipo: 'Solicitud por aprobar', persona: s.estudiante?.nombre, empresa: s.empresa?.nombre,
      detalle: s.descripcion || 'Coordinación debe aprobarla o rechazarla.', actua: 'institucion',
      a: '/coordinador/solicitudes', donde: 'Solicitudes', accion: 'Abrir solicitudes',
    }))
    const planes = fuentes.planes.data || []
    planes.forEach(p => items.push({
      id: `plan-${p.id}`, tipo: 'Plan de prácticas por aprobar', persona: p.estudianteNombre, empresa: p.empresaNombre,
      detalle: p.actualizadoPor ? t('Enviado por {{quien}}.', { quien: p.actualizadoPor }) : 'Enviado para revisión.', actua: 'institucion',
      a: `/coordinador/seguimiento?solicitud=${p.solicitudId}&pestana=plan`, donde: 'Seguimiento', accion: 'Abrir plan',
    }))
    const convenios = fuentes.convenios.data || []
    convenios.forEach(c => {
      const dias = diasRestantes(c.fechaFin)
      items.push({
        id: `conv-${c.id}`, tipo: 'Convenio por vencer', persona: null, empresa: c.empresa?.nombre,
        detalle: `${c.descripcion ? `${c.descripcion}. ` : ''}${dias > 0 ? t('Vence en {{count}} días.', { count: dias }) : t(dias === 0 ? 'Vence hoy.' : 'Venció.')}`,
        actua: 'institucion', a: '/coordinador/convenios', donde: 'Convenios', accion: 'Abrir convenios', urgente: dias <= 10,
      })
    })
    // Horas e informes los valida la empresa o el supervisor; coordinación los ve como respaldo
    const horas = fuentes.horas.data || []
    const porPractica = new Map()
    horas.forEach(r => {
      const g = porPractica.get(r.solicitudId) || { persona: r.estudianteNombre, horas: 0, registros: 0 }
      g.horas += r.horas; g.registros += 1
      porPractica.set(r.solicitudId, g)
    })
    porPractica.forEach((g, solicitudId) => items.push({
      id: `horas-${solicitudId}`, tipo: 'Horas sin validar', persona: g.persona, empresa: null,
      detalle: t('{{horas}} h en {{count}} registros. Las valida la empresa o el supervisor.', { horas: g.horas, count: g.registros }), actua: 'empresa',
      a: '/coordinador/revision?pestana=horas', donde: 'Por revisar', accion: 'Ver horas',
    }))
    const informes = fuentes.informes.data || []
    informes.forEach(i => items.push({
      id: `inf-${i.id}`, tipo: 'Informe semanal sin revisar', persona: i.estudianteNombre, empresa: null,
      detalle: 'El supervisor aún no lo revisa.', actua: 'empresa',
      a: `/coordinador/seguimiento?solicitud=${i.solicitudId}&pestana=bitacora`, donde: 'Seguimiento', accion: 'Ver informe',
    }))
    // Primero lo que espera a coordinación; dentro, lo urgente
    const peso = (i) => (i.actua === 'institucion' ? 0 : 2) + (i.urgente ? -1 : 0)
    return {
      cola: items.sort((a, b) => peso(a) - peso(b)),
      resumen: { solicitudes: pendientes.length, planes: planes.length, convenios: convenios.length, horas: horas.length, informes: informes.length },
    }
  }, [fuentes.solicitudes.data, fuentes.planes.data, fuentes.horas.data, fuentes.informes.data, fuentes.convenios.data])

  return {
    cola, resumen, cargando, fallidas: fallidas.map(f => f.nombre), recargarFallidas,
    // Qué fuentes fallaron: su contador se muestra como «—», no como un 0 falso
    fallo: Object.fromEntries(Object.entries(fuentes).map(([k, f]) => [k, Boolean(f.error)])),
    riesgo: riesgo.data || [], cargandoRiesgo: riesgo.loading, errorRiesgo: riesgo.error, recargarRiesgo: riesgo.refetch,
    kpis: kpis.data,
    empresas: empresas.data || [], cargandoEmpresas: empresas.loading, errorEmpresas: empresas.error, recargarEmpresas: empresas.refetch,
  }
}

export default useColaCoordinacion
