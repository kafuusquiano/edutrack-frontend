// src/features/landing/pages/LandingPage.jsx
// Portada pública con la estructura de vercel.com: titular grande de peso medio, la captura real del sistema en un marco
// que se desvanece en el fondo, y secciones dentro de un marco de líneas finas (una por cada parte, funcionalidades en
// celdas, cinco pasos, verificación y preguntas); el cierre va libre sobre el fondo. Sin tarjetas flotantes ni efectos al
// pasar el ratón; el azul solo en las acciones.
// Movimiento: aparición por opacidad al entrar en pantalla (useAparecer). Siempre en tema claro.
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, BarChart3, ChevronDown, ClipboardCheck, Clock3, FileCheck2, Handshake, MessagesSquare, SearchCheck } from 'lucide-react'
import PaginaPublica from '../components/publico/PaginaPublica'
import useAparecer from '../components/inicio/useAparecer'
import Captura from '../components/inicio/Captura'
import capturaEstudiante from '../../../assets/images/producto/estudiante.webp'
import capturaEmpresa from '../../../assets/images/producto/empresa.webp'
import capturaCoordinacion from '../../../assets/images/producto/coordinacion.webp'
import capturaSolicitudes from '../../../assets/images/producto/solicitudes.webp'
import './LandingPage.css'

const INICIAL = { institucion: 'I', empresa: 'E', estudiante: 'A' }
const NOMBRE = { institucion: 'Institución', empresa: 'Empresa', estudiante: 'Estudiante' }

const PARTES = [
  {
    clave: 'estudiante', rotulo: 'Estudiantes', captura: capturaEstudiante,
    titulo: 'Registra, entrega y avanza.',
    texto: 'Cada estudiante sabe en todo momento qué le toca: su avance cuenta solo las horas aprobadas.',
    funciones: ['Postula a ofertas de su carrera con su CV', 'Registra horas y ve su avance', 'Presenta su plan y la bitácora semanal', 'Descarga su constancia al terminar'],
    alt: 'Inicio del estudiante en EduTrack: su práctica, el siguiente paso y accesos rápidos',
  },
  {
    clave: 'empresa', rotulo: 'Empresas', captura: capturaEmpresa,
    titulo: 'Supervisa sin hojas de cálculo.',
    texto: 'La empresa y sus supervisores aprueban horas, planes e informes desde una sola bandeja.',
    funciones: ['Publica ofertas y revisa postulantes', 'Asigna supervisores a cada practicante', 'Aprueba horas e informes en bloque', 'Finaliza y evalúa el desempeño'],
    alt: 'Inicio de la empresa en EduTrack: pendientes, practicantes y convenios',
  },
  {
    clave: 'institucion', rotulo: 'Instituciones', captura: capturaCoordinacion,
    titulo: 'Ve cada práctica, con evidencia.',
    texto: 'La coordinación aprueba con convenio vigente y detecta a tiempo a quién le falta y por qué.',
    funciones: ['Aprueba solicitudes con convenio vigente', 'Sigue horas, plan y bitácora', 'Alertas de riesgo por carrera y empresa', 'Emite constancias verificables'],
    alt: 'Panel de coordinación en EduTrack: cola de trabajo, estudiantes en riesgo y empresas',
  },
]

const FUNCIONES = [
  { Icono: Clock3, titulo: 'Horas que valen', texto: 'El supervisor aprueba o rechaza cada jornada con motivo. El avance solo cuenta lo aprobado.' },
  { Icono: ClipboardCheck, titulo: 'Plan y bitácora', texto: 'Plan aprobado al inicio e informes semanales revisados por la empresa.' },
  { Icono: MessagesSquare, titulo: 'Chat y avisos', texto: 'Cada práctica tiene su conversación; los avisos llevan archivos y videos.' },
  { Icono: Handshake, titulo: 'Convenios al día', texto: 'Sin convenio vigente no hay prácticas. Alertas antes del vencimiento y renovación en un clic.' },
  { Icono: BarChart3, titulo: 'Riesgo y reportes', texto: 'Quién va atrasado y por qué, por carrera y por empresa.' },
  { Icono: FileCheck2, titulo: 'Constancia verificable', texto: 'Código y QR en cada constancia: un empleador la comprueba sin llamar a nadie.' },
]

// actua: la parte que mueve el proceso en ese paso
const PASOS = [
  { actua: 'estudiante', titulo: 'Crea tu cuenta', texto: 'Con el código de tu institución. Coordinación y supervisores entran por invitación.' },
  { actua: 'institucion', titulo: 'Postula y se aprueba', texto: 'El estudiante postula; la coordinación aprueba con el convenio vigente.' },
  { actua: 'estudiante', titulo: 'Plan y horas', texto: 'El estudiante presenta su plan y registra sus horas cada semana.' },
  { actua: 'empresa', titulo: 'Seguimiento', texto: 'El supervisor valida horas e informes; todo queda en la práctica.' },
  { actua: 'institucion', titulo: 'Constancia', texto: 'Al completar las horas se finaliza, se evalúa y se emite la constancia.' },
]

