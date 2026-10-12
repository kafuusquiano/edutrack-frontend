// src/features/avisos/pages/AvisosPage.jsx
// Estudiante: avisos recibidos. Coordinación, empresa y supervisor: avisos enviados y redactar uno nuevo.
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Megaphone, Plus } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import useFetch from '../../../shared/hooks/useFetch'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { useNotification } from '../../../shared/context/NotificationContext'
import { useEventosTiempoReal, useTiempoReal } from '../../../shared/realtime/TiempoRealContext'
import { completarAviso, getAvisosEnviados, getAvisosRecibidos, leerAviso, retirarAviso } from '../api/avisosApi'
import { ROLES } from '../../../config/constants'
import { Boton, Dialogo, EncabezadoPagina, EstadoError, EstadoVacio, ModalConfirmacion, Panel, Pestanas } from '../../../shared/ui'
import AvisoRecibido from '../components/AvisoRecibido'
import AvisoEnviado from '../components/AvisoEnviado'
import RedactarAviso from '../components/RedactarAviso'
import ListaDestinatarios from '../components/ListaDestinatarios'
import '../components/avisos.css'

const Cargando = () => <div className="avs-cargando" role="status" aria-label="Cargando avisos" />

/* ── Estudiante ── */
const FILTROS = [
  { clave: 'todos',      etiqueta: 'Todos',      cumple: () => true },
  { clave: 'sin-leer',   etiqueta: 'Sin leer',   cumple: a => !a.leidoEn },
  { clave: 'pendientes', etiqueta: 'Pendientes', cumple: a => a.requiereAccion && !a.completadoEn },
]

const Recibidos = () => {
  const [params] = useSearchParams()
  const { error } = useNotification()
  const { refrescarContadores } = useTiempoReal()
  const { data, loading, error: errorCarga, refetch } = useFetch(getAvisosRecibidos, [], { silencioso: true })
  const [avisos, setAvisos] = useState([])
  const [abierto, setAbierto] = useState(null)
  const [filtro, setFiltro] = useState('todos')
  const [completando, setCompletando] = useState(null)
  const refs = useRef({})

  useEffect(() => { if (data) setAvisos(data) }, [data])
  useEventosTiempoReal(['AVISO'], refetch)

  const abrir = async (aviso) => {
    setAbierto(aviso.id)
    if (aviso.leidoEn) return
    setAvisos(lista => lista.map(a => (a.id === aviso.id ? { ...a, leidoEn: new Date().toISOString() } : a)))
    try {
      await leerAviso(aviso.id)
      refrescarContadores()
    } catch { /* se reintenta al volver a abrirlo */ }
  }

  // Enlace desde una notificación: ?aviso=ID abre ese aviso
  const desdeEnlace = Number(params.get('aviso'))
  useEffect(() => {
    if (!desdeEnlace || !avisos.length) return
    const aviso = avisos.find(a => a.id === desdeEnlace)
    if (aviso && abierto !== aviso.id) {
      abrir(aviso)
      setTimeout(() => refs.current[aviso.id]?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50)
    }
  }, [desdeEnlace, avisos.length])

  const completar = async (aviso, hecho) => {
    setCompletando(aviso.id)
    try {
      const res = await completarAviso(aviso.id, hecho)
      setAvisos(lista => lista.map(a => (a.id === aviso.id ? res.data.data : a)))
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo actualizar')
    } finally {
      setCompletando(null)
    }
  }

  const conteo = useMemo(() => Object.fromEntries(FILTROS.map(f => [f.clave, avisos.filter(f.cumple).length])), [avisos])
  const lista = avisos.filter(FILTROS.find(f => f.clave === filtro).cumple)
  // Solo la primera carga muestra el esqueleto; las recargas por tiempo real dejan la lista y el resumen en su sitio
  const primeraCarga = loading && !data
  const resumen = [
    conteo['sin-leer'] > 0 ? `${conteo['sin-leer']} sin leer` : null,
    conteo.pendientes > 0 ? `${conteo.pendientes} tarea${conteo.pendientes === 1 ? '' : 's'} pendiente${conteo.pendientes === 1 ? '' : 's'}` : null,
  ].filter(Boolean).join(' · ') || 'Estás al día'

  return (
    <>
      <EncabezadoPagina titulo="Avisos" descripcion={primeraCarga ? 'Avisos de tu coordinación, empresa o supervisor.' : resumen} />
      <Pestanas etiqueta="Filtrar avisos" valor={filtro} onCambiar={setFiltro}
        opciones={FILTROS.map(f => ({ valor: f.clave, etiqueta: f.etiqueta, conteo: f.clave === 'todos' || primeraCarga ? undefined : conteo[f.clave] }))} />
      {errorCarga && !data ? <Panel><EstadoError onReintentar={refetch}>{errorCarga}</EstadoError></Panel>
        : primeraCarga ? <Cargando />
        : lista.length === 0 ? (
          <Panel>
            <EstadoVacio icono={Megaphone} titulo={filtro === 'todos' ? 'Aún no tienes avisos' : 'Nada por aquí'}>
              Los avisos de tu coordinación, empresa o supervisor aparecerán aquí.
            </EstadoVacio>
          </Panel>
        ) : (
          <div className="avs-lista">
            {lista.map(a => (
              <AvisoRecibido key={a.id} ref={el => { refs.current[a.id] = el }} aviso={a}
                abierto={abierto === a.id}
                onAlternar={() => (abierto === a.id ? setAbierto(null) : abrir(a))}
                onCompletar={(hecho) => completar(a, hecho)}
                completando={completando === a.id} />
            ))}
          </div>
        )}
    </>
  )
}

