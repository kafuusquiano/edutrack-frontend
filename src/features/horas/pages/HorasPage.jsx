// src/features/horas/pages/HorasPage.jsx
// Mis horas (estudiante): avance aprobado, registros con su estado y el formulario de registro.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock, Pencil, Plus, Trash2, Star } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import {
  Aviso, Boton, Campo, Confeti, Dialogo, EncabezadoPagina, Estado, EstadoError, EstadoVacio, Filtros, FranjasPartes,
  ModalConfirmacion, Panel, Progreso, Tabla,
} from '../../../shared/ui'
import { formatDate } from '../../../shared/utils/formatDate'
import { ETIQUETA_ESTADO_HORAS, ETIQUETA_ESTADO_SOLICITUD, TONO_ESTADO_HORAS } from '../../../config/etiquetas'
import useHoras, { MAX_HORAS_DIA } from '../hooks/useHoras'
import { estadoRegistro, hoyLocal, parteQueActuaRegistro } from '../utils/horas'
import './HorasPage.css'
import { t } from '../../../shared/i18n'

const HorasPage = () => {
  const h = useHoras()
  const [porEliminar, setPorEliminar] = useState(null)
  const [filtro, setFiltro] = useState('TODOS')
  const practica = h.solicitudActiva
  // Práctica aprobada que aún no empieza: no hay días válidos (las horas se registran desde el inicio hasta hoy)
  const aunNoEmpieza = Boolean(practica?.fechaInicio && practica.fechaInicio > hoyLocal())
  const puedeRegistrar = h.estaActiva && !aunNoEmpieza
  // Último día que se puede elegir: hoy, o el fin de la práctica si ya pasó
  const maxFecha = practica?.fechaFin && practica.fechaFin < hoyLocal() ? practica.fechaFin : hoyLocal()
  // Mientras llega el total de la práctica elegida no se muestran las cifras de la anterior
  const totalListo = !h.cargandoTotal && !h.errorTotal
  const promedio = h.diasRegistrados > 0 ? (h.total / h.diasRegistrados).toFixed(1) : '0'

  const conteo = h.registros.reduce((acc, r) => { const e = estadoRegistro(r); acc[e] = (acc[e] || 0) + 1; return acc }, {})
  const filas = filtro === 'TODOS' ? h.registros : h.registros.filter(r => estadoRegistro(r) === filtro)
  const editable = (r) => h.estaActiva && estadoRegistro(r) !== 'APROBADO'
  const hayAcciones = filas.some(editable)
  const alguienActua = filas.some(r => parteQueActuaRegistro(r))

  const columnas = [
    { clave: 'fecha', etiqueta: 'Fecha', principal: true, render: r => formatDate(r.fecha) },
    { clave: 'horas', etiqueta: 'Horas', alinear: 'fin', render: r => `${r.horas} h` },
    { clave: 'descripcion', etiqueta: 'Actividades', render: r => <span className="hp-desc">{r.descripcion || '—'}</span> },
    {
      clave: 'estado', etiqueta: 'Estado',
      render: r => {
        const estado = estadoRegistro(r)
        return (
          <div className="hp-estado">
            <Estado icono tono={TONO_ESTADO_HORAS[estado]}>{ETIQUETA_ESTADO_HORAS[estado]}</Estado>
            {estado === 'RECHAZADO' && r.comentarioRevision && <span className="hp-estado__nota">{t('Motivo: {{motivo}}', { motivo: r.comentarioRevision })}</span>}
            {estado === 'APROBADO' && r.revisadoPor && <span className="hp-estado__nota">{t('por {{quien}}', { quien: r.revisadoPor })}</span>}
          </div>
        )
      },
    },
    ...(alguienActua ? [{ clave: 'actua', etiqueta: 'Te toca', render: r => <FranjasPartes actua={parteQueActuaRegistro(r)} /> }] : []),
    ...(hayAcciones ? [{
      clave: 'acciones', etiqueta: 'Acciones', alinear: 'fin',
      render: r => editable(r) ? (
        <div className="hp-acciones">
          <Boton tamano="sm" variante="secundario" icono={Pencil} onClick={() => h.abrirEdicion(r)}>
            {estadoRegistro(r) === 'RECHAZADO' ? 'Corregir' : 'Editar'}
          </Boton>
          <Boton tamano="sm" variante="fantasma" icono={Trash2} aria-label={t('Eliminar el registro del {{fecha}}', { fecha: formatDate(r.fecha) })}
            onClick={() => setPorEliminar(r)} />
        </div>
      ) : null,
    }] : []),
  ]

  /** Cifra que filtra el historial al pulsarla (función, no componente: así el botón no se vuelve a montar y conserva el foco) */
  const cifra = (estado, rotulo, valor) => (
    <button key={estado} type="button" className={`hp-cifra${filtro === estado ? ' es-activa' : ''}`} aria-pressed={filtro === estado}
      onClick={() => setFiltro(filtro === estado ? 'TODOS' : estado)}>
      <span className="hp-cifra__rotulo">{t(rotulo)}</span><span className="hp-cifra__valor">{valor}</span>
    </button>
  )

  let contenido
  if (h.cargandoSolicitudes) {
    contenido = <Panel><div className="hp-cargando" aria-label={t('Cargando tu práctica')} /></Panel>
  } else if (h.errorSolicitudes) {
    contenido = <Panel><EstadoError onReintentar={h.recargarSolicitudes}>{h.errorSolicitudes}</EstadoError></Panel>
  } else if (!practica) {
    contenido = (
      <Panel>
        <EstadoVacio icono={Clock} titulo="Aún no tienes una práctica activa"
          accion={<Link to="/estudiante/solicitudes" className="ds-enlace">{t('Ver mis solicitudes')}</Link>}>
          Cuando tu práctica esté aprobada podrás registrar tus horas aquí.
        </EstadoVacio>
      </Panel>
    )
  } else {
    contenido = (
      <>
        {h.errorTotal && <Panel><EstadoError titulo="No pudimos cargar tus horas" onReintentar={h.recargarTotal}>{h.errorTotal}</EstadoError></Panel>}
        {h.cargandoTotal && <Panel><div className="hp-cargando" aria-label={t('Cargando tus horas')} /></Panel>}

        {h.estaActiva && aunNoEmpieza && (
          <Aviso tono="info" titulo={t('Tu práctica empieza el {{fecha}}', { fecha: formatDate(practica.fechaInicio) })}>
            Podrás registrar horas desde ese día. Mientras tanto, prepara tu plan de prácticas en Seguimiento.
          </Aviso>
        )}

        {totalListo && h.completada && (
          <Aviso tono="ok" titulo={practica.estado === 'FINALIZADA' ? 'Práctica completada' : t('Tienes las {{horas}} horas aprobadas', { horas: h.horasRequeridas })}
            accion={<Link to="/estudiante/evaluaciones" className="ds-enlace"><Star size={16} aria-hidden="true" /> {t('Ir a evaluaciones')}</Link>}>
            {practica.estado === 'FINALIZADA'
              ? t('Evalúa tu experiencia en {{empresa}}.', { empresa: practica.empresa?.nombre })
              : t('{{empresa}} ya puede finalizar tu práctica; después podrás evaluarla y descargar tu constancia.', { empresa: practica.empresa?.nombre })}
          </Aviso>
        )}

        {totalListo && <Panel className="hp-avance" titulo={practica.empresa?.nombre}
          descripcion={`${formatDate(practica.fechaInicio)} — ${formatDate(practica.fechaFin)}`}>
          <Progreso valor={h.total} total={h.horasRequeridas} etiqueta="Horas aprobadas de la práctica" />
          <div className="hp-cifras" role="group" aria-label={t('Filtrar el historial')}>
            {cifra('APROBADO', 'Aprobadas', `${h.total} h`)}
            {cifra('PENDIENTE', 'Por aprobar', `${h.pendientes} h`)}
            <div className="hp-cifra hp-cifra--fija"><span className="hp-cifra__rotulo">{t('Te faltan')}</span><span className="hp-cifra__valor">{h.restantes} h</span></div>
            <div className="hp-cifra hp-cifra--fija"><span className="hp-cifra__rotulo">{t('Promedio por día')}</span><span className="hp-cifra__valor">{promedio} h</span></div>
          </div>
        </Panel>}

        <Panel relleno={false} className="hp-historial" titulo="Historial de registros"
          descripcion={h.registros.length ? t('{{count}} registros', { count: h.registros.length }) : undefined}>
          {h.registros.length > 0 && (
            <div className="hp-filtros">
              <Filtros etiqueta="Filtrar registros por estado" valor={filtro} onCambiar={setFiltro}
                opciones={[{ valor: 'TODOS', etiqueta: 'Todos', conteo: h.registros.length },
                  ...['PENDIENTE', 'APROBADO', 'RECHAZADO'].map(e => ({ valor: e, etiqueta: ETIQUETA_ESTADO_HORAS[e], conteo: conteo[e] || 0 }))]} />
            </div>
          )}
          <Tabla etiqueta="Historial de registros de horas" columnas={columnas} filas={filas}
            cargando={h.cargandoRegistros} error={h.errorRegistros} onReintentar={h.recargarRegistros}
            vacio={filtro !== 'TODOS'
              ? { titulo: t({ PENDIENTE: 'No tienes registros pendientes', APROBADO: 'No tienes registros aprobados', RECHAZADO: 'No tienes registros rechazados' }[filtro]), accion: <Boton variante="fantasma" onClick={() => setFiltro('TODOS')}>Ver todos</Boton> }
              : { titulo: 'Aún no has registrado horas', texto: puedeRegistrar ? 'Usa «Registrar horas» al terminar cada jornada.' : undefined }} />
        </Panel>
      </>
    )
  }

  return (
    <MainLayout title="Mis horas">
      <Confeti activo={h.celebrating} />
      <div className="hp">
        <EncabezadoPagina
          titulo="Mis horas"
          descripcion="Registra lo que haces cada día. Solo cuentan las horas que aprueba tu empresa o supervisor."
          acciones={puedeRegistrar && totalListo && !h.completada && <Boton icono={Plus} onClick={h.abrirNuevo}>Registrar horas</Boton>}
        />

        {h.todasSolicitudes.length > 1 && (
          <Filtros etiqueta="Práctica" valor={h.selectedId ?? practica?.id} onCambiar={(id) => { h.setSelectedId(id); setFiltro('TODOS') }}
            opciones={h.todasSolicitudes.map(s => ({
              valor: s.id, etiqueta: `${s.empresa?.nombre || '—'} · ${ETIQUETA_ESTADO_SOLICITUD[s.estado] || s.estado}`,
            }))} />
        )}

        {contenido}
      </div>

      <Dialogo abierto={h.modalOpen} onCerrar={h.cerrarFormulario}
        titulo={h.editandoId ? 'Corregir registro' : 'Registrar horas'}
        descripcion={t('Quedan pendientes hasta que tu empresa o supervisor las aprueben. Máximo {{max}} horas por día.', { max: MAX_HORAS_DIA })}
        pie={<>
          <Boton variante="secundario" onClick={h.cerrarFormulario}>Cancelar</Boton>
          <Boton type="submit" form="hp-formulario" cargando={h.guardando}>{h.editandoId ? 'Enviar corrección' : 'Guardar registro'}</Boton>
        </>}>
        <form id="hp-formulario" className="hp-form" onSubmit={h.guardar}>
          <div className="hp-form__fila">
            <Campo etiqueta="Fecha" type="date" name="fecha" value={h.form.fecha} onChange={h.onChange} requerido
              min={practica?.fechaInicio} max={maxFecha} />
            <Campo etiqueta="Horas" type="number" name="horas" value={h.form.horas} onChange={h.onChange} requerido
              placeholder="Ej.: 8" min="1" max={MAX_HORAS_DIA} inputMode="numeric" />
          </div>
          <Campo como="textarea" etiqueta="Actividades" name="descripcion" value={h.form.descripcion} onChange={h.onChange}
            requerido rows={4} placeholder="¿Qué hiciste en esta jornada?" ayuda="Tu supervisor lo lee al aprobar." />
        </form>
      </Dialogo>

      <ModalConfirmacion abierto={!!porEliminar} onCerrar={() => setPorEliminar(null)} peligro
        titulo="Eliminar registro de horas"
        mensaje={porEliminar ? t('Se eliminará el registro del {{fecha}} ({{horas}} h).', { fecha: formatDate(porEliminar.fecha), horas: porEliminar.horas }) : ''}
        textoConfirmar="Eliminar"
        onConfirmar={async () => { await h.eliminar(porEliminar); setPorEliminar(null) }} />
    </MainLayout>
  )
}

export default HorasPage
