# Deuda técnica — frontend

Prioridad = (Impacto + Riesgo) × (6 − Esfuerzo), cada factor de 1 a 5. Revisado en la auditoría y al cerrar el rediseño (octubre 2026).

## Resuelta (auditoría y rediseño)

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

| Kit de estilos con prefijos históricos (`av-`, `sg-`, `com-`, `cdb-`) y CSS grandes (`dashboard.css`, `paneles.css`, `estados.css`, `landing-tokens.css`) | Diseño | Rediseño (fases 2–7): componentes en `shared/ui`, tokens `--ds-*`; los archivos heredados se borraron |
| `window.prompt` / `window.confirm` para motivos y confirmaciones | UX | Motivo en la fila (Solicitudes, Practicantes) y `ModalConfirmacion` |
| Lógica de las páginas grandes en el componente | Código | Hooks por feature: `useSolicitudes`, `useHoras`, `usePracticantes`, `useColaCoordinacion`, `useEdubot` |
| Datos de ejemplo presentados como reales (carrusel de estudiantes destacados, pestaña «Tendencia», textos de relleno en la portada) | Producto | Quitados en el rediseño |

## Pendiente

| # | Deuda | Tipo | I | R | E | Prioridad | Por qué / plan |
|---|---|---|---|---|---|---|---|
| 1 | Sin ESLint | Código | 2 | 2 | 2 | 16 | Añadir ESLint con reglas de React y hooks |
| 2 | Los `index.js` de algunas features exportan páginas: el panel de inicio arrastra trozos de `SupervisoresPage`/`ReportesPage` | Rendimiento | 2 | 1 | 2 | 12 | Separar índices de páginas y de piezas reutilizables |
| 3 | Las barras del gráfico de Reportes usan colores fijos (Recharts no resuelve `var()` en atributos) | Diseño | 1 | 1 | 2 | 8 | Leer el token con `getComputedStyle` si el tema oscuro necesita otros tonos |
| 4 | Fecha mínima de avisos y ofertas calculada en UTC (`toISOString`): de noche en Perú no deja elegir hoy | UX | 2 | 1 | 1 | 15 | Usar `hoyLocal()` de `features/horas` (cambio de comportamiento: pendiente de aprobación) |
| 5 | El widget del EduBot y los contadores mantienen sus features en la carga inicial | Rendimiento | 1 | 1 | 2 | 8 | Exportar índices más finos si la carga inicial vuelve a crecer |
| 6 | Sin TypeScript | Código | 2 | 2 | 5 | 4 | Fuera de alcance; valorar si crece el equipo |

## Convenciones de nombres

- **Dominio en español** (`HorasPage`, `getMisSolicitudes`, `ETIQUETA_ESTADO_SOLICITUD`); los componentes
  heredados en inglés (`LoginForm`, `RegisterForm`) se renombran solo al modificarlos por otra razón.
- Clases CSS con prefijo corto por pantalla (`prc-`, `avs-`, `msj-`…) y `ui-` solo en `shared/ui`.
- Componentes en `PascalCase`, hooks `useAlgo`, constantes `MAYÚSCULAS`, archivos de API `<dominio>Api.js`.
- Una feature expone lo público en su `index.js`; lo demás es interno.
