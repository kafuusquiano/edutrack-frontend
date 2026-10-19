// Inicio del estudiante: qué le toca hacer ahora y su práctica como credencial (las tres partes y sus horas).
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ClipboardList, Clock, FolderOpen, ListChecks, Plus, Star } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import { Avatar, EncabezadoPagina, Estado, EstadoError, EstadoVacio, Panel, Progreso } from '../../../shared/ui'
import { getMisSolicitudes } from '../../solicitudes'
import { derivarHoras, getTotalHoras } from '../../horas'
import useFetch from '../../../shared/hooks/useFetch'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { formatDate } from '../../../shared/utils/formatDate'
import { ETIQUETA_ESTADO_SOLICITUD, TONO_ESTADO_SOLICITUD } from '../../../config/etiquetas'
import CarruselInicio from '../components/CarruselInicio'
import CelebracionPractica, { practicaPorCelebrar } from '../components/CelebracionPractica'
import { useEventosTiempoReal } from '../../../shared/realtime/TiempoRealContext'
import { diapositivasEstudiante } from '../components/diapositivas'
import './EstudianteDashboard.css'
import { t } from '../../../shared/i18n'

/**
 * Qué hacer ahora según la práctica (solo enlaces: las acciones viven en cada pantalla).
 * turno: true si la acción es del estudiante; si espera a otra parte, el texto no dice «Te toca».
 */
const siguientePaso = (activa, solicitudes, horas) => {
  if (!solicitudes.length) return { turno: true, titulo: 'Crea tu solicitud de práctica', texto: 'Elige una empresa con convenio vigente y el periodo.', a: '/estudiante/solicitudes', Icono: Plus }
  if (!activa) {
    const finalizada = solicitudes.find(s => s.estado === 'FINALIZADA')
    if (finalizada) return { turno: true, titulo: 'Evalúa tu práctica y descarga tu constancia', texto: 'Tu práctica terminó: cuéntanos cómo te fue y guarda tu constancia verificable.', a: `/estudiante/seguimiento?solicitud=${finalizada.id}&pestana=constancia`, Icono: Star }
    if (solicitudes.some(s => s.estado === 'PENDIENTE')) return { turno: false, titulo: 'Tu solicitud está en revisión', texto: 'Coordinación la aprobará o te dirá qué falta.', a: '/estudiante/solicitudes', Icono: ClipboardList }
    return { turno: true, titulo: 'Crea una nueva solicitud', texto: 'No tienes una práctica activa. Revisa tus solicitudes o crea otra.', a: '/estudiante/solicitudes', Icono: ClipboardList }
  }
  if (activa.estado === 'APROBADA') return { turno: true, titulo: 'Prepara tu plan de prácticas', texto: t('{{empresa}} iniciará tu práctica; el plan lo aprueba coordinación.', { empresa: activa.empresa?.nombre || t('La empresa') }), a: '/estudiante/seguimiento', Icono: ListChecks }
  if (horas?.completada) return { turno: false, titulo: 'Completaste tus horas', texto: t('{{empresa}} ya puede finalizar tu práctica. Después podrás evaluarla.', { empresa: activa.empresa?.nombre || t('Tu empresa') }), a: '/estudiante/horas', Icono: Clock }
  return { turno: true, titulo: 'Registra las horas de hoy', texto: 'Tu supervisor las aprueba; solo cuentan las aprobadas.', a: '/estudiante/horas', Icono: Clock }
}

