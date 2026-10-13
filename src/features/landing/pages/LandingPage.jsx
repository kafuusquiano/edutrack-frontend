// src/features/landing/pages/LandingPage.jsx
// Portada pública con lenguaje editorial y movimiento ligado al scroll (GSAP + Lenis, ver useAnimacionesPortada):
// portada que se abre y se vuelve «EDUTRACK», manifiesto, fotos en perspectiva, las tres partes en marino,
// pasos en horizontal, funcionalidades con foto flotante, constancia verificable y cierre.
// Sin animación (reducir movimiento o sin JS) todo se ve completo y estático. Siempre en tema claro; fotos reales.
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, SearchCheck } from 'lucide-react'
import PaginaPublica from '../components/publico/PaginaPublica'
import useAnimacionesPortada from '../components/inicio/useAnimacionesPortada'
import VistaFlotante from '../components/inicio/VistaFlotante'
import fotoCampus from '../../../assets/images/banners/banner7.webp'
import fotoEstudiante from '../../../assets/images/banners/banner1.webp'
import fotoPapeles from '../../../assets/images/banners/banner2.webp'
import fotoCiudad from '../../../assets/images/banners/banner3.webp'
import fotoFirma from '../../../assets/images/banners/banner4.webp'
import fotoConstancia from '../../../assets/images/banners/banner5.webp'
import fotoOficina from '../../../assets/images/banners/banner6.webp'
import fotoBienvenida from '../../../assets/images/banners/empresa-banner1.webp'
import fotoPresentacion from '../../../assets/images/banners/empresa-banner3.webp'
import fotoLaptop from '../../../assets/images/banners/empresa-banner4.webp'
import fotoEquipo from '../../../assets/images/banners/empresa-banner5.webp'
import fotoSaludo from '../../../assets/images/banners/empresa-banner6.webp'
import './LandingPage.css'

const MANIFIESTO = 'Hoy una práctica preprofesional vive en correos, hojas de cálculo y firmas que se pierden. '
  + 'EduTrack la reúne en un solo lugar: el estudiante registra, la empresa valida y la institución certifica, '
  + 'con evidencia de cada paso.'

const PARTES = [
  {
    clave: 'estudiante', inicial: 'A', nombre: 'Estudiante', foto: fotoEstudiante,
    texto: 'Postula, registra tus horas, presenta tu plan y tu bitácora, conversa con tu empresa y descarga tu constancia.',
  },
  {
    clave: 'empresa', inicial: 'E', nombre: 'Empresa', foto: fotoEquipo,
    texto: 'Publica ofertas, asigna supervisores, aprueba horas e informes y evalúa a cada practicante al terminar.',
  },
  {
    clave: 'institucion', inicial: 'I', nombre: 'Institución', foto: fotoConstancia,
    texto: 'Aprueba solicitudes con convenio vigente, sigue cada práctica, detecta riesgos y emite constancias verificables.',
  },
]

// actua: la parte que mueve el proceso en ese paso (la franja encendida)
const PASOS = [
  { actua: 'estudiante',  titulo: 'Crea tu cuenta', texto: 'Con el código de tu institución. Coordinación y supervisores entran por invitación.' },
  { actua: 'institucion', titulo: 'Postula y aprueba', texto: 'El estudiante postula; la coordinación aprueba con el convenio vigente.' },
  { actua: 'estudiante',  titulo: 'Plan y horas', texto: 'El estudiante presenta su plan y registra sus horas cada semana.' },
  { actua: 'empresa',     titulo: 'Seguimiento', texto: 'El supervisor valida horas e informes; todo queda en la práctica.' },
  { actua: 'institucion', titulo: 'Constancia', texto: 'Al completar las horas se finaliza, se evalúa y se emite la constancia.' },
]
const INICIALES = { institucion: 'I', empresa: 'E', estudiante: 'A' }
const NOMBRES = { institucion: 'Institución', empresa: 'Empresa', estudiante: 'Estudiante' }

