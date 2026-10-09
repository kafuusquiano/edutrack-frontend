// Política de contraseña: debe coincidir con PasswordSegura.java del backend
export const REQUISITOS_PASSWORD = [
  { id: 'largo',     texto: 'Entre 8 y 64 caracteres', cumple: (p) => p.length >= 8 && p.length <= 64 },
  { id: 'mayuscula', texto: 'Una letra mayúscula',     cumple: (p) => /\p{Lu}/u.test(p) },
  { id: 'minuscula', texto: 'Una letra minúscula',     cumple: (p) => /\p{Ll}/u.test(p) },
  { id: 'numero',    texto: 'Un número',               cumple: (p) => /\p{Nd}/u.test(p) },
  { id: 'simbolo',   texto: 'Un símbolo (! @ # $ % …)', cumple: (p) => /[^\p{L}\p{Nd}]/u.test(p) },
]

export const passwordSegura = (password = '') =>
  REQUISITOS_PASSWORD.every(r => r.cumple(password))