/** La práctica activa como fotocheck: franja del estudiante, las tres partes y la barra de horas aprobadas */
const Credencial = ({ practica, horas, cargando, error, onReintentar }) => {
  const { user } = useAuthContext()

  return (
    <article className="ed-credencial" aria-label={t('Tu práctica en {{empresa}}', { empresa: practica.empresa?.nombre || t('la empresa') })}>
      <header className="ed-credencial__franja">
        <span>{t('Estudiante en práctica')}</span>
        <Estado icono tono={TONO_ESTADO_SOLICITUD[practica.estado]}>{ETIQUETA_ESTADO_SOLICITUD[practica.estado]}</Estado>
      </header>
      <div className="ed-credencial__cuerpo">
        <div className="ed-credencial__titular">
          <Avatar nombre={user?.nombre} foto={user?.fotoPerfil} tamano="lg" className="ui-avatar--estudiante" />
          <div>
            <p className="ed-credencial__nombre">{user?.nombre}</p>
            <p className="ed-credencial__periodo">{formatDate(practica.fechaInicio)} — {formatDate(practica.fechaFin)}</p>
          </div>
        </div>

        <dl className="ed-partes">
          <div className="ed-parte ed-parte--institucion"><dt>{t('Institución')}</dt><dd>{user?.institucionNombre || '—'}</dd></div>
          <div className="ed-parte ed-parte--empresa"><dt>{t('Empresa')}</dt><dd>{practica.empresa?.nombre || '—'}</dd></div>
        </dl>

        {error ? (
          <EstadoError titulo="No pudimos cargar tus horas" onReintentar={onReintentar} />
        ) : cargando ? (
          <div className="ed-cargando" aria-label={t('Cargando tus horas')} />
        ) : (
          <>
            <Progreso valor={horas.aprobadas} total={horas.requeridas} etiqueta="Horas aprobadas de tu práctica" />
            <p className="ed-nota">
              {horas.completada
                ? t('Completaste tus horas. Tu empresa ya puede finalizar la práctica.')
                : t('Te faltan {{horas}} h aprobadas.', { horas: horas.restantes })}
              {horas.pendientes > 0 && ` ${t('{{horas}} h esperan la aprobación de tu supervisor.', { horas: horas.pendientes })}`}
            </p>
          </>
        )}
        <Link to="/estudiante/horas" className="ds-enlace">{t('Ver mis horas')} <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
    </article>
  )
}

const ACCESOS = [
  { a: '/estudiante/horas', Icono: Clock, texto: 'Registrar horas' },
  { a: '/estudiante/seguimiento', Icono: ListChecks, texto: 'Plan y bitácora semanal' },
  { a: '/estudiante/documentos', Icono: FolderOpen, texto: 'Documentos' },
  { a: '/estudiante/evaluaciones', Icono: Star, texto: 'Evaluaciones' },
]

