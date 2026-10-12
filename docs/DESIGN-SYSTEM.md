# Sistema de diseño — estado tras el rediseño (octubre 2026)

Dirección «Fotocheck institucional». La guía de uso para quien construye pantallas está en `DESIGN.md` (raíz del
repositorio); la decisión técnica, en `docs/arquitectura/ADR-003-sistema-de-diseno.md`. Este documento compara
el punto de partida con el resultado y dice dónde vive cada pieza.

## 1. Antes y después (medido)

| Aspecto | Antes del rediseño | Ahora |
|---|---|---|
| Juegos de tokens | 2 (`globals.css` `--color-*`, `landing-tokens.css` `--et-*`) con primarios distintos | 1: `src/shared/styles/tokens.css` (`--ds-*`) para la app, las páginas públicas y el acceso |
| Colores | 133 hexadecimales distintos | Paleta cerrada en tokens (claro y oscuro); fuera de ellos solo los iconos del aviso flotante sobre marino y la paleta de barras de Recharts |
| Tamaños de letra | 91 | Escala de 6 tokens (`--ds-t-xs` … `--ds-t-2xl`), más 11 px en rótulos condensados y títulos fluidos (`clamp`) en las páginas públicas |
| Radios / sombras | 45 / 58 | 4 / 3 |
| Familias de botones | ~20 | 1 (`Boton`) y `pub-boton` para enlaces de las páginas públicas |
| Estilos en línea `style={{}}` | 71 | 3, con valores calculados: lienzo del confeti, etiqueta del gráfico (Recharts) y ancho de `Progreso` |
| `window.prompt` / `window.confirm` | Solicitudes, Practicantes, Supervisores, Usuarios, Documentos, CV | 0: motivos en la fila o `ModalConfirmacion` |
| Tailwind | Instalado sin uso | Quitado |
| Carruseles | Portada (con textos de relleno) y panel de empresa (con estudiantes de ejemplo) | Ninguno |
| Modo oscuro | No | Opcional en Configuración → Apariencia (claro por defecto) |

## 2. Dónde vive cada pieza

| Pieza | Archivo |
|---|---|
| Tokens (color, tipo, espacio, radios, sombras, movimiento, tema oscuro) | `src/shared/styles/tokens.css` |
| Fuentes (Inter Variable, Barlow Semi Condensed 600/700) | `src/shared/styles/fuentes.css` |
| Reset global | `src/shared/styles/globals.css` |
| Componentes | `src/shared/ui/` (`import { … } from 'shared/ui'`) |
| Tema (claro/oscuro/sistema) | `src/shared/utils/tema.js`, se inicia en `src/main.jsx` |
| Colores de gráficos | `src/shared/styles/paletaGraficos.js` (mismos valores que los tokens) |
| Marco de la app | `src/shared/layout/MainLayout.*`, `src/app/layout/` (barra, riel) |
| Marco público | `src/features/landing/components/publico/` (`PaginaPublica`, `DocumentoLegal`) |
| Marco de acceso | `src/features/auth/components/AuthLayout.jsx`, `GoogleBoton.jsx` |
| Avisos flotantes | `src/shared/context/NotificationContext.jsx` + `shared/components/Toast/Toast.css` |
| Correos | `edutrack-backend/.../shared/service/PlantillaCorreo.java` (misma paleta, texto plano incluido) |
| Galería viva | `galeria/` (`npm run galeria`) |

## 3. Componentes de `shared/ui`

`Boton`, `Campo`, `Tabla` (ordenable, filas expandibles, fichas en móvil), `Panel` y `EncabezadoPagina`,
`Dialogo` y `ModalConfirmacion` (con motivo opcional), `Aviso`, `EstadoVacio`, `EstadoError`, `Estado`,
`Contador`, `Avatar` (con `decorativo`), `Pestanas`, `Filtros`, `FranjasPartes`, `BandaRol`, `Progreso`.

## 4. Verificación

- `npm run build` y `node scripts/verificar-fronteras.mjs` en cada cambio.
- Recorrido en Chrome de las 76 pantallas: `edutrack-backend/verificacion/navegador` (ver su README).
- Correos: `VistaPreviaCorreosTest` genera los 20 correos en `edutrack-backend/target/correos/`.
