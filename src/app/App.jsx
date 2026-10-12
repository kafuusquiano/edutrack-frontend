// Componente raíz: proveedores globales, piezas del layout y rutas
import { AuthProvider }         from '../shared/sesion/AuthContext'
import { NotificationProvider } from '../shared/context/NotificationContext'
import { TiempoRealProvider }   from '../shared/realtime/TiempoRealContext'
import { ShellContext }         from '../shared/layout/ShellContext'
import { SHELL }                from './layout/shell'
import { CONSULTAS_CONTADORES } from './contadores'
import { ModulosProvider }      from './modulos/ModulosContext'
import AppRouter                from './router/AppRouter'
import '../shared/styles/fuentes.css'
// Tokens y base del sistema de diseño para todas las rutas (las públicas no siempre cargan shared/ui)
import '../shared/styles/tokens.css'
import '../shared/ui/base.css'
import '../shared/styles/globals.css'

const App = () => (
  <AuthProvider>
    <NotificationProvider>
      <TiempoRealProvider consultas={CONSULTAS_CONTADORES}>
        <ModulosProvider>
          <ShellContext.Provider value={SHELL}>
            <AppRouter />
          </ShellContext.Provider>
        </ModulosProvider>
      </TiempoRealProvider>
    </NotificationProvider>
  </AuthProvider>
)

export default App