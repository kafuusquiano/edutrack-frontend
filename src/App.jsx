// Componente raíz — importa AppRouter
import { AuthProvider }         from './features/auth/AuthContext'
import { NotificationProvider } from './context/NotificationContext'
import { TiempoRealProvider }   from './context/TiempoRealContext'
import AppRouter                from './routes/AppRouter'
import './assets/styles/globals.css'

const App = () => (
  <AuthProvider>
    <NotificationProvider>
      <TiempoRealProvider>
        <AppRouter />
      </TiempoRealProvider>
    </NotificationProvider>
  </AuthProvider>
)

export default App