// Reportes de la coordinación: estudiantes en riesgo (con motivo), resumen por carrera y por empresa
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'
import useFetch from '../../../shared/hooks/useFetch'
import { getEstudiantesRiesgo, getReportePorCarrera, getReportePorEmpresa } from '../api/reporteApi'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { RUTAS_POR_ROL } from '../../../config/rutasPorRol'
import { formatDate } from '../../../shared/utils/formatDate'
import Loader from '../../../shared/components/Loader/Loader'
import './ReportesDetalle.css'

const PESTANAS = [
  { clave: 'riesgo',  etiqueta: 'En riesgo' },
  { clave: 'carrera', etiqueta: 'Por carrera' },
  { clave: 'empresa', etiqueta: 'Por empresa' },
]

const valor = (v, sufijo = '') => (v === null || v === undefined ? '—' : `${v}${sufijo}`)

// NPS: de -100 a 100. Sobre 30 es bueno; negativo, más detractores que promotores
const claseNps = (n) => (n === null || n === undefined ? '' : n >= 30 ? 'rd-nps--bueno' : n >= 0 ? 'rd-nps--medio' : 'rd-nps--malo')

const Riesgo = () => {
  const { user } = useAuthContext()
  const { data, loading } = useFetch(getEstudiantesRiesgo)
  if (loading) return <Loader />
  if (!data?.length) return <p className="rd-vacio">Ninguna práctica activa muestra señales de riesgo.</p>
  const ruta = RUTAS_POR_ROL[user?.rol]?.seguimiento
  return (
    <ul className="rd-riesgo">
      {data.map(e => (
        <li key={e.solicitudId} className={`rd-riesgo__item rd-riesgo__item--${(e.nivel || 'MEDIO').toLowerCase()}`}>
          <div className="rd-riesgo__cabecera">
            <div>
              <p className="rd-riesgo__nombre">
                <AlertTriangle size={14} aria-hidden="true" /> {e.nombre}
                <span className={`rd-nivel rd-nivel--${(e.nivel || 'MEDIO').toLowerCase()}`}>Riesgo {e.nivel === 'ALTO' ? 'alto' : 'medio'}</span>
              </p>
              <p className="rd-meta">{e.carrera || 'Sin carrera'} · {e.empresa} · termina el {formatDate(e.fechaFin)}</p>
            </div>
            <div className="rd-horas"><strong>{e.horasAcumuladas}</strong> / {e.horasRequeridas} h</div>
          </div>
          <ul className="rd-motivos">{(e.motivos || []).map(m => <li key={m}>{m}</li>)}</ul>
          {ruta && <Link className="rd-enlace" to={`${ruta}?solicitud=${e.solicitudId}`}>Ver seguimiento</Link>}
        </li>
      ))}
    </ul>
  )
}

const Tabla = ({ columnas, filas, clave }) => (
  <div className="rd-tabla-envoltura">
    <table className="rd-tabla">
      <thead><tr>{columnas.map(c => <th key={c.clave} scope="col">{c.titulo}</th>)}</tr></thead>
      <tbody>
        {filas.map(f => (
          <tr key={f[clave]}>{columnas.map(c => <td key={c.clave}>{c.render ? c.render(f) : valor(f[c.clave])}</td>)}</tr>
        ))}
      </tbody>
    </table>
  </div>
)

const PorCarrera = () => {
  const { data, loading } = useFetch(getReportePorCarrera)
  if (loading) return <Loader />
  if (!data?.length) return <p className="rd-vacio">Sin datos todavía.</p>
  return <Tabla clave="carrera" filas={data} columnas={[
    { clave: 'carrera', titulo: 'Carrera' },
    { clave: 'estudiantes', titulo: 'Estudiantes' },
    { clave: 'practicas', titulo: 'Prácticas' },
    { clave: 'enCurso', titulo: 'En curso' },
    { clave: 'finalizadas', titulo: 'Finalizadas' },
    { clave: 'horasPromedioFinalizadas', titulo: 'Horas promedio (finalizadas)' },
    { clave: 'evaluacionPromedio', titulo: 'Evaluación promedio', render: f => valor(f.evaluacionPromedio, ' / 5') },
  ]} />
}

const PorEmpresa = () => {
  const { data, loading } = useFetch(getReportePorEmpresa)
  if (loading) return <Loader />
  if (!data?.length) return <p className="rd-vacio">Sin datos todavía.</p>
  return (
    <>
      <Tabla clave="empresa" filas={data} columnas={[
        { clave: 'empresa', titulo: 'Empresa' },
        { clave: 'practicantes', titulo: 'Practicantes' },
        { clave: 'enCurso', titulo: 'En curso' },
        { clave: 'finalizadas', titulo: 'Finalizadas' },
        { clave: 'evaluacionAPracticantes', titulo: 'Evaluación a practicantes', render: f => valor(f.evaluacionAPracticantes, ' / 5') },
        { clave: 'satisfaccionEstudiantes', titulo: 'Satisfacción de estudiantes', render: f => valor(f.satisfaccionEstudiantes, ' / 5') },
        { clave: 'nps', titulo: 'NPS', render: f => (
          <span className={`rd-nps ${claseNps(f.nps)}`} title={`${f.respuestasEncuesta} respuestas`}>{valor(f.nps)}</span>
        ) },
      ]} />
      <p className="rd-nota">
        NPS (de -100 a 100): porcentaje de estudiantes que recomendarían la empresa (9-10) menos los que no (0-6).
        Ayuda a decidir qué convenios renovar.
      </p>
    </>
  )
}

const ReportesDetalle = () => {
  const [pestana, setPestana] = useState('riesgo')
  return (
    <section className="rd-panel" aria-label="Reportes detallados">
      <div className="rd-pestanas" role="tablist">
        {PESTANAS.map(p => (
          <button key={p.clave} type="button" role="tab" aria-selected={pestana === p.clave}
            className={`rd-pestana${pestana === p.clave ? ' rd-pestana--activa' : ''}`} onClick={() => setPestana(p.clave)}>
            {p.etiqueta}
          </button>
        ))}
      </div>
      {pestana === 'riesgo' && <Riesgo />}
      {pestana === 'carrera' && <PorCarrera />}
      {pestana === 'empresa' && <PorEmpresa />}
    </section>
  )
}

export default ReportesDetalle
