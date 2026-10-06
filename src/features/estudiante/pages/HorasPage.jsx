// src/features/estudiante/pages/HorasPage.jsx
import { useState, useMemo, useEffect, useRef } from 'react'
import MainLayout    from '../../../components/layout/MainLayout'
import Table         from '../../../components/common/Table/Table'
import Modal         from '../../../components/common/Modal/Modal'
import HorasProgress from '../components/HorasProgress'
import { editarHoras, eliminarHoras, getHorasBySolicitud, getTotalHoras, registrarHoras } from '../../../api/horasApi'
import { getMisSolicitudes } from '../../../api/solicitudApi'
import useFetch      from '../../../hooks/useFetch'
import { useNotification } from '../../../context/NotificationContext'
import { useAuthContext } from '../../auth/AuthContext'
import { formatDate } from '../../../utils/formatDate'
import '../../../assets/styles/dashboard.css'
import './HorasPage.css'

/* ── Íconos ── */
const IconPlus = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
)
const IconClock = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 3.5"/>
  </svg>
)
const IconCalendar = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
    <line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
)
const IconAlert = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
)
const IconStar = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="#facc15"
    stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
)

/* ── Skeleton ── */
const HorasSkeleton = () => (
  <div className="hp-skeleton-list">
    {[...Array(3)].map((_, i) => (
      <div key={i} className="hp-skeleton-row" style={{ animationDelay: `${i * .08}s` }} />
    ))}
  </div>
)

/* ── Confetti canvas ── */
const Confetti = ({ active }) => {
  const canvasRef = useRef(null)
  const animRef   = useRef(null)

  useEffect(() => {
    if (!active) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    canvas.width  = window.innerWidth
    canvas.height = window.innerHeight

    const COLORS = ['#1a56db','#facc15','#16a34a','#f97316','#ec4899','#8b5cf6']
    const pieces = Array.from({ length: 150 }, () => ({
      x:     Math.random() * canvas.width,
      y:     Math.random() * -canvas.height,
      w:     6 + Math.random() * 9,
      h:     10 + Math.random() * 7,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      rot:   Math.random() * 360,
      vx:    -2.5 + Math.random() * 5,
      vy:    3 + Math.random() * 4,
      vr:    -4 + Math.random() * 8,
    }))

    let frame = 0
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      pieces.forEach(p => {
        ctx.save()
        ctx.translate(p.x + p.w / 2, p.y + p.h / 2)
        ctx.rotate((p.rot * Math.PI) / 180)
        ctx.fillStyle = p.color
        ctx.globalAlpha = Math.max(0, 1 - frame / 200)
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
        ctx.restore()
        p.x  += p.vx
        p.y  += p.vy
        p.rot += p.vr
      })
      frame++
      if (frame < 260) animRef.current = requestAnimationFrame(draw)
      else ctx.clearRect(0, 0, canvas.width, canvas.height)
    }
    animRef.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(animRef.current)
  }, [active])

  if (!active) return null
  return (
    <canvas ref={canvasRef} style={{
      position: 'fixed', top: 0, left: 0,
      width: '100vw', height: '100vh',
      pointerEvents: 'none', zIndex: 9999,
    }} />
  )
}

/* ── Clave localStorage por práctica ── */
const celebrationKey = (solicitudId) => `hp_celebrated_${solicitudId}`

// Debe coincidir con RegistroHorasService.MAX_HORAS_DIA del backend
const MAX_HORAS_DIA = 12
const ESTADO_HORAS = { PENDIENTE: 'Pendiente', APROBADO: 'Aprobado', RECHAZADO: 'Rechazado' }

