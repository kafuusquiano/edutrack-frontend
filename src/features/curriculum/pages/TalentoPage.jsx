// src/features/curriculum/pages/TalentoPage.jsx
// Directorio de talento: estudiantes de la institución que eligieron mostrar su CV a las empresas
import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import Loader from '../../../shared/components/Loader/Loader'
import { getTalento } from '../api/cvApi'
import useFetch from '../../../shared/hooks/useFetch'
import { getInitials, formatFechaLarga } from '../../../shared/utils/presentacion'
import BotonVerCv from '../components/BotonVerCv'
import '../../../shared/styles/dashboard.css'
import './TalentoPage.css'

const TarjetaTalento = ({ t }) => (
  <article className="talento-card">
    <div className="talento-card__avatar">
      {t.fotoPerfil
        ? <img src={t.fotoPerfil} alt="" referrerPolicy="no-referrer" />
        : getInitials(t.nombre)}
    </div>
    <div className="talento-card__info">
      <h3 className="talento-card__nombre">{t.nombre}</h3>
      <p className="talento-card__carrera">
        {t.carrera || 'Carrera no indicada'}{t.ciclo ? ` · ${t.ciclo}° ciclo` : ''}
      </p>
      <p className="talento-card__fecha">CV actualizado el {formatFechaLarga(t.cvActualizado)}</p>
    </div>
    <BotonVerCv estudianteId={t.estudianteId} />
  </article>
)

const TalentoPage = () => {
  const { data: talento, loading } = useFetch(getTalento)
  const [busqueda, setBusqueda] = useState('')

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return (talento || []).filter(t =>
      !q || t.nombre?.toLowerCase().includes(q) || t.carrera?.toLowerCase().includes(q))
  }, [talento, busqueda])

  return (
    <MainLayout title="Talento">
      <div className="talento-page">
        <div className="page-header">
          <div>
            <h2 className="page-header__title">Talento</h2>
            <p className="page-header__sub">
              Estudiantes de la institución que eligieron mostrar su CV a las empresas.
            </p>
          </div>
        </div>

        <label className="talento-buscar">
          <Search size={15} />
          <input type="search" placeholder="Buscar por nombre o carrera" value={busqueda}
            onChange={e => setBusqueda(e.target.value)} aria-label="Buscar estudiantes" />
        </label>

        {loading ? <Loader /> : filtrados.length === 0 ? (
          <div className="empty-state">
            <p className="empty-state__text">
              {busqueda ? 'Ningún estudiante coincide con la búsqueda'
                        : 'Aún no hay estudiantes con el CV visible'}
            </p>
          </div>
        ) : (
          <div className="talento-grid">
            {filtrados.map(t => <TarjetaTalento key={t.estudianteId} t={t} />)}
          </div>
        )}
      </div>
    </MainLayout>
  )
}

export default TalentoPage