const FUNCIONES = [
  { titulo: 'Horas que valen', foto: fotoLaptop, texto: 'El supervisor aprueba o rechaza con motivo. El avance solo cuenta lo aprobado y, al completarlo, avisa a quien debe finalizar.' },
  { titulo: 'Plan y bitácora semanal', foto: fotoPapeles, texto: 'Plan aprobado al inicio e informes de cada semana revisados por la empresa.' },
  { titulo: 'Chat y avisos por práctica', foto: fotoPresentacion, texto: 'Estudiante, empresa y coordinación conversan con adjuntos; los avisos llevan archivos y videos.' },
  { titulo: 'Convenios vigentes', foto: fotoFirma, texto: 'Sin convenio vigente no hay prácticas, y las alertas llegan antes de que venzan.' },
  { titulo: 'Riesgo y reportes', foto: fotoOficina, texto: 'Quién va atrasado y por qué, por carrera y por empresa.' },
  { titulo: 'Calendario y EduBot', foto: fotoBienvenida, texto: 'Fechas límite en un calendario y un asistente con IA que responde y registra horas conversando.' },
]

const Franjas = ({ actua }) => (
  <span className="lx-franjas" role="img" aria-label={`Actúa: ${NOMBRES[actua]}`}>
    {['institucion', 'empresa', 'estudiante'].map(p => (
      <span key={p} className={`lx-franjas__parte lx-franjas__parte--${p}${p === actua ? ' es-activa' : ''}`}>{INICIALES[p]}</span>
    ))}
  </span>
)

const VerificarCodigo = () => {
  const navigate = useNavigate()
  const [codigo, setCodigo] = useState('')
  const enviar = (e) => {
    e.preventDefault()
    const limpio = codigo.trim().toUpperCase()
    if (limpio) navigate(`/verificar/${encodeURIComponent(limpio)}`)
  }
  return (
    <form className="lx-verificar" onSubmit={enviar} role="search">
      <label htmlFor="lx-codigo" className="lx-verificar__etiqueta">Código de la constancia</label>
      <div className="lx-verificar__fila">
        <input id="lx-codigo" value={codigo} onChange={e => setCodigo(e.target.value)} placeholder="XXXX-XXXX-XXXX"
          maxLength={20} autoComplete="off" spellCheck="false" />
        <button type="submit" className="pub-boton pub-boton--primario"><SearchCheck size={18} aria-hidden="true" /> Verificar</button>
      </div>
    </form>
  )
}

