// Horas de la práctica: progreso (solo cuentan las aprobadas) y registros con su revisión
import useFetch from '../../../shared/hooks/useFetch'
import { derivarHoras, getHorasBySolicitud, getTotalHoras } from '../../horas'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { EstadoError, Progreso } from '../../../shared/ui'
import ListaHorasRevision from './ListaHorasRevision'
import './seguimiento.css'
import { t } from '../../../shared/i18n'

const PestanaHoras = ({ practica, puedeRevisar, onHorasRevisadas }) => {
  const { user } = useAuthContext()
  const { data: total, loading: cargandoTotal, error: errorTotal, refetch: refetchTotal } = useFetch(() => getTotalHoras(practica.id), [practica.id])
  const { data: registros, loading, error, refetch } = useFetch(() => getHorasBySolicitud(practica.id), [practica.id])
  const horas = derivarHoras(total, user)

  if (error || errorTotal) return <EstadoError onReintentar={() => { refetch(); refetchTotal() }}>{error || errorTotal}</EstadoError>
  // Hasta que llegue el total de esta práctica no se dibuja el progreso (sería el de otra o el valor por defecto)
  if (loading || cargandoTotal) return <div className="seg-cargando" aria-label={t('Cargando horas')} />

  return (
    <div className="seg-pestana">
      <div className="seg-progreso">
        <Progreso valor={horas.aprobadas} total={horas.requeridas} etiqueta="Horas aprobadas de la práctica" />
        {horas.pendientes > 0 && <p className="seg-meta">{t('{{horas}} h esperan revisión. Solo cuentan las aprobadas.', { horas: horas.pendientes })}</p>}
      </div>
      <ListaHorasRevision registros={registros || []} puedeRevisar={puedeRevisar}
        onCambio={() => { refetch(); refetchTotal(); onHorasRevisadas?.() }} />
    </div>
  )
}

export default PestanaHoras
