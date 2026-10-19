// CV del estudiante: subir, ver, reemplazar, eliminar y decidir si las empresas lo encuentran en "Talento"
import { useEffect, useRef, useState } from 'react'
import { Eye, FileText, RefreshCw, Trash2, Upload } from 'lucide-react'
import { cambiarVisibilidadCv, eliminarCv, getArchivoCv, getMiCv, subirCv } from '../../curriculum'
import { abrirArchivo } from '../../../shared/utils/abrirArchivo'
import { usePerfil } from '../context/PerfilContext'
import { Boton, EstadoVacio, ModalConfirmacion, Panel } from '../../../shared/ui'
import AlertaPerfil from './ui/AlertaPerfil'
import { formatFechaLarga } from '../../../shared/utils/presentacion'
import { t } from '../../../shared/i18n'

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
  const [confirmarEliminar, setConfirmarEliminar] = useState(false)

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

  const cambiarVisibilidad = (visible) =>
    ejecutar(async () => setCv((await cambiarVisibilidadCv(visible)).data.data),
      visible ? 'Tu CV ahora aparece en Talento' : 'Tu CV ya no aparece en Talento')

  return (
    <Panel titulo="Mi CV" descripcion="Las empresas a las que postules y la coordinación de tu institución siempre pueden verlo.">
      <div className="pf-seccion">
        {mensaje && <AlertaPerfil type={mensaje.type}>{mensaje.texto}</AlertaPerfil>}

        {cargando ? (
          <div className="pf-cargando" role="status" aria-label={t('Cargando tu CV')} />
        ) : !cv ? (
          <EstadoVacio icono={FileText} titulo="Aún no subiste tu CV"
            accion={<Boton icono={Upload} cargando={ocupado} onClick={() => inputRef.current?.click()}>Subir CV</Boton>}>
            Súbelo para que las empresas conozcan tu perfil. Solo PDF, máximo 5 MB.
          </EstadoVacio>
        ) : (
          <>
            <div className="pf-cv">
              <FileText size={20} aria-hidden="true" className="pf-cv__icono" />
              <div className="pf-cv__textos">
                <span className="pf-cv__nombre">{cv.nombreArchivo}</span>
                <span className="pf-nota">{tamanoLegible(cv.tamanoBytes)} · {t('Actualizado el {{fecha}}', { fecha: formatFechaLarga(cv.subidoEn) })}</span>
              </div>
            </div>

            <div className="pf-acciones">
              <Boton tamano="sm" variante="secundario" icono={Eye} onClick={ver} disabled={ocupado}>Ver</Boton>
              <Boton tamano="sm" variante="secundario" icono={RefreshCw} onClick={() => inputRef.current?.click()} disabled={ocupado}>Reemplazar</Boton>
              <Boton tamano="sm" variante="fantasma" icono={Trash2} className="pf-peligro" onClick={() => setConfirmarEliminar(true)} disabled={ocupado}>Eliminar</Boton>
            </div>

            <label className="pf-interruptor">
              <input type="checkbox" checked={!!cv.visibleEmpresas} disabled={ocupado}
                onChange={(e) => cambiarVisibilidad(e.target.checked)} />
              <span>
                <strong>{t('Visible para las empresas de mi institución')}</strong>
                <span className="pf-nota">
                  {t('Aparecerás en el directorio de Talento y cualquier empresa de tu institución podrá ver tu CV. Puedes desactivarlo cuando quieras.')}
                </span>
              </span>
            </label>
          </>
        )}
      </div>
      <input ref={inputRef} type="file" accept="application/pdf" hidden onChange={onArchivo} />

      <ModalConfirmacion abierto={confirmarEliminar} onCerrar={() => setConfirmarEliminar(false)} peligro
        titulo="Eliminar tu CV" textoConfirmar="Eliminar CV" mensaje="Las empresas dejarán de poder verlo."
        onConfirmar={async () => { setConfirmarEliminar(false); await ejecutar(async () => { await eliminarCv(); setCv(null) }, 'CV eliminado') }} />
    </Panel>
  )
}

export default SeccionCV
