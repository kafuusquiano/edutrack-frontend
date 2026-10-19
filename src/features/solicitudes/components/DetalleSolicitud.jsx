// Detalle de una solicitud abierto en su propia fila: recorrido, datos y acciones según rol y estado.
// Rechazar o cancelar piden el motivo aquí mismo (sin un diálogo encima de otro).
import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Award, Check, X } from 'lucide-react'
import { Aviso, Avatar, Boton, Campo } from '../../../shared/ui'
import { BotonVerCv } from '../../curriculum'
import EstadoSolicitud from './EstadoSolicitud'
import { PIDEN_MOTIVO } from '../hooks/useSolicitudes'
import { formatDate } from '../../../shared/utils/formatDate'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { RUTAS_POR_ROL } from '../../../config/rutasPorRol'
import './DetalleSolicitud.css'
import { t } from '../../../shared/i18n'

/** Cambios que cierran la práctica (todos piden motivo) */
const CIERRES = {
  rechazarSolicitud:   { estado: 'RECHAZADA', boton: 'Rechazar solicitud', aviso: 'El estudiante verá el motivo en el detalle de su solicitud.' },
  cancelarPractica:    { estado: 'CANCELADA', boton: 'Cancelar práctica',  aviso: 'La práctica quedará cerrada sin completar las horas. No se puede deshacer.' },
}
const MINIMO_MOTIVO = 5

const DetalleSolicitud = ({ solicitud: d, esEstudiante, esCoordinacion, cambiarEstado, cambiando }) => {
  const { user } = useAuthContext()
  const [cierre, setCierre] = useState(null)
  const [motivo, setMotivo] = useState('')
  const [error, setError] = useState('')
  const [fallo, setFallo] = useState('')
  const idMotivo = useId()
  const contenedor = useRef(null)

  // Al abrir, el foco entra al detalle para que el teclado y los lectores de pantalla lo encuentren
  useEffect(() => { contenedor.current?.focus() }, [])
  useEffect(() => { if (cierre) document.getElementById(idMotivo)?.focus() }, [cierre, idMotivo])

  const abrirCierre = (tipo) => { setCierre(tipo); setMotivo(''); setError(''); setFallo('') }

  const confirmarCierre = async (e) => {
    e.preventDefault()
    const texto = motivo.trim()
    if (texto.length < MINIMO_MOTIVO) { setError(t('Escribe el motivo (al menos {{minimo}} caracteres). La otra parte lo verá.', { minimo: MINIMO_MOTIVO })); return }
    setFallo('')
    try {
      await cambiarEstado(d.id, CIERRES[cierre].estado, texto, { lanzar: true })
    } catch (err) {
      setFallo(err?.response?.data?.message || 'No se pudo completar la acción. Inténtalo de nuevo.')
    }
  }

  // Acciones según rol y estado (mismas reglas que antes del rediseño). La empresa gestiona sus practicantes
  // en Practicantes: esta página solo se monta para estudiante y coordinación (app/router/rutas.jsx)
  const acciones = []
  if (esCoordinacion && d.estado === 'PENDIENTE') {
    acciones.push(<Boton key="rech" variante="secundario" icono={X} onClick={() => abrirCierre('rechazarSolicitud')}>Rechazar solicitud</Boton>)
    acciones.push(<Boton key="apr" icono={Check} cargando={cambiando} onClick={() => cambiarEstado(d.id, 'APROBADA')}>Aprobar solicitud</Boton>)
  }
  if (esCoordinacion && (d.estado === 'APROBADA' || d.estado === 'EN_CURSO')) {
    acciones.push(<Boton key="canc" variante="secundario" onClick={() => abrirCierre('cancelarPractica')}>Cancelar práctica</Boton>)
  }

  const c = cierre && CIERRES[cierre]

  return (
    <div ref={contenedor} className="dsol" tabIndex={-1} aria-label={t('Detalle de la solicitud en {{empresa}}', { empresa: d.empresa?.nombre || t('la empresa') })}>
      {/* Credencial de la práctica: quién es, con qué empresa y en qué periodo */}
      <section className="dsol__credencial" aria-label={t('Credencial de la práctica')}>
        <div className="dsol__franja">{t('Práctica preprofesional')}</div>
        <div className="dsol__titular">
          <Avatar nombre={d.estudiante?.nombre || d.empresa?.nombre} tamano="lg" className={d.estudiante ? 'ui-avatar--estudiante' : undefined} />
          <div className="dsol__titular-textos">
            <p className="dsol__nombre">{d.estudiante?.nombre || d.empresa?.nombre || '—'}</p>
            <p className="dsol__periodo">{formatDate(d.fechaInicio)} — {formatDate(d.fechaFin)}</p>
          </div>
          {!esEstudiante && d.estudiante?.tieneCv && <BotonVerCv estudianteId={d.estudiante.id} />}
        </div>
        <dl className="dsol__partes">
          <div className="dsol__parte dsol__parte--institucion"><dt>{t('Institución')}</dt><dd>{user?.institucionNombre || '—'}</dd></div>
          <div className="dsol__parte dsol__parte--empresa"><dt>{t('Empresa')}</dt><dd>{d.empresa?.nombre || '—'}</dd></div>
        </dl>
      </section>

      <EstadoSolicitud estadoActual={d.estado} />

      {d.estado === 'FINALIZADA' && RUTAS_POR_ROL[user?.rol]?.seguimiento && (
        <Aviso tono="ok" titulo={d.finalizadaPor ? t('Finalizada por {{quien}}', { quien: d.finalizadaPor }) : 'Práctica finalizada'}
          accion={<Link className="ds-enlace" to={`${RUTAS_POR_ROL[user.rol].seguimiento}?solicitud=${d.id}&pestana=constancia`}>
            <Award size={16} aria-hidden="true" /> {t('Ver constancia')}</Link>}>
          La constancia verificable ya está emitida.
        </Aviso>
      )}

      <dl className="dsol__datos">
        <div className="dsol__ancho"><dt>{t('Descripción')}</dt><dd>{d.descripcion || t('Sin descripción registrada.')}</dd></div>
        {d.motivoEstado && PIDEN_MOTIVO.includes(d.estado) && (
          <div className="dsol__ancho">
            <dt>{t(d.estado === 'RECHAZADA' ? 'Motivo del rechazo' : 'Motivo de la cancelación')}</dt>
            <dd>{d.motivoEstado}</dd>
          </div>
        )}
      </dl>

      {c ? (
        <form className="dsol__cierre" onSubmit={confirmarCierre} noValidate>
          <Aviso tono="pendiente">{c.aviso}</Aviso>
          {fallo && <Aviso tono="peligro">{fallo}</Aviso>}
          <Campo id={idMotivo} como="textarea" etiqueta="Motivo" requerido rows={3} maxLength={500} value={motivo}
            error={error} ayuda="Se le comunicará al estudiante."
            onChange={(e) => { setMotivo(e.target.value); if (error) setError('') }} />
          <div className="dsol__acciones">
            <Boton variante="secundario" onClick={() => setCierre(null)} disabled={cambiando}>Volver</Boton>
            <Boton type="submit" variante="peligro" cargando={cambiando}>{c.boton}</Boton>
          </div>
        </form>
      ) : acciones.length > 0 && <div className="dsol__acciones">{acciones}</div>}
    </div>
  )
}

export default DetalleSolicitud
