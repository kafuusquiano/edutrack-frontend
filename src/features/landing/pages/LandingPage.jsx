// src/features/landing/pages/LandingPage.jsx
// Portada pública: el producto como protagonista. Portada con capturas reales, cifras del proceso, antes y después,
// funcionalidades en cuadrícula, las tres partes con su pantalla, cinco pasos, verificación de constancias,
// preguntas frecuentes y cierre. Movimiento sobrio (aparición al entrar en pantalla); siempre en tema claro.
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowDown, ArrowRight, Check, ChevronDown, SearchCheck, X } from 'lucide-react'
import PaginaPublica from '../components/publico/PaginaPublica'
import useAparecer from '../components/inicio/useAparecer'
import Ventana from '../components/inicio/Ventana'
import Bento from '../components/inicio/Bento'
import PartesTabs from '../components/inicio/PartesTabs'
import capturaEstudiante from '../../../assets/images/producto/estudiante.webp'
import capturaEstudianteRecorte from '../../../assets/images/producto/estudiante-recorte.webp'
import capturaSolicitudes from '../../../assets/images/producto/solicitudes.webp'
import './LandingPage.css'

const PARTES = [
  { clave: 'institucion', inicial: 'I', nombre: 'Institución' },
  { clave: 'empresa', inicial: 'E', nombre: 'Empresa' },
  { clave: 'estudiante', inicial: 'A', nombre: 'Estudiante' },
]

const CIFRAS = [
  { valor: '5', texto: 'pasos de la solicitud a la constancia' },
  { valor: '3', texto: 'partes conectadas en un mismo registro' },
  { valor: '100 %', texto: 'de las horas que cuentan, validadas por la empresa' },
  { valor: 'QR', texto: 'en cada constancia, verificable por cualquiera' },
]

const ANTES = ['Horas en hojas de cálculo que nadie valida', 'Informes y firmas perdidos en correos',
  'La coordinación se entera tarde de quién va atrasado', 'Constancias en PDF que nadie puede comprobar']
const DESPUES = ['Cada hora aprobada por el supervisor, con motivo si se rechaza', 'Plan, bitácora y documentos en la práctica',
  'Alertas de riesgo con el motivo, por carrera y por empresa', 'Constancia con código y QR, verificable en línea']