const PREGUNTAS = [
  ['¿Cómo empieza mi institución a usar EduTrack?',
    'EduTrack da de alta a tu institución y su administrador invita a la coordinación. Estudiantes y empresas se registran con el código de la institución; los supervisores entran por invitación de su empresa.'],
  ['¿Qué horas cuentan para la constancia?',
    'Solo las que aprueba la empresa o el supervisor. Si una se rechaza, el estudiante ve el motivo y puede corregirla.'],
  ['¿Cómo se comprueba que una constancia es real?',
    'Cada constancia lleva un código y un QR. Cualquiera puede verificarla en esta página, sin cuenta y sin llamar a la institución.'],
  ['¿Qué pasa si vence el convenio con una empresa?',
    'Sin convenio vigente no se aprueban nuevas prácticas ni ofertas. La coordinación recibe una alerta antes del vencimiento y puede renovarlo en un clic.'],
  ['¿Quién ve los datos de cada estudiante?',
    'Cada institución ve solo lo suyo y cada empresa solo a sus practicantes. Desde Configuración, cada persona puede descargar o eliminar sus datos.'],
]

const VerificarCodigo = () => {
  const navigate = useNavigate()
  const [codigo, setCodigo] = useState('')
  const enviar = (e) => {
    e.preventDefault()
    const limpio = codigo.trim().toUpperCase()
    if (limpio) navigate(`/verificar/${encodeURIComponent(limpio)}`)
  }
  return (
    <form className="lnd-verificar" onSubmit={enviar} role="search">
      <label htmlFor="lnd-codigo" className="ds-oculto">Código de la constancia</label>
      <input id="lnd-codigo" value={codigo} onChange={e => setCodigo(e.target.value)} placeholder="XXXX-XXXX-XXXX"
        maxLength={20} autoComplete="off" spellCheck="false" />
      <button type="submit" className="lnd-boton lnd-boton--primario"><SearchCheck size={16} aria-hidden="true" /> Verificar</button>
    </form>
  )
}

const Franjas = ({ actua }) => (
  <span className="lnd-franjas" role="img" aria-label={`Actúa: ${NOMBRE[actua]}`}>
    {['institucion', 'empresa', 'estudiante'].map(x => (
      <span key={x} className={`lnd-franjas__parte lnd-franjas__parte--${x}${x === actua ? ' es-activa' : ''}`}>{INICIAL[x]}</span>
    ))}
  </span>
)

