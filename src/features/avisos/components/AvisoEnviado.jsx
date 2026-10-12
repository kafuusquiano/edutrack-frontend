// Aviso en la bandeja de quien lo envió: alcance, lecturas y tareas completadas
import { AlertTriangle, CalendarClock, Trash2, Users } from 'lucide-react'
import { ListaAdjuntos } from '../../comunicacion'
import { Boton, Progreso } from '../../../shared/ui'
import { formatDate, formatDateTime } from '../../../shared/utils/formatDate'
import './avisos.css'

const AvisoEnviado = ({ aviso, onVerDestinatarios, onRetirar }) => (
  <article className="avs-aviso">
    <div className="avs-aviso__cabecera avs-aviso__cabecera--fija">
      <div className="avs-aviso__titulos">
        <div className="avs-aviso__fila"><h2 className="avs-aviso__titulo">{aviso.titulo}</h2></div>
        <span className="avs-aviso__meta">Para: {aviso.alcanceDetalle} · {formatDateTime(aviso.creadoEn)}</span>
      </div>
      {aviso.importante && (
        <span className="avs-aviso__estado"><span className="avs-importante"><AlertTriangle size={13} aria-hidden="true" /> Importante</span></span>
      )}
    </div>

    <div className="avs-aviso__cuerpo">
      <p className="avs-texto avs-texto--recortado">{aviso.cuerpo}</p>
      <ListaAdjuntos adjuntos={aviso.adjuntos} compacta />
      <div className="avs-estadisticas">
        <div><span className="avs-estadistica__rotulo">Leído</span>
          <Progreso valor={aviso.leidos} total={aviso.totalDestinatarios} unidad="" compacto etiqueta={`Leído por ${aviso.leidos} de ${aviso.totalDestinatarios}`} /></div>
        {aviso.requiereAccion && (
          <div><span className="avs-estadistica__rotulo">Hecho</span>
            <Progreso valor={aviso.completados} total={aviso.totalDestinatarios} unidad="" compacto etiqueta={`Hecho por ${aviso.completados} de ${aviso.totalDestinatarios}`} /></div>
        )}
      </div>
      <div className="avs-pie">
        {aviso.fechaLimite && <span className="avs-plazo"><CalendarClock size={14} aria-hidden="true" /> Hasta el {formatDate(aviso.fechaLimite)}</span>}
        <div className="avs-pie__botones">
          <Boton tamano="sm" variante="secundario" icono={Users} onClick={onVerDestinatarios}>Ver destinatarios</Boton>
          <Boton tamano="sm" variante="fantasma" icono={Trash2} className="avs-retirar" onClick={onRetirar}>Retirar</Boton>
        </div>
      </div>
    </div>
  </article>
)

export default AvisoEnviado
