// Derechos ARCO desde Configuración: descargar mis datos y eliminar mi cuenta
import { useState } from 'react'
import { Download, Trash2 } from 'lucide-react'
import { descargarMisDatos, eliminarMiCuenta, pedirCodigoEliminacion } from '../api/privacidadApi'
import { useNotification } from '../../../shared/context/NotificationContext'
import Modal from '../../../shared/components/Modal/Modal'

const SeccionPrivacidad = ({ onCuentaEliminada }) => {
  const { success, error } = useNotification()
  const [descargando, setDescargando] = useState(false)
  const [paso, setPaso] = useState(null)   // null | 'confirmar' | 'codigo'
  const [codigo, setCodigo] = useState('')
  const [enviando, setEnviando] = useState(false)

  const descargar = async () => {
    setDescargando(true)
    try {
      const res = await descargarMisDatos()
      const url = URL.createObjectURL(res.data)
      const enlace = document.createElement('a')
      enlace.href = url
      enlace.download = `mis-datos-edutrack-${new Date().toISOString().slice(0, 10)}.json`
      enlace.click()
      setTimeout(() => URL.revokeObjectURL(url), 10_000)
      success('Descargamos una copia de tus datos')
    } catch (err) {
      error(err.response?.data?.message || 'No se pudieron descargar tus datos')
    } finally {
      setDescargando(false)
    }
  }

  const pedirCodigo = async () => {
    setEnviando(true)
    try {
      await pedirCodigoEliminacion()
      setPaso('codigo')
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo enviar el código')
    } finally {
      setEnviando(false)
    }
  }

  const eliminar = async () => {
    setEnviando(true)
    try {
      await eliminarMiCuenta(codigo.trim())
      setPaso(null)
      onCuentaEliminada()
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo eliminar la cuenta')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="config__privacidad">
      <div className="config__privacidad-fila">
        <div>
          <p className="config__privacidad-titulo">Descargar mis datos</p>
          <p className="config__hint">Una copia de tu información personal en EduTrack (archivo JSON).</p>
        </div>
        <button className="config__btn config__btn--outline" onClick={descargar} disabled={descargando}>
          <Download size={15} aria-hidden="true" /> {descargando ? 'Preparando…' : 'Descargar'}
        </button>
      </div>
      <div className="config__divider" />
      <div className="config__privacidad-fila">
        <div>
          <p className="config__privacidad-titulo">Eliminar mi cuenta</p>
          <p className="config__hint">Borra tus datos personales de forma definitiva.</p>
        </div>
        <button className="config__btn config__btn--danger" onClick={() => setPaso('confirmar')}>
          <Trash2 size={15} aria-hidden="true" /> Eliminar cuenta
        </button>
      </div>

      <Modal isOpen={Boolean(paso)} onClose={() => { setPaso(null); setCodigo('') }} title="Eliminar mi cuenta" size="sm">
        {paso === 'confirmar' && (
          <div className="config__eliminar">
            <p>Al eliminar tu cuenta:</p>
            <ul>
              <li>Se borran tu nombre, correo, foto y CV, y se cierran todas tus sesiones.</li>
              <li>Los registros de tus prácticas (horas, documentos, evaluaciones) los conserva tu institución de forma anónima, según su política de conservación.</li>
              <li>No se puede deshacer. Si quieres, descarga antes una copia de tus datos.</li>
            </ul>
            <div className="config__eliminar-acciones">
              <button className="config__btn config__btn--ghost" onClick={() => setPaso(null)}>Cancelar</button>
              <button className="config__btn config__btn--danger" onClick={pedirCodigo} disabled={enviando}>
                {enviando ? 'Enviando…' : 'Enviarme el código'}
              </button>
            </div>
          </div>
        )}
        {paso === 'codigo' && (
          <div className="config__eliminar">
            <p>Te enviamos un código de 6 dígitos a tu correo. Ingrésalo para confirmar.</p>
            <input className="config__input config__input--code" inputMode="numeric" maxLength={6} placeholder="000000"
              value={codigo} onChange={e => setCodigo(e.target.value)} autoComplete="one-time-code" aria-label="Código" />
            <div className="config__eliminar-acciones">
              <button className="config__btn config__btn--ghost" onClick={() => setPaso(null)}>Cancelar</button>
              <button className="config__btn config__btn--danger" onClick={eliminar} disabled={enviando || codigo.trim().length !== 6}>
                {enviando ? 'Eliminando…' : 'Eliminar definitivamente'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default SeccionPrivacidad
