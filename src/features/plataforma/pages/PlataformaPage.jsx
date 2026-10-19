// src/features/plataforma/pages/PlataformaPage.jsx
// Panel del dueño del servicio: instituciones clientes, su uso y sus administradores (sin datos de estudiantes)
import { useMemo, useState } from 'react'
import { Building2, Pause, Pencil, Play, Plus, Search, Send, UserPlus } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import useFetch from '../../../shared/hooks/useFetch'
import { useNotification } from '../../../shared/context/NotificationContext'
import {
  cambiarEstadoInstitucion, crearInstitucion, editarInstitucion, getInstituciones, getResumenPlataforma,
  invitarAdministrador, reenviarInvitacionAdmin,
} from '../api/plataformaApi'
import { formatDate, formatDateTime } from '../../../shared/utils/formatDate'
import { ETIQUETA_ROL_PLURAL } from '../../../config/etiquetas'
import { Boton, Campo, Dialogo, EncabezadoPagina, Estado, EstadoError, EstadoVacio, ModalConfirmacion, Panel } from '../../../shared/ui'
import './plataforma.css'
import { t } from '../../../shared/i18n'

const ROLES_LEGIBLES = ETIQUETA_ROL_PLURAL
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
    <form className="pl-form" onSubmit={enviar}>
      <Campo etiqueta="Nombre de la institución" requerido maxLength={150} value={form.nombre} onChange={set('nombre')} />
      {!editando && (
        <Campo etiqueta="Código de registro" requerido pattern="[A-Za-z0-9-]{3,30}" maxLength={30} value={form.codigo} onChange={set('codigo')}
          placeholder="Ej.: UPC2026" className="pl-codigo-campo"
          ayuda="Los estudiantes y empresas lo usan para registrarse en esta institución. No se puede cambiar." />
      )}
      <div className="pl-fila">
        <Campo etiqueta="Horas de práctica requeridas" type="number" inputMode="numeric" min={1} max={2000} requerido
          value={form.horasRequeridas} onChange={set('horasRequeridas')} />
        <Campo etiqueta="Correo de contacto (opcional)" type="email" maxLength={255} value={form.contactoEmail || ''} onChange={set('contactoEmail')} />
      </div>
      {!editando && (
        <fieldset className="pl-admin">
          <legend className="pl-admin__titulo">{t('Primer administrador')}</legend>
          <p className="pl-nota">{t('Recibe una invitación por correo para activar su cuenta.')}</p>
          <div className="pl-fila">
            <Campo etiqueta="Nombre" requerido maxLength={150} value={form.adminNombre} onChange={set('adminNombre')} autoComplete="off" />
            <Campo etiqueta="Correo" type="email" requerido maxLength={255} value={form.adminEmail} onChange={set('adminEmail')}
              placeholder="correo@institucion.edu" autoComplete="off" />
          </div>
        </fieldset>
      )}
      <div className="pl-acciones">
        <Boton variante="secundario" onClick={onCancelar} disabled={guardando}>Cancelar</Boton>
        <Boton type="submit" cargando={guardando}>{editando ? 'Guardar' : 'Crear e invitar'}</Boton>
      </div>
    </form>
  )
}