/* ════════════════════════════════════════ */
const HorasPage = () => {
  const { success, error } = useNotification()
  const { user } = useAuthContext()
  // Horas mínimas definidas por la institución del estudiante
  const [modalOpen,    setModalOpen]    = useState(false)
  const [editandoId,   setEditandoId]   = useState(null)
  const [loading,      setLoading]      = useState(false)
  const [celebrating,  setCelebrating]  = useState(false)
  const [selectedId,   setSelectedId]   = useState(null)
  const [form, setForm] = useState({ fecha: '', horas: '', descripcion: '' })

  // Ref para saber si el total ya fue cargado al menos una vez (evita falso disparo en mount)
  const totalLoaded = useRef(false)

  const { data: solicitudes } = useFetch(getMisSolicitudes)

  const todasSolicitudes = useMemo(
    () => (solicitudes || []).filter(s =>
      s.estado === 'EN_CURSO' || s.estado === 'APROBADA' || s.estado === 'FINALIZADA'
    ).sort((a, b) => b.id - a.id),
    [solicitudes]
  )

  const activas = useMemo(
    () => todasSolicitudes.filter(s => s.estado === 'EN_CURSO' || s.estado === 'APROBADA'),
    [todasSolicitudes]
  )

  useEffect(() => {
    if (todasSolicitudes.length > 0 && !selectedId) {
      setSelectedId(todasSolicitudes[0].id)
    }
  }, [todasSolicitudes, selectedId])

  const solicitudActiva = todasSolicitudes.find(s => s.id === selectedId) || todasSolicitudes[0]
  const estaActiva = solicitudActiva && (solicitudActiva.estado === 'EN_CURSO' || solicitudActiva.estado === 'APROBADA')

  const { data: totalData, refetch: refetchTotal } = useFetch(
    () => solicitudActiva
      ? getTotalHoras(solicitudActiva.id)
      : Promise.resolve({ data: { total: 0 } }),
    [solicitudActiva?.id]
  )
  // Solo cuentan las horas aprobadas por la empresa, el supervisor o la coordinación
  const HORAS_REQUERIDAS = totalData?.requeridas ?? user?.horasRequeridas ?? 480
  const total = totalData?.aprobadas ?? totalData?.total ?? 0
  const pendientes = totalData?.pendientes || 0
  const completada = total >= HORAS_REQUERIDAS

  // Resetear flag de carga cuando cambia la práctica seleccionada
  useEffect(() => {
    totalLoaded.current = false
  }, [solicitudActiva?.id])

  // Confetti: solo la primera vez que el total llega a 480h en esta sesión
  useEffect(() => {
    // Esperar a que el dato real haya llegado (total > 0 o ya cargó al menos una vez)
    if (totalData === undefined || totalData === null) return

    const key = celebrationKey(solicitudActiva?.id)

    if (!totalLoaded.current) {
      // Primera carga de esta práctica: marcar como cargado, NO disparar confetti
      totalLoaded.current = true
      return
    }

    // El total cambió (el usuario acaba de registrar horas) y cruzó el umbral
    if (total >= HORAS_REQUERIDAS && !localStorage.getItem(key)) {
      localStorage.setItem(key, '1')
      setCelebrating(true)
      setTimeout(() => setCelebrating(false), 5000)
    }
  }, [total, totalData, solicitudActiva?.id, HORAS_REQUERIDAS])

  const { data: registros, loading: loadR, refetch } = useFetch(
    () => solicitudActiva
      ? getHorasBySolicitud(solicitudActiva.id)
      : Promise.resolve({ data: [] }),
    [solicitudActiva?.id]
  )

  const diasRegistrados = useMemo(() => {
    if (!registros?.length) return 0
    return new Set(registros.map(r => r.fecha?.split('T')[0])).size
  }, [registros])

  const onChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }))

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!form.fecha || !form.horas || !form.descripcion) { error('Completa todos los campos'); return }
    if (!solicitudActiva) { error('No tienes una práctica activa'); return }
    if (Number(form.horas) <= 0 || Number(form.horas) > MAX_HORAS_DIA) { error(`Ingresa entre 1 y ${MAX_HORAS_DIA} horas`); return }
    setLoading(true)
    try {
      const datos = { ...form, horas: Number(form.horas), solicitudId: solicitudActiva.id }
      if (editandoId) await editarHoras(editandoId, datos)
      else await registrarHoras(datos)
      success(editandoId ? 'Registro corregido: vuelve a revisión' : 'Horas enviadas: quedan pendientes de aprobación')
      setModalOpen(false)
      setEditandoId(null)
      setForm({ fecha: '', horas: '', descripcion: '' })
      refetch()
      refetchTotal()
    } catch (err) { error(err.response?.data?.message || 'No se pudo guardar el registro') }
    finally  { setLoading(false) }
  }

  const handleOpenModal = () => {
    const hoy = new Date().toISOString().split('T')[0]
    setEditandoId(null)
    setForm({ fecha: hoy, horas: '', descripcion: '' })
    setModalOpen(true)
  }

  const handleEditar = (r) => {
    setEditandoId(r.id)
    setForm({ fecha: r.fecha, horas: String(r.horas), descripcion: r.descripcion || '' })
    setModalOpen(true)
  }

  const handleEliminar = async (r) => {
    if (!window.confirm(`¿Eliminar el registro del ${formatDate(r.fecha)}?`)) return
    try {
      await eliminarHoras(r.id)
      success('Registro eliminado')
      refetch()
      refetchTotal()
    } catch (err) { error(err.response?.data?.message || 'No se pudo eliminar') }
  }

  const columnas = [
    {
      key: 'fecha',
      label: 'Fecha',
      render: r => (
        <span className="hp-table-fecha"><IconCalendar /> {formatDate(r.fecha)}</span>
      ),
    },
    {
      key: 'horas',
      label: 'Horas',
      render: r => (
        <span className="hp-table-horas"><IconClock /> {r.horas} hrs</span>
      ),
    },
    {
      key: 'descripcion',
      label: 'Descripción',
      render: r => <span className="hp-table-desc">{r.descripcion || '—'}</span>,
    },
    {
      key: 'estado',
      label: 'Estado',
      render: r => (
        <div className="hp-estado">
          <span className={`hp-estado__badge hp-estado__badge--${(r.estado || 'APROBADO').toLowerCase()}`}>
            {ESTADO_HORAS[r.estado] || 'Aprobado'}
          </span>
          {r.estado === 'RECHAZADO' && r.comentarioRevision && (
            <span className="hp-estado__motivo">{r.comentarioRevision}</span>
          )}
          {r.estado === 'APROBADO' && r.revisadoPor && <span className="hp-estado__por">por {r.revisadoPor}</span>}
        </div>
      ),
    },
    {
      key: 'acciones',
      label: '',
      render: r => estaActiva && r.estado !== 'APROBADO' ? (
        <div className="hp-acciones">
          <button type="button" className="hp-accion" onClick={() => handleEditar(r)}>
            {r.estado === 'RECHAZADO' ? 'Corregir' : 'Editar'}
          </button>
          <button type="button" className="hp-accion hp-accion--peligro" onClick={() => handleEliminar(r)}>Eliminar</button>
        </div>
      ) : null,
    },
  ]

  return (
    <MainLayout title="Registro de Horas">

      <Confetti active={celebrating} />

      <div className="page">

        {/* ── Encabezado ── */}
        <div className="page-header">
          <div className="page-header__info">
            <h2 className="page-header__title">Mis Horas</h2>
            <p className="page-header__sub">Registra y controla tus horas de práctica</p>
          </div>
          {estaActiva && !completada && (
            <button className="hp-btn-registrar" onClick={handleOpenModal}>
              <IconPlus /> Registrar horas
            </button>
          )}
          {estaActiva && completada && (
            <span className="hp-badge-completada">🎉 ¡{HORAS_REQUERIDAS} horas aprobadas!</span>
          )}
        </div>
        {solicitudActiva?.estado === 'FINALIZADA' && (
          <span className="hp-badge-finalizada">✓ Práctica finalizada</span>
        )}

        {/* ── Selector de práctica ── */}
        {todasSolicitudes.length > 1 && (
          <div className="hp-selector-wrap">
            <p className="hp-selector-label">Selecciona la práctica:</p>
            <div className="hp-selector-list">
              {todasSolicitudes.map(s => (
                <button
                  key={s.id}
                  className={`hp-selector-item${selectedId === s.id ? ' hp-selector-item--active' : ''}`}
                  onClick={() => setSelectedId(s.id)}
                >
                  <span className="hp-selector-empresa">{s.empresa?.nombre || '—'}</span>
                  <span className="hp-selector-period">
                    {formatDate(s.fechaInicio)} — {formatDate(s.fechaFin)}
                  </span>
                  <span className={`hp-selector-estado hp-selector-estado--${s.estado.toLowerCase()}`}>
                    {s.estado.replace('_', ' ')}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── Banner evaluación ── */}
        {solicitudActiva && completada && (
          <div className="hp-banner-eval">
            <span className="hp-banner-eval__icon"><IconStar /></span>
            <div>
              <p className="hp-banner-eval__title">
                {solicitudActiva.estado === 'FINALIZADA' ? '¡Práctica completada! Ahora evalúa tu experiencia' : '¡Completaste tus horas!'}
              </p>
              <p className="hp-banner-eval__sub">
                Tienes las {HORAS_REQUERIDAS} horas aprobadas en <strong>{solicitudActiva.empresa?.nombre}</strong>.
                {solicitudActiva.estado === 'FINALIZADA'
                  ? ' Ve a la sección de Evaluaciones para calificar tu experiencia.'
                  : ' La empresa ya puede finalizar tu práctica; después podrás evaluarla y descargar tu constancia.'}
              </p>
            </div>
            <a href="/estudiante/evaluaciones" className="hp-banner-eval__btn">
              Ir a Evaluaciones →
            </a>
          </div>
        )}

        {/* ── Progreso o alerta ── */}
        {solicitudActiva ? (
          <>
            <HorasProgress
              total={total}
              horasRequeridas={HORAS_REQUERIDAS}
              diasRegistrados={diasRegistrados}
            />
            {pendientes > 0 && (
              <p className="hp-pendientes">
                Además tienes <strong>{pendientes} horas</strong> esperando la aprobación de tu empresa o supervisor.
                Solo cuentan las horas aprobadas.
              </p>
            )}
          </>
        ) : (
          <div className="hp-alert">
            <span className="hp-alert__icon"><IconAlert /></span>
            <div>
              <p className="hp-alert__title">Sin práctica activa</p>
              <p className="hp-alert__sub">
                No tienes una práctica activa. Tus registros aparecerán aquí una vez que inicies una.
              </p>
            </div>
          </div>
        )}

        {/* ── Historial ── */}
        <div className="panel">
          <div className="panel__header">
            <h3 className="panel__title">Historial de registros</h3>
            {registros?.length > 0 && (
              <span className="hp-count-badge">{registros.length} registros</span>
            )}
          </div>
          {loadR ? (
            <HorasSkeleton />
          ) : (
            <Table
              columns={columnas}
              data={registros || []}
              loading={false}
              emptyMessage="Aún no has registrado horas."
            />
          )}
        </div>

        {/* ── Modal ── */}
        <Modal isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditandoId(null) }}
          title={editandoId ? 'Corregir registro' : 'Registrar Horas'}>
          <form onSubmit={onSubmit} className="hp-form">
            <div className="hp-form-grid">
              <div className="hp-field">
                <label className="hp-label">Fecha <span>*</span></label>
                <input className="hp-input" type="date" name="fecha"
                  value={form.fecha} onChange={onChange}
                  min={solicitudActiva?.fechaInicio}
                  max={new Date().toISOString().split('T')[0]} required />
              </div>
              <div className="hp-field">
                <label className="hp-label">Cantidad de horas <span>*</span></label>
                <input className="hp-input" type="number" name="horas"
                  value={form.horas} onChange={onChange}
                  placeholder="Ej: 8" min="1" max={MAX_HORAS_DIA} required />
              </div>
            </div>
            <div className="hp-field">
              <label className="hp-label">Descripción <span>*</span></label>
              <textarea className="hp-textarea" name="descripcion"
                value={form.descripcion} onChange={onChange}
                rows={4} placeholder="¿Qué actividades realizaste?" required />
            </div>
            {form.horas && (
              <div className="hp-form-preview">
                <span>Vas a registrar</span>
                <strong>{form.horas} hora{form.horas != 1 ? 's' : ''}</strong>
                {form.fecha && <span>el {formatDate(form.fecha)}</span>}
              </div>
            )}
            <p className="hp-form-nota">
              Las horas quedan pendientes hasta que tu empresa o supervisor las aprueben. Máximo {MAX_HORAS_DIA} horas por día.
            </p>
            <button type="submit" className="hp-btn-submit" disabled={loading}>
              {loading ? 'Guardando...' : editandoId ? 'Enviar corrección' : 'Guardar registro'}
            </button>
          </form>
        </Modal>

      </div>
    </MainLayout>
  )
}

export default HorasPage