/* ── Quien envía ── */
const Enviados = () => {
  const { success } = useNotification()
  const { data, loading, error, refetch } = useFetch(getAvisosEnviados, [], { silencioso: true })
  const [redactando, setRedactando] = useState(false)
  const [destinatariosDe, setDestinatariosDe] = useState(null)
  const [retirando, setRetirando] = useState(null)
  const avisos = data || []

  return (
    <>
      <EncabezadoPagina titulo="Avisos" descripcion="Comunica fechas, entregas y novedades a tus estudiantes."
        acciones={<Boton icono={Plus} onClick={() => setRedactando(true)}>Nuevo aviso</Boton>} />

      {error && !data ? <Panel><EstadoError onReintentar={refetch}>{error}</EstadoError></Panel>
        : loading && !data ? <Cargando />
        : avisos.length === 0 ? (
          <Panel>
            <EstadoVacio icono={Megaphone} titulo="Todavía no enviaste avisos">
              Escribe a un estudiante, a una carrera o a todos a la vez. Puedes adjuntar archivos y pedir una tarea con fecha límite.
            </EstadoVacio>
          </Panel>
        ) : (
          <div className="avs-lista">
            {avisos.map(a => (
              <AvisoEnviado key={a.id} aviso={a} onVerDestinatarios={() => setDestinatariosDe(a)} onRetirar={() => setRetirando(a)} />
            ))}
          </div>
        )}

      <Dialogo abierto={redactando} onCerrar={() => setRedactando(false)} titulo="Nuevo aviso" tamano="lg"
        descripcion="Llega a la bandeja de cada estudiante; si es importante, también por correo.">
        {redactando && <RedactarAviso onCancelar={() => setRedactando(false)} onEnviado={() => { setRedactando(false); refetch() }} />}
      </Dialogo>

      <Dialogo abierto={Boolean(destinatariosDe)} onCerrar={() => setDestinatariosDe(null)}
        titulo="Destinatarios" descripcion={destinatariosDe?.titulo}>
        {destinatariosDe && <ListaDestinatarios aviso={destinatariosDe} />}
      </Dialogo>

      <ModalConfirmacion abierto={Boolean(retirando)} onCerrar={() => setRetirando(null)} peligro
        titulo="Retirar aviso" textoConfirmar="Retirar aviso"
        mensaje="Los estudiantes dejarán de verlo y se borrarán sus archivos adjuntos. No se puede deshacer."
        onConfirmar={async () => { await retirarAviso(retirando.id); success('Aviso retirado'); setRetirando(null); refetch() }} />
    </>
  )
}

const AvisosPage = () => {
  const { user } = useAuthContext()
  return (
    <MainLayout title="Avisos">
      <div className="avs">
        {user?.rol === ROLES.ESTUDIANTE ? <Recibidos /> : <Enviados />}
      </div>
    </MainLayout>
  )
}

export default AvisosPage
