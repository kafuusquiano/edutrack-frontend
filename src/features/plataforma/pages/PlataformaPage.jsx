// src/features/plataforma/pages/PlataformaPage.jsx
// Panel del dueño del servicio: instituciones clientes, su uso y sus administradores (sin datos de estudiantes)
import { useMemo, useState } from 'react'
import { Building2, Pause, Pencil, Play, Plus, Search, Send, UserPlus } from 'lucide-react'
import MainLayout from '../../../components/layout/MainLayout'
import Modal from '../../../components/common/Modal/Modal'
import Loader from '../../../components/common/Loader/Loader'
import useFetch from '../../../hooks/useFetch'
import { useNotification } from '../../../context/NotificationContext'
import {
  cambiarEstadoInstitucion, crearInstitucion, editarInstitucion, getInstituciones, getResumenPlataforma,
  invitarAdministrador, reenviarInvitacionAdmin,
} from '../../../api/plataformaApi'
import { formatDate, formatDateTime } from '../../../utils/formatDate'
import '../../avisos/components/avisos.css'
import '../../seguimiento/components/seguimiento.css'
import './plataforma.css'

const ROLES_LEGIBLES = {
  ESTUDIANTE: 'Estudiantes', EMPRESA: 'Empresas', SUPERVISOR_EMPRESA: 'Supervisores',
  COORDINADOR: 'Coordinadores', ADMIN_INSTITUCION: 'Administradores',
}
const VACIO = { nombre: '', codigo: '', horasRequeridas: 480, contactoEmail: '', adminNombre: '', adminEmail: '' }

const Formulario = ({ inicial, editando, onGuardar, onCancelar }) => {
  const [form, setForm] = useState(inicial)
  const [guardando, setGuardando] = useState(false)
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))
  const enviar = async (e) => {
    e.preventDefault()
    setGuardando(true)
    try { await onGuardar({ ...form, horasRequeridas: Number(form.horasRequeridas), codigo: form.codigo?.toUpperCase() }) }
    finally { setGuardando(false) }
  }
  return (
    <form className="av-form" onSubmit={enviar}>
      <label className="av-campo">
        <span className="av-campo__label">Nombre de la institución</span>
        <input className="av-input" required maxLength={150} value={form.nombre} onChange={set('nombre')} />
      </label>
      {!editando && (
        <label className="av-campo">
          <span className="av-campo__label">Código de registro</span>
          <input className="av-input" required pattern="[A-Za-z0-9-]{3,30}" maxLength={30} value={form.codigo} onChange={set('codigo')}
            placeholder="Ej: UPC2026" />
          <span className="av-campo__ayuda">Los estudiantes y empresas lo usan para registrarse en esta institución. No se puede cambiar.</span>
        </label>
      )}
      <div className="pl-fila">
        <label className="av-campo">
          <span className="av-campo__label">Horas de práctica requeridas</span>
          <input className="av-input" type="number" min={1} max={2000} required value={form.horasRequeridas} onChange={set('horasRequeridas')} />
        </label>
        <label className="av-campo">
          <span className="av-campo__label">Correo de contacto (opcional)</span>
          <input className="av-input" type="email" maxLength={255} value={form.contactoEmail || ''} onChange={set('contactoEmail')} />
        </label>
      </div>
      {!editando && (
        <fieldset className="av-campo pl-admin">
          <legend className="av-campo__label">Primer administrador (recibe una invitación por correo)</legend>
          <div className="pl-fila">
            <input className="av-input" required maxLength={150} value={form.adminNombre} onChange={set('adminNombre')} placeholder="Nombre" aria-label="Nombre del administrador" />
            <input className="av-input" type="email" required maxLength={255} value={form.adminEmail} onChange={set('adminEmail')} placeholder="correo@institucion.edu" aria-label="Correo del administrador" />
          </div>
        </fieldset>
      )}
      <div className="av-acciones">
        <button type="button" className="com-btn com-btn--sec" onClick={onCancelar}>Cancelar</button>
        <button type="submit" className="com-btn com-btn--pri" disabled={guardando}>{editando ? 'Guardar' : 'Crear e invitar'}</button>
      </div>
    </form>
  )
}

