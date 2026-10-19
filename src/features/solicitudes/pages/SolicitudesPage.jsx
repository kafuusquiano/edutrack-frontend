// Solicitudes de práctica: el estudiante las crea y sigue; coordinación aprueba, rechaza o cancela;
// la empresa gestiona sus practicantes en Practicantes. El detalle se abre en la propia fila.
import { ChevronDown, Plus } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import { Avatar, Boton, Dialogo, EncabezadoPagina, Estado, Filtros, FranjasPartes, Panel, Tabla } from '../../../shared/ui'
import FormularioSolicitud from '../components/FormularioSolicitud'
import DetalleSolicitud from '../components/DetalleSolicitud'
import { formatDate } from '../../../shared/utils/formatDate'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { ROLES } from '../../../config/constants'
import { ESTADOS_SOLICITUD_EN_ORDEN, ETIQUETA_ESTADO_SOLICITUD, TONO_ESTADO_SOLICITUD } from '../../../config/etiquetas'
import useSolicitudes, { parteQueActuaSolicitud } from '../hooks/useSolicitudes'
import './SolicitudesPage.css'
import { t } from '../../../shared/i18n'

const SolicitudesPage = () => {
  const { user } = useAuthContext()
  const s = useSolicitudes()
  const esEstudiante = user?.rol === ROLES.ESTUDIANTE
  // Coordinador y administrador de institución aprueban, rechazan y cancelan
  const esCoordinacion = user?.rol === ROLES.COORDINADOR || user?.rol === ROLES.ADMIN_INSTITUCION
  const abierta = s.detalle?.id
  const alternar = (fila) => s.setDetalle(abierta === fila.id ? null : fila)

  const columnas = [
    ...(!esEstudiante ? [{
      clave: 'estudiante', etiqueta: 'Estudiante', principal: true,
      render: r => <span className="sp-persona"><Avatar nombre={r.estudiante?.nombre} tamano="sm" />{r.estudiante?.nombre || '—'}</span>,
    }] : []),
    { clave: 'empresa', etiqueta: 'Empresa', principal: esEstudiante, render: r => r.empresa?.nombre || '—' },
    { clave: 'fechaInicio', etiqueta: 'Inicio', render: r => formatDate(r.fechaInicio) },
    { clave: 'fechaFin', etiqueta: 'Fin', render: r => formatDate(r.fechaFin) },
    { clave: 'estado', etiqueta: 'Estado', render: r => <Estado icono tono={TONO_ESTADO_SOLICITUD[r.estado]}>{ETIQUETA_ESTADO_SOLICITUD[r.estado] || r.estado}</Estado> },
    { clave: 'actua', etiqueta: 'Te toca', render: r => <FranjasPartes actua={parteQueActuaSolicitud(r)} /> },
    {
      clave: 'acciones', etiqueta: 'Detalle', alinear: 'fin',
      render: r => (
        <Boton tamano="sm" variante="fantasma" icono={ChevronDown} className={`sp-abrir${abierta === r.id ? ' es-abierto' : ''}`}
          aria-expanded={abierta === r.id} onClick={(e) => { e.stopPropagation(); alternar(r) }}>
          {abierta === r.id ? 'Cerrar' : 'Ver detalle'}
        </Boton>
      ),
    },
  ]

  const opcionesFiltro = [
    { valor: 'TODOS', etiqueta: 'Todas', conteo: s.cargando ? undefined : s.solicitudes.length },
    ...ESTADOS_SOLICITUD_EN_ORDEN.map(e => ({ valor: e, etiqueta: ETIQUETA_ESTADO_SOLICITUD[e], conteo: s.cargando ? undefined : (s.conteoEstados[e] ?? 0) })),
  ]

  return (
    <MainLayout title="Solicitudes de práctica">
      <div className="sp">
        <EncabezadoPagina
          titulo="Solicitudes"
          descripcion={esEstudiante ? 'Tus solicitudes de práctica y en qué estado está cada una.'
            : 'Solicitudes de práctica de tus estudiantes. La franja encendida es la parte que debe actuar.'}
          acciones={esEstudiante && <Boton icono={Plus} onClick={() => s.setModalNueva(true)}>Nueva solicitud</Boton>}
        />

        <Panel relleno={false}>
          <div className="sp-filtros">
            <Filtros etiqueta="Filtrar por estado" valor={s.filtroEstado} onCambiar={s.setFiltroEstado} opciones={opcionesFiltro}
              busqueda={s.busqueda} onBuscar={s.setBusqueda}
              placeholderBusqueda={esEstudiante ? 'Buscar empresa' : 'Buscar empresa o estudiante'} />
            {s.hayFiltros && !s.cargando && (
              <p className="sp-resultado">
                {t('{{count}} resultados', { count: s.filtradas.length })}
                <Boton tamano="sm" variante="fantasma" onClick={s.limpiarFiltros}>Limpiar filtros</Boton>
              </p>
            )}
          </div>
          <Tabla etiqueta="Solicitudes de práctica" columnas={columnas} filas={s.filtradas}
            cargando={s.cargando} error={s.errorCarga} onReintentar={s.recargar}
            onFila={alternar} expandida={abierta}
            renderExpansion={(f) => (
              <DetalleSolicitud solicitud={f} esEstudiante={esEstudiante} esCoordinacion={esCoordinacion}
                cambiarEstado={s.cambiarEstado} cambiando={s.cambiando} />
            )}
            vacio={s.hayFiltros
              ? { titulo: 'Ninguna solicitud coincide', texto: 'Prueba con otro estado o borra la búsqueda.' }
              : esEstudiante
                ? { titulo: 'Aún no tienes solicitudes', texto: 'Crea tu primera solicitud con «Nueva solicitud».' }
                : { titulo: 'Aún no hay solicitudes', texto: 'Aquí aparecerán las solicitudes de los estudiantes.' }} />
        </Panel>
      </div>

      <Dialogo abierto={s.modalNueva} onCerrar={() => s.setModalNueva(false)} titulo="Nueva solicitud de práctica"
        descripcion="Elige la empresa con convenio vigente y el periodo. Coordinación la revisará.">
        <FormularioSolicitud convenios={s.convenios} onSuccess={() => { s.setModalNueva(false); s.recargar() }} />
      </Dialogo>
    </MainLayout>
  )
}

export default SolicitudesPage
