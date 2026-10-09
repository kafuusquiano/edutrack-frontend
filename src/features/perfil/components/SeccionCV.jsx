// CV del estudiante: subir, ver, reemplazar, eliminar y decidir si las empresas lo encuentran en "Talento"
import { useEffect, useRef, useState } from 'react'
import { Eye, FileText, RefreshCw, Trash2, Upload } from 'lucide-react'
import { cambiarVisibilidadCv, eliminarCv, getArchivoCv, getMiCv, subirCv } from '../../curriculum'
import { abrirArchivo } from '../../../shared/utils/abrirArchivo'
import { usePerfil } from '../context/PerfilContext'
import AlertaPerfil from './ui/AlertaPerfil'
import EncabezadoSeccion from './ui/EncabezadoSeccion'
import { formatFechaLarga } from '../../../shared/utils/presentacion'

const MAX_BYTES = 5 * 1024 * 1024

const tamanoLegible = (bytes) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`

const SeccionCV = () => {
  const { usuario } = usePerfil()
  const inputRef = useRef(null)
  const [cv,        setCv]        = useState(null)
  const [cargando,  setCargando]  = useState(true)
  const [ocupado,   setOcupado]   = useState(false)
  const [mensaje,   setMensaje]   = useState(null)   // { type: 'success' | 'error', texto }

  useEffect(() => {
    getMiCv()
      .then(res => setCv(res.data.data))
      .catch(() => setMensaje({ type: 'error', texto: 'No se pudo cargar tu CV' }))
      .finally(() => setCargando(false))
  }, [])

  const ejecutar = async (accion, textoExito) => {
    setOcupado(true); setMensaje(null)
    try {
      await accion()
      if (textoExito) setMensaje({ type: 'success', texto: textoExito })
    } catch (err) {
      setMensaje({ type: 'error', texto: err.response?.data?.message || 'No se pudo completar la acción' })
    } finally { setOcupado(false) }
  }

  const onArchivo = (e) => {
    const archivo = e.target.files?.[0]
    e.target.value = ''
    if (!archivo) return
    if (archivo.type !== 'application/pdf') { setMensaje({ type: 'error', texto: 'El CV debe ser un PDF' }); return }
    if (archivo.size > MAX_BYTES)           { setMensaje({ type: 'error', texto: 'El CV no debe superar 5 MB' }); return }
    ejecutar(async () => setCv((await subirCv(archivo)).data.data), cv ? 'CV reemplazado' : 'CV subido')
  }

  const ver = () => ejecutar(() => abrirArchivo(() => getArchivoCv(usuario.id)))

  const eliminar = () => {
    if (!window.confirm('¿Eliminar tu CV? Las empresas dejarán de poder verlo.')) return
    ejecutar(async () => { await eliminarCv(); setCv(null) }, 'CV eliminado')
  }

  const cambiarVisibilidad = (visible) =>
    ejecutar(async () => setCv((await cambiarVisibilidadCv(visible)).data.data),
      visible ? 'Tu CV ahora aparece en Talento' : 'Tu CV ya no aparece en Talento')

  return (
    <div className="perfil__section">
      <EncabezadoSeccion titulo="Mi CV" />
      {mensaje && <AlertaPerfil type={mensaje.type}>{mensaje.texto}</AlertaPerfil>}

      {cargando ? (
        <p className="perfil-cv__nota">Cargando…</p>
      ) : !cv ? (
        <div className="perfil-cv__vacio">
          <FileText size={28} className="perfil-cv__vacio-icono" />
          <p className="perfil-cv__vacio-texto">
            Sube tu CV para que las empresas conozcan tu perfil. Solo PDF, máximo 5 MB.
          </p>
          <button type="button" className="perfil__btn perfil__btn--primary"
            onClick={() => inputRef.current?.click()} disabled={ocupado}>
            <Upload size={15} /> {ocupado ? 'Subiendo…' : 'Subir CV'}
          </button>
        </div>
      ) : (
        <>
          <div className="perfil-cv__archivo">
            <div className="perfil__row-icon"><FileText size={15} /></div>
            <div className="perfil-cv__archivo-info">
              <span className="perfil__row-value">{cv.nombreArchivo}</span>
              <span className="perfil-cv__nota">
                {tamanoLegible(cv.tamanoBytes)} · Actualizado el {formatFechaLarga(cv.subidoEn)}
              </span>
            </div>
          </div>

          <div className="perfil-cv__acciones">
            <button type="button" className="perfil__btn perfil__btn--secondary" onClick={ver} disabled={ocupado}>
              <Eye size={15} /> Ver
            </button>
            <button type="button" className="perfil__btn perfil__btn--secondary"
              onClick={() => inputRef.current?.click()} disabled={ocupado}>
              <RefreshCw size={15} /> Reemplazar
            </button>
            <button type="button" className="perfil__btn perfil__btn--ghost perfil-cv__eliminar"
              onClick={eliminar} disabled={ocupado}>
              <Trash2 size={15} /> Eliminar
            </button>
          </div>

          <label className="perfil-cv__visibilidad">
            <input type="checkbox" checked={!!cv.visibleEmpresas} disabled={ocupado}
              onChange={(e) => cambiarVisibilidad(e.target.checked)} />
            <span>
              <strong>Visible para las empresas de mi institución</strong>
              <span className="perfil-cv__nota">
                Aparecerás en el directorio de Talento y cualquier empresa de tu institución podrá ver tu CV.
                Puedes desactivarlo cuando quieras.
              </span>
            </span>
          </label>
        </>
      )}

      <p className="perfil-cv__nota">
        Las empresas a las que postules y la coordinación de tu institución siempre pueden ver tu CV.
      </p>
      <input ref={inputRef} type="file" accept="application/pdf" hidden onChange={onArchivo} />
    </div>
  )
}

export default SeccionCV