// actua: la parte que mueve el proceso en ese paso
const PASOS = [
  { actua: 'estudiante', titulo: 'Crea tu cuenta', texto: 'Con el código de tu institución. Coordinación y supervisores entran por invitación.' },
  { actua: 'institucion', titulo: 'Postula y se aprueba', texto: 'El estudiante postula; la coordinación aprueba con el convenio vigente.' },
  { actua: 'estudiante', titulo: 'Plan y horas', texto: 'El estudiante presenta su plan y registra sus horas cada semana.' },
  { actua: 'empresa', titulo: 'Seguimiento', texto: 'El supervisor valida horas e informes; todo queda en la práctica.' },
  { actua: 'institucion', titulo: 'Constancia', texto: 'Al completar las horas se finaliza, se evalúa y se emite la constancia.' },
]
const INICIAL = { institucion: 'I', empresa: 'E', estudiante: 'A' }
const NOMBRE = { institucion: 'Institución', empresa: 'Empresa', estudiante: 'Estudiante' }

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
      <button type="submit" className="lnd-boton lnd-boton--primario"><SearchCheck size={18} aria-hidden="true" /> Verificar</button>
    </form>
  )
}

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
              <h1 id="lnd-titulo" className="lnd-hero__titulo">Prácticas preprofesionales, <span>de la solicitud a la constancia.</span></h1>
              <p className="lnd-hero__sub">
                EduTrack conecta a la institución, la empresa y el estudiante en un solo registro: horas validadas,
                seguimiento semanal y una constancia que cualquiera puede verificar.
              </p>
              <div className="lnd-hero__acciones">
                <Link to="/register" className="lnd-boton lnd-boton--primario lnd-boton--grande">Crear cuenta <ArrowRight size={18} aria-hidden="true" /></Link>
                <a href="#como-funciona" className="lnd-boton lnd-boton--secundario lnd-boton--grande">Ver cómo funciona <ArrowDown size={18} aria-hidden="true" /></a>
              </div>
              <ul className="lnd-hero__partes" aria-label="Para las tres partes de la práctica">
                {PARTES.map(p => <li key={p.clave} className={`lnd-parte-chip lnd-parte-chip--${p.clave}`}><span aria-hidden="true">{p.inicial}</span>{p.nombre}</li>)}
              </ul>
            </div>
            <div className="lnd-hero__visual">
              <Ventana src={capturaSolicitudes} alt="Lista de solicitudes de práctica en EduTrack, con su estado y la parte que debe actuar"
                className="lnd-hero__ventana lnd-hero__ventana--atras" />
              <Ventana src={capturaEstudiante} alt="Inicio del estudiante en EduTrack: su práctica, el siguiente paso y accesos rápidos"
                className="lnd-hero__ventana lnd-hero__ventana--frente" prioridad />
              <Ventana src={capturaEstudianteRecorte} ancho={1000} alto={620} alt="Inicio del estudiante en EduTrack"
                className="lnd-hero__ventana lnd-hero__ventana--movil" prioridad />
            </div>
          </div>
        </section>

        {/* ── Cifras del proceso ── */}
        <section className="lnd-cifras" aria-label="EduTrack en cifras" data-aparecer>
          <dl className="lnd-c lnd-cifras__lista">
            {CIFRAS.map(c => <div key={c.texto} data-aparecer-hijo><dt>{c.valor}</dt><dd>{c.texto}</dd></div>)}
          </dl>
        </section>

        {/* ── Antes y después ── */}
        <section className="lnd-seccion" aria-labelledby="lnd-antes-titulo">
          <div className="lnd-c">
            <div className="lnd-cabecera" data-aparecer>
              <h2 id="lnd-antes-titulo" className="lnd-titulo">Una práctica deja de vivir en correos y hojas sueltas.</h2>
            </div>
            <div className="lnd-comparar" data-aparecer>
              <div className="lnd-comparar__col" data-aparecer-hijo>
                <p className="lnd-comparar__rotulo">Hoy</p>
                <ul>{ANTES.map(t => <li key={t}><span className="lnd-ico lnd-ico--no"><X size={14} strokeWidth={3} aria-hidden="true" /></span>{t}</li>)}</ul>
              </div>
              <div className="lnd-comparar__col lnd-comparar__col--con" data-aparecer-hijo>
                <p className="lnd-comparar__rotulo">Con EduTrack</p>
                <ul>{DESPUES.map(t => <li key={t}><span className="lnd-ico lnd-ico--si"><Check size={14} strokeWidth={3} aria-hidden="true" /></span>{t}</li>)}</ul>
              </div>
            </div>
          </div>
        </section>

        {/* ── Funcionalidades ── */}
        <section className="lnd-seccion lnd-seccion--tenue" id="funcionalidades" aria-labelledby="lnd-funciones-titulo">
          <div className="lnd-c">
            <div className="lnd-cabecera" data-aparecer>
              <h2 id="lnd-funciones-titulo" className="lnd-titulo">Todo el ciclo de la práctica, en un solo sistema.</h2>
              <p className="lnd-texto">Desde la postulación hasta la constancia, cada paso deja evidencia y avisa a quien le toca actuar.</p>
            </div>
            <div data-aparecer><Bento /></div>
          </div>
        </section>

        {/* ── Para cada parte ── */}
        <section className="lnd-seccion" id="partes" aria-labelledby="lnd-partes-titulo">
          <div className="lnd-c">
            <div className="lnd-cabecera" data-aparecer>
              <h2 id="lnd-partes-titulo" className="lnd-titulo">Una práctica, tres partes. Cada una ve lo suyo.</h2>
            </div>
            <div data-aparecer><PartesTabs /></div>
          </div>
        </section>

        {/* ── Cómo funciona ── */}
        <section className="lnd-seccion lnd-seccion--tenue" id="como-funciona" aria-labelledby="lnd-pasos-titulo">
          <div className="lnd-c">
            <div className="lnd-cabecera" data-aparecer>
              <h2 id="lnd-pasos-titulo" className="lnd-titulo">De la solicitud a la constancia, en cinco pasos.</h2>
              <p className="lnd-texto">La letra encendida es la parte que mueve el proceso en cada paso.</p>
            </div>
            <ol className="lnd-pasos" data-aparecer>
              {PASOS.map((p, i) => (
                <li key={p.titulo} className="lnd-paso" data-aparecer-hijo>
                  <span className="lnd-paso__numero" aria-hidden="true">{i + 1}</span>
                  <span className="lnd-franjas" role="img" aria-label={`Actúa: ${NOMBRE[p.actua]}`}>
                    {['institucion', 'empresa', 'estudiante'].map(x => (
                      <span key={x} className={`lnd-franjas__parte lnd-franjas__parte--${x}${x === p.actua ? ' es-activa' : ''}`}>{INICIAL[x]}</span>
                    ))}
                  </span>
                  <h3>{p.titulo}</h3>
                  <p>{p.texto}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── Verificar constancia ── */}
        <section className="lnd-seccion" aria-labelledby="lnd-verificar-titulo">
          <div className="lnd-c">
            <div className="lnd-verificacion" data-aparecer>
              <div>
                <h2 id="lnd-verificar-titulo" className="lnd-titulo lnd-titulo--claro">¿Te entregaron una constancia de EduTrack?</h2>
                <p className="lnd-texto lnd-texto--claro">Escribe su código para comprobar que es auténtica y está vigente.</p>
              </div>
              <VerificarCodigo />
            </div>
          </div>
        </section>

        {/* ── Preguntas frecuentes ── */}
        <section className="lnd-seccion lnd-seccion--tenue" id="preguntas" aria-labelledby="lnd-preguntas-titulo">
          <div className="lnd-c lnd-preguntas">
            <div className="lnd-cabecera" data-aparecer>
              <h2 id="lnd-preguntas-titulo" className="lnd-titulo">Preguntas frecuentes</h2>
              <p className="lnd-texto">¿Algo más? <Link to="/contacto" className="lnd-enlace">Escríbenos</Link>.</p>
            </div>
            <div className="lnd-acordeon" data-aparecer>
              {PREGUNTAS.map(([p, r]) => (
                <details key={p} className="lnd-pregunta" data-aparecer-hijo>
                  <summary>{p}<ChevronDown size={18} aria-hidden="true" /></summary>
                  <p>{r}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ── Cierre ── */}
        <section className="lnd-cierre" aria-labelledby="lnd-cierre-titulo">
          <div className="lnd-c lnd-cierre__contenido" data-aparecer>
            <h2 id="lnd-cierre-titulo" className="lnd-cierre__titulo">Empieza con el código de tu institución.</h2>
            <div className="lnd-cierre__acciones">
              <Link to="/register" className="lnd-boton lnd-boton--claro lnd-boton--grande">Crear cuenta <ArrowRight size={18} aria-hidden="true" /></Link>
              <Link to="/login" className="lnd-boton lnd-boton--borde-claro lnd-boton--grande">Iniciar sesión</Link>
            </div>
          </div>
        </section>
      </div>
    </PaginaPublica>
  )
}

export default LandingPage
