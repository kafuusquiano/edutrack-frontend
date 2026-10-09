// Etiqueta de estado compartida por plan, informes, horas y prácticas
import '../../../shared/styles/estados.css'

const ESTADOS = {
  BORRADOR:   { texto: 'Borrador',         clase: 'neutro' },
  ENVIADO:    { texto: 'En revisión',      clase: 'pendiente' },
  APROBADO:   { texto: 'Aprobado',         clase: 'ok' },
  OBSERVADO:  { texto: 'Con observaciones', clase: 'alerta' },
  REVISADO:   { texto: 'Revisado',         clase: 'ok' },
  PENDIENTE:  { texto: 'Pendiente',        clase: 'pendiente' },
  RECHAZADO:  { texto: 'Rechazado',        clase: 'alerta' },
  APROBADA:   { texto: 'Aprobada',         clase: 'info' },
  EN_CURSO:   { texto: 'En curso',         clase: 'info' },
  FINALIZADA: { texto: 'Finalizada',       clase: 'ok' },
  CANCELADA:  { texto: 'Cancelada',        clase: 'alerta' },
  RECHAZADA:  { texto: 'Rechazada',        clase: 'alerta' },
}

const EstadoChip = ({ estado, texto }) => {
  const cfg = ESTADOS[estado] || { texto: estado, clase: 'neutro' }
  return <span className={`sg-chip sg-chip--${cfg.clase}`}>{texto || cfg.texto}</span>
}

export default EstadoChip
