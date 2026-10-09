// API pública de la feature auth: lo único que pueden importar las demás features y app/.
// Lo que no está aquí es interno de la feature.

export { useAuth } from './hooks/useAuth'
export { default as ActivarCuenta } from './pages/ActivarCuenta'
export { default as CompletarPerfilGoogle } from './pages/CompletarPerfilGoogle'
export { default as ConfiguracionPage } from './pages/ConfiguracionPage'
export { default as LoginForm } from './pages/LoginForm'
export { default as RecuperarPassword } from './pages/RecuperarPassword'
export { default as RegisterForm } from './pages/RegisterForm'
export { default as Verificar2FA } from './pages/Verificar2FA'
export { default as VerificarEmail } from './pages/VerificarEmail'
