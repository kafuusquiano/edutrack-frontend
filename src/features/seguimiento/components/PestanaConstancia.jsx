// Constancia: descarga del PDF, enlace de verificación y anulación (coordinación)
import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { Award, Copy, Download, ExternalLink, ShieldX } from 'lucide-react'
import useFetch from '../../../shared/hooks/useFetch'
import { anularConstancia, getConstancia, getConstanciaPdf } from '../api/seguimientoApi'
import { useNotification } from '../../../shared/context/NotificationContext'
import { abrirArchivo } from '../../../shared/utils/abrirArchivo'
import { Boton, EstadoError, EstadoVacio, ModalConfirmacion } from '../../../shared/ui'
import { formatDate, formatDateTime } from '../../../shared/utils/formatDate'
import './seguimiento.css'
import { t } from '../../../shared/i18n'

/** Marca de validez: QR del enlace público de verificación (el mismo que lleva el PDF) */
const QrVerificacion = ({ url, valida }) => {
  const [src, setSrc] = useState(null)
  useEffect(() => {
    let vivo = true
    QRCode.toDataURL(url, { margin: 1, width: 240, color: { dark: '#011961', light: '#FFFFFF' } })
      .then(d => { if (vivo) setSrc(d) }).catch(() => setSrc(null))
    return () => { vivo = false }
  }, [url])
  if (!src) return null
  return (
    <figure className={`seg-constancia__qr${valida ? '' : ' es-anulada'}`}>
      <img src={src} alt={t('Código QR del enlace público de verificación')} width="120" height="120" />
      <figcaption>{t(valida ? 'Escanéalo para verificarla' : 'Anulada')}</figcaption>
    </figure>
  )
}

const PestanaConstancia = ({ practica, esCoordinacion }) => {
  const { success, error } = useNotification()
  const finalizada = practica.estado === 'FINALIZADA'
  const { data: c, loading, error: errorCarga, refetch } = useFetch(
    () => (finalizada ? getConstancia(practica.id) : Promise.resolve({ data: null })), [practica.id, finalizada])
  const [anulando, setAnulando] = useState(false)

  if (!finalizada) {
    return (
      <EstadoVacio icono={Award} titulo="La constancia se emite al finalizar la práctica">
        Requisito: completar las horas exigidas por la institución, aprobadas por la empresa o el supervisor.
        Después, la empresa finaliza la práctica y la constancia queda disponible aquí.
      </EstadoVacio>
    )
  }
  if (errorCarga) return <EstadoError onReintentar={refetch}>{errorCarga}</EstadoError>
  if (loading) return <div className="seg-cargando" aria-label={t('Cargando la constancia')} />
  if (!c) return null

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(c.urlVerificacion)
      success('Enlace de verificación copiado')
    } catch {
      error('No se pudo copiar el enlace')
    }
  }

  return (
    <div className="seg-constancia">
      {/* La constancia como credencial verificable: banda, código y datos */}
      <article className={`seg-constancia__credencial${c.valida ? '' : ' es-anulada'}`}>
        <header className="seg-constancia__franja">
          <Award size={18} aria-hidden="true" />
          <span>{t(c.valida ? 'Constancia de prácticas' : 'Constancia anulada')}</span>
          <code className="seg-constancia__codigo">{c.codigo}</code>
        </header>
        <div className="seg-constancia__cuerpo">
          <dl className="seg-constancia__datos">
          <div><dt>{t('Horas validadas')}</dt><dd className="seg-constancia__cifra">{c.horasAprobadas} h</dd></div>
          <div><dt>{t('Periodo')}</dt><dd>{formatDate(c.fechaInicio)} — {formatDate(c.fechaFin)}</dd></div>
          <div><dt>{t('Empresa')}</dt><dd>{c.empresaNombre}</dd></div>
          {c.supervisorNombre && <div><dt>{t('Supervisor')}</dt><dd>{c.supervisorNombre}</dd></div>}
          {c.promedioEvaluacion != null && <div><dt>{t('Evaluación de la empresa')}</dt><dd>{t('{{valor}} de 5', { valor: c.promedioEvaluacion })}</dd></div>}
          <div><dt>{t('Emitida')}</dt><dd>{formatDateTime(c.emitidaEn)}</dd></div>
        </dl>
          {c.urlVerificacion && <QrVerificacion url={c.urlVerificacion} valida={c.valida} />}
        </div>
        {!c.valida && <p className="seg-hora__motivo seg-constancia__motivo">{t('Motivo de la anulación: {{motivo}}', { motivo: c.motivoAnulacion })}</p>}
      </article>

      {c.valida && (
        <div className="seg-acciones">
          <Boton icono={Download} onClick={() => abrirArchivo(() => getConstanciaPdf(practica.id)).catch(() => error('No se pudo abrir la constancia'))}>
            Descargar PDF
          </Boton>
          <Boton variante="secundario" icono={Copy} onClick={copiar}>Copiar enlace de verificación</Boton>
          <a className="ui-boton ui-boton--secundario ui-boton--md" href={c.urlVerificacion} target="_blank" rel="noopener noreferrer">
            <ExternalLink size={16} aria-hidden="true" /><span>{t('Ver verificación pública')}</span>
          </a>
          {esCoordinacion && <Boton variante="fantasma" icono={ShieldX} className="seg-anular" onClick={() => setAnulando(true)}>Anular constancia</Boton>}
        </div>
      )}

      <ModalConfirmacion abierto={anulando} onCerrar={() => setAnulando(false)} peligro
        titulo="Anular constancia" textoConfirmar="Anular constancia"
        mensaje="La verificación pública mostrará que la constancia fue anulada y ya no se podrá descargar. No se puede deshacer."
        pedirMotivo ayudaMotivo="Se mostrará en la verificación pública."
        onConfirmar={async (motivo) => { await anularConstancia(practica.id, motivo); success('Constancia anulada'); setAnulando(false); refetch() }} />
    </div>
  )
}

export default PestanaConstancia
