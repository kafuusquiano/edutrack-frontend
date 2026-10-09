// src/features/seguimiento/pages/VerificarConstanciaPage.jsx
// Página pública: cualquiera (empleador, otra universidad) comprueba si una constancia es auténtica
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { BadgeCheck, SearchCheck, ShieldX } from 'lucide-react'
import { LandingNavbar, LandingFooter } from '../../landing'
import { verificarConstancia } from '../api/seguimientoApi'
import { formatDate, formatDateTime } from '../../../shared/utils/formatDate'
import '../../../shared/styles/landing-tokens.css'
import '../../../shared/styles/estados.css'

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
    <div className="landing-root">
      <LandingNavbar />
      <main className="vc-pagina">
        <h1 className="vc-titulo">Verificar constancia de prácticas</h1>
        <p className="vc-sub">Ingresa el código que figura en la constancia (por ejemplo, ABCD-EF23-GH45) o escanea su código QR.</p>

        <form className="vc-buscador" onSubmit={buscar}>
          <input value={entrada} onChange={e => setEntrada(e.target.value)} placeholder="XXXX-XXXX-XXXX" maxLength={20}
            aria-label="Código de verificación" autoComplete="off" spellCheck="false" />
          <button type="submit"><SearchCheck size={18} aria-hidden="true" /> Verificar</button>
        </form>

        {estado.cargando && <p className="vc-estado">Verificando…</p>}
        {estado.error && <p className="vc-estado vc-estado--error" role="alert">{estado.error}</p>}

        {d && (
          <section className={`vc-resultado${d.valida ? '' : ' vc-resultado--anulada'}`} aria-live="polite">
            <div className="vc-resultado__cabecera">
              {d.valida ? <BadgeCheck size={28} aria-hidden="true" /> : <ShieldX size={28} aria-hidden="true" />}
              <div>
                <p className="vc-resultado__titulo">{d.valida ? 'Constancia auténtica y vigente' : 'Constancia anulada'}</p>
                <p className="vc-resultado__sub">
                  {d.valida ? `Emitida el ${formatDateTime(d.emitidaEn)} por EduTrack` : `Fue anulada el ${formatDateTime(d.anuladaEn)} por la institución`}
                </p>
              </div>
            </div>
            <dl className="vc-datos">
              <div><dt>Estudiante</dt><dd>{d.estudianteNombre}</dd></div>
              <div><dt>Institución</dt><dd>{d.institucionNombre}</dd></div>
              <div><dt>Empresa</dt><dd>{d.empresaNombre}</dd></div>
              <div><dt>Horas validadas</dt><dd>{d.horasAprobadas}</dd></div>
              <div><dt>Periodo</dt><dd>{formatDate(d.fechaInicio)} — {formatDate(d.fechaFin)}</dd></div>
              <div><dt>Código</dt><dd><code>{d.codigo}</code></dd></div>
            </dl>
          </section>
        )}
      </main>
      <LandingFooter />
    </div>
  )
}

export default VerificarConstanciaPage
