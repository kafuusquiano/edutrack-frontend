// Inicio de coordinación: la cola «Te toca» (qué espera una acción y qué parte debe moverse), estudiantes
// en riesgo con sus motivos, cifras de la institución y las empresas registradas.
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CircleAlert, ArrowRight, ChevronDown } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import {
  Aviso, Avatar, Boton, EncabezadoPagina, EstadoError, EstadoVacio, Filtros, FranjasPartes, Panel, Progreso, Tabla,
} from '../../../shared/ui'
import useColaCoordinacion from '../hooks/useColaCoordinacion'
import './CoordinadorDashboard.css'
import { localeActual, t } from '../../../shared/i18n'

const fechaDeHoy = () => {
  const f = new Date().toLocaleDateString(localeActual(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  return f.charAt(0).toUpperCase() + f.slice(1)
}

const Empresas = ({ empresas, cargando, error, onReintentar }) => {
  const [busqueda, setBusqueda] = useState('')
  const filas = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return q ? empresas.filter(e => `${e.nombre} ${e.sector || ''} ${e.ruc || ''}`.toLowerCase().includes(q)) : empresas
  }, [empresas, busqueda])
  return (
    <Panel relleno={false} className="cd-empresas" titulo="Empresas registradas"
      descripcion={cargando ? undefined : t('{{count}} empresas en la institución', { count: empresas.length })}>
      {empresas.length > 5 && (
        <div className="cd-empresas__buscar">
          <Filtros opciones={[]} valor="" onCambiar={() => {}} busqueda={busqueda} onBuscar={setBusqueda} placeholderBusqueda="Buscar empresa, sector o RUC" />
        </div>
      )}
      {error ? <EstadoError onReintentar={onReintentar}>{error}</EstadoError> : (
        <Tabla etiqueta="Empresas registradas" filas={filas} cargando={cargando}
          vacio={{ titulo: busqueda ? 'Ninguna empresa coincide' : 'Aún no hay empresas registradas' }}
          columnas={[
            { clave: 'nombre', etiqueta: 'Empresa', principal: true, render: e => <span className="cd-quien"><Avatar nombre={e.nombre} tamano="sm" />{e.nombre}</span> },
            { clave: 'sector', etiqueta: 'Sector', render: e => e.sector || e.rubro || '—' },
            { clave: 'ruc', etiqueta: 'RUC', render: e => <span className="cd-tabular">{e.ruc || '—'}</span> },
            { clave: 'contacto', etiqueta: 'Contacto', render: e => e.contactoNombre || e.contacto || e.contactoEmail || e.email || '—' },
            { clave: 'telefono', etiqueta: 'Teléfono', render: e => <span className="cd-tabular">{e.telefono || '—'}</span> },
          ]} />
      )}
    </Panel>
  )
}