const LandingPage = () => {
  const raiz = useRef(null)
  useAparecer(raiz)

  return (
    <PaginaPublica className="lnd">
      <div ref={raiz}>
        {/* ── Portada ── */}
        <section className="lnd-hero" aria-labelledby="lnd-titulo">
          <div className="lnd-c lnd-hero__rejilla">
            <div className="lnd-hero__texto">
              <h1 id="lnd-titulo" className="lnd-hero__titulo">Prácticas preprofesionales, de la solicitud a la constancia.</h1>
              <p className="lnd-hero__sub">
                EduTrack conecta a la institución, la empresa y el estudiante en un solo registro: horas validadas,
                seguimiento semanal y una constancia que cualquiera puede verificar.
              </p>
              <div className="lnd-hero__acciones">
                <Link to="/register" className="lnd-boton lnd-boton--primario lnd-boton--grande">Crear cuenta</Link>
                <a href="#como-funciona" className="lnd-boton lnd-boton--secundario lnd-boton--grande">Ver cómo funciona</a>
              </div>
            </div>
            <ul className="lnd-hero__partes" aria-label="Para las tres partes de la práctica">
              {PARTES.map(p => (
                <li key={p.clave}><a href={`#parte-${p.clave}`}><span aria-hidden="true">{INICIAL[p.clave]}</span>{p.rotulo}</a></li>
              ))}
            </ul>
          </div>
          <div className="lnd-c">
            <div className="lnd-hero__visual">
              <Captura src={capturaSolicitudes} alt="Lista de solicitudes de práctica en EduTrack, con su estado y la parte que debe actuar"
                className="lnd-hero__captura" prioridad />
            </div>
          </div>
        </section>

        {/* ── Marco de líneas finas con el resto de secciones ── */}
        <div className="lnd-c">
          <div className="lnd-marco">
            {/* Una sección por parte */}
            <div id="partes">
              {PARTES.map(p => (
                <section key={p.clave} id={`parte-${p.clave}`} className="lnd-parte" aria-labelledby={`lnd-parte-${p.clave}`} data-aparecer>
                  <div className="lnd-parte__texto">
                    <p className="lnd-rotulo"><span className={`lnd-inicial lnd-inicial--${p.clave}`} aria-hidden="true">{INICIAL[p.clave]}</span>{p.rotulo}</p>
                    <h2 id={`lnd-parte-${p.clave}`} className="lnd-titulo">{p.titulo}</h2>
                    <p className="lnd-texto">{p.texto}</p>
                    <p className="lnd-funciones__rotulo">Funciones</p>
                    <ul className="lnd-funciones">{p.funciones.map(f => <li key={f}>{f}</li>)}</ul>
                    <Link to="/register" className="lnd-enlace">Crear cuenta <ArrowRight size={14} aria-hidden="true" /></Link>
                  </div>
                  <div className="lnd-parte__visual">
                    <Captura src={p.captura} alt={p.alt} className="lnd-parte__captura" />
                  </div>
                </section>
              ))}
            </div>

            {/* Funcionalidades en celdas */}
            <section id="funcionalidades" className="lnd-bloque" aria-labelledby="lnd-funciones-titulo">
              <div className="lnd-bloque__cabecera" data-aparecer>
                <h2 id="lnd-funciones-titulo" className="lnd-titulo">Todo el ciclo de la práctica, en un solo sistema.</h2>
                <p className="lnd-texto">Cada paso deja evidencia y avisa a quien le toca actuar.</p>
              </div>
              <ul className="lnd-celdas" data-aparecer>
                {FUNCIONES.map(({ Icono, titulo, texto }) => (
                  <li key={titulo} className="lnd-celda" data-aparecer-hijo>
                    <Icono size={18} aria-hidden="true" />
                    <h3>{titulo}</h3>
                    <p>{texto}</p>
                  </li>
                ))}
              </ul>
            </section>

            {/* Cómo funciona */}
            <section id="como-funciona" className="lnd-bloque" aria-labelledby="lnd-pasos-titulo">
              <div className="lnd-bloque__cabecera" data-aparecer>
                <h2 id="lnd-pasos-titulo" className="lnd-titulo">De la solicitud a la constancia, en cinco pasos.</h2>
                <p className="lnd-texto">La letra encendida es la parte que mueve el proceso en cada paso.</p>
              </div>
              <ol className="lnd-pasos" data-aparecer>
                {PASOS.map((p, i) => (
                  <li key={p.titulo} className="lnd-paso" data-aparecer-hijo>
                    <span className="lnd-paso__numero" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                    <Franjas actua={p.actua} />
                    <h3>{p.titulo}</h3>
                    <p>{p.texto}</p>
                  </li>
                ))}
              </ol>
            </section>

            {/* Verificar constancia */}
            <section className="lnd-bloque lnd-verificacion" aria-labelledby="lnd-verificar-titulo" data-aparecer>
              <div>
                <h2 id="lnd-verificar-titulo" className="lnd-titulo lnd-titulo--chico">¿Te entregaron una constancia de EduTrack?</h2>
                <p className="lnd-texto">Escribe su código para comprobar que es auténtica y está vigente.</p>
              </div>
              <VerificarCodigo />
            </section>

            {/* Preguntas frecuentes */}
            <section id="preguntas" className="lnd-bloque lnd-preguntas" aria-labelledby="lnd-preguntas-titulo">
              <div data-aparecer>
                <h2 id="lnd-preguntas-titulo" className="lnd-titulo lnd-titulo--chico">Preguntas frecuentes</h2>
                <p className="lnd-texto">¿Algo más? <Link to="/contacto" className="lnd-enlace">Escríbenos</Link></p>
              </div>
              <div className="lnd-acordeon" data-aparecer>
                {PREGUNTAS.map(([p, r]) => (
                  <details key={p} className="lnd-pregunta">
                    <summary>{p}<ChevronDown size={16} aria-hidden="true" /></summary>
                    <p>{r}</p>
                  </details>
                ))}
              </div>
            </section>

          </div>
        </div>

        {/* ── Cierre: libre sobre el fondo, sin contenedor ── */}
        <section className="lnd-cierre" aria-labelledby="lnd-cierre-titulo" data-aparecer>
          <h2 id="lnd-cierre-titulo" className="lnd-cierre__titulo">Empieza con el código de tu institución.</h2>
          <div className="lnd-cierre__acciones">
            <Link to="/register" className="lnd-boton lnd-boton--primario lnd-boton--grande">Crear cuenta</Link>
            <Link to="/login" className="lnd-boton lnd-boton--secundario lnd-boton--grande">Iniciar sesión</Link>
          </div>
        </section>
      </div>
    </PaginaPublica>
  )
}

export default LandingPage