const EstudianteDashboard = () => {
  const { user } = useAuthContext()
  const { data: rawData, loading, error, refetch } = useFetch(getMisSolicitudes)
  const solicitudes = Array.isArray(rawData) ? rawData : []
  // Si la empresa finaliza la práctica con el Inicio abierto, llega su notificación: se recargan las solicitudes
  useEventosTiempoReal(['NOTIFICACION'], refetch)
  const [celebrar, setCelebrar] = useState(null)
  useEffect(() => { if (rawData) setCelebrar(practicaPorCelebrar(solicitudes)) }, [rawData]) // eslint-disable-line react-hooks/exhaustive-deps
  const activa = solicitudes.find(s => s.estado === 'EN_CURSO') || solicitudes.find(s => s.estado === 'APROBADA')
  const otras = solicitudes.filter(s => s.id !== activa?.id)
  // Las horas de la práctica activa: las usan la credencial y «Te toca» (con horas completas no se pide registrar más)
  const total = useFetch(() => (activa ? getTotalHoras(activa.id) : Promise.resolve({ data: null })), [activa?.id])
  const horas = activa && total.data ? derivarHoras(total.data, user) : null
  const nombre = user?.nombre?.split(' ')[0]

  let principal
  if ((loading && !rawData) || (activa && total.loading && !total.data)) {
    principal = <div className="ed-cargando ed-cargando--alto" aria-label={t('Cargando tu práctica')} />
  } else if (error) {
    // Sin datos no se sugiere nada: crear otra solicitud por un error de red duplicaría la práctica
    principal = <Panel><EstadoError onReintentar={refetch}>{error}</EstadoError></Panel>
  } else {
    const paso = siguientePaso(activa, solicitudes, horas)
    principal = (
      <>
        <CarruselInicio etiqueta="Mensajes de tu práctica" diapositivas={diapositivasEstudiante({ activa, solicitudes, horas })} />

        <Link to={paso.a} className="ed-paso">
          <span className="ed-paso__icono"><paso.Icono size={20} aria-hidden="true" /></span>
          <span className="ed-paso__textos">
            <span className="ed-paso__titulo">{paso.turno ? t('Te toca: {{accion}}', { accion: `${t(paso.titulo).charAt(0).toLowerCase()}${t(paso.titulo).slice(1)}` }) : t(paso.titulo)}</span>
            <span className="ed-paso__texto">{t(paso.texto)}</span>
          </span>
          <ArrowRight className="ed-paso__flecha" size={20} aria-hidden="true" />
        </Link>

        <div className="ed-rejilla">
          {activa ? <Credencial practica={activa} horas={horas || derivarHoras(null, user)} cargando={total.loading} error={total.error} onReintentar={total.refetch} /> : (
            <Panel>
              <EstadoVacio icono={ClipboardList} titulo={solicitudes.length ? 'No tienes una práctica activa' : 'Aún no tienes solicitudes'}
                accion={<Link to="/estudiante/solicitudes" className="ds-enlace">{t(solicitudes.length ? 'Ver mis solicitudes' : 'Crear mi solicitud')} <ArrowRight size={16} aria-hidden="true" /></Link>}>
                {solicitudes.length ? 'Cuando tengas una práctica aprobada o en curso, aparecerá aquí con sus horas.' : 'Postula a una oferta o elige una empresa con convenio.'}
              </EstadoVacio>
            </Panel>
          )}

          <div className="ed-lateral">
            <nav className="ed-accesos" aria-label={t('Accesos rápidos')}>
              {ACCESOS.map(({ a, Icono, texto }) => (
                <Link key={a} to={a} className="ed-acceso"><Icono size={18} aria-hidden="true" />{t(texto)}<ArrowRight className="ed-acceso__flecha" size={16} aria-hidden="true" /></Link>
              ))}
            </nav>

            {otras.length > 0 && (
              <Panel titulo={activa ? 'Otras solicitudes' : 'Mis solicitudes'}
                acciones={<Link to="/estudiante/solicitudes" className="ds-enlace">{t('Ver todas')} <ArrowRight size={16} aria-hidden="true" /></Link>}>
                <ul className="ed-lista">
                  {otras.slice(0, 3).map(s => (
                    <li key={s.id}>
                      <span className="ed-lista__textos">
                        <span className="ed-lista__empresa">{s.empresa?.nombre || t('Empresa')}</span>
                        <span className="ed-lista__fechas">{formatDate(s.fechaInicio)} — {formatDate(s.fechaFin)}</span>
                      </span>
                      <Estado icono tono={TONO_ESTADO_SOLICITUD[s.estado]}>{ETIQUETA_ESTADO_SOLICITUD[s.estado]}</Estado>
                    </li>
                  ))}
                </ul>
              </Panel>
            )}
          </div>
        </div>
      </>
    )
  }

  return (
    <MainLayout title="Inicio">
      <div className="ed">
        <EncabezadoPagina titulo={nombre ? t('Hola, {{nombre}}', { nombre }) : 'Inicio'}
          descripcion={user?.institucionNombre ? t('Tus prácticas en {{institucion}}.', { institucion: user.institucionNombre }) : 'Tus prácticas preprofesionales.'} />
        {principal}
      </div>
      {celebrar && <CelebracionPractica practica={celebrar} nombre={nombre} onCerrar={() => setCelebrar(null)} />}
    </MainLayout>
  )
}

export default EstudianteDashboard
