// Galería viva del sistema de diseño: cada pieza de src/shared/ui con sus estados, con datos de ejemplo.
import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Check, Download, FilePlus2, Plus, Send } from 'lucide-react'
import '../src/shared/styles/fuentes.css'
import {
  Boton, Campo, Tabla, Panel, EncabezadoPagina, Dialogo, ModalConfirmacion, Aviso, EstadoVacio, EstadoError,
  Estado, Contador, Avatar, Pestanas, Filtros, FranjasPartes, BandaRol, Progreso,
} from '../src/shared/ui'
import { ETIQUETA_ESTADO_SOLICITUD } from '../src/config/etiquetas'
import simbolo from '../src/assets/images/marca/edutrack-simbolo-blanco.svg'
import './galeria.css'

const TONO = { PENDIENTE: 'pendiente', APROBADA: 'ok', EN_CURSO: 'info', RECHAZADA: 'peligro', FINALIZADA: 'neutro', CANCELADA: 'neutro' }

const PRACTICAS = [
  { id: 1, estudiante: 'Lucía Torres Vega', carrera: 'Ing. de Sistemas · 8.º ciclo', empresa: 'Tech Solutions SAC', falta: 'Plan de prácticas por aprobar', actua: 'institucion', horas: 120, inicio: '2026-08-04', estado: 'PENDIENTE', detalle: 'Plan enviado el 7 de octubre. Objetivos: apoyar el módulo de inventarios y documentar pruebas. Horario: lunes a viernes, de 9:00 a 13:00.' },
  { id: 2, estudiante: 'Carlos Mendoza Ríos', carrera: 'Administración · 9.º ciclo', empresa: 'Innovatek Peru SRL', falta: '3 registros de horas por validar', actua: 'empresa', horas: 212, inicio: '2026-06-04', estado: 'EN_CURSO', detalle: 'Registros del 30 de septiembre al 4 de octubre (12 h) esperan la validación del supervisor.' },
  { id: 3, estudiante: 'Ana García López', carrera: 'Ing. Industrial · 10.º ciclo', empresa: 'Tech Solutions SAC', falta: 'Bitácora de la semana 9 sin enviar', actua: 'estudiante', horas: 37, inicio: '2026-10-19', estado: 'EN_CURSO', detalle: 'La semana 9 venció el domingo 5 de octubre.' },
  { id: 4, estudiante: 'Diego Huamán Quispe', carrera: 'Contabilidad · 9.º ciclo', empresa: 'Innovatek Peru SRL', falta: 'Horas completas: emitir constancia', actua: 'institucion', horas: 460, inicio: '2026-03-14', estado: 'APROBADA', detalle: '460 h aprobadas y evaluación de la empresa registrada (4,6 / 5).' },
]

