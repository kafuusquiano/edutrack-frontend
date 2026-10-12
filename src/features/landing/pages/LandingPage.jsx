// src/features/landing/pages/LandingPage.jsx
// Portada pública. Dirección «Fotocheck institucional»: las tres partes de una práctica (institución, empresa,
// estudiante) como franjas de credencial. Sin carrusel: un solo mensaje fijo y fotos reales del proyecto.
import { Link } from 'react-router-dom'
import {
  ArrowRight, BadgeCheck, Bot, CalendarClock, ClipboardCheck, FileCheck2, FileSearch, Handshake, MessagesSquare,
  QrCode, ShieldCheck, Timer,
} from 'lucide-react'
import PaginaPublica from '../components/publico/PaginaPublica'
import fotoPortada from '../../../assets/images/banners/banner1.webp'
import fotoEstudiante from '../../../assets/images/banners/banner4.webp'
import fotoEmpresa from '../../../assets/images/banners/banner6.webp'
import fotoInstitucion from '../../../assets/images/banners/banner7.webp'
import fotoConstancia from '../../../assets/images/banners/banner5.webp'
import './LandingPage.css'

const PARTES = [
  {
    clave: 'institucion', inicial: 'I', nombre: 'Institución', foto: fotoInstitucion,
    lema: 'Aprueba, acompaña y certifica.',
    puntos: [
      'Aprueba solicitudes y administra convenios con alertas de vencimiento',
      'Sigue cada práctica: horas, plan, bitácora y documentos',
      'Detecta estudiantes en riesgo y el motivo',
      'Emite y anula constancias verificables',
      'Reportes por carrera y por empresa, exportables a Excel',
    ],
  },
  {
    clave: 'empresa', inicial: 'E', nombre: 'Empresa', foto: fotoEmpresa,
    lema: 'Recibe, supervisa y evalúa.',
    puntos: [
      'Publica ofertas y revisa postulantes con su CV',
      'Invita supervisores y asígnales practicantes',
      'Aprueba horas, planes e informes semanales',
      'Evalúa el desempeño al cierre de la práctica',
    ],
  },
  {
    clave: 'estudiante', inicial: 'A', nombre: 'Estudiante', foto: fotoEstudiante,
    lema: 'Registra, entrega y avanza.',
    puntos: [
      'Postula a ofertas de tu carrera con tu CV',
      'Registra horas y ve tu avance con las horas aprobadas',
      'Presenta tu plan y la bitácora semanal',
      'Conversa con tu empresa y tu coordinación desde el chat',
      'Descarga tu constancia verificable al terminar',
    ],
  },
]

// actua: la parte que mueve el proceso en ese paso (la franja encendida)
const PASOS = [
  { n: '01', actua: 'estudiante',  titulo: 'Crea tu cuenta', texto: 'Estudiantes y empresas se registran con el código de su institución. Coordinación y supervisores entran por invitación.' },
  { n: '02', actua: 'institucion', titulo: 'Postula y aprueba', texto: 'La empresa publica ofertas y el estudiante postula o envía su solicitud. La coordinación la aprueba con el convenio vigente.' },
  { n: '03', actua: 'estudiante',  titulo: 'Plan y horas', texto: 'El estudiante presenta su plan de prácticas y registra sus horas.' },
  { n: '04', actua: 'empresa',     titulo: 'Seguimiento semanal', texto: 'El supervisor revisa horas e informes semanales. Chat, avisos y documentos quedan en la misma práctica.' },
  { n: '05', actua: 'institucion', titulo: 'Evaluación y constancia', texto: 'La empresa evalúa al practicante y la coordinación emite la constancia con código QR.' },
]

