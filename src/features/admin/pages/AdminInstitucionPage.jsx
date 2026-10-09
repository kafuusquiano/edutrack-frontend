// src/features/admin/pages/AdminInstitucionPage.jsx
// Configuración de la institución: nombre y horas requeridas; el código de registro es de solo lectura
import { useEffect, useState } from 'react'
import { Copy } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import Button from '../../../shared/components/Button/Button'
import Input  from '../../../shared/components/Input/Input'
import Loader from '../../../shared/components/Loader/Loader'
import { getInstitucion, updateInstitucion } from '../api/adminApi'
import { useNotification } from '../../../shared/context/NotificationContext'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import '../../../shared/styles/dashboard.css'
import './AdminPages.css'

const AdminInstitucionPage = () => {
  const { success, error } = useNotification()
  const { updateUser }     = useAuthContext()
  const [institucion, setInstitucion] = useState(null)
  const [form,        setForm]        = useState({ nombre: '', horasRequeridas: '' })
  const [guardando,   setGuardando]   = useState(false)

  useEffect(() => {
    getInstitucion()
      .then(res => {
        const i = res.data.data
        setInstitucion(i)
        setForm({ nombre: i.nombre, horasRequeridas: String(i.horasRequeridas) })
      })
      .catch(err => error(err.response?.data?.message || 'No se pudo cargar la institución'))
  }, [])

  const onChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const guardar = async (e) => {
    e.preventDefault()
    const horas = Number(form.horasRequeridas)
    if (!form.nombre.trim())                         { error('El nombre es obligatorio'); return }
    if (!Number.isInteger(horas) || horas < 1 || horas > 2000) { error('Las horas deben estar entre 1 y 2000'); return }
    setGuardando(true)
    try {
      const res = await updateInstitucion({ nombre: form.nombre.trim(), horasRequeridas: horas })
      const i = res.data.data
      setInstitucion(i)
      // Refresca el nombre del Navbar sin volver a iniciar sesión
      updateUser({ institucionNombre: i.nombre, horasRequeridas: i.horasRequeridas })
      success('Institución actualizada')
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo guardar')
    } finally { setGuardando(false) }
  }

  const copiarCodigo = async () => {
    try {
      await navigator.clipboard.writeText(institucion.codigo)
      success('Código copiado')
    } catch {
      error('No se pudo copiar el código')
    }
  }

  return (
    <MainLayout title="Institución">
      <div className="adm-page adm-page--narrow">
        <div className="page-header">
          <div>
            <h2 className="page-header__title">Institución</h2>
            <p className="page-header__sub">Datos generales y reglas de las prácticas de tu institución.</p>
          </div>
        </div>

        {!institucion ? <Loader /> : (
          <>
            <section className="adm-card">
              <p className="adm-card__label">Código de registro</p>
              <div className="adm-codigo">
                <span className="adm-codigo__valor">{institucion.codigo}</span>
                <Button size="sm" variant="outline" onClick={copiarCodigo}>
                  <Copy size={14} style={{ marginRight: '.3rem' }} /> Copiar
                </Button>
              </div>
              <p className="adm-sub">
                Compártelo con tus estudiantes y empresas: lo ingresan al crear su cuenta. No se puede cambiar.
              </p>
            </section>

            <form className="adm-card adm-form" onSubmit={guardar}>
              <Input label="Nombre de la institución" name="nombre" value={form.nombre} onChange={onChange} required />
              <Input label="Horas requeridas por práctica" name="horasRequeridas" type="number"
                value={form.horasRequeridas} onChange={onChange} required />
              <p className="adm-sub">
                Una práctica solo puede finalizarse al alcanzar estas horas. El cambio aplica a todas las prácticas en curso.
              </p>
              <Button type="submit" disabled={guardando}>
                {guardando ? 'Guardando...' : 'Guardar cambios'}
              </Button>
            </form>
          </>
        )}
      </div>
    </MainLayout>
  )
}

export default AdminInstitucionPage
