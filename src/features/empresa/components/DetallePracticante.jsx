// Detalle de un practicante abierto en su propia fila: credencial, recorrido, supervisor y acciones.
// Rechazar pide el motivo aquí mismo (antes, window.prompt). Mismas reglas por rol y estado que antes del rediseño.
import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Award, CircleCheckBig, Play, X } from 'lucide-react'
import { Aviso, Avatar, Boton, Campo } from '../../../shared/ui'
import { EstadoSolicitud } from '../../solicitudes'
import { BotonVerCv } from '../../curriculum'
import { formatDate, formatDateTime } from '../../../shared/utils/formatDate'
import './DetallePracticante.css'
import { t } from '../../../shared/i18n'

const MINIMO_MOTIVO = 5

const DetallePracticante = ({ practica: d, esEmpresa, supervisores, cambiarEstado, cambiando, cambiarSupervisor }) => {
  const [rechazando, setRechazando] = useState(false)
  const [finalizando, setFinalizando] = useState(false)
  const [nota, setNota] = useState('')
  const [motivo, setMotivo] = useState('')
  const [error, setError] = useState('')
  const [fallo, setFallo] = useState('')
  const [asignando, setAsignando] = useState(false)
  const idMotivo = useId()
  const contenedor = useRef(null)

  // Al abrir, el foco entra al detalle para que el teclado y los lectores de pantalla lo encuentren
  useEffect(() => { contenedor.current?.focus() }, [])
  useEffect(() => { if (rechazando) document.getElementById(idMotivo)?.focus() }, [rechazando, idMotivo])

  const confirmarRechazo = async (e) => {
    e.preventDefault()
    const texto = motivo.trim()
    if (texto.length < MINIMO_MOTIVO) { setError(t('Escribe el motivo (al menos {{minimo}} caracteres). El estudiante lo verá.', { minimo: MINIMO_MOTIVO })); return }
    setFallo('')
    try {
      await cambiarEstado(d.id, 'RECHAZADA', texto, { lanzar: true })
    } catch (err) {
      setFallo(err?.response?.data?.message || err?.message || 'No se pudo completar la acción. Inténtalo de nuevo.')
    }
  }

  const confirmarFinalizar = async (e) => {
    e.preventDefault()
    setFallo('')
    try {
      await cambiarEstado(d.id, 'FINALIZADA', undefined, { lanzar: true, nota })
    } catch (err) {
      setFallo(err?.response?.data?.message || err?.message || 'No se pudo finalizar la práctica. Inténtalo de nuevo.')
    }
  }

  const elegirSupervisor = async (e) => {
    setAsignando(true)
    try { await cambiarSupervisor(e.target.value) } finally { setAsignando(false) }
  }

  const acciones = []
  if (esEmpresa && d.estado === 'APROBADA') {
    acciones.push(<Boton key="rech" variante="secundario" icono={X} onClick={() => { setRechazando(true); setMotivo(''); setError(''); setFallo('') }}>Rechazar practicante</Boton>)
  }
  if (d.estado === 'APROBADA') {
    acciones.push(<Boton key="ini" icono={Play} cargando={cambiando} onClick={() => cambiarEstado(d.id, 'EN_CURSO')}>Iniciar práctica</Boton>)
  }
  if (d.estado === 'EN_CURSO') {
    acciones.push(<Boton key="fin" icono={CircleCheckBig} variante={d.horasCompletas ? 'primario' : 'secundario'}
      onClick={() => { setFinalizando(true); setNota(''); setFallo('') }}>Marcar como finalizada</Boton>)
  }

  return (
    <div ref={contenedor} className="dprac" tabIndex={-1} aria-label={t('Detalle de {{nombre}}', { nombre: d.estudiante?.nombre || t('el practicante') })}>
      <section className="dprac__credencial" aria-label={t('Credencial del practicante')}>
        <div className="dprac__franja">{t('Practicante')}</div>
        <div className="dprac__titular">
          <Avatar nombre={d.estudiante?.nombre} tamano="lg" className="ui-avatar--estudiante" decorativo />
          <div className="dprac__textos">
            <p className="dprac__nombre">{d.estudiante?.nombre || '—'}</p>
            <p className="dprac__sub">{d.estudiante?.carrera || t('Carrera no registrada')}</p>
          </div>
          {d.estudiante?.tieneCv && <BotonVerCv estudianteId={d.estudiante.id} />}
        </div>
        <dl className="dprac__datos">
          <div><dt>{t('Correo')}</dt><dd>{d.estudiante?.email || '—'}</dd></div>
          <div><dt>{t('Periodo')}</dt><dd className="dprac__tabular">{formatDate(d.fechaInicio)} — {formatDate(d.fechaFin)}</dd></div>
          {!esEmpresa && <div><dt>{t('Supervisor')}</dt><dd>{d.supervisor?.nombre || '—'}</dd></div>}
        </dl>
      </section>

      <EstadoSolicitud estadoActual={d.estado} />

      {d.horasCompletas && !finalizando && (
        <Aviso tono="ok" titulo="Completó sus horas">Ya puedes finalizar la práctica: se emitirá su constancia y se habilitarán las evaluaciones.</Aviso>
      )}
      {d.estado === 'FINALIZADA' && (
        <Aviso tono="info" titulo={d.finalizadaPor ? t('Finalizada por {{quien}}', { quien: d.finalizadaPor }) : 'Práctica finalizada'}
          accion={<Link className="ds-enlace" to={`/${esEmpresa ? 'empresa' : 'supervisor'}/seguimiento?solicitud=${d.id}&pestana=constancia`}><Award size={16} aria-hidden="true" /> {t('Ver constancia')}</Link>}>
          {d.finalizadaEn ? `${t('El {{fecha}}.', { fecha: formatDateTime(d.finalizadaEn) })} ` : ''}{t('La constancia ya está emitida.')}
        </Aviso>
      )}

      {esEmpresa && ['APROBADA', 'EN_CURSO'].includes(d.estado) && (
        <Campo como="select" etiqueta="Supervisor asignado" className="dprac__supervisor"
          value={d.supervisor ? String(d.supervisor.id) : ''} onChange={elegirSupervisor} disabled={asignando}
          ayuda={supervisores.length ? 'El supervisor valida sus horas y su bitácora.' : 'Aún no tienes supervisores activos: invítalos en Supervisores.'}>
          <option value="">{t('Sin supervisor asignado')}</option>
          {supervisores.map(s => <option key={s.id} value={String(s.id)}>{s.nombre}</option>)}
        </Campo>
      )}

      {finalizando ? (
        <form className="dprac__cierre" onSubmit={confirmarFinalizar} noValidate>
          <Aviso tono="info">El estudiante recibirá un correo con quién finalizó la práctica, la fecha, sus horas y el enlace a su constancia.</Aviso>
          {fallo && <Aviso tono="peligro">{fallo}</Aviso>}
          <Campo como="textarea" etiqueta="Mensaje para el estudiante (opcional)" rows={3} maxLength={500} value={nota}
            onChange={(e) => setNota(e.target.value)} placeholder="Ej.: Gracias por tu trabajo en el equipo. ¡Mucho éxito!"
            ayuda="Va en el correo que recibe el estudiante." />
          <div className="dprac__acciones">
            <Boton variante="secundario" onClick={() => setFinalizando(false)} disabled={cambiando}>Volver</Boton>
            <Boton type="submit" icono={CircleCheckBig} cargando={cambiando}>Finalizar práctica</Boton>
          </div>
        </form>
      ) : rechazando ? (
        <form className="dprac__cierre" onSubmit={confirmarRechazo} noValidate>
          <Aviso tono="pendiente">La práctica quedará rechazada y el estudiante verá el motivo.</Aviso>
          {fallo && <Aviso tono="peligro">{fallo}</Aviso>}
          <Campo id={idMotivo} como="textarea" etiqueta="Motivo" requerido rows={3} maxLength={500} value={motivo}
            error={error} ayuda="Se le comunicará al estudiante."
            onChange={(e) => { setMotivo(e.target.value); if (error) setError('') }} />
          <div className="dprac__acciones">
            <Boton variante="secundario" onClick={() => setRechazando(false)} disabled={cambiando}>Volver</Boton>
            <Boton type="submit" variante="peligro" cargando={cambiando}>Rechazar practicante</Boton>
          </div>
        </form>
      ) : acciones.length > 0 && <div className="dprac__acciones">{acciones}</div>}
    </div>
  )
}

export default DetallePracticante