const FUNCIONES = [
  { Icono: FileSearch,      titulo: 'Solicitudes y ofertas',  texto: 'Las empresas publican ofertas por carrera; los estudiantes postulan con su CV y cada cambio de estado llega como notificación.' },
  { Icono: Timer,           titulo: 'Horas validadas',        texto: 'El supervisor aprueba o rechaza cada registro con motivo. El avance solo cuenta las horas aprobadas.' },
  { Icono: ClipboardCheck,  titulo: 'Plan y bitácora',        texto: 'Plan de actividades aprobado al inicio e informes semanales revisados por la empresa.' },
  { Icono: MessagesSquare,  titulo: 'Chat y avisos',          texto: 'Conversación en tiempo real por práctica, con adjuntos y pedidos de documentos. Avisos y tareas con fecha.' },
  { Icono: Handshake,       titulo: 'Convenios',              texto: 'Sin convenio vigente no hay solicitudes ni ofertas. Alertas antes de que venzan.' },
  { Icono: ShieldCheck,     titulo: 'Riesgo y reportes',      texto: 'Estudiantes en riesgo con su motivo, indicadores por carrera y por empresa, y exportación a Excel.' },
  { Icono: CalendarClock,   titulo: 'Calendario',             texto: 'Fechas límite, inicios y fines de práctica, informes y convenios en un mismo calendario.' },
  { Icono: Bot,             titulo: 'EduBot',                 texto: 'Asistente con IA para estudiantes: consulta horas, solicitudes y documentos, y registra horas conversando.' },
]

const Franjas = ({ actua }) => (
  <span className="lp-franjas" role="img" aria-label={`Actúa: ${PARTES.find(p => p.clave === actua)?.nombre}`}>
    {PARTES.map(p => <span key={p.clave} className={`lp-franjas__parte lp-franjas__parte--${p.clave}${p.clave === actua ? ' es-activa' : ''}`}>{p.inicial}</span>)}
  </span>
)

