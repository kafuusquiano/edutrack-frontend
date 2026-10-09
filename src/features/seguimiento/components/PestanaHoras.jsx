// Horas de la práctica: progreso (solo cuentan las aprobadas) y registros con su revisión
import useFetch from '../../../shared/hooks/useFetch'
import { getHorasBySolicitud, getTotalHoras } from '../../horas'
import Loader from '../../../shared/components/Loader/Loader'
import ListaHorasRevision from './ListaHorasRevision'
import '../../../shared/styles/estados.css'

const PestanaHoras = ({ practica, puedeRevisar }) => {
  const { data: total, refetch: refetchTotal } = useFetch(() => getTotalHoras(practica.id), [practica.id])
  const { data: registros, loading, refetch } = useFetch(() => getHorasBySolicitud(practica.id), [practica.id])
  if (loading) return <Loader />

  const aprobadas = total?.aprobadas ?? 0
  const requeridas = total?.requeridas ?? 0
  const pct = requeridas ? Math.min(100, Math.round((aprobadas / requeridas) * 100)) : 0

  return (
    <div className="sg-pestana">
      <div className="sg-progreso">
        <div className="sg-progreso__texto">
          <strong>{aprobadas} de {requeridas} horas aprobadas</strong>
          {total?.pendientes > 0 && <span className="sg-meta">{total.pendientes} h esperan revisión</span>}
        </div>
        <div className="av-barra__pista" role="progressbar" aria-valuenow={aprobadas} aria-valuemin={0} aria-valuemax={requeridas}
          aria-label="Horas aprobadas">
          <div className="av-barra__relleno" style={{ width: `${pct}%` }} />
        </div>
      </div>
      <ListaHorasRevision registros={registros || []} puedeRevisar={puedeRevisar}
        onCambio={() => { refetch(); refetchTotal() }} />
    </div>
  )
}

export default PestanaHoras
