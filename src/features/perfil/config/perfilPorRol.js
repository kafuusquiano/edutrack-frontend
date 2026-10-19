// Presentación y campos del perfil de cada rol (datos, no componentes). rol da el color de la parte en la credencial.
import {
  BookOpen, Briefcase, Building2, GraduationCap, Hash, Mail, ShieldCheck, User as UserIcon,
} from 'lucide-react'
import { t } from '../../../shared/i18n'

const NOMBRE = { icon: UserIcon, label: 'Nombre completo', name: 'nombre', disabled: false }
const CORREO = { icon: Mail,     label: 'Correo',          name: 'email',  disabled: true  }

export const PERFIL_ESTUDIANTE = {
  titulo: 'Mi Perfil',
  rol: 'ESTUDIANTE',
  etiqueta: 'Estudiante',
  ver: (u) => [
    { icon: Mail,          label: 'Correo',  value: u?.email   },
    { icon: BookOpen,      label: 'Carrera', value: u?.carrera },
    { icon: Hash,          label: 'Ciclo',   value: u?.ciclo ? t('{{ciclo}}.º ciclo', { ciclo: u.ciclo }) : null },
    { icon: GraduationCap, label: 'Rol',     value: 'Estudiante' },
  ],
  editar: [
    NOMBRE,
    CORREO,
    { icon: BookOpen, label: 'Carrera', name: 'carrera', disabled: false },
    { icon: Hash,     label: 'Ciclo',   name: 'ciclo',   disabled: false, placeholder: 'Ej.: 5' },
  ],
}

export const PERFIL_EMPRESA = {
  titulo: 'Perfil de Empresa',
  rol: 'EMPRESA',
  etiqueta: 'Empresa',
  ver: (u) => [
    { icon: Mail,      label: 'Correo', value: u?.email  },
    { icon: Building2, label: 'RUC',    value: u?.ruc    },
    { icon: Briefcase, label: 'Sector', value: u?.sector },
  ],
  editar: [
    { icon: UserIcon,  label: 'Razón social', name: 'nombre', disabled: false },
    CORREO,
    { icon: Building2, label: 'RUC',    name: 'ruc',    disabled: false },
    { icon: Briefcase, label: 'Sector', name: 'sector', disabled: false },
  ],
}

export const PERFIL_SUPERVISOR = {
  titulo: 'Mi Perfil',
  rol: 'SUPERVISOR_EMPRESA',
  etiqueta: 'Supervisor',
  ver: (u) => [
    { icon: Mail,      label: 'Correo', value: u?.email },
    { icon: Briefcase, label: 'Rol',    value: 'Supervisor de prácticas' },
  ],
  editar: [NOMBRE, CORREO],
}

export const PERFIL_COORDINADOR = {
  titulo: 'Mi Perfil',
  rol: 'COORDINADOR',
  etiqueta: 'Coordinador',
  ver: (u) => [
    { icon: Mail,        label: 'Correo', value: u?.email },
    { icon: ShieldCheck, label: 'Rol',    value: 'Coordinador' },
  ],
  editar: [NOMBRE, CORREO],
}

export const PERFIL_ADMIN = {
  titulo: 'Mi Perfil',
  rol: 'ADMIN_INSTITUCION',
  etiqueta: 'Administrador',
  ver: (u) => [
    { icon: Mail,        label: 'Correo', value: u?.email },
    { icon: ShieldCheck, label: 'Rol',    value: 'Administrador de la institución' },
  ],
  editar: [NOMBRE, CORREO],
}