const TarjetaInstitucion = ({ inst, onEditar, onEstado, onInvitar, onReenviar }) => {
  const practicas = Object.values(inst.practicasPorEstado || {}).reduce((a, b) => a + b, 0)
  return (
    <article className={`av-card pl-inst${inst.activa ? '' : ' pl-inst--suspendida'}`}>
      <div className="pl-inst__cabecera">
        <div>
          <h3>{inst.nombre}</h3>
          <p className="sg-meta">Código <code>{inst.codigo}</code> · Alta {formatDate(inst.creadoEn)} · {inst.horasRequeridas} h requeridas</p>
        </div>
        <span className={`sg-chip ${inst.activa ? 'sg-chip--ok' : 'sg-chip--alerta'}`}>{inst.activa ? 'Activa' : 'Suspendida'}</span>
      </div>
      <dl className="pl-cifras">
        {Object.entries(ROLES_LEGIBLES).map(([rol, etiqueta]) => (
          <div key={rol}><dt>{etiqueta}</dt><dd>{inst.usuariosPorRol?.[rol] || 0}</dd></div>
        ))}
        <div><dt>Prácticas</dt><dd>{practicas}</dd></div>
        <div><dt>En curso</dt><dd>{inst.practicasPorEstado?.EN_CURSO || 0}</dd></div>
      </dl>
      <div className="pl-admins">
        <span className="sg-meta">Administradores:</span>
        {inst.administradores?.length ? inst.administradores.map(a => (
          <span key={a.id} className="pl-admin-chip">
            {a.nombre} · {a.email}
            {a.pendiente && (
              <>
                <span className="sg-chip sg-chip--pendiente">Invitación pendiente</span>
                <button type="button" className="pl-enlace" onClick={() => onReenviar(a)}><Send size={12} aria-hidden="true" /> Reenviar</button>
              </>
            )}
          </span>
        )) : <span className="sg-meta">ninguno</span>}
      </div>
      <div className="pl-inst__pie">
        <span className="sg-meta">{inst.ultimaActividad ? `Última actividad: ${formatDateTime(inst.ultimaActividad)}` : 'Sin actividad registrada'}</span>
        <div className="av-card__botones">
          <button type="button" className="com-btn com-btn--sec com-btn--sm" onClick={onInvitar}><UserPlus size={14} aria-hidden="true" /> Administrador</button>
          <button type="button" className="com-btn com-btn--sec com-btn--sm" onClick={onEditar}><Pencil size={14} aria-hidden="true" /> Editar</button>
          <button type="button" className={`com-btn com-btn--sm ${inst.activa ? 'com-btn--peligro' : 'com-btn--ok'}`} onClick={onEstado}>
            {inst.activa ? <><Pause size={14} aria-hidden="true" /> Suspender</> : <><Play size={14} aria-hidden="true" /> Reactivar</>}
          </button>
        </div>
      </div>
    </article>
  )
}

