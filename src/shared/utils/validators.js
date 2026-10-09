// Validaciones de formularios
import { passwordSegura } from './politicaPassword'

export const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

export const isValidRUC = (ruc) =>
  /^\d{11}$/.test(ruc)

export const isRequired = (value) =>
  value !== null && value !== undefined && String(value).trim() !== ''

export const minLength = (value, min) =>
  String(value).trim().length >= min

export const validateLogin = ({ email, password }) => {
  const errors = {}
  if (!isRequired(email))       errors.email    = 'El correo es obligatorio'
  else if (!isValidEmail(email)) errors.email    = 'Correo inválido'
  // Sin mínimo de largo: las cuentas antiguas pueden tener contraseñas de la política anterior
  if (!isRequired(password))    errors.password = 'La contraseña es obligatoria'
  return errors
}

export const validateRegister = ({ nombre, email, password, rol }) => {
  const errors = {}
  if (!isRequired(nombre))   errors.nombre   = 'El nombre es obligatorio'
  if (!isRequired(email))    errors.email    = 'El correo es obligatorio'
  else if (!isValidEmail(email)) errors.email = 'Correo inválido'
  if (!isRequired(password)) errors.password = 'La contraseña es obligatoria'
  else if (!passwordSegura(password)) errors.password = 'La contraseña no cumple todos los requisitos'
  if (!isRequired(rol))      errors.rol      = 'Selecciona un rol'
  return errors
}