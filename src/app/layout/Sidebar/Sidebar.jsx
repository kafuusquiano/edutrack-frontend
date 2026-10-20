// src/app/layout/Sidebar/Sidebar.jsx
// Riel de navegación agrupado por secciones, con contadores en vivo. Bajo 1024 px es un cajón que se abre
// desde la barra superior (Escape o el fondo lo cierran). Los módulos apagados no aparecen.
// Escritorio: puede contraerse a solo iconos (contraido); el nombre de cada sección aparece en un tooltip al pasar el
// ratón o con el foco, y sigue en el enlace para lectores de pantalla.
import { useEffect, useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  X, Bot, LayoutDashboard, FileText, Clock, FolderOpen, Star, Bell, Users, Handshake, BarChart2, UserCog,
  Building, Sparkles, Megaphone, MessagesSquare, ClipboardCheck, ListChecks, Briefcase, CalendarDays,
  PanelLeftClose, PanelLeftOpen,
} from 'lucide-react'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { useTiempoReal } from '../../../shared/realtime/TiempoRealContext'
import { ROLES } from '../../../config/constants'
import { ETIQUETA_ROL } from '../../../config/etiquetas'
import { useModuloActivo } from '../../modulos/ModulosContext'
import { Avatar, BandaRol, Contador } from '../../../shared/ui'
import './Sidebar.css'
import { t } from '../../../shared/i18n'

