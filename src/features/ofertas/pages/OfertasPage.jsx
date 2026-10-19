// src/features/ofertas/pages/OfertasPage.jsx
// Estudiante: ofertas abiertas para su carrera y postular. Empresa: publicar y ver postulantes. Coordinación: moderar.
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Briefcase, CalendarDays, MapPin, Pencil, Plus, Search, Send, Users } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import useFetch from '../../../shared/hooks/useFetch'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { useNotification } from '../../../shared/context/NotificationContext'
import { cerrarOferta, crearOferta, editarOferta, getOfertas, getPostulantes, postularOferta } from '../api/ofertaApi'
import { BotonVerCv } from '../../curriculum'
import { ROLES } from '../../../config/constants'
import { formatDate } from '../../../shared/utils/formatDate'
import { EstadoChip } from '../../seguimiento'
import {
  Aviso, Avatar, Boton, Campo, Dialogo, EncabezadoPagina, Estado, EstadoError, EstadoVacio, ModalConfirmacion, Panel,
} from '../../../shared/ui'
import FormularioOferta from '../components/FormularioOferta'
import './ofertas.css'
import { t } from '../../../shared/i18n'

const MODALIDAD = { PRESENCIAL: 'Presencial', HIBRIDA: 'Híbrida', REMOTA: 'Remota' }

const Postulantes = ({ oferta }) => {
  const { data, loading, error, refetch } = useFetch(() => getPostulantes(oferta.id), [oferta.id], { silencioso: true })
  if (error && !data) return <EstadoError onReintentar={refetch}>{error}</EstadoError>
  if (loading && !data) return <div className="ofr-cargando ofr-cargando--bajo" role="status" aria-label={t('Cargando postulantes')} />
  if (!data?.length) return <p className="ofr-nota">{t('Todavía no hay postulantes.')}</p>
  return (
    <ul className="ofr-postulantes">
      {data.map(s => (
        <li key={s.id} className="ofr-postulante">
          <Avatar nombre={s.estudiante?.nombre} tamano="sm" className="ui-avatar--estudiante" decorativo />
          <div className="ofr-postulante__textos">
            <p className="ofr-postulante__nombre">{s.estudiante?.nombre}</p>
            <p className="ofr-nota">{[s.estudiante?.carrera, s.descripcion].filter(Boolean).join(' · ')}</p>
          </div>
          <div className="ofr-postulante__acciones">
            <EstadoChip estado={s.estado} />
            {s.estudiante?.tieneCv && <BotonVerCv estudianteId={s.estudiante.id} nombre={s.estudiante.nombre} />}
          </div>
        </li>
      ))}
    </ul>
  )
}

const EstadoOferta = ({ oferta }) => (oferta.yaPostule ? <Estado tono="ok">Postulaste</Estado>
  : oferta.admitePostulaciones ? <Estado tono="info">Abierta</Estado>
  : <Estado tono="neutro">Cerrada</Estado>)

const TarjetaOferta = ({ oferta, rol, onAbrir }) => (
  <li className="ofr-tarjeta">
    <div className="ofr-tarjeta__franja">{oferta.empresaNombre}</div>
    <div className="ofr-tarjeta__cuerpo">
      <div className="ofr-tarjeta__cabecera">
        <h2 className="ofr-tarjeta__titulo">
          {/* El botón cubre toda la tarjeta: un solo punto de foco por oferta */}
          <button type="button" className="ofr-tarjeta__abrir" onClick={onAbrir}>{oferta.titulo}</button>
        </h2>
        <EstadoOferta oferta={oferta} />
      </div>
      {oferta.area && <p className="ofr-nota">{oferta.area}</p>}
      <p className="ofr-tarjeta__desc">{oferta.descripcion}</p>
      <ul className="ofr-tarjeta__datos">
        <li><MapPin size={14} aria-hidden="true" /> {t(MODALIDAD[oferta.modalidad])}</li>
        <li><CalendarDays size={14} aria-hidden="true" /> {t('Hasta el {{fecha}}', { fecha: formatDate(oferta.cierrePostulacion) })}</li>
        <li><Briefcase size={14} aria-hidden="true" /> {t('{{count}} vacantes', { count: oferta.vacantes })}</li>
        {rol !== ROLES.ESTUDIANTE && <li><Users size={14} aria-hidden="true" /> {t('{{count}} postulantes', { count: oferta.postulantes ?? 0 })}</li>}
      </ul>
    </div>
  </li>
)

