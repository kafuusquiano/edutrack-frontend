// Derechos ARCO desde Configuración: descargar mis datos y eliminar mi cuenta
import { useState } from 'react'
import { Download, Trash2 } from 'lucide-react'
import { descargarMisDatos, eliminarMiCuenta, pedirCodigoEliminacion } from '../api/privacidadApi'
import { useNotification } from '../../../shared/context/NotificationContext'
import { Aviso, Boton, Campo, Dialogo } from '../../../shared/ui'
import { t } from '../../../shared/i18n'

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

  const cerrar = () => { setPaso(null); setCodigo('') }

  return (
    <div className="cfg-secciones">
      <div className="cfg-fila">
        <span className="cfg-fila__icono"><Download size={20} aria-hidden="true" /></span>
        <div className="cfg-fila__textos">
          <p className="cfg-fila__titulo">{t('Descargar mis datos')}</p>
          <p className="cfg-nota">{t('Una copia de tu información personal en EduTrack (archivo JSON).')}</p>
        </div>
        <Boton tamano="sm" variante="secundario" cargando={descargando} onClick={descargar}>Descargar</Boton>
      </div>
      <div className="cfg-fila">
        <span className="cfg-fila__icono cfg-fila__icono--peligro"><Trash2 size={20} aria-hidden="true" /></span>
        <div className="cfg-fila__textos">
          <p className="cfg-fila__titulo">{t('Eliminar mi cuenta')}</p>
          <p className="cfg-nota">{t('Borra tus datos personales de forma definitiva.')}</p>
        </div>
        <Boton tamano="sm" variante="peligro" onClick={() => setPaso('confirmar')}>Eliminar cuenta</Boton>
      </div>

      <Dialogo abierto={Boolean(paso)} onCerrar={cerrar} cerrable={!enviando} titulo="Eliminar mi cuenta" tamano="sm"
        pie={paso === 'confirmar' ? <>
          <Boton variante="secundario" onClick={cerrar}>Cancelar</Boton>
          <Boton variante="peligro" cargando={enviando} onClick={pedirCodigo}>Enviarme el código</Boton>
        </> : <>
          <Boton variante="secundario" onClick={cerrar} disabled={enviando}>Cancelar</Boton>
          <Boton variante="peligro" cargando={enviando} disabled={codigo.trim().length !== 6} onClick={eliminar}>Eliminar definitivamente</Boton>
        </>}>
        {paso === 'confirmar' && (
          <div className="cfg-eliminar">
            <p>{t('Al eliminar tu cuenta:')}</p>
            <ul>
              <li>{t('Se borran tu nombre, correo, foto y CV, y se cierran todas tus sesiones.')}</li>
              <li>{t('Los registros de tus prácticas (horas, documentos, evaluaciones) los conserva tu institución de forma anónima, según su política de conservación.')}</li>
              <li>{t('No se puede deshacer. Si quieres, descarga antes una copia de tus datos.')}</li>
            </ul>
          </div>
        )}
        {paso === 'codigo' && (
          <div className="cfg-eliminar">
            <Aviso tono="info">Te enviamos un código de 6 dígitos a tu correo. Ingrésalo para confirmar.</Aviso>
            <Campo etiqueta="Código" className="cfg-codigo" inputMode="numeric" maxLength={6} placeholder="000000"
              value={codigo} onChange={e => setCodigo(e.target.value)} autoComplete="one-time-code" />
          </div>
        )}
      </Dialogo>
    </div>
  )
}

export default SeccionPrivacidad
