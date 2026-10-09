# ADR-002: Modularización del frontend por dominios

**Estado:** Aceptado
**Fecha:** 2026-10-08
**Decide:** dueño del producto (auditoría total, fase 3)

## Contexto

El frontend (React 18 + Vite) mezclaba dos criterios de organización:

- Carpetas **por rol** (`features/estudiante`, `empresa`, `coordinador`) junto a carpetas **por dominio**
  (`seguimiento`, `ofertas`...): las horas vivían en "estudiante" y los convenios en "coordinador".
- Una carpeta global `api/` con 21 archivos; varios mezclaban dominios (`comunicacionApi` tenía avisos, chat y
  adjuntos; `ofertaApi` incluía el calendario; `usuarioApi`, perfil y seguridad de la cuenta).
- `AuthContext` dentro de `features/auth`, aunque es estado global.
- Las features entraban al interior de otras (componentes, API y CSS) sin un punto de entrada.
- Sin límites de error: un fallo en una pantalla dejaba toda la aplicación en blanco.
- Un CSS importado como `SolicitudesPage.css` pero guardado como `Solicitudespage.css`: funcionaba en Windows y
  habría roto el build en Linux (Vercel).

Restricciones: sin cambios visibles (el rediseño es posterior), sin migrar a TypeScript.

## Decisión

Cuatro capas con dependencias en un solo sentido, comprobadas antes de cada build (`scripts/verificar-fronteras.mjs`):

| Capa | Contenido | Puede usar |
|---|---|---|
| `app/` | `App`, rutas (`router/rutas.jsx` + `AppRouter`), layout que conoce las features (Sidebar, Navbar, EduBot), contadores en vivo, módulos activos | todo; las features solo por su `index.js` |
| `features/<dominio>/` | `api/`, `components/`, `hooks/`, `pages/`, `utils/`, `context/`, `styles/` + **`index.js`** (API pública) | su feature, el `index.js` de otras, `shared/`, `config/` |
| `shared/` | cliente HTTP, sesión (`AuthContext`), tiempo real, avisos (toasts), `MainLayout`, componentes base, utilidades, kit de estilos | `shared/`, `config/` |
| `config/` | constantes, rutas por rol | `config/` |

Piezas clave:

1. **Features por dominio** (como los módulos del backend): `horas`, `documentos`, `convenios`, `dashboard`,
   `curriculum` (antes `talento`) reemplazan las carpetas por rol.
2. **Cada feature es dueña de su API** (`features/<x>/api/`); las mixtas se dividieron por dominio.
3. **`index.js` por feature**: lo único que pueden importar los demás. Lo que no está ahí es interno.
4. **Inyección en lugar de dependencias hacia arriba**: `MainLayout` (shared) recibe Sidebar/Navbar/EduBot por
   `ShellContext`; `TiempoRealProvider` recibe las consultas de contadores desde `app/contadores.js`.
5. **Límite de error por feature** (`shared/components/LimiteDeError`): cada ruta va envuelta; si una pantalla
   falla se muestra un aviso con "Reintentar" e "Ir al inicio".
6. **Tabla de rutas** (`app/router/rutas.jsx`): ruta, página, feature, roles y módulo opcional en un solo lugar.
7. **Módulos opcionales**: `GET /api/public/modulos`; lo apagado sale del menú, de las rutas y del EduBot flotante.

## Opciones consideradas

### A. Capas + features con índice y verificación propia (elegida)
**A favor:** sin dependencias nuevas; la verificación corre en `npm run build` (también en Vercel).
**En contra:** el script de fronteras es propio (≈100 líneas) en lugar de una regla de ESLint.

### B. ESLint con `eslint-plugin-boundaries`
**A favor:** avisos en el editor.
**En contra:** el proyecto no tiene ESLint configurado; añadirlo completo es un cambio aparte.

### C. Convertir las páginas en una ruta de layout (`<Outlet />`)
**A favor:** el layout no se volvería a montar en cada navegación.
**En contra:** cambia el comportamiento visible (hoy el menú colapsado se reinicia al navegar). Descartado
mientras no haya rediseño.

## Consecuencias

- **Más fácil:** encontrar todo lo de un dominio en una carpeta; saber qué expone cada feature (su `index.js`);
  aislar errores; apagar módulos por instalación.
- **Más difícil:** usar algo interno de otra feature: hay que exportarlo en su `index.js` (decisión explícita).
- **Revisar en el rediseño:** el kit de estilos compartido (`shared/styles/paneles.css`, `estados.css`) mantiene
  los prefijos históricos `av-`, `sg-`, `com-`: debe convertirse en componentes del design system.

## Acciones

1. [x] Eliminar código sin uso (`Toast.jsx`, `Footer`, `HeroSection`, `normalizeList`) y corregir el nombre de
   `SolicitudesPage.css`.
2. [x] Mover 96 archivos y reescribir más de 460 imports; dividir las API mixtas.
3. [x] `index.js` en 22 features; 0 ciclos entre features.
4. [x] `LimiteDeError` por feature, tabla de rutas, módulos opcionales.
5. [x] `scripts/verificar-fronteras.mjs` en `npm run build`.
6. [ ] (Rediseño) Kit de estilos → componentes del design system; carga diferida por feature (`React.lazy`).