// grupo: sección del riel (en este orden). El formato de MENU lo lee también verificacion/navegador/recorrido.py
const MENU = {
  [ROLES.ESTUDIANTE]: [
    { to: '/estudiante/dashboard',      label: 'Inicio',         Icon: LayoutDashboard },
    { to: '/estudiante/solicitudes',    label: 'Solicitudes',    Icon: FileText,       grupo: 'Mi práctica' },
    { to: '/estudiante/horas',          label: 'Mis horas',      Icon: Clock,          grupo: 'Mi práctica' },
    { to: '/estudiante/seguimiento',    label: 'Seguimiento',    Icon: ListChecks,     grupo: 'Mi práctica' },
    { to: '/estudiante/documentos',     label: 'Documentos',     Icon: FolderOpen,     grupo: 'Mi práctica' },
    { to: '/estudiante/evaluaciones',   label: 'Evaluaciones',   Icon: Star,           grupo: 'Mi práctica' },
    { to: '/estudiante/ofertas',        label: 'Ofertas',        Icon: Briefcase,      grupo: 'Mi práctica', modulo: 'ofertas' },
    { to: '/estudiante/mensajes',       label: 'Mensajes',       Icon: MessagesSquare, grupo: 'Comunicación', contador: 'mensajes', modulo: 'mensajes' },
    { to: '/estudiante/avisos',         label: 'Avisos',         Icon: Megaphone,      grupo: 'Comunicación', contador: 'avisos', modulo: 'avisos' },
    { to: '/estudiante/notificaciones', label: 'Notificaciones', Icon: Bell,           grupo: 'Comunicación' },
    { to: '/estudiante/calendario',     label: 'Calendario',     Icon: CalendarDays,   grupo: 'Herramientas', modulo: 'calendario' },
    { to: '/estudiante/asistente',      label: 'EduBot IA',      Icon: Bot,            grupo: 'Herramientas', modulo: 'asistente' },
  ],
  [ROLES.EMPRESA]: [
    { to: '/empresa/dashboard',         label: 'Inicio',         Icon: LayoutDashboard },
    { to: '/empresa/practicantes',      label: 'Practicantes',   Icon: Users,          grupo: 'Prácticas' },
    { to: '/empresa/revision',          label: 'Por revisar',    Icon: ClipboardCheck, grupo: 'Prácticas' },
    { to: '/empresa/seguimiento',       label: 'Seguimiento',    Icon: ListChecks,     grupo: 'Prácticas' },
    { to: '/empresa/evaluaciones',      label: 'Evaluaciones',   Icon: Star,           grupo: 'Prácticas' },
    { to: '/empresa/ofertas',           label: 'Ofertas',        Icon: Briefcase,      grupo: 'Prácticas', modulo: 'ofertas' },
    { to: '/empresa/supervisores',      label: 'Supervisores',   Icon: UserCog,        grupo: 'Equipo' },
    { to: '/empresa/talento',           label: 'Talento',        Icon: Sparkles,       grupo: 'Equipo', modulo: 'talento' },
    { to: '/empresa/mensajes',          label: 'Mensajes',       Icon: MessagesSquare, grupo: 'Comunicación', contador: 'mensajes', modulo: 'mensajes' },
    { to: '/empresa/avisos',            label: 'Avisos',         Icon: Megaphone,      grupo: 'Comunicación', contador: 'avisos', modulo: 'avisos' },
    { to: '/empresa/notificaciones',    label: 'Notificaciones', Icon: Bell,           grupo: 'Comunicación' },
    { to: '/empresa/calendario',        label: 'Calendario',     Icon: CalendarDays,   grupo: 'Herramientas', modulo: 'calendario' },
  ],
  [ROLES.SUPERVISOR_EMPRESA]: [
    { to: '/supervisor/practicantes',   label: 'Mis practicantes', Icon: Users,        grupo: 'Prácticas' },
    { to: '/supervisor/revision',       label: 'Por revisar',    Icon: ClipboardCheck, grupo: 'Prácticas' },
    { to: '/supervisor/seguimiento',    label: 'Seguimiento',    Icon: ListChecks,     grupo: 'Prácticas' },
    { to: '/supervisor/evaluaciones',   label: 'Evaluaciones',   Icon: Star,           grupo: 'Prácticas' },
    { to: '/supervisor/mensajes',       label: 'Mensajes',       Icon: MessagesSquare, grupo: 'Comunicación', contador: 'mensajes', modulo: 'mensajes' },
    { to: '/supervisor/avisos',         label: 'Avisos',         Icon: Megaphone,      grupo: 'Comunicación', contador: 'avisos', modulo: 'avisos' },
    { to: '/supervisor/notificaciones', label: 'Notificaciones', Icon: Bell,           grupo: 'Comunicación' },
    { to: '/supervisor/calendario',     label: 'Calendario',     Icon: CalendarDays,   grupo: 'Herramientas', modulo: 'calendario' },
  ],
  [ROLES.COORDINADOR]: [
    { to: '/coordinador/dashboard',      label: 'Inicio',         Icon: LayoutDashboard },
    { to: '/coordinador/solicitudes',    label: 'Solicitudes',    Icon: FileText,       grupo: 'Prácticas' },
    { to: '/coordinador/revision',       label: 'Por revisar',    Icon: ClipboardCheck, grupo: 'Prácticas' },
    { to: '/coordinador/seguimiento',    label: 'Seguimiento',    Icon: ListChecks,     grupo: 'Prácticas' },
    { to: '/coordinador/convenios',      label: 'Convenios',      Icon: Handshake,      grupo: 'Prácticas' },
    { to: '/coordinador/ofertas',        label: 'Ofertas',        Icon: Briefcase,      grupo: 'Prácticas', modulo: 'ofertas' },
    { to: '/coordinador/mensajes',       label: 'Mensajes',       Icon: MessagesSquare, grupo: 'Comunicación', contador: 'mensajes', modulo: 'mensajes' },
    { to: '/coordinador/avisos',         label: 'Avisos',         Icon: Megaphone,      grupo: 'Comunicación', contador: 'avisos', modulo: 'avisos' },
    { to: '/coordinador/notificaciones', label: 'Notificaciones', Icon: Bell,           grupo: 'Comunicación' },
    { to: '/coordinador/reportes',       label: 'Reportes',       Icon: BarChart2,      grupo: 'Gestión' },
    { to: '/coordinador/calendario',     label: 'Calendario',     Icon: CalendarDays,   grupo: 'Gestión', modulo: 'calendario' },
  ],
  [ROLES.PLATAFORMA]: [
    { to: '/plataforma/instituciones',   label: 'Instituciones',  Icon: Building,       grupo: 'Plataforma' },
    { to: '/plataforma/configuracion',   label: 'Configuración',  Icon: UserCog,        grupo: 'Plataforma' },
  ],
  [ROLES.ADMIN_INSTITUCION]: [
    { to: '/coordinador/dashboard',      label: 'Inicio',         Icon: LayoutDashboard },
    { to: '/coordinador/solicitudes',    label: 'Solicitudes',    Icon: FileText,       grupo: 'Prácticas' },
    { to: '/coordinador/revision',       label: 'Por revisar',    Icon: ClipboardCheck, grupo: 'Prácticas' },
    { to: '/coordinador/seguimiento',    label: 'Seguimiento',    Icon: ListChecks,     grupo: 'Prácticas' },
    { to: '/coordinador/convenios',      label: 'Convenios',      Icon: Handshake,      grupo: 'Prácticas' },
    { to: '/coordinador/ofertas',        label: 'Ofertas',        Icon: Briefcase,      grupo: 'Prácticas', modulo: 'ofertas' },
    { to: '/coordinador/mensajes',       label: 'Mensajes',       Icon: MessagesSquare, grupo: 'Comunicación', contador: 'mensajes', modulo: 'mensajes' },
    { to: '/coordinador/avisos',         label: 'Avisos',         Icon: Megaphone,      grupo: 'Comunicación', contador: 'avisos', modulo: 'avisos' },
    { to: '/coordinador/notificaciones', label: 'Notificaciones', Icon: Bell,           grupo: 'Comunicación' },
    { to: '/coordinador/reportes',       label: 'Reportes',       Icon: BarChart2,      grupo: 'Gestión' },
    { to: '/admin/usuarios',             label: 'Usuarios',       Icon: UserCog,        grupo: 'Gestión' },
    { to: '/admin/institucion',          label: 'Institución',    Icon: Building,       grupo: 'Gestión' },
    { to: '/coordinador/calendario',     label: 'Calendario',     Icon: CalendarDays,   grupo: 'Gestión', modulo: 'calendario' },
  ],
}