const TarjetaInstitucion = ({ inst, onEditar, onEstado, onInvitar, onReenviar }) => {
  const practicas = Object.values(inst.practicasPorEstado || {}).reduce((a, b) => a + b, 0)
  return (
    <li className={`pl-inst${inst.activa ? '' : ' es-suspendida'}`}>
      <div className="pl-inst__franja">
        <span>{t('Institución')}</span>
        <code className="pl-inst__codigo">{inst.codigo}</code>
      </div>
      <div className="pl-inst__cuerpo">
        <div className="pl-inst__cabecera">
          <div className="pl-inst__titulos">
            <h2 className="pl-inst__nombre">{inst.nombre}</h2>
            <p className="pl-nota">{t('Alta {{fecha}} · {{horas}} h requeridas', { fecha: formatDate(inst.creadoEn), horas: inst.horasRequeridas })}</p>
          </div>
          <Estado tono={inst.activa ? 'ok' : 'peligro'}>{inst.activa ? 'Activa' : 'Suspendida'}</Estado>
        </div>
        <dl className="pl-cifras">
          {Object.entries(ROLES_LEGIBLES).map(([rol, etiqueta]) => (
            <div key={rol}><dt>{t(etiqueta)}</dt><dd>{inst.usuariosPorRol?.[rol] || 0}</dd></div>
          ))}
          <div><dt>{t('Prácticas')}</dt><dd>{practicas}</dd></div>
          <div><dt>{t('En curso')}</dt><dd>{inst.practicasPorEstado?.EN_CURSO || 0}</dd></div>
        </dl>
        <div className="pl-admins">
          <p className="pl-admins__titulo">{t('Administradores')}</p>
          {inst.administradores?.length ? (
            <ul className="pl-admins__lista">
              {inst.administradores.map(a => (
                <li key={a.id} className="pl-admin-fila">
                  <span className="pl-admin-fila__textos"><span className="pl-admin-fila__nombre">{a.nombre}</span><span className="pl-nota">{a.email}</span></span>
                  {a.pendiente && (
                    <>
                      <Estado tono="pendiente">Invitación pendiente</Estado>
                      <Boton tamano="sm" variante="fantasma" icono={Send} onClick={() => onReenviar(a)} aria-label={t('Reenviar invitación a {{correo}}', { correo: a.email })}>Reenviar</Boton>
                    </>
                  )}
                </li>
              ))}
            </ul>
          ) : <p className="pl-nota">{t('Ninguno todavía.')}</p>}
        </div>
      </div>
      <div className="pl-inst__pie">
        <span className="pl-nota">{inst.ultimaActividad ? t('Última actividad: {{fecha}}', { fecha: formatDateTime(inst.ultimaActividad) }) : t('Sin actividad registrada')}</span>
        <div className="pl-inst__botones">
          <Boton tamano="sm" variante="secundario" icono={UserPlus} onClick={onInvitar}>Administrador</Boton>
          <Boton tamano="sm" variante="secundario" icono={Pencil} onClick={onEditar}>Editar</Boton>
          <Boton tamano="sm" variante={inst.activa ? 'fantasma' : 'secundario'} icono={inst.activa ? Pause : Play}
            className={inst.activa ? 'pl-suspender' : undefined} onClick={onEstado}>
            {inst.activa ? 'Suspender' : 'Reactivar'}
          </Boton>
        </div>
      </div>
    </li>
  )
}