const ColaTeToca = () => {
  const [abierta, setAbierta] = useState(1)
  const [confirmar, setConfirmar] = useState(false)
  return (
    <div className="g-app">
      <div className="g-app__barra">
        <img src={simbolo} alt="" width="24" height="24" /><b>EduTrack</b><span className="g-app__inst">Institución Demo</span>
        <span className="g-app__yo"><BandaRol rol="COORDINADOR">Coordinación</BandaRol>María Salas</span>
      </div>
      <div className="g-app__cuerpo">
        <nav className="g-riel" aria-label="Menú de ejemplo">
          <span className="g-riel__grupo">Prácticas</span>
          <a className="es-activo" href="#cola">Te toca <Contador valor={7} /></a><a href="#cola">Solicitudes</a><a href="#cola">Seguimiento</a><a href="#cola">Convenios</a>
          <span className="g-riel__grupo">Comunicación</span>
          <a href="#cola">Mensajes <Contador valor={2} /></a><a href="#cola">Avisos</a>
          <span className="g-riel__grupo">Gestión</span>
          <a href="#cola">Reportes</a><a href="#cola">Ofertas</a><a href="#cola">Calendario</a>
        </nav>
        <main className="g-trabajo" id="cola">
          <EncabezadoPagina titulo="Te toca" descripcion="Lo que espera una acción de coordinación, y quién debe moverse en cada práctica." />
          <div className="g-resumen">
            <a href="#cola"><b>2</b> planes por aprobar</a><a href="#cola"><b>3</b> horas sin validar</a>
            <a href="#cola"><b>1</b> constancia por emitir</a><a href="#cola"><b>1</b> convenio vence en 16 días</a>
          </div>
          <ul className="g-cola">
            {PRACTICAS.map(p => (
              <li key={p.id} className={abierta === p.id ? 'es-abierta' : ''}>
                <button type="button" className="g-cola__fila" aria-expanded={abierta === p.id} onClick={() => setAbierta(abierta === p.id ? null : p.id)}>
                  <span className="g-cola__quien"><Avatar nombre={p.estudiante} /><span><b>{p.estudiante}</b><small>{p.carrera}</small></span></span>
                  <span className="g-cola__empresa">{p.empresa}</span>
                  <span className="g-cola__falta">{p.falta}</span>
                  <Progreso valor={p.horas} total={460} compacto />
                  <Estado tono={TONO[p.estado]}>{ETIQUETA_ESTADO_SOLICITUD[p.estado]}</Estado>
                  <FranjasPartes actua={p.actua} />
                </button>
                {abierta === p.id && (
                  <div className="g-cola__detalle">
                    <p>{p.detalle}</p>
                    {p.actua === 'institucion' && (
                      <div className="g-cola__acciones">
                        <Boton variante="secundario" onClick={() => setConfirmar(true)}>Observar</Boton>
                        <Boton icono={Check}>{p.horas >= 460 ? 'Emitir constancia' : 'Aprobar plan'}</Boton>
                      </div>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </main>
      </div>
      <ModalConfirmacion abierto={confirmar} onCerrar={() => setConfirmar(false)} onConfirmar={() => new Promise(r => setTimeout(() => { r(); setConfirmar(false) }, 900))}
        titulo="Observar el plan de prácticas" mensaje="Lucía Torres Vega verá tu observación y podrá corregir el plan."
        textoConfirmar="Enviar observación" pedirMotivo etiquetaMotivo="Observación" ayudaMotivo="Sé concreto: qué falta y qué debe cambiar." />
    </div>
  )
}

const Galeria = () => {
  const [pestana, setPestana] = useState('resumen')
  const [filtro, setFiltro] = useState('TODOS')
  const [busqueda, setBusqueda] = useState('')
  const [orden, setOrden] = useState({ clave: 'inicio', dir: 'asc' })
  const [dialogo, setDialogo] = useState(false)
  const [rechazo, setRechazo] = useState(false)

  const filas = PRACTICAS.filter(p => filtro === 'TODOS' || p.estado === filtro)
    .filter(p => p.empresa.toLowerCase().includes(busqueda.toLowerCase()))
    .sort((a, b) => (a[orden.clave] > b[orden.clave] ? 1 : -1) * (orden.dir === 'asc' ? 1 : -1))

  return (
    <div className="g">
      <header className="g-cabecera">
        <h1>Sistema de diseño de EduTrack</h1>
        <p>Componentes reales de <code>src/shared/ui</code> con sus estados. Datos de ejemplo. Dirección: Fotocheck institucional.</p>
      </header>

      <section className="g-seccion"><h2>Composición: la cola «Te toca»</h2><ColaTeToca /></section>

      <section className="g-seccion">
        <h2>Botones</h2>
        <div className="g-fila">
          <Boton icono={Plus}>Nueva solicitud</Boton>
          <Boton variante="secundario" icono={Download}>Exportar a Excel</Boton>
          <Boton variante="fantasma">Ver todas</Boton>
          <Boton variante="peligro" onClick={() => setRechazo(true)}>Rechazar práctica</Boton>
          <Boton cargando>Guardando</Boton>
          <Boton disabled>Sin permisos</Boton>
          <Boton tamano="sm" variante="secundario">Pequeño</Boton>
          <Boton variante="secundario" icono={Send} aria-label="Enviar" />
        </div>
      </section>

      <section className="g-seccion">
        <h2>Estados, contadores, franjas y avatares</h2>
        <div className="g-fila">
          {Object.keys(ETIQUETA_ESTADO_SOLICITUD).map(e => <Estado key={e} tono={TONO[e]}>{ETIQUETA_ESTADO_SOLICITUD[e]}</Estado>)}
        </div>
        <div className="g-fila">
          <FranjasPartes actua="institucion" /><FranjasPartes actua="empresa" /><FranjasPartes actua="estudiante" /><FranjasPartes />
          <span className="g-sobre-marino"><BandaRol rol="COORDINADOR">Coordinación</BandaRol><BandaRol rol="EMPRESA">Empresa</BandaRol><BandaRol rol="ESTUDIANTE">Estudiante</BandaRol></span>
          <Contador valor={3} /><Contador valor={128} />
          <Avatar nombre="Lucía Torres Vega" tamano="sm" /><Avatar nombre="Carlos Mendoza" /><Avatar nombre="Tech Solutions SAC" tamano="lg" />
        </div>
      </section>

      <section className="g-seccion">
        <h2>Pestañas, filtros y tabla</h2>
        <Panel relleno={false} titulo="Solicitudes" descripcion="Ordena por inicio o por empresa; en móvil cada fila se vuelve ficha."
          acciones={<Boton tamano="sm" variante="secundario" icono={Download}>Exportar</Boton>}>
          <div className="g-panel-cuerpo">
            <Pestanas etiqueta="Vistas" valor={pestana} onCambiar={setPestana}
              opciones={[{ valor: 'resumen', etiqueta: 'Resumen' }, { valor: 'solicitudes', etiqueta: 'Solicitudes', conteo: 4 }, { valor: 'empresas', etiqueta: 'Empresas' }, { valor: 'estudiantes', etiqueta: 'Estudiantes' }]} />
            <Filtros valor={filtro} onCambiar={setFiltro} busqueda={busqueda} onBuscar={setBusqueda} placeholderBusqueda="Buscar por empresa"
              opciones={[{ valor: 'TODOS', etiqueta: 'Todos', conteo: 4 }, ...['PENDIENTE', 'APROBADA', 'EN_CURSO'].map(e => ({ valor: e, etiqueta: ETIQUETA_ESTADO_SOLICITUD[e], conteo: PRACTICAS.filter(p => p.estado === e).length }))]} />
            <Tabla etiqueta="Solicitudes de práctica" orden={orden} onOrdenar={setOrden} filas={filas}
              vacio={{ titulo: 'Ninguna solicitud coincide', texto: 'Prueba con otro estado o borra la búsqueda.' }}
              columnas={[
                { clave: 'estudiante', etiqueta: 'Estudiante', principal: true, render: f => <span className="g-celda"><Avatar nombre={f.estudiante} tamano="sm" />{f.estudiante}</span> },
                { clave: 'empresa', etiqueta: 'Empresa', ordenable: true },
                { clave: 'inicio', etiqueta: 'Inicio', ordenable: true, render: f => f.inicio.split('-').reverse().join('/') },
                { clave: 'horas', etiqueta: 'Horas', alinear: 'fin', render: f => `${f.horas} / 460` },
                { clave: 'estado', etiqueta: 'Estado', render: f => <Estado tono={TONO[f.estado]}>{ETIQUETA_ESTADO_SOLICITUD[f.estado]}</Estado> },
                { clave: 'actua', etiqueta: 'Te toca', render: f => <FranjasPartes actua={f.actua} /> },
              ]} />
          </div>
        </Panel>
        <div className="g-dos">
          <Panel titulo="Cargando"><Tabla cargando filas={[]} columnas={[{ clave: 'a', etiqueta: 'Estudiante' }, { clave: 'b', etiqueta: 'Empresa' }, { clave: 'c', etiqueta: 'Estado' }]} /></Panel>
          <Panel titulo="Error"><Tabla error filas={[]} onReintentar={() => {}} columnas={[{ clave: 'a', etiqueta: 'Estudiante' }]} /></Panel>
        </div>
      </section>

      <section className="g-seccion">
        <h2>Formularios y diálogos</h2>
        <div className="g-dos">
          <Panel titulo="Registrar horas" descripcion="Máximo 12 horas por día, dentro del periodo de la práctica.">
            <div className="g-form">
              <Campo etiqueta="Fecha" type="date" defaultValue="2026-10-08" requerido />
              <Campo etiqueta="Horas" type="number" defaultValue="13" min={1} max={12} requerido error="El máximo es 12 horas por día." />
              <Campo etiqueta="Práctica" como="select" defaultValue="1"><option value="1">Tech Solutions SAC</option><option value="2">Innovatek Peru SRL</option></Campo>
              <Campo etiqueta="Qué hiciste" como="textarea" placeholder="Ej.: pruebas del módulo de inventarios" ayuda="Lo verá tu supervisor al validar." />
              <Campo etiqueta="Institución" defaultValue="Institución Demo" disabled />
              <div className="g-fila"><Boton icono={FilePlus2}>Registrar</Boton><Boton variante="secundario" onClick={() => setDialogo(true)}>Abrir diálogo</Boton></div>
            </div>
          </Panel>
          <div className="g-pila">
            <Aviso tono="pendiente" titulo="Tu convenio con Innovatek Peru SRL vence el 24/10/2026" accion={<Boton tamano="sm" variante="secundario">Renovar</Boton>}>Las prácticas nuevas con esa empresa quedarán bloqueadas al vencer.</Aviso>
            <Aviso tono="ok" titulo="Plan aprobado">Lucía Torres Vega ya puede registrar horas.</Aviso>
            <Aviso tono="peligro" titulo="No pudimos enviar la invitación a sup.navegador@test.com">Revisa que el correo esté bien escrito y reenvíala. Código: INC-20261009-7F3K</Aviso>
            <Aviso tono="info">La evaluación de la empresa se habilita al finalizar la práctica.</Aviso>
            <Panel><EstadoVacio titulo="Aún no tienes solicitudes" accion={<Boton icono={Plus}>Nueva solicitud</Boton>}>Postula a una oferta o registra la empresa donde harás tus prácticas.</EstadoVacio></Panel>
            <Panel><EstadoError onReintentar={() => {}} /></Panel>
          </div>
        </div>
      </section>

      <Dialogo abierto={dialogo} onCerrar={() => setDialogo(false)} titulo="Invitar supervisor"
        descripcion="Le enviaremos un correo para que active su cuenta en Tech Solutions SAC."
        pie={<><Boton variante="secundario" onClick={() => setDialogo(false)}>Cancelar</Boton><Boton icono={Send}>Enviar invitación</Boton></>}>
        <div className="g-form"><Campo etiqueta="Nombre" requerido /><Campo etiqueta="Correo" type="email" requerido /></div>
      </Dialogo>
      <ModalConfirmacion abierto={rechazo} onCerrar={() => setRechazo(false)} onConfirmar={() => setRechazo(false)} peligro
        titulo="Rechazar la práctica de Ana García López" mensaje="La estudiante verá el motivo en el detalle de su solicitud." textoConfirmar="Rechazar práctica" pedirMotivo />
    </div>
  )
}

createRoot(document.getElementById('raiz')).render(<StrictMode><Galeria /></StrictMode>)