const CoordinadorDashboard = () => {
  const c = useColaCoordinacion()
  const [abierta, setAbierta] = useState(null)
  const deCoordinacion = c.cola.filter(i => i.actua === 'institucion').length
  const n = (v, uno, varios) => (v === 1 ? uno : varios)

  const resumen = [
    { clave: 'solicitudes', valor: c.resumen.solicitudes, texto: n(c.resumen.solicitudes, 'solicitud por aprobar', 'solicitudes por aprobar'), a: '/coordinador/solicitudes' },
    { clave: 'planes', valor: c.resumen.planes, texto: n(c.resumen.planes, 'plan por aprobar', 'planes por aprobar'), a: '/coordinador/revision?pestana=planes' },
    { clave: 'convenios', valor: c.resumen.convenios, texto: n(c.resumen.convenios, 'convenio por vencer', 'convenios por vencer'), a: '/coordinador/convenios' },
    { clave: 'horas', valor: c.resumen.horas, texto: n(c.resumen.horas, 'registro de horas sin validar', 'registros de horas sin validar'), a: '/coordinador/revision?pestana=horas' },
    { clave: 'informes', valor: c.resumen.informes, texto: n(c.resumen.informes, 'informe sin revisar', 'informes sin revisar'), a: '/coordinador/revision?pestana=informes' },
  ]

  const columnas = [
    {
      clave: 'tipo', etiqueta: 'Qué falta', principal: true,
      render: i => (
        <span className="cd-que">
          <span className="cd-que__tipo">{t(i.tipo)}{i.urgente && <span className="cd-que__urgente"> · {t('urgente')}</span>}</span>
          <span className="cd-que__detalle">{t(i.detalle)}</span>
        </span>
      ),
    },
    {
      clave: 'persona', etiqueta: 'Estudiante / empresa',
      render: i => (
        <span className="cd-quien">
          {i.persona ? <><Avatar nombre={i.persona} tamano="sm" /><span className="cd-quien__textos">{i.persona}{i.empresa && <span className="cd-quien__empresa">{i.empresa}</span>}</span></>
            : <span>{i.empresa || '—'}</span>}
        </span>
      ),
    },
    { clave: 'actua', etiqueta: 'Te toca', render: i => <FranjasPartes actua={i.actua} /> },
    {
      clave: 'abrir', etiqueta: 'Detalle', alinear: 'fin',
      render: i => (
        <Boton tamano="sm" variante="fantasma" icono={ChevronDown} className={`cd-abrir${abierta === i.id ? ' es-abierto' : ''}`}
          aria-expanded={abierta === i.id} onClick={(e) => { e.stopPropagation(); setAbierta(abierta === i.id ? null : i.id) }}>
          {abierta === i.id ? 'Cerrar' : 'Ver'}
        </Boton>
      ),
    },
  ]

  return (
    <MainLayout title="Inicio">
      <div className="cd">
        <EncabezadoPagina titulo="Te toca" descripcion={t('{{fecha}}. Lo que espera una acción y qué parte debe moverse en cada caso.', { fecha: fechaDeHoy() })} />

        <nav className="cd-resumen" aria-label={t('Resumen de pendientes')}>
          {resumen.map(r => (
            <Link key={r.a + r.texto} to={r.a} className={`cd-resumen__item${r.valor || c.fallo[r.clave] ? '' : ' es-cero'}`}>
              <b>{c.cargando || c.fallo[r.clave] ? '—' : r.valor}</b>{t(r.texto)}
            </Link>
          ))}
        </nav>

        <div className="cd-rejilla">
          <Panel relleno={false} className="cd-cola" titulo="Cola de trabajo"
            descripcion={c.cargando || c.fallidas.length ? undefined : t('{{coordinacion}} esperan a coordinación · {{empresa}} a la empresa', { coordinacion: deCoordinacion, empresa: c.cola.length - deCoordinacion })}>
            {c.fallidas.length > 0 && (
              <div className="cd-cola__aviso">
                <Aviso tono="peligro" titulo={t('No pudimos cargar: {{fuentes}}', { fuentes: c.fallidas.map(f => t(f)).join(', ') })}
                  accion={<Boton tamano="sm" variante="secundario" onClick={c.recargarFallidas}>Reintentar</Boton>}>
                  El resto de la cola sí está al día.
                </Aviso>
              </div>
            )}
            <Tabla etiqueta="Cola de trabajo de coordinación" columnas={columnas} filas={c.cola} cargando={c.cargando}
              onFila={(i) => setAbierta(abierta === i.id ? null : i.id)} expandida={abierta}
              renderExpansion={(i) => (
                <div className="cd-detalle">
                  <p className="cd-detalle__quien">{t(i.actua === 'empresa' ? 'Se resuelve en {{donde}}, como respaldo de la empresa.' : 'Se resuelve en {{donde}}.', { donde: t(i.donde) })}</p>
                  <Link to={i.a} className="ui-boton ui-boton--primario ui-boton--md cd-detalle__accion">
                    <span>{t(i.accion)}</span><ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              )}
              vacio={c.fallidas.length
                ? { titulo: 'No pudimos cargar la cola', texto: 'Reintenta desde el aviso de arriba.' }
                : { titulo: 'Todo al día', texto: 'No hay solicitudes, planes ni convenios esperando a coordinación.' }} />
          </Panel>

          <Panel className="cd-riesgo" titulo="Estudiantes en riesgo"
            descripcion="Según horas aprobadas, plan e informes."
            acciones={<Link to="/coordinador/reportes" className="ds-enlace">{t('Ver reportes')} <ArrowRight size={16} aria-hidden="true" /></Link>}>
            {c.errorRiesgo ? <EstadoError onReintentar={c.recargarRiesgo} /> : c.cargandoRiesgo ? (
              <div className="cd-cargando" aria-label={t('Cargando estudiantes en riesgo')} />
            ) : c.riesgo.length === 0 ? (
              <EstadoVacio titulo="Nadie en riesgo">Las prácticas en curso van al ritmo esperado.</EstadoVacio>
            ) : (
              <ul className="cd-riesgo__lista">
                {c.riesgo.slice(0, 5).map(e => (
                  <li key={e.solicitudId ?? e.id}>
                    <div className="cd-riesgo__cabecera">
                      <Avatar nombre={e.nombre} tamano="sm" />
                      <span className="cd-riesgo__nombre">{e.nombre}<span className="cd-riesgo__empresa">{e.empresa}</span></span>
                      {e.nivel === 'ALTO' && <span className="cd-riesgo__nivel"><CircleAlert size={14} aria-hidden="true" /> {t('Alto')}</span>}
                    </div>
                    <Progreso valor={e.horasAcumuladas} total={e.horasRequeridas} compacto etiqueta={t('Horas aprobadas de {{nombre}}', { nombre: e.nombre })} />
                    <ul className="cd-riesgo__motivos">{(e.motivos || []).map(m => <li key={m}>{m}</li>)}</ul>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        {c.kpis && (
          <dl className="cd-cifras" aria-label={t('Cifras de la institución')}>
            <div><dt>{t('Prácticas en curso')}</dt><dd>{c.kpis.enCurso ?? 0}</dd></div>
            <div><dt>{t('Finalizadas')}</dt><dd>{c.kpis.finalizadas ?? 0}</dd></div>
            <div><dt>{t('Solicitudes en total')}</dt><dd>{c.kpis.total ?? 0}</dd></div>
            <div><dt>{t('Convenios')}</dt><dd>{c.kpis.convenios ?? 0}</dd></div>
            <div><dt>{t('Empresas')}</dt><dd>{c.cargandoEmpresas ? '—' : c.empresas.length}</dd></div>
          </dl>
        )}

        <Empresas empresas={c.empresas} cargando={c.cargandoEmpresas} error={c.errorEmpresas} onReintentar={c.recargarEmpresas} />
      </div>
    </MainLayout>
  )
}

export default CoordinadorDashboard
