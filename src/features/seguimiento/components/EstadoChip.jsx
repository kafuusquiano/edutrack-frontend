// Etiqueta de estado compartida por plan, informes, horas y prácticas (con el tono del sistema de diseño)
import { Estado } from '../../../shared/ui'
import { t, tx } from '../../../shared/i18n'

const ESTADOS = {
  BORRADOR:   { texto: 'Borrador',          tono: 'neutro' },
  ENVIADO:    { texto: 'En revisión',       tono: 'pendiente' },
  APROBADO:   { texto: 'Aprobado',          tono: 'ok' },
  OBSERVADO:  { texto: 'Con observaciones', tono: 'pendiente' },
  REVISADO:   { texto: 'Revisado',          tono: 'ok' },
  PENDIENTE:  { texto: 'Pendiente',         tono: 'pendiente' },
  RECHAZADO:  { texto: 'Rechazado',         tono: 'peligro' },
  APROBADA:   { texto: 'Aprobada',          tono: 'ok' },
  EN_CURSO:   { texto: 'En curso',          tono: 'info' },
  FINALIZADA: { texto: 'Finalizada',        tono: 'logro' },
  CANCELADA:  { texto: 'Cancelada',         tono: 'neutro' },
  RECHAZADA:  { texto: 'Rechazada',         tono: 'peligro' },
}

const EstadoChip = ({ estado, texto }) => {
  const cfg = ESTADOS[estado] || { texto: estado, tono: 'neutro' }
  return <Estado icono tono={cfg.tono}>{tx(texto) || t(cfg.texto)}</Estado>
}

export default EstadoChip