const LandingPage = () => {
  const raiz = useRef(null)
  useAnimacionesPortada(raiz)

  return (
    <PaginaPublica className="lx">
      <div ref={raiz}>
        {/* ── 1. Portada ── */}
        <section className="lx-portada" aria-labelledby="lx-titulo">
          <div className="lx-portada__escena">
            <div className="lx-contenedor lx-portada__texto">
              <h1 id="lx-titulo" className="lx-portada__titulo">Tu práctica, de la solicitud <span>a la constancia.</span></h1>
              <div className="lx-portada__fila">
                <p className="lx-portada__sub">Estudiantes, empresas e instituciones en un mismo registro: horas validadas, seguimiento semanal y una constancia que cualquiera puede verificar.</p>
                <div className="lx-portada__acciones">
                  <Link to="/register" className="pub-boton pub-boton--primario">Crear cuenta <ArrowRight size={18} aria-hidden="true" /></Link>
                  <Link to="/login" className="pub-boton pub-boton--secundario">Iniciar sesión</Link>
                </div>
              </div>
            </div>
            <div className="lx-portada__marco">
              <img src={fotoCampus} alt="" className="lx-portada__foto" width="1983" height="793" fetchpriority="high" />
            </div>
            <div className="lx-portada__marca" aria-hidden="true">
              <span className="lx-marca" style={{ backgroundImage: `url(${fotoCampus})` }}>EDUTRACK</span>
              <p className="lx-portada__marca-pie">Prácticas preprofesionales, de principio a fin.</p>
            </div>
          </div>
        </section>

        {/* ── 2. Manifiesto ── */}
        <section className="lx-manifiesto" aria-label="Por qué EduTrack">
          <div className="lx-contenedor">
            <p className="lx-manifiesto__texto">
              {MANIFIESTO.split(' ').map((p, i) => <span key={i} className="lx-manifiesto__palabra">{p} </span>)}
            </p>
          </div>
        </section>

        {/* ── 3. Fotos en perspectiva ── */}
        <section className="lx-perspectiva" aria-labelledby="lx-perspectiva-titulo">
          <div className="lx-contenedor">
            <h2 id="lx-perspectiva-titulo" className="lx-titulo lx-titulo--centro" data-revelar>
              Esto no es solo un registro <span>de horas.</span>
            </h2>
            <p className="lx-texto lx-texto--centro" data-revelar>
              Es el acuerdo entre una universidad, una empresa y un estudiante, con cada paso por escrito y a la vista de los tres.
            </p>
            <div className="lx-perspectiva__fotos">
              {[fotoSaludo, fotoPapeles, fotoOficina].map((f, i) => (
                <div key={i} className="lx-perspectiva__foto"><img src={f} alt="" loading="lazy" /></div>
              ))}
            </div>
          </div>
        </section>

        {/* ── 4. Las tres partes (marino) ── */}
        <section className="lx-partes" id="partes" aria-labelledby="lx-partes-titulo">
          <div className="lx-contenedor">
            <div className="lx-partes__cabecera" data-revelar>
              <h2 id="lx-partes-titulo" className="lx-partes__titulo">Una práctica, tres partes.</h2>
              <p className="lx-partes__texto">Cada una ve lo suyo y actúa cuando le toca.</p>
            </div>
          </div>
          <ul className="lx-partes__lista">
            {PARTES.map((p, i) => (
              <li key={p.clave} className={`lx-parte lx-parte--${p.clave}`}>
                <div className="lx-parte__banda" aria-hidden="true"><img src={p.foto} alt="" loading="lazy" /></div>
                <div className="lx-contenedor lx-parte__fila">
                  <span className="lx-parte__indice" aria-hidden="true">{String(i + 1).padStart(2, '0')} · {p.inicial}</span>
                  <h3 className="lx-parte__palabra" data-texto={p.nombre}>{p.nombre}</h3>
                  <p className="lx-parte__texto">{p.texto}</p>
                  <Link to="/register" className="lx-parte__ir" aria-label={`Crear cuenta como ${p.nombre.toLowerCase()}`}>
                    <ArrowUpRight size={36} strokeWidth={1.5} aria-hidden="true" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* ── 5. Cómo funciona: pasos en horizontal ── */}
        <section className="lx-pasos" id="como-funciona" aria-labelledby="lx-pasos-titulo">
          <div className="lx-pasos__marco">
            <div className="lx-contenedor lx-pasos__cabecera">
              <h2 id="lx-pasos-titulo" className="lx-titulo">De la solicitud a la constancia, <span>en cinco pasos.</span></h2>
              <p className="lx-texto">La franja encendida es la parte que mueve el proceso en cada paso.</p>
              <div className="lx-pasos__avance" aria-hidden="true"><span /></div>
            </div>
            <ol className="lx-pasos__pista">
              {PASOS.map((p, i) => (
                <li key={p.titulo} className="lx-paso">
                  <span className="lx-paso__numero" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <Franjas actua={p.actua} />
                  <h3 className="lx-paso__titulo">{p.titulo}</h3>
                  <p className="lx-paso__texto">{p.texto}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── 6. Funcionalidades ── */}
        <section className="lx-funciones" id="funcionalidades" aria-labelledby="lx-funciones-titulo">
          <div className="lx-contenedor">
            <h2 id="lx-funciones-titulo" className="lx-titulo" data-revelar>Todo el ciclo, <span>en un solo sistema.</span></h2>
            <VistaFlotante filas={FUNCIONES} />
          </div>
        </section>

        {/* ── 7. Constancia verificable ── */}
        <section className="lx-constancia" aria-labelledby="lx-constancia-titulo">
          <div className="lx-contenedor lx-constancia__rejilla">
            <div className="lx-constancia__recortes" aria-hidden="true">
              <div className="lx-constancia__recorte"><img src={fotoConstancia} alt="" loading="lazy" /></div>
              <div className="lx-constancia__recorte"><img src={fotoCiudad} alt="" loading="lazy" /></div>
            </div>
            <div className="lx-constancia__texto" data-revelar>
              <h2 id="lx-constancia-titulo" className="lx-titulo">Una constancia que cualquiera <span>puede comprobar.</span></h2>
              <p className="lx-texto">Cada constancia lleva un código y un QR. Un empleador u otra universidad la verifican aquí, sin llamar a nadie.</p>
              <VerificarCodigo />
            </div>
          </div>
        </section>

        {/* ── 8. Cierre ── */}
        <section className="lx-cierre" aria-labelledby="lx-cierre-titulo">
          <div className="lx-contenedor lx-cierre__contenido" data-revelar>
            <h2 id="lx-cierre-titulo" className="lx-cierre__titulo">Empieza con el código <span>de tu institución.</span></h2>
            <Link to="/register" className="pub-boton pub-boton--primario lx-cierre__boton">Crear cuenta <ArrowRight size={18} aria-hidden="true" /></Link>
          </div>
        </section>
      </div>
    </PaginaPublica>
  )
}

export default LandingPage
