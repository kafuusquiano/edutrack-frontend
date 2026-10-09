// src/features/avisos/pages/AvisosPage.jsx
// Estudiante: avisos recibidos. Coordinación, empresa y supervisor: avisos enviados y redactar uno nuevo.
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Megaphone, Plus } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import Modal from '../../../shared/components/Modal/Modal'
import useFetch from '../../../shared/hooks/useFetch'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { useNotification } from '../../../shared/context/NotificationContext'
import { useEventosTiempoReal, useTiempoReal } from '../../../shared/realtime/TiempoRealContext'
import { completarAviso, getAvisosEnviados, getAvisosRecibidos, leerAviso, retirarAviso } from '../api/avisosApi'
import { ROLES } from '../../../config/constants'
import AvisoRecibido from '../components/AvisoRecibido'
import AvisoEnviado from '../components/AvisoEnviado'
import RedactarAviso from '../components/RedactarAviso'
import ListaDestinatarios from '../components/ListaDestinatarios'
import '../../../shared/styles/paneles.css'

const Vacio = ({ titulo, sub }) => (
  <div className="av-vacio">
    <span className="av-vacio__icono"><Megaphone size={34} strokeWidth={1.5} aria-hidden="true" /></span>
    <p className="av-vacio__titulo">{titulo}</p>
    <p className="av-vacio__sub">{sub}</p>
  </div>
)

const Esqueleto = () => (
  <div className="av-lista">
    {[0, 1, 2].map(i => <div key={i} className="av-esqueleto" style={{ animationDelay: `${i * .08}s` }} />)}
  </div>
)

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
  const { data, loading, refetch } = useFetch(getAvisosRecibidos)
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

  return (
    <>
      <div className="av-cabecera">
        <div>
          <h2 className="av-cabecera__titulo">Avisos</h2>
          <p className="av-cabecera__sub">
            {conteo['sin-leer'] > 0 ? `${conteo['sin-leer']} sin leer` : 'Estás al día'}
            {conteo.pendientes > 0 && ` · ${conteo.pendientes} tarea${conteo.pendientes === 1 ? '' : 's'} pendiente${conteo.pendientes === 1 ? '' : 's'}`}
          </p>
        </div>
      </div>
      <div className="av-filtros" role="tablist">
        {FILTROS.map(f => (
          <button key={f.clave} type="button" role="tab" aria-selected={filtro === f.clave}
            className={`av-filtro${filtro === f.clave ? ' av-filtro--activo' : ''}`} onClick={() => setFiltro(f.clave)}>
            {f.etiqueta}
            {f.clave !== 'todos' && conteo[f.clave] > 0 && <span className="av-filtro__num">{conteo[f.clave]}</span>}
          </button>
        ))}
      </div>
      {loading && !avisos.length ? <Esqueleto /> : lista.length === 0 ? (
        <Vacio titulo={filtro === 'todos' ? 'Aún no tienes avisos' : 'Nada por aquí'}
          sub="Los avisos de tu coordinación, empresa o supervisor aparecerán aquí." />
      ) : (
        <div className="av-lista">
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
  const { success, error } = useNotification()
  const { data, loading, refetch } = useFetch(getAvisosEnviados)
  const [redactando, setRedactando] = useState(false)
  const [destinatariosDe, setDestinatariosDe] = useState(null)
  const [retirando, setRetirando] = useState(null)

  const retirar = async () => {
    try {
      await retirarAviso(retirando.id)
      success('Aviso retirado')
      setRetirando(null)
      refetch()
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo retirar el aviso')
    }
  }

  const avisos = data || []
  return (
    <>
      <div className="av-cabecera">
        <div>
          <h2 className="av-cabecera__titulo">Avisos</h2>
          <p className="av-cabecera__sub">Comunica fechas, entregas y novedades a tus estudiantes</p>
        </div>
        <button type="button" className="com-btn com-btn--pri" onClick={() => setRedactando(true)}>
          <Plus size={16} aria-hidden="true" /> Nuevo aviso
        </button>
      </div>

      {loading ? <Esqueleto /> : avisos.length === 0 ? (
        <Vacio titulo="Todavía no enviaste avisos"
          sub="Escribe a un estudiante, a una carrera o a todos a la vez. Puedes adjuntar archivos y pedir una tarea con fecha límite." />
      ) : (
        <div className="av-lista">
          {avisos.map(a => (
            <AvisoEnviado key={a.id} aviso={a}
              onVerDestinatarios={() => setDestinatariosDe(a)}
              onRetirar={() => setRetirando(a)} />
          ))}
        </div>
      )}

      <Modal isOpen={redactando} onClose={() => setRedactando(false)} title="Nuevo aviso" size="lg">
        {redactando && <RedactarAviso onCancelar={() => setRedactando(false)}
          onEnviado={() => { setRedactando(false); refetch() }} />}
      </Modal>

      <Modal isOpen={Boolean(destinatariosDe)} onClose={() => setDestinatariosDe(null)}
        title={destinatariosDe ? `Destinatarios · ${destinatariosDe.titulo}` : ''} size="md">
        {destinatariosDe && <ListaDestinatarios aviso={destinatariosDe} />}
      </Modal>

      <Modal isOpen={Boolean(retirando)} onClose={() => setRetirando(null)} title="Retirar aviso" size="sm">
        <p className="av-confirmar">
          Los estudiantes dejarán de verlo y se borrarán sus archivos adjuntos. Esta acción no se puede deshacer.
        </p>
        <div className="av-acciones">
          <button type="button" className="com-btn com-btn--sec" onClick={() => setRetirando(null)}>Cancelar</button>
          <button type="button" className="com-btn com-btn--peligro" onClick={retirar}>Retirar aviso</button>
        </div>
      </Modal>
    </>
  )
}

const AvisosPage = () => {
  const { user } = useAuthContext()
  return (
    <MainLayout title="Avisos">
      <div className="av-pagina">
        {user?.rol === ROLES.ESTUDIANTE ? <Recibidos /> : <Enviados />}
      </div>
    </MainLayout>
  )
}

export default AvisosPage
