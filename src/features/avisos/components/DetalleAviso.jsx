// Columna derecha de la bandeja: el aviso completo. Texto con enlaces, videos de YouTube, imágenes y videos
// adjuntos en la página y los demás archivos como fichas. Quien lo recibe marca la tarea; quien lo envió ve
// lecturas, destinatarios y puede retirarlo.
import { Flag, ArrowLeft, CalendarClock, CalendarDays, CheckCircle2, Circle, Trash2, UserRound, Users } from 'lucide-react'
import { ListaAdjuntos } from '../../comunicacion'
import { Boton, Progreso } from '../../../shared/ui'
import { diasRestantes, formatDate, formatDateTime } from '../../../shared/utils/formatDate'
import { etiquetaAutor } from '../utils/etiquetas'
import TextoAviso from './TextoAviso'
import ListaDestinatarios from './ListaDestinatarios'
import { t } from '../../../shared/i18n'

const Plazo = ({ fecha, completado }) => {
  if (!fecha) return null
  const dias = diasRestantes(fecha)
  const vencido = !completado && dias < 0
  const cercano = !completado && dias >= 0 && dias <= 3
  return (
    <span className={`avs-plazo${vencido ? ' es-vencido' : cercano ? ' es-cercano' : ''}`}>
      <CalendarClock size={14} aria-hidden="true" />
      {t(vencido ? 'Venció el {{fecha}}' : 'Hasta el {{fecha}}', { fecha: formatDate(fecha) })}
    </span>
  )
}

const DetalleAviso = ({ aviso, enviado = false, onVolver, onCompletar, completando, onRetirar }) => {
  const hecho = Boolean(aviso.completadoEn)
  return (
    <article className="avs-detalle" aria-labelledby={`avs-detalle-${aviso.id}`}>
      <button type="button" className="avs-volver" onClick={onVolver}><ArrowLeft size={16} aria-hidden="true" /> {t('Todos los avisos')}</button>

      <header className="avs-detalle__cabecera">
        <h2 id={`avs-detalle-${aviso.id}`} className="avs-detalle__titulo">{aviso.titulo}</h2>
        {aviso.importante && <span className="avs-importante"><Flag size={12} aria-hidden="true" /> {t('Importante')}</span>}
        <div className="avs-detalle__meta">
          {enviado
            ? <span><Users size={15} aria-hidden="true" /> {t('Para:')} {t(aviso.alcanceDetalle)}</span>
            : <span><UserRound size={15} aria-hidden="true" /> {t('Por:')} {etiquetaAutor(aviso)}</span>}
          <span><CalendarDays size={15} aria-hidden="true" /> {t('Publicado:')} {formatDateTime(aviso.creadoEn)}</span>
        </div>
      </header>

      <div className="avs-detalle__cuerpo">
        <TextoAviso texto={aviso.cuerpo} />
        <ListaAdjuntos adjuntos={aviso.adjuntos} ampliada />
      </div>

      {!enviado && aviso.requiereAccion && (
        <div className="avs-tarea">
          <div className="avs-tarea__texto">
            <strong>{t(hecho ? 'Marcaste esta tarea como hecha' : 'Este aviso pide una acción')}</strong>
            <Plazo fecha={aviso.fechaLimite} completado={hecho} />
          </div>
          <Boton variante={hecho ? 'secundario' : 'primario'} icono={hecho ? Circle : CheckCircle2}
            cargando={completando} onClick={() => onCompletar(!hecho)}>
            {hecho ? 'Marcar como pendiente' : 'Marcar como hecho'}
          </Boton>
        </div>
      )}

      {enviado && (
        <section className="avs-seguimiento" aria-label={t('Seguimiento del aviso')}>
          <div className="avs-estadisticas">
            <div><span className="avs-estadistica__rotulo">{t('Leído')}</span>
              <Progreso valor={aviso.leidos} total={aviso.totalDestinatarios} unidad="" compacto etiqueta={t('Leído por {{n}} de {{total}}', { n: aviso.leidos, total: aviso.totalDestinatarios })} /></div>
            {aviso.requiereAccion && (
              <div><span className="avs-estadistica__rotulo">{t('Hecho')}</span>
                <Progreso valor={aviso.completados} total={aviso.totalDestinatarios} unidad="" compacto etiqueta={t('Hecho por {{n}} de {{total}}', { n: aviso.completados, total: aviso.totalDestinatarios })} /></div>
            )}
            {aviso.fechaLimite && <Plazo fecha={aviso.fechaLimite} completado />}
          </div>
          <ListaDestinatarios aviso={aviso} />
          <div className="avs-pie">
            <Boton tamano="sm" variante="fantasma" icono={Trash2} className="avs-retirar" onClick={onRetirar}>Retirar aviso</Boton>
          </div>
        </section>
      )}
    </article>
  )
}

export default DetalleAviso
