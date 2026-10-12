// src/features/auth/pages/ConfiguracionPage.jsx
// Configuración de la cuenta: seguridad (2 pasos y contraseña), privacidad (ARCO) y, para estudiantes, EduBot.
import { useState } from 'react'
import { Check, Eye, EyeOff, KeyRound, Monitor, Moon, Send, ShieldCheck, ShieldOff, Sun } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { useAuth } from '../hooks/useAuth'
import { ROLES } from '../../../config/constants'
import { toggle2FA, solicitarCodigoPassword, cambiarPassword } from '../api/cuentaApi'
import { SeccionAsistenteConfig } from '../../asistente'
import SeccionPrivacidad from '../components/SeccionPrivacidad'
import { passwordSegura } from '../../../shared/utils/politicaPassword'
import { guardarTema, leerTema } from '../../../shared/utils/tema'
import RequisitosPassword from '../../../shared/components/RequisitosPassword/RequisitosPassword'
import { Aviso, Boton, Campo, EncabezadoPagina, Estado, Panel } from '../../../shared/ui'
import './Configuracion.css'

/* ── Verificación en 2 pasos ── */
const Toggle2FASection = ({ user, onToggle }) => {
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const [activo,  setActivo]  = useState(user?.dosFactores ?? false)

  const handleToggle = async () => {
    setLoading(true); setError('')
    try {
      await toggle2FA(!activo)
      setActivo(v => !v)
      onToggle?.(!activo)
    } catch (e) {
      setError(e.response?.data?.message || 'Error al cambiar configuración')
    } finally { setLoading(false) }
  }

  const Icono = activo ? ShieldCheck : ShieldOff
  return (
    <div className="cfg-bloque">
      <div className="cfg-fila">
        <span className={`cfg-fila__icono${activo ? ' es-ok' : ''}`}><Icono size={20} aria-hidden="true" /></span>
        <div className="cfg-fila__textos">
          <p className="cfg-fila__titulo">Verificación en 2 pasos <Estado tono={activo ? 'ok' : 'neutro'}>{activo ? 'Activa' : 'Inactiva'}</Estado></p>
          <p className="cfg-nota">{activo ? 'Recibirás un código por correo al iniciar sesión.' : 'Solo necesitas tu contraseña para entrar.'}</p>
        </div>
        <Boton tamano="sm" variante={activo ? 'secundario' : 'primario'} cargando={loading} onClick={handleToggle}>
          {activo ? 'Desactivar' : 'Activar'}
        </Boton>
      </div>
      {error && <Aviso tono="peligro">{error}</Aviso>}
    </div>
  )
}

