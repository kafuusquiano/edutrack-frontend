// Recorrido de una solicitud: Pendiente → Aprobada → En curso → Finalizada. Rechazada y cancelada son
// estados finales fuera del recorrido y se muestran como aviso.
import { Check } from 'lucide-react'
import { Aviso } from '../../../shared/ui'
import { ETIQUETA_ESTADO_SOLICITUD } from '../../../config/etiquetas'
import './EstadoSolicitud.css'
import { t } from '../../../shared/i18n'

const RECORRIDO = ['PENDIENTE', 'APROBADA', 'EN_CURSO', 'FINALIZADA']

const FINALES = {
  RECHAZADA: { titulo: 'Solicitud rechazada', detalle: 'Esta solicitud no fue aceptada por la coordinación o por la empresa.' },
  CANCELADA: { titulo: 'Práctica cancelada', detalle: 'La coordinación cerró esta práctica antes de completar las horas requeridas.' },
}

const EstadoSolicitud = ({ estadoActual }) => {
  const final = FINALES[estadoActual]
  if (final) return <Aviso tono="peligro" titulo={final.titulo}>{final.detalle}</Aviso>

  const actual = RECORRIDO.indexOf(estadoActual)
  return (
    <ol className="es-recorrido" aria-label={t('Estado de la solicitud')}>
      {RECORRIDO.map((estado, i) => {
        const paso = i < actual ? 'hecho' : i === actual ? 'actual' : 'pendiente'
        return (
          <li key={estado} className={`es-paso es-paso--${paso}`} aria-current={paso === 'actual' ? 'step' : undefined}>
            <span className="es-paso__marca" aria-hidden="true">
              {paso === 'hecho' ? <Check size={14} strokeWidth={3} /> : i + 1}
            </span>
            <span className="es-paso__texto">{ETIQUETA_ESTADO_SOLICITUD[estado]}</span>
          </li>
        )
      })}
    </ol>
  )
}

export default EstadoSolicitud