const LandingPage = () => (
  <PaginaPublica className="lp">
    {/* ── Portada ── */}
    <section className="lp-portada" aria-labelledby="lp-titulo">
      <img src={fotoPortada} alt="" className="lp-portada__foto" fetchpriority="high" width="2143" height="734" />
      <div className="pub-contenedor lp-portada__contenido">
        <p className="lp-rotulo lp-rotulo--claro">Prácticas preprofesionales · Perú</p>
        <h1 id="lp-titulo" className="lp-portada__titulo">Cada práctica, con sus tres partes en el mismo registro.</h1>
        <p className="lp-portada__texto">
          La institución aprueba y certifica, la empresa supervisa y el estudiante avanza. EduTrack lleva la solicitud,
          las horas, la bitácora y la constancia verificable en un solo lugar.
        </p>
        <div className="lp-portada__acciones">
          <Link to="/register" className="pub-boton pub-boton--primario">Crear cuenta <ArrowRight size={18} aria-hidden="true" /></Link>
          <a href="#como-funciona" className="pub-boton pub-boton--borde-claro">Ver cómo funciona</a>
        </div>
        <ul className="lp-portada__partes" aria-label="Las tres partes de una práctica">
          {PARTES.map(p => (
            <li key={p.clave} className={`lp-portada__parte lp-portada__parte--${p.clave}`}>
              <span className="lp-portada__inicial" aria-hidden="true">{p.inicial}</span>{p.nombre}
            </li>
          ))}
        </ul>
      </div>
    </section>

    {/* ── Cómo funciona ── */}
    <section className="lp-seccion" id="como-funciona" aria-labelledby="lp-pasos">
      <div className="pub-contenedor">
        <header className="lp-cabecera">
          <p className="lp-rotulo">Cómo funciona</p>
          <h2 id="lp-pasos" className="lp-titulo">De la solicitud a la constancia, en cinco pasos.</h2>
          <p className="lp-texto">La franja encendida indica qué parte mueve el proceso en cada paso.</p>
        </header>
        <ol className="lp-pasos">
          {PASOS.map(p => (
            <li key={p.n} className="lp-paso">
              <div className="lp-paso__cabecera">
                <span className="lp-paso__numero" aria-hidden="true">{p.n}</span>
                <Franjas actua={p.actua} />
              </div>
              <h3 className="lp-paso__titulo">{p.titulo}</h3>
              <p className="lp-paso__texto">{p.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>

    {/* ── Las tres partes ── */}
    <section className="lp-seccion lp-seccion--tenue" id="partes" aria-labelledby="lp-partes">
      <div className="pub-contenedor">
        <header className="lp-cabecera">
          <p className="lp-rotulo">Para cada parte</p>
          <h2 id="lp-partes" className="lp-titulo">Cada parte ve lo suyo y actúa cuando le toca.</h2>
        </header>
        <ul className="lp-partes">
          {PARTES.map(p => (
            <li key={p.clave} className={`lp-parte lp-parte--${p.clave}`}>
              <div className="lp-parte__franja"><span className="lp-parte__inicial" aria-hidden="true">{p.inicial}</span>{p.nombre}</div>
              <img src={p.foto} alt="" className="lp-parte__foto" loading="lazy" width="640" height="200" />
              <div className="lp-parte__cuerpo">
                <h3 className="lp-parte__lema">{p.lema}</h3>
                <ul className="lp-parte__puntos">{p.puntos.map(t => <li key={t}>{t}</li>)}</ul>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>

    {/* ── Funcionalidades ── */}
    <section className="lp-seccion" id="funcionalidades" aria-labelledby="lp-funciones">
      <div className="pub-contenedor">
        <header className="lp-cabecera">
          <p className="lp-rotulo">Funcionalidades</p>
          <h2 id="lp-funciones" className="lp-titulo">Todo el ciclo de prácticas en un solo sistema.</h2>
        </header>
        <ul className="lp-funciones">
          {FUNCIONES.map(({ Icono, titulo, texto }) => (
            <li key={titulo} className="lp-funcion">
              <Icono size={22} aria-hidden="true" className="lp-funcion__icono" />
              <h3 className="lp-funcion__titulo">{titulo}</h3>
              <p className="lp-funcion__texto">{texto}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>

    {/* ── Constancia verificable ── */}
    <section className="lp-constancia" aria-labelledby="lp-constancia">
      <img src={fotoConstancia} alt="" className="lp-constancia__foto" loading="lazy" width="2241" height="702" />
      <div className="pub-contenedor lp-constancia__contenido">
        <div className="lp-constancia__ficha">
          <p className="lp-rotulo">Constancia verificable</p>
          <h2 id="lp-constancia" className="lp-titulo">Una constancia que cualquiera puede comprobar.</h2>
          <p className="lp-texto">
            Al cerrar la práctica, la coordinación emite una constancia en PDF con código QR. Un empleador u otra
            universidad la verifican en línea, sin llamar a nadie.
          </p>
          <ul className="lp-constancia__datos">
            <li><QrCode size={18} aria-hidden="true" /> Código QR y código de verificación</li>
            <li><BadgeCheck size={18} aria-hidden="true" /> Horas validadas por la empresa</li>
            <li><FileCheck2 size={18} aria-hidden="true" /> Se puede anular si hay un error</li>
          </ul>
          <Link to="/verificar" className="pub-boton pub-boton--secundario">Verificar una constancia <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
      </div>
    </section>

    {/* ── Llamado final ── */}
    <section className="lp-final" aria-labelledby="lp-final">
      <div className="pub-contenedor lp-final__contenido">
        <h2 id="lp-final" className="lp-final__titulo">Empieza con el código de tu institución.</h2>
        <p className="lp-final__texto">Pídelo a tu coordinación de prácticas. Con él creas tu cuenta de estudiante o de empresa.</p>
        <div className="lp-portada__acciones">
          <Link to="/register" className="pub-boton pub-boton--claro">Crear cuenta</Link>
          <Link to="/login" className="pub-boton pub-boton--borde-claro">Ya tengo cuenta</Link>
        </div>
      </div>
    </section>
  </PaginaPublica>
)

export default LandingPage
