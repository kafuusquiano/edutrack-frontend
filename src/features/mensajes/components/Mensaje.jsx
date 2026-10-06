// Un mensaje del chat: texto con adjuntos, solicitud de documento o evento del sistema
import { useRef, useState } from 'react'
import { Check, CheckCheck, FileCheck2, FileClock, Pencil, Trash2, Upload } from 'lucide-react'
import ListaAdjuntos from '../../comunicacion/components/ListaAdjuntos'
import Avatar from '../../comunicacion/components/Avatar'
import { getArchivoDocumento } from '../../../api/documentoApi'
import { abrirArchivo } from '../../../utils/abrirArchivo'
import { esEditable, hora } from '../utils/fechas'
import './mensajes.css'

const ROL = {
  COORDINADOR: 'Coordinación', ADMIN_INSTITUCION: 'Coordinación',
  EMPRESA: 'Empresa', SUPERVISOR_EMPRESA: 'Supervisor', ESTUDIANTE: 'Estudiante',
}

const SolicitudDocumento = ({ mensaje, esEstudiante, soloLectura, onEntregar }) => {
  const input = useRef(null)
  const [subiendo, setSubiendo] = useState(false)
  const entregado = Boolean(mensaje.documentoId)

  const elegir = async (e) => {
    const archivo = e.target.files?.[0]
    e.target.value = ''
    if (!archivo) return
    setSubiendo(true)
    try { await onEntregar(mensaje.id, archivo) } finally { setSubiendo(false) }
  }

  return (
    <div className={`msj-doc${entregado ? ' msj-doc--entregado' : ''}`}>
      <div className="msj-doc__cabecera">
        {entregado ? <FileCheck2 size={18} aria-hidden="true" /> : <FileClock size={18} aria-hidden="true" />}
        <div>
          <p className="msj-doc__titulo">{mensaje.tipoDocumentoEtiqueta}</p>
          <p className="msj-doc__estado">{entregado ? 'Entregado' : 'Pendiente de entrega'}</p>
        </div>
      </div>
      {mensaje.texto && <p className="msj-doc__nota">{mensaje.texto}</p>}
      {entregado ? (
        <button type="button" className="adj-chip" onClick={() => abrirArchivo(() => getArchivoDocumento(mensaje.documentoId))}>
          <FileCheck2 size={15} aria-hidden="true" />
          <span className="adj-chip__nombre">{mensaje.documentoNombre}</span>
        </button>
      ) : esEstudiante && !soloLectura && (
        <>
          <button type="button" className="com-btn com-btn--pri com-btn--sm" onClick={() => input.current?.click()} disabled={subiendo}>
            <Upload size={14} aria-hidden="true" /> {subiendo ? 'Subiendo…' : 'Subir documento'}
          </button>
          <input ref={input} type="file" accept=".pdf,.jpg,.jpeg,.png" hidden onChange={elegir} />
          <p className="msj-doc__ayuda">PDF, JPG o PNG · hasta 10 MB · quedará en los documentos de tu práctica</p>
        </>
      )}
    </div>
  )
}

const Mensaje = ({ mensaje, propio, mostrarAutor, visto, esEstudiante, soloLectura, usuarioId, onEditar, onEliminar, onEntregar }) => {
  const [editando, setEditando] = useState(false)
  const [texto, setTexto] = useState(mensaje.texto || '')

  if (mensaje.tipo === 'SISTEMA') {
    return <div className="msj-sistema" role="status">{mensaje.autorNombre} · {mensaje.texto} · {hora(mensaje.creadoEn)}</div>
  }

  const guardar = async () => {
    if (!texto.trim()) return
    await onEditar(mensaje.id, texto.trim())
    setEditando(false)
  }

  const editable = !soloLectura && esEditable(mensaje, usuarioId)

  return (
    <div className={`msj-fila${propio ? ' msj-fila--propia' : ''}`}>
      {!propio && (mostrarAutor ? <Avatar nombre={mensaje.autorNombre} foto={mensaje.autorFoto} tamano={30} /> : <span className="msj-fila__hueco" />)}
      <div className="msj-burbuja-envoltura">
        {!propio && mostrarAutor && (
          <p className="msj-autor">{mensaje.autorNombre}<span> · {ROL[mensaje.autorRol] || ''}</span></p>
        )}
        <div className={`msj-burbuja${propio ? ' msj-burbuja--propia' : ''}${mensaje.eliminado ? ' msj-burbuja--eliminada' : ''}`}>
          {mensaje.eliminado ? (
            <p className="msj-texto">Mensaje eliminado</p>
          ) : mensaje.tipo === 'SOLICITUD_DOCUMENTO' ? (
            <SolicitudDocumento mensaje={mensaje} esEstudiante={esEstudiante} soloLectura={soloLectura} onEntregar={onEntregar} />
          ) : editando ? (
            <div className="msj-edicion">
              <textarea className="msj-edicion__texto" value={texto} maxLength={4000} rows={2} autoFocus
                onChange={e => setTexto(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); guardar() }
                  if (e.key === 'Escape') setEditando(false)
                }} aria-label="Editar mensaje" />
              <div className="msj-edicion__botones">
                <button type="button" className="com-btn com-btn--sec com-btn--sm" onClick={() => setEditando(false)}>Cancelar</button>
                <button type="button" className="com-btn com-btn--pri com-btn--sm" onClick={guardar}>Guardar</button>
              </div>
            </div>
          ) : (
            <>
              {mensaje.texto && <p className="msj-texto">{mensaje.texto}</p>}
              <ListaAdjuntos adjuntos={mensaje.adjuntos} compacta />
            </>
          )}
          <span className="msj-meta">
            {mensaje.editadoEn && !mensaje.eliminado && 'editado · '}
            {hora(mensaje.creadoEn)}
            {propio && !mensaje.eliminado && (visto
              ? <CheckCheck size={13} className="msj-visto" aria-label="Visto" />
              : <Check size={13} aria-label="Enviado" />)}
          </span>
        </div>
        {editable && !editando && (
          <div className="msj-acciones">
            {mensaje.tipo === 'TEXTO' && (
              <button type="button" onClick={() => { setTexto(mensaje.texto || ''); setEditando(true) }} aria-label="Editar">
                <Pencil size={13} />
              </button>
            )}
            <button type="button" onClick={() => onEliminar(mensaje.id)} aria-label="Eliminar"><Trash2 size={13} /></button>
          </div>
        )}
      </div>
    </div>
  )
}

export default Mensaje