const OfertasPage = () => {
  const { user } = useAuthContext()
  const { success, error } = useNotification()
  const [params, setParams] = useSearchParams()
  const { data, loading, error: errorCarga, refetch } = useFetch(getOfertas, [], { silencioso: true })
  const [busqueda, setBusqueda] = useState('')
  const [modalidad, setModalidad] = useState('')
  const [formulario, setFormulario] = useState(null)   // null | {} (nueva) | oferta (editar)
  const [mensaje, setMensaje] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [cerrando, setCerrando] = useState(false)

  const rol = user?.rol
  const esEstudiante = rol === ROLES.ESTUDIANTE
  const esEmpresa = rol === ROLES.EMPRESA
  const esCoordinacion = rol === ROLES.COORDINADOR || rol === ROLES.ADMIN_INSTITUCION

  const ofertas = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return (data || []).filter(o => (!modalidad || o.modalidad === modalidad)
      && (!q || `${o.titulo} ${o.empresaNombre} ${o.area || ''} ${o.descripcion}`.toLowerCase().includes(q)))
  }, [data, busqueda, modalidad])

  const abiertaId = Number(params.get('oferta')) || null
  const abierta = (data || []).find(o => o.id === abiertaId)
  useEffect(() => { setMensaje('') }, [abiertaId])

  const accion = async (fn, texto) => {
    setEnviando(true)
    try {
      await fn()
      success(texto)
      refetch()
      return true
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo completar la acción')
      return false
    } finally {
      setEnviando(false)
    }
  }

  const hayFiltros = busqueda.trim() !== '' || modalidad !== ''
  const total = data?.length || 0

  return (
    <MainLayout title="Ofertas">
      <div className="ofr">
        <EncabezadoPagina titulo={esEmpresa ? 'Mis ofertas de prácticas' : 'Ofertas de prácticas'}
          descripcion={esEstudiante ? 'Vacantes de empresas con convenio vigente con tu institución, para tu carrera.'
            : esEmpresa ? 'Publica vacantes: les llegan a los estudiantes de las carreras que elijas.'
            : 'Ofertas publicadas por las empresas en convenio.'}
          acciones={esEmpresa && <Boton icono={Plus} onClick={() => setFormulario({})}>Nueva oferta</Boton>} />

        {total > 0 && (
          <div className="ofr-filtros">
            <label className="ofr-buscar">
              <Search size={16} aria-hidden="true" />
              <input type="search" value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder={t('Buscar puesto, empresa o área')} aria-label={t('Buscar oferta')} />
            </label>
            <Campo como="select" etiqueta="Modalidad" className="ofr-modalidad" value={modalidad} onChange={e => setModalidad(e.target.value)}>
              <option value="">{t('Todas las modalidades')}</option>
              {Object.entries(MODALIDAD).map(([k, v]) => <option key={k} value={k}>{t(v)}</option>)}
            </Campo>
            {hayFiltros && (
              <p className="ofr-total" aria-live="polite">
                {t('{{n}} de {{total}}', { n: ofertas.length, total })}
                <Boton tamano="sm" variante="fantasma" onClick={() => { setBusqueda(''); setModalidad('') }}>Limpiar filtros</Boton>
              </p>
            )}
          </div>
        )}

        {errorCarga && !data ? <Panel><EstadoError onReintentar={refetch}>{errorCarga}</EstadoError></Panel>
          : loading && !data ? <div className="ofr-cargando" role="status" aria-label={t('Cargando ofertas')} />
          : ofertas.length === 0 ? (
            <Panel>
              <EstadoVacio icono={Briefcase}
                titulo={hayFiltros ? 'Ninguna oferta coincide' : esEmpresa ? 'Aún no publicaste ofertas' : 'No hay ofertas por ahora'}>
                {hayFiltros ? 'Prueba con otra búsqueda o modalidad.'
                  : esEstudiante ? 'Te avisaremos cuando una empresa publique una vacante para tu carrera.'
                  : esEmpresa ? 'Publica una vacante con «Nueva oferta» y elige a qué carreras les llega.' : undefined}
              </EstadoVacio>
            </Panel>
          ) : (
            <ul className="ofr-grilla">
              {ofertas.map(o => <TarjetaOferta key={o.id} oferta={o} rol={rol} onAbrir={() => setParams({ oferta: o.id })} />)}
            </ul>
          )}

        <Dialogo abierto={Boolean(abierta)} onCerrar={() => setParams({})} titulo={abierta?.titulo || ''} tamano="lg"
          descripcion={abierta && [abierta.empresaNombre, abierta.empresaSector, t(MODALIDAD[abierta.modalidad]),
            t('{{count}} vacantes', { count: abierta.vacantes })].filter(Boolean).join(' · ')}>
          {abierta && (
            <div className="ofr-detalle">
              <EstadoOferta oferta={abierta} />
              <section><h3 className="ofr-subtitulo">{t('Descripción')}</h3><p className="ofr-texto">{abierta.descripcion}</p></section>
              {abierta.requisitos && <section><h3 className="ofr-subtitulo">{t('Requisitos')}</h3><p className="ofr-texto">{abierta.requisitos}</p></section>}
              <dl className="ofr-datos">
                <div><dt>{t('Práctica')}</dt><dd>{formatDate(abierta.fechaInicio)} — {formatDate(abierta.fechaFin)}</dd></div>
                <div><dt>{t('Postulaciones hasta')}</dt><dd>{formatDate(abierta.cierrePostulacion)}</dd></div>
                <div><dt>{t('Carreras')}</dt><dd>{abierta.carreras?.length ? abierta.carreras.join(', ') : t('Todas')}</dd></div>
              </dl>

              {esEstudiante && (abierta.yaPostule ? (
                <Aviso tono="ok">Ya postulaste. La coordinación revisará tu solicitud y la empresa verá tu CV.</Aviso>
              ) : abierta.admitePostulaciones && (
                <div className="ofr-postular">
                  <Campo etiqueta="Mensaje para la empresa (opcional)" maxLength={255} value={mensaje}
                    onChange={e => setMensaje(e.target.value)} placeholder="Por qué te interesa"
                    ayuda="La empresa podrá ver tu CV si lo subiste a tu perfil. Puedes tener hasta 3 postulaciones pendientes." />
                  <div className="ofr-acciones">
                    <Boton icono={Send} cargando={enviando}
                      onClick={() => accion(() => postularOferta(abierta.id, mensaje), 'Postulación enviada')}>
                      Postular
                    </Boton>
                  </div>
                </div>
              ))}

              {(esEmpresa || esCoordinacion) && (
                <>
                  <section>
                    <h3 className="ofr-subtitulo">{t('Postulantes')}</h3>
                    <Postulantes oferta={abierta} />
                  </section>
                  {abierta.estado === 'ABIERTA' && (
                    <div className="ofr-acciones">
                      {esEmpresa && (
                        <Boton variante="secundario" icono={Pencil} onClick={() => { setFormulario(abierta); setParams({}) }}>Editar</Boton>
                      )}
                      <Boton variante="peligro" onClick={() => setCerrando(true)}>
                        {esCoordinacion ? 'Retirar oferta' : 'Cerrar oferta'}
                      </Boton>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </Dialogo>

        <ModalConfirmacion abierto={cerrando && Boolean(abierta)} onCerrar={() => setCerrando(false)} peligro
          titulo={esCoordinacion ? 'Retirar oferta' : 'Cerrar oferta'}
          textoConfirmar={esCoordinacion ? 'Retirar oferta' : 'Cerrar oferta'}
          mensaje="La oferta dejará de recibir postulaciones. Los postulantes actuales se mantienen."
          onConfirmar={async () => {
            const ok = await accion(() => cerrarOferta(abierta.id), 'Oferta cerrada')
            setCerrando(false)
            if (ok) setParams({})
          }} />

        <Dialogo abierto={Boolean(formulario)} onCerrar={() => setFormulario(null)} titulo={formulario?.id ? 'Editar oferta' : 'Nueva oferta'} tamano="lg"
          descripcion="Requiere un convenio vigente con la institución que cubra hasta el fin de la práctica.">
          {formulario && (
            <FormularioOferta inicial={formulario} onCancelar={() => setFormulario(null)}
              onGuardar={async (datos) => {
                const ok = await accion(() => (formulario.id ? editarOferta(formulario.id, datos) : crearOferta(datos)),
                  formulario.id ? 'Oferta actualizada' : 'Oferta publicada: se avisó a los estudiantes')
                if (ok) setFormulario(null)
              }} />
          )}
        </Dialogo>
      </div>
    </MainLayout>
  )
}

export default OfertasPage
