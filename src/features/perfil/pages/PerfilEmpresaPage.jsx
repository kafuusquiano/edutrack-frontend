import PerfilLayout from '../components/PerfilLayout'
import SeccionDatosPersonales from '../components/SeccionDatosPersonales'
import SeccionContactoEmpresa from '../components/SeccionContactoEmpresa'
import { PERFIL_EMPRESA } from '../config/perfilPorRol'

const PerfilEmpresaPage = () => (
  <PerfilLayout {...PERFIL_EMPRESA}>
    <SeccionDatosPersonales ver={PERFIL_EMPRESA.ver} editar={PERFIL_EMPRESA.editar} />
    <SeccionContactoEmpresa />
  </PerfilLayout>
)

export default PerfilEmpresaPage