/* ── Cambiar contraseña ── */
const CambiarPasswordSection = () => {
  const { user, login } = useAuthContext()
  const [step,     setStep]     = useState('idle')
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')
  const [showPass, setShowPass] = useState(false)
  const [form, setForm] = useState({ codigo: '', nuevaPassword: '', confirmarPassword: '' })
  const setField = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }))

  const handleSolicitarCodigo = async () => {
    setLoading(true); setError('')
    try { await solicitarCodigoPassword(); setStep('enter-code') }
    catch (e) { setError(e.response?.data?.message || 'Error al enviar el código') }
    finally { setLoading(false) }
  }

  const handleCambiarPassword = async () => {
    if (form.nuevaPassword !== form.confirmarPassword) { setError('Las contraseñas no coinciden'); return }
    if (!passwordSegura(form.nuevaPassword)) { setError('La contraseña no cumple todos los requisitos'); return }
    setLoading(true); setError('')
    try {
      const res = await cambiarPassword(form)
      // El backend cierra las demás sesiones y devuelve un token nuevo para seguir conectado aquí
      const token = res.data?.data?.token
      if (token) login(token, user)
      setStep('done')
      setForm({ codigo: '', nuevaPassword: '', confirmarPassword: '' })
    } catch (e) { setError(e.response?.data?.message || 'Código incorrecto o expirado') }
    finally { setLoading(false) }
  }

  const handleReset = () => {
    setStep('idle'); setError('')
    setForm({ codigo: '', nuevaPassword: '', confirmarPassword: '' })
  }

  const cabecera = (
    <div className="cfg-fila">
      <span className="cfg-fila__icono"><KeyRound size={20} aria-hidden="true" /></span>
      <div className="cfg-fila__textos">
        <p className="cfg-fila__titulo">Contraseña</p>
        <p className="cfg-nota">Te enviamos un código de 6 dígitos a tu correo para confirmar el cambio.</p>
      </div>
      {step === 'idle' && <Boton tamano="sm" variante="secundario" onClick={() => setStep('confirm-send')}>Cambiar</Boton>}
      {step !== 'idle' && step !== 'done' && <Boton tamano="sm" variante="fantasma" onClick={handleReset}>Cancelar</Boton>}
    </div>
  )

  if (step === 'idle') return <div className="cfg-bloque">{cabecera}</div>

  if (step === 'done') return (
    <div className="cfg-bloque">
      {cabecera}
      <Aviso tono="ok">Contraseña actualizada. Cerramos tu sesión en los demás dispositivos.</Aviso>
    </div>
  )

  return (
    <div className="cfg-bloque">
      {cabecera}
      {step === 'confirm-send' && (
        <div className="cfg-paso">
          <p className="cfg-nota">El código vale 10 minutos.</p>
          {error && <Aviso tono="peligro">{error}</Aviso>}
          <div><Boton icono={Send} cargando={loading} onClick={handleSolicitarCodigo}>Enviar código</Boton></div>
        </div>
      )}

      {step === 'enter-code' && (
        <form className="cfg-paso" onSubmit={(e) => { e.preventDefault(); handleCambiarPassword() }} noValidate>
          <Aviso tono="ok">Código enviado. Revisa tu correo.</Aviso>
          <Campo etiqueta="Código" className="cfg-codigo" inputMode="numeric" placeholder="000000" maxLength={6}
            value={form.codigo} onChange={setField('codigo')} autoComplete="one-time-code" />
          <div className="cfg-clave">
            <Campo id="config-nueva" etiqueta="Nueva contraseña" type={showPass ? 'text' : 'password'}
              placeholder="Crea una contraseña segura" autoComplete="new-password" maxLength={64} aria-describedby="config-requisitos"
              value={form.nuevaPassword} onChange={setField('nuevaPassword')} />
            <Boton tamano="sm" variante="fantasma" className="cfg-clave__ver" icono={showPass ? EyeOff : Eye}
              onClick={() => setShowPass(v => !v)} aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'} aria-pressed={showPass} />
          </div>
          <RequisitosPassword password={form.nuevaPassword} id="config-requisitos" />
          <Campo etiqueta="Confirmar contraseña" type="password" autoComplete="new-password" placeholder="Repite la contraseña"
            value={form.confirmarPassword} onChange={setField('confirmarPassword')} />
          {error && <Aviso tono="peligro">{error}</Aviso>}
          <div className="cfg-acciones">
            <Boton variante="fantasma" onClick={() => { setStep('confirm-send'); setError('') }} disabled={loading}>Reenviar código</Boton>
            <Boton type="submit" icono={Check} cargando={loading} disabled={!form.codigo || !passwordSegura(form.nuevaPassword)}>Confirmar cambio</Boton>
          </div>
        </form>
      )}
    </div>
  )
}

/* ── Apariencia (tema) ── */
const OPCIONES_TEMA = [
  { valor: 'claro',   etiqueta: 'Claro',   Icono: Sun },
  { valor: 'oscuro',  etiqueta: 'Oscuro',  Icono: Moon },
  { valor: 'sistema', etiqueta: 'Sistema', Icono: Monitor },
]

const SeccionApariencia = () => {
  const [tema, setTema] = useState(leerTema)
  const elegir = (valor) => { setTema(valor); guardarTema(valor) }
  return (
    <fieldset className="cfg-tema">
      <legend className="ds-oculto">Tema</legend>
      {OPCIONES_TEMA.map(({ valor, etiqueta, Icono }) => (
        <label key={valor} className={`cfg-tema__opcion${tema === valor ? ' es-activa' : ''}`}>
          <input type="radio" name="tema" value={valor} checked={tema === valor} onChange={() => elegir(valor)} className="ds-oculto" />
          <Icono size={20} aria-hidden="true" />
          <span>{etiqueta}</span>
        </label>
      ))}
    </fieldset>
  )
}

/* ── Página ── */
const ConfiguracionPage = () => {
  const { user, updateUser } = useAuthContext()
  const { handleLogout }     = useAuth()
  const esEstudiante         = user?.rol === ROLES.ESTUDIANTE

  return (
    <MainLayout title="Configuración">
      <div className="cfg">
        <EncabezadoPagina titulo="Configuración" descripcion="Seguridad de tu cuenta y tus datos personales." />

        <div className="cfg-rejilla">
          <Panel titulo="Seguridad">
            <div className="cfg-secciones">
              <Toggle2FASection user={user} onToggle={(v) => updateUser({ dosFactores: v })} />
              <CambiarPasswordSection />
            </div>
          </Panel>

          <Panel titulo="Apariencia" descripcion="Se guarda en este navegador. «Sistema» sigue la configuración de tu dispositivo.">
            <SeccionApariencia />
          </Panel>

          {/* Privacidad (derechos ARCO) — visible para todos los roles */}
          <Panel titulo="Privacidad y datos">
            <SeccionPrivacidad onCuentaEliminada={handleLogout} />
          </Panel>

          {/* Asistente IA — solo para estudiantes */}
          {esEstudiante && (
            <Panel titulo="EduBot" descripcion="Qué puede ver y hacer el asistente en tu nombre.">
              <SeccionAsistenteConfig embedded />
            </Panel>
          )}
        </div>
      </div>
    </MainLayout>
  )
}

export default ConfiguracionPage