/** Agrupa los ítems en secciones respetando el orden de aparición */
const agrupar = (items) => items.reduce((secciones, item) => {
  const ultima = secciones[secciones.length - 1]
  if (ultima && ultima.grupo === (item.grupo || null)) ultima.items.push(item)
  else secciones.push({ grupo: item.grupo || null, items: [item] })
  return secciones
}, [])

const Sidebar = ({ isOpen, onClose, onNavClick, contraido = false, onAlternar }) => {
  const { user } = useAuthContext()
  const { contadores } = useTiempoReal()
  const moduloActivo = useModuloActivo()
  const cerrar = useRef(null)
  const secciones = agrupar((MENU[user?.rol] || []).filter(i => moduloActivo(i.modulo)))

  const riel = useRef(null)
  // Tooltip del riel contraído: va fuera del flujo (position: fixed) para que el desplazamiento del riel no lo recorte
  const [tip, setTip] = useState(null)
  const mostrarTip = (texto) => (e) => {
    if (!contraido || window.innerWidth < 1024) return
    const r = e.currentTarget.getBoundingClientRect()
    setTip({ texto, top: r.top + r.height / 2 })
  }
  const ocultarTip = () => setTip(null)
  useEffect(() => { if (!contraido) setTip(null) }, [contraido])

  // Cajón (móvil): el foco entra al abrir, Tab no sale del cajón, Escape lo cierra y el foco vuelve al botón
  useEffect(() => {
    if (!isOpen) return
    const previo = document.activeElement
    cerrar.current?.focus()
    const alTeclear = (e) => {
      if (e.defaultPrevented) return
      if (e.key === 'Escape') { e.preventDefault(); onClose(); return }
      if (e.key !== 'Tab' || !riel.current) return
      const lista = [...riel.current.querySelectorAll('a[href], button:not([disabled])')]
      const [ini, fin] = [lista[0], lista[lista.length - 1]]
      if (e.shiftKey && document.activeElement === ini) { e.preventDefault(); fin.focus() }
      else if (!e.shiftKey && document.activeElement === fin) { e.preventDefault(); ini.focus() }
    }
    document.addEventListener('keydown', alTeclear)
    return () => {
      document.removeEventListener('keydown', alTeclear)
      if (riel.current?.contains(document.activeElement)) previo?.focus?.()
    }
  }, [isOpen, onClose])

  return (
    <aside ref={riel} className={`riel${isOpen ? ' riel--abierto' : ''}${contraido ? ' riel--contraido' : ''}`}
      aria-label={t('Navegación principal')} onScroll={ocultarTip}>
      {/* Cabecera del cajón (solo bajo 1024 px): quién soy y cerrar */}
      <div className="riel__cajon-cabecera">
        <Avatar nombre={user?.nombre} foto={user?.fotoPerfil} />
        <div className="riel__quien">
          <span className="riel__nombre">{user?.nombre}</span>
          <BandaRol rol={user?.rol}>{ETIQUETA_ROL[user?.rol]}</BandaRol>
        </div>
        <button ref={cerrar} type="button" className="riel__cerrar" onClick={onClose} aria-label={t('Cerrar menú')}>
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      {/* Contraer o expandir (solo escritorio) */}
      <div className="riel__alternar-fila">
        <button type="button" className="riel__alternar" onClick={() => { ocultarTip(); onAlternar?.() }}
          aria-expanded={!contraido} aria-label={contraido ? t('Expandir menú') : t('Contraer menú')}
          onMouseEnter={mostrarTip(t('Expandir menú'))} onMouseLeave={ocultarTip}
          onFocus={mostrarTip(t('Expandir menú'))} onBlur={ocultarTip}>
          {contraido ? <PanelLeftOpen size={18} aria-hidden="true" /> : <PanelLeftClose size={18} aria-hidden="true" />}
        </button>
      </div>

      <nav className="riel__nav">
        {secciones.map(({ grupo, items }, i) => (
          <div key={grupo || 'inicio'} className="riel__seccion" role={grupo ? 'group' : undefined}
            aria-labelledby={grupo ? `riel-g${i}` : undefined}>
            {grupo && <span id={`riel-g${i}`} className="riel__grupo">{t(grupo)}</span>}
            {items.map(({ to, label, Icon, contador }) => (
              <NavLink key={to} to={to} onClick={(e) => { ocultarTip(); onNavClick?.(e) }}
                onMouseEnter={mostrarTip(t(label))} onMouseLeave={ocultarTip} onFocus={mostrarTip(t(label))} onBlur={ocultarTip}
                className={({ isActive }) => `riel__enlace${isActive ? ' es-activo' : ''}`}>
                <Icon size={18} aria-hidden="true" />
                <span className="riel__texto">{t(label)}</span>
                {contador && <Contador valor={contadores[contador]} etiqueta={t('sin leer')} />}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      {tip && <span className="riel__tip" style={{ top: tip.top }} aria-hidden="true">{tip.texto}</span>}
    </aside>
  )
}

export default Sidebar
