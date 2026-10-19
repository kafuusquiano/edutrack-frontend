// src/features/seguimiento/pages/VerificarConstanciaPage.jsx
// Página pública: cualquiera (empleador, otra universidad) comprueba si una constancia es auténtica
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { BadgeCheck, SearchCheck, ShieldX } from 'lucide-react'
import { PaginaPublica } from '../../landing'
import { Aviso } from '../../../shared/ui'
import { verificarConstancia } from '../api/seguimientoApi'
import { formatDate, formatDateTime } from '../../../shared/utils/formatDate'
import './VerificarConstanciaPage.css'

const VerificarConstanciaPage = () => {
  const { codigo } = useParams()
  const navigate = useNavigate()
  const [entrada, setEntrada] = useState(codigo || '')
  const [estado, setEstado] = useState({ cargando: false, datos: null, error: null })

  useEffect(() => {
    if (!codigo) return
    setEntrada(codigo)
    setEstado({ cargando: true, datos: null, error: null })
    verificarConstancia(codigo)
      .then(res => setEstado({ cargando: false, datos: res.data.data, error: null }))
      .catch(err => setEstado({
        cargando: false, datos: null,
        error: err.response?.status === 404 ? 'No existe ninguna constancia con ese código. Revisa que esté bien escrito.'
          : err.response?.data?.message || 'No se pudo verificar en este momento.',
      }))
  }, [codigo])

  const buscar = (e) => {
    e.preventDefault()
    const limpio = entrada.trim().toUpperCase()
    if (limpio) navigate(`/verificar/${encodeURIComponent(limpio)}`)
  }

  const d = estado.datos
  return (
    <PaginaPublica titulo="Verificar constancia">
      <header className="pub-cabecera">
        <div className="pub-contenedor">
          <p className="pub-cabecera__rotulo">Constancia de prácticas</p>
          <h1 className="pub-cabecera__titulo">Verificar una constancia</h1>
          <p className="pub-cabecera__texto">Ingresa el código que figura en la constancia (por ejemplo, ABCD-EF23-GH45) o escanea su código QR.</p>
          <form className="ver-buscador" onSubmit={buscar} role="search">
            <label htmlFor="ver-codigo" className="ds-oculto">Código de verificación</label>
            <input id="ver-codigo" value={entrada} onChange={e => setEntrada(e.target.value)} placeholder="XXXX-XXXX-XXXX" maxLength={20}
              autoComplete="off" spellCheck="false" />
            <button type="submit" disabled={estado.cargando}><SearchCheck size={18} aria-hidden="true" /> Verificar</button>
          </form>
        </div>
      </header>

      <div className="pub-contenedor pub-cuerpo ver" aria-live="polite">
        {estado.cargando && <div className="ver-cargando" role="status" aria-label="Verificando" />}
        {estado.error && <Aviso tono="peligro" titulo="No se pudo verificar">{estado.error}</Aviso>}

        {d && (
          <section className={`ver-credencial${d.valida ? '' : ' es-anulada'}`} aria-label="Resultado de la verificación">
            <div className="ver-credencial__franja">
              {d.valida ? <BadgeCheck size={22} aria-hidden="true" /> : <ShieldX size={22} aria-hidden="true" />}
              <span>{d.valida ? 'Constancia auténtica y vigente' : 'Constancia anulada'}</span>
            </div>
            <p className="ver-credencial__sub">
              {d.valida ? `Emitida el ${formatDateTime(d.emitidaEn)} por EduTrack` : `Fue anulada el ${formatDateTime(d.anuladaEn)} por la institución`}
            </p>
            <dl className="ver-partes">
              <div className="ver-parte ver-parte--estudiante"><dt>Estudiante</dt><dd>{d.estudianteNombre}</dd></div>
              <div className="ver-parte ver-parte--institucion"><dt>Institución</dt><dd>{d.institucionNombre}</dd></div>
              <div className="ver-parte ver-parte--empresa"><dt>Empresa</dt><dd>{d.empresaNombre}</dd></div>
            </dl>
            <dl className="ver-datos">
              <div><dt>Horas validadas</dt><dd>{d.horasAprobadas}</dd></div>
              <div><dt>Periodo</dt><dd>{formatDate(d.fechaInicio)} — {formatDate(d.fechaFin)}</dd></div>
              <div><dt>Código</dt><dd><code>{d.codigo}</code></dd></div>
            </dl>
          </section>
        )}

        {!d && !estado.cargando && !estado.error && (
          <p className="ver-ayuda">La verificación muestra si la constancia existe, si sigue vigente y los datos de la práctica que certifica.</p>
        )}
      </div>
    </PaginaPublica>
  )
}

export default VerificarConstanciaPage
