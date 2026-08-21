// Componente raíz — importa AppRouter
import { AuthProvider }         from './features/auth/AuthContext'
import { NotificationProvider } from './context/NotificationContext'
import AppRouter                from './routes/AppRouter'
import './assets/styles/globals.css'

const App = () => (
  <AuthProvider>
    <NotificationProvider>
      <AppRouter />
    </NotificationProvider>
  </AuthProvider>
)

export default App