const PlataformaPage = () => {
  const { success, error } = useNotification()
  const { data: resumen, refetch: refetchResumen } = useFetch(getResumenPlataforma)
  const { data, loading, refetch } = useFetch(getInstituciones)
  const [busqueda, setBusqueda] = useState('')
  const [modal, setModal] = useState(null)   // { tipo: 'crear'|'editar'|'admin'|'estado', inst }
  const [admin, setAdmin] = useState({ nombre: '', email: '' })

  const lista = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return (data || []).filter(i => !q || `${i.nombre} ${i.codigo}`.toLowerCase().includes(q))
  }, [data, busqueda])

  const recargar = () => { refetch(); refetchResumen() }
  const ejecutar = async (accion, mensaje) => {
    try {
      await accion()
      success(mensaje)
      setModal(null)
      recargar()
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo completar la acción')
    }
  }

  return (
    <MainLayout title="Plataforma">
      <div className="av-pagina">
        <div className="av-cabecera">
          <div>
            <h2 className="av-cabecera__titulo">Instituciones</h2>
            <p className="av-cabecera__sub">Clientes de EduTrack: alta, uso y administradores. No incluye datos personales de sus usuarios.</p>
          </div>
          <button type="button" className="com-btn com-btn--pri" onClick={() => setModal({ tipo: 'crear' })}>
            <Plus size={16} aria-hidden="true" /> Nueva institución
          </button>
        </div>

        {resumen && (
          <dl className="pl-resumen">
            <div><dt>Instituciones</dt><dd>{resumen.instituciones}</dd></div>
            <div><dt>Activas</dt><dd>{resumen.activas}</dd></div>
            <div><dt>Usuarios activos</dt><dd>{resumen.usuarios}</dd></div>
            <div><dt>Estudiantes</dt><dd>{resumen.estudiantes}</dd></div>
            <div><dt>Prácticas en curso</dt><dd>{resumen.practicasEnCurso}</dd></div>
          </dl>
        )}

        {(data?.length || 0) > 4 && (
          <div className="msj-buscar pl-buscar">
            <Search size={14} aria-hidden="true" />
            <input value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder="Buscar por nombre o código" aria-label="Buscar institución" />
          </div>
        )}

        {loading ? <Loader /> : lista.length === 0 ? (
          <div className="av-vacio">
            <span className="av-vacio__icono"><Building2 size={34} strokeWidth={1.5} aria-hidden="true" /></span>
            <p className="av-vacio__titulo">Sin instituciones</p>
            <p className="av-vacio__sub">Crea la primera: su administrador recibirá una invitación por correo.</p>
          </div>
        ) : (
          <div className="av-lista">
            {lista.map(inst => (
              <TarjetaInstitucion key={inst.id} inst={inst}
                onEditar={() => setModal({ tipo: 'editar', inst })}
                onEstado={() => setModal({ tipo: 'estado', inst })}
                onInvitar={() => { setAdmin({ nombre: '', email: '' }); setModal({ tipo: 'admin', inst }) }}
                onReenviar={(a) => ejecutar(() => reenviarInvitacionAdmin(a.id), `Invitación reenviada a ${a.email}`)} />
            ))}
          </div>
        )}

        <Modal isOpen={modal?.tipo === 'crear' || modal?.tipo === 'editar'} onClose={() => setModal(null)}
          title={modal?.tipo === 'editar' ? 'Editar institución' : 'Nueva institución'} size="lg">
          {(modal?.tipo === 'crear' || modal?.tipo === 'editar') && (
            <Formulario
              editando={modal.tipo === 'editar'}
              inicial={modal.tipo === 'editar' ? { ...VACIO, ...modal.inst } : VACIO}
              onCancelar={() => setModal(null)}
              onGuardar={(datos) => (modal.tipo === 'editar'
                ? ejecutar(() => editarInstitucion(modal.inst.id, datos), 'Institución actualizada')
                : ejecutar(() => crearInstitucion(datos), `Institución creada: se invitó a ${datos.adminEmail}`))} />
          )}
        </Modal>

        <Modal isOpen={modal?.tipo === 'admin'} onClose={() => setModal(null)} title="Invitar administrador" size="sm">
          <form className="av-form" onSubmit={(e) => {
            e.preventDefault()
            ejecutar(() => invitarAdministrador(modal.inst.id, admin.nombre, admin.email), `Invitación enviada a ${admin.email}`)
          }}>
            <input className="av-input" required maxLength={150} placeholder="Nombre" aria-label="Nombre"
              value={admin.nombre} onChange={e => setAdmin(a => ({ ...a, nombre: e.target.value }))} />
            <input className="av-input" type="email" required maxLength={255} placeholder="correo@institucion.edu" aria-label="Correo"
              value={admin.email} onChange={e => setAdmin(a => ({ ...a, email: e.target.value }))} />
            <div className="av-acciones">
              <button type="button" className="com-btn com-btn--sec" onClick={() => setModal(null)}>Cancelar</button>
              <button type="submit" className="com-btn com-btn--pri">Enviar invitación</button>
            </div>
          </form>
        </Modal>

        <Modal isOpen={modal?.tipo === 'estado'} onClose={() => setModal(null)}
          title={modal?.inst?.activa ? 'Suspender institución' : 'Reactivar institución'} size="sm">
          {modal?.tipo === 'estado' && (
            <>
              <p className="av-confirmar">
                {modal.inst.activa
                  ? `Todas las cuentas de ${modal.inst.nombre} perderán el acceso de inmediato, incluidas las sesiones abiertas. Sus datos se conservan.`
                  : `Las cuentas de ${modal.inst.nombre} podrán volver a entrar.`}
              </p>
              <div className="av-acciones">
                <button type="button" className="com-btn com-btn--sec" onClick={() => setModal(null)}>Cancelar</button>
                <button type="button" className={`com-btn ${modal.inst.activa ? 'com-btn--peligro' : 'com-btn--ok'}`}
                  onClick={() => ejecutar(() => cambiarEstadoInstitucion(modal.inst.id, !modal.inst.activa),
                    modal.inst.activa ? 'Institución suspendida' : 'Institución reactivada')}>
                  {modal.inst.activa ? 'Suspender' : 'Reactivar'}
                </button>
              </div>
            </>
          )}
        </Modal>
      </div>
    </MainLayout>
  )
}

export default PlataformaPage
