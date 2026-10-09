// Esqueleto de carga de la página de horas


/* ── Skeleton ── */
export const HorasSkeleton = () => (
  <div className="hp-skeleton-list">
    {[...Array(3)].map((_, i) => (
      <div key={i} className="hp-skeleton-row" style={{ animationDelay: `${i * .08}s` }} />
    ))}
  </div>
)
