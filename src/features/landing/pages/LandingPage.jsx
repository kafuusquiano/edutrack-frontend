// src/features/landing/pages/LandingPage.jsx
// Portada pública: carrusel con las tres partes, selector de partes, línea de tiempo, funcionalidades en mosaico,
// constancia verificable (con verificación real) y cierre. Siempre en tema claro. Fotos reales del proyecto.
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight, Bot, CalendarClock, ClipboardCheck, Handshake, MessagesSquare, QrCode, SearchCheck, ShieldCheck, Timer,
} from 'lucide-react'
import PaginaPublica from '../components/publico/PaginaPublica'
import CarruselPortada from '../components/inicio/CarruselPortada'
import SelectorPartes from '../components/inicio/SelectorPartes'
import useRevelar from '../components/inicio/useRevelar'
import fotoConstancia from '../../../assets/images/banners/banner5.webp'
import './LandingPage.css'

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

const Franjas = ({ actua }) => (
  <span className="lp-franjas" role="img" aria-label={`Actúa: ${NOMBRES[actua]}`}>
    {['institucion', 'empresa', 'estudiante'].map(p => (
      <span key={p} className={`lp-franjas__parte lp-franjas__parte--${p}${p === actua ? ' es-activa' : ''}`}>{INICIALES[p]}</span>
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
    <form className="lp-verificar" onSubmit={enviar} role="search">
      <label htmlFor="lp-codigo" className="lp-verificar__etiqueta">Código de la constancia</label>
      <div className="lp-verificar__fila">
        <input id="lp-codigo" value={codigo} onChange={e => setCodigo(e.target.value)} placeholder="XXXX-XXXX-XXXX"
          maxLength={20} autoComplete="off" spellCheck="false" />
        <button type="submit" className="pub-boton pub-boton--primario"><SearchCheck size={18} aria-hidden="true" /> Verificar</button>
      </div>
    </form>
  )
}

const LandingPage = () => {
  useRevelar()
  return (
    <PaginaPublica className="lp">
      <CarruselPortada />

      <SelectorPartes />

      {/* ── Cómo funciona: línea de tiempo ── */}
      <section className="lp-seccion lp-seccion--tenue lp-revelar" id="como-funciona" aria-labelledby="lp-pasos-titulo">
        <div className="pub-contenedor">
          <h2 id="lp-pasos-titulo" className="lp-titulo">De la solicitud a la constancia, en cinco pasos.</h2>
          <p className="lp-texto">La franja encendida es la parte que mueve el proceso en cada paso.</p>
          <ol className="lp-linea">
            {PASOS.map((p, i) => (
              <li key={p.titulo} className="lp-hito" style={{ '--i': i }}>
                <span className="lp-hito__punto" aria-hidden="true">{i + 1}</span>
                <Franjas actua={p.actua} />
                <h3 className="lp-hito__titulo">{p.titulo}</h3>
                <p className="lp-hito__texto">{p.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Funcionalidades: mosaico asimétrico (6 piezas) ── */}
      <section className="lp-seccion lp-revelar" id="funcionalidades" aria-labelledby="lp-funciones-titulo">
        <div className="pub-contenedor">
          <h2 id="lp-funciones-titulo" className="lp-titulo">Todo el ciclo en un solo sistema.</h2>
          <ul className="lp-mosaico">
            <li className="lp-pieza lp-pieza--grande lp-pieza--marino">
              <Timer size={28} aria-hidden="true" />
              <h3>Horas que valen</h3>
              <p>El estudiante registra; el supervisor aprueba o rechaza con motivo. El avance solo cuenta lo aprobado, y al completarlo se avisa a quien debe finalizar.</p>
            </li>
            <li className="lp-pieza lp-pieza--violeta">
              <MessagesSquare size={24} aria-hidden="true" />
              <h3>Chat por práctica</h3>
              <p>Estudiante, empresa y coordinación, con adjuntos y pedidos de documentos.</p>
            </li>
            <li className="lp-pieza">
              <ClipboardCheck size={24} aria-hidden="true" />
              <h3>Plan y bitácora</h3>
              <p>Plan aprobado al inicio e informes semanales revisados.</p>
            </li>
            <li className="lp-pieza">
              <Handshake size={24} aria-hidden="true" />
              <h3>Convenios</h3>
              <p>Sin convenio vigente no hay prácticas. Alertas antes de que venzan.</p>
            </li>
            <li className="lp-pieza lp-pieza--cian">
              <ShieldCheck size={24} aria-hidden="true" />
              <h3>Riesgo y reportes</h3>
              <p>Quién va atrasado y por qué, por carrera y por empresa.</p>
            </li>
            <li className="lp-pieza lp-pieza--ancha">
              <div className="lp-pieza__iconos" aria-hidden="true"><CalendarClock size={24} /><Bot size={24} /></div>
              <div>
                <h3>Calendario y EduBot</h3>
                <p>Fechas límite en un calendario y un asistente con IA que responde y registra horas conversando.</p>
              </div>
            </li>
          </ul>
        </div>
      </section>

      {/* ── Constancia verificable ── */}
      <section className="lp-constancia lp-revelar" aria-labelledby="lp-constancia-titulo">
        <img src={fotoConstancia} alt="" className="lp-constancia__foto" loading="lazy" width="2241" height="702" />
        <div className="pub-contenedor lp-constancia__contenido">
          <div className="lp-constancia__ficha">
            <span className="lp-constancia__sello" aria-hidden="true"><QrCode size={28} /></span>
            <h2 id="lp-constancia-titulo" className="lp-titulo">Una constancia que cualquiera puede comprobar.</h2>
            <p className="lp-texto">Cada constancia lleva un código y un QR. Un empleador u otra universidad la verifican aquí, sin llamar a nadie.</p>
            <VerificarCodigo />
          </div>
        </div>
      </section>

      {/* ── Cierre ── */}
      <section className="lp-cierre lp-revelar" aria-labelledby="lp-cierre-titulo">
        <div className="pub-contenedor lp-cierre__contenido">
          <h2 id="lp-cierre-titulo" className="lp-cierre__titulo">Empieza con el código de tu institución.</h2>
          <Link to="/register" className="pub-boton pub-boton--claro">Crear cuenta <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
      </section>
    </PaginaPublica>
  )
}

export default LandingPage
