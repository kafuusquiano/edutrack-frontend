// Sistema de diseño de EduTrack (ver docs/DESIGN-SYSTEM.md y docs/arquitectura/ADR-003).
// Las pantallas importan desde aquí: import { Boton, Tabla, Estado } from '../../shared/ui'
// Fuentes y tokens del sistema (App.jsx también carga las fuentes para landing y acceso)
import '../styles/fuentes.css'
import '../styles/tokens.css'
import './base.css'

export { default as Boton } from './Boton'
export { default as Campo } from './Campo'
export { default as Tabla } from './Tabla'
export { default as Panel, EncabezadoPagina } from './Panel'
export { Dialogo, ModalConfirmacion } from './Dialogo'
export { Aviso, EstadoVacio, EstadoError } from './Avisos'
export { Estado, Contador, Avatar } from './Etiquetas'
export { Pestanas, Filtros } from './Navegacion'
export { FranjasPartes, BandaRol, PARTES, PARTE_DE_ROL } from './Franjas'
export { default as Progreso } from './Progreso'
export { Confeti } from './Confeti'
