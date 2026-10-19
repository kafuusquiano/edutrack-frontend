// Celebración cuando el estudiante termina su práctica: confeti y un diálogo con los siguientes pasos
// (constancia y evaluación). Se muestra una sola vez por práctica (se recuerda en este navegador).
import { Link } from 'react-router-dom'
import { Award, FileCheck2, Star } from 'lucide-react'
import { Confeti, Dialogo } from '../../../shared/ui'
import { formatDate } from '../../../shared/utils/formatDate'
import './CelebracionPractica.css'

const clave = (id) => `edutrack-practica-celebrada-${id}`

/** Primera práctica finalizada que este navegador aún no celebró (o null) */
export const practicaPorCelebrar = (solicitudes) => {
  try {
    return solicitudes.find(s => s.estado === 'FINALIZADA' && !localStorage.getItem(clave(s.id))) || null
  } catch {
    return null
  }
}

const CelebracionPractica = ({ practica, nombre, onCerrar }) => {
  const cerrar = () => {
    try { localStorage.setItem(clave(practica.id), new Date().toISOString()) } catch { /* sin almacenamiento: se vuelve a mostrar */ }
    onCerrar()
  }
  const empresa = practica.empresa?.nombre || 'tu empresa'

  return (
    <>
      <Confeti activo />
      <Dialogo abierto modo="ventana" onCerrar={cerrar} titulo={`¡Felicidades${nombre ? `, ${nombre}` : ''}!`}
        descripcion={`Completaste tu práctica preprofesional en ${empresa}.`}>
        <div className="cel">
          <span className="cel__medalla" aria-hidden="true"><Award size={44} strokeWidth={1.6} /></span>
          <p className="cel__texto">
            Cumpliste todas tus horas y {practica.finalizadaPor ? `${practica.finalizadaPor} cerró` : 'se cerró'} tu práctica
            {practica.finalizadaEn ? ` el ${formatDate(practica.finalizadaEn)}` : ''}. Tu constancia ya está lista y cualquiera puede verificarla con su código.
          </p>
          <div className="cel__acciones">
            <Link to={`/estudiante/seguimiento?solicitud=${practica.id}&pestana=constancia`} className="ui-boton ui-boton--primario" onClick={cerrar}>
              <FileCheck2 size={18} aria-hidden="true" /> Ver mi constancia
            </Link>
            <Link to="/estudiante/evaluaciones" className="ui-boton ui-boton--secundario" onClick={cerrar}>
              <Star size={18} aria-hidden="true" /> Evaluar a la empresa
            </Link>
          </div>
        </div>
      </Dialogo>
    </>
  )
}

export default CelebracionPractica