const PlataformaPage = () => {
  const { success, error } = useNotification()
  const { data: resumen, refetch: refetchResumen } = useFetch(getResumenPlataforma, [], { silencioso: true })
  const { data, loading, error: errorCarga, refetch } = useFetch(getInstituciones, [], { silencioso: true })
  const [busqueda, setBusqueda] = useState('')
  const [modal, setModal] = useState(null)   // { tipo: 'crear'|'editar'|'admin'|'estado', inst }
  const [admin, setAdmin] = useState({ nombre: '', email: '' })
  const [invitando, setInvitando] = useState(false)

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

  const cifras = resumen && [
    { texto: 'Instituciones', valor: resumen.instituciones },
    { texto: 'Activas', valor: resumen.activas },
    { texto: 'Usuarios activos', valor: resumen.usuarios },
    { texto: 'Estudiantes', valor: resumen.estudiantes },
    { texto: 'Prácticas en curso', valor: resumen.practicasEnCurso },
  ]

  return (
    <MainLayout title="Plataforma">
      <div className="pl">
        <EncabezadoPagina titulo="Instituciones"
          descripcion="Clientes de EduTrack: alta, uso y administradores. No incluye datos personales de sus usuarios."
          acciones={<Boton icono={Plus} onClick={() => setModal({ tipo: 'crear' })}>Nueva institución</Boton>} />

        {cifras && (
          <dl className="pl-resumen" aria-label={t('Resumen de la plataforma')}>
            {cifras.map(c => <div key={c.texto}><dt>{t(c.texto)}</dt><dd>{c.valor}</dd></div>)}
          </dl>
        )}

        {(data?.length || 0) > 4 && (
          <label className="pl-buscar">
            <Search size={16} aria-hidden="true" />
            <input type="search" value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder={t('Buscar por nombre o código')} aria-label={t('Buscar institución')} />
          </label>
        )}

        {errorCarga && !data ? <Panel><EstadoError onReintentar={refetch}>{errorCarga}</EstadoError></Panel>
          : loading && !data ? <div className="pl-cargando" role="status" aria-label={t('Cargando instituciones')} />
          : lista.length === 0 ? (
            <Panel>
              <EstadoVacio icono={Building2} titulo={busqueda ? 'Ninguna institución coincide' : 'Sin instituciones'}
                accion={!busqueda && <Boton icono={Plus} onClick={() => setModal({ tipo: 'crear' })}>Nueva institución</Boton>}>
                {busqueda ? 'Prueba con otro nombre o código.' : 'Crea la primera: su administrador recibirá una invitación por correo.'}
              </EstadoVacio>
            </Panel>
          ) : (
            <ul className="pl-lista">
              {lista.map(inst => (
                <TarjetaInstitucion key={inst.id} inst={inst}
                  onEditar={() => setModal({ tipo: 'editar', inst })}
                  onEstado={() => setModal({ tipo: 'estado', inst })}
                  onInvitar={() => { setAdmin({ nombre: '', email: '' }); setModal({ tipo: 'admin', inst }) }}
                  onReenviar={(a) => ejecutar(() => reenviarInvitacionAdmin(a.id), t('Invitación reenviada a {{correo}}', { correo: a.email }))} />
              ))}
            </ul>
          )}
      </div>

      <Dialogo abierto={modal?.tipo === 'crear' || modal?.tipo === 'editar'} onCerrar={() => setModal(null)}
        titulo={modal?.tipo === 'editar' ? 'Editar institución' : 'Nueva institución'} tamano="lg">
        {(modal?.tipo === 'crear' || modal?.tipo === 'editar') && (
          <Formulario
            editando={modal.tipo === 'editar'}
            inicial={modal.tipo === 'editar' ? { ...VACIO, ...modal.inst } : VACIO}
            onCancelar={() => setModal(null)}
            onGuardar={(datos) => (modal.tipo === 'editar'
              ? ejecutar(() => editarInstitucion(modal.inst.id, datos), 'Institución actualizada')
              : ejecutar(() => crearInstitucion(datos), t('Institución creada: se invitó a {{correo}}', { correo: datos.adminEmail })))} />
        )}
      </Dialogo>

      <Dialogo abierto={modal?.tipo === 'admin'} onCerrar={() => setModal(null)} cerrable={!invitando} titulo="Invitar administrador" tamano="sm"
        descripcion={modal?.inst ? t('Tendrá acceso a la administración de {{institucion}}.', { institucion: modal.inst.nombre }) : undefined}>
        <form className="pl-form" onSubmit={async (e) => {
          e.preventDefault()
          setInvitando(true)
          try { await ejecutar(() => invitarAdministrador(modal.inst.id, admin.nombre, admin.email), t('Invitación enviada a {{correo}}', { correo: admin.email })) }
          finally { setInvitando(false) }
        }}>
          <Campo etiqueta="Nombre" requerido maxLength={150} autoComplete="off"
            value={admin.nombre} onChange={e => setAdmin(a => ({ ...a, nombre: e.target.value }))} />
          <Campo etiqueta="Correo" type="email" requerido maxLength={255} placeholder="correo@institucion.edu" autoComplete="off"
            value={admin.email} onChange={e => setAdmin(a => ({ ...a, email: e.target.value }))} />
          <div className="pl-acciones">
            <Boton variante="secundario" onClick={() => setModal(null)} disabled={invitando}>Cancelar</Boton>
            <Boton type="submit" icono={Send} cargando={invitando}>Enviar invitación</Boton>
          </div>
        </form>
      </Dialogo>

      <ModalConfirmacion abierto={modal?.tipo === 'estado'} onCerrar={() => setModal(null)} peligro={Boolean(modal?.inst?.activa)}
        titulo={modal?.inst?.activa ? 'Suspender institución' : 'Reactivar institución'}
        textoConfirmar={modal?.inst?.activa ? 'Suspender' : 'Reactivar'}
        mensaje={modal?.tipo !== 'estado' ? '' : modal.inst.activa
          ? t('Todas las cuentas de {{institucion}} perderán el acceso de inmediato, incluidas las sesiones abiertas. Sus datos se conservan.', { institucion: modal.inst.nombre })
          : t('Las cuentas de {{institucion}} podrán volver a entrar.', { institucion: modal.inst.nombre })}
        onConfirmar={async () => {
          const { inst } = modal
          await cambiarEstadoInstitucion(inst.id, !inst.activa)
          success(inst.activa ? 'Institución suspendida' : 'Institución reactivada')
          setModal(null)
          recargar()
        }} />
    </MainLayout>
  )
}

export default PlataformaPage
