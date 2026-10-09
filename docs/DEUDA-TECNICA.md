# Deuda técnica — frontend

Prioridad = (Impacto + Riesgo) × (6 − Esfuerzo), cada factor de 1 a 5. Revisado en la auditoría de octubre 2026.

## Resuelta (fases 2–4 de la auditoría)

| Deuda | Tipo | Resolución |
|---|---|---|
| Banners PNG de ~2 MB (25,9 MB de imágenes) | Rendimiento | WebP al mismo tamaño: 1,7 MB (−94 %), diferencia media < 3/255 |
| Un solo paquete JS de 1 MB | Rendimiento | Carga diferida por feature: carga inicial de 400 KB (−62 %) |
| Organización por rol, API global, sin fronteras | Arquitectura | Features por dominio, `index.js`, `verificar-fronteras.mjs` (ADR-002) |
| Etiquetas de rol y estado copiadas en 9 lugares | Código | `config/etiquetas.js` |
| Cálculo de iniciales repetido en 3 componentes | Código | `getInitials` compartido |
| `CoordinadorDashboard` (620 líneas), paneles con carruseles internos | Código | Pestañas y piezas en `dashboard/components/` (97–145 líneas por página) |
| Íconos, esqueletos y animaciones dentro de páginas de 400–500 líneas | Código | Extraídos a `components/` de su feature |
| Código sin uso (7 funciones de API, `Toast.jsx`, `Footer`, `HeroSection`...) | Código | Eliminado |
| `Solicitudespage.css` con mayúscula distinta (rompía el build en Linux) | Infraestructura | Renombrado |
| Sin límites de error | Resiliencia | `LimiteDeError` por feature |

## Pendiente

| # | Deuda | Tipo | I | R | E | Prioridad | Por qué / plan |
|---|---|---|---|---|---|---|---|
| 1 | Kit de estilos con prefijos históricos (`av-`, `sg-`, `com-`) en `shared/styles` | Diseño | 3 | 2 | 3 | 15 | Convertirlo en componentes del design system en el rediseño |
| 2 | `window.prompt` para el motivo de rechazo/cancelación | UX | 3 | 1 | 2 | 16 | Modal propio en el rediseño |
| 3 | CSS grandes (`dashboard.css` 594, `CoordinadorDashboard.css` 537, `auth.css` 464 líneas) | Diseño | 2 | 1 | 3 | 9 | Se reemplazan con el rediseño |
| 4 | Lógica de las páginas grandes (`SolicitudesPage`, `PracticantesPage`, `HorasPage` ~370–400 líneas) en el componente | Código | 2 | 2 | 3 | 12 | Pasar estado y acciones a hooks de la feature (`useSolicitudes`, `useHoras`) al rediseñar cada pantalla |
| 5 | Sin ESLint | Código | 2 | 2 | 2 | 16 | Añadir ESLint con reglas de React y hooks |
| 6 | Sin TypeScript | Código | 2 | 2 | 5 | 4 | Fuera de alcance; valorar si crece el equipo |
| 7 | El widget del EduBot y los contadores mantienen sus features en la carga inicial | Rendimiento | 1 | 1 | 2 | 8 | Exportar índices más finos si la carga inicial vuelve a crecer |

## Convenciones de nombres

- **Dominio en español** (`HorasPage`, `getMisSolicitudes`, `ETIQUETA_ESTADO_SOLICITUD`); los componentes
  heredados en inglés (`LoginForm`, `Button`) se renombran solo al modificarlos por otra razón.
- Componentes en `PascalCase`, hooks `useAlgo`, constantes `MAYÚSCULAS`, archivos de API `<dominio>Api.js`.
- Una feature expone lo público en su `index.js`; lo demás es interno.
