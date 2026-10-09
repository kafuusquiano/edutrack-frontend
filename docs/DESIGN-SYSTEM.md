# Notas para el design system (preparación del rediseño)

Estado del frontend **antes** del rediseño y lo que el rediseño debe resolver. No describe un diseño nuevo:
deja inventariado de dónde se parte. Las marcas `TODO: REDISEÑO` en el código señalan cada punto:

```bash
grep -rn "TODO: REDISEÑO" src vite.config.js
```

Análisis de la marca y de los correos: `edutrack-backend/docs/marca/ANALISIS-LOGO-Y-CORREOS.md`.

## 1. Punto de partida (medido)

| Aspecto | Hoy | Problema |
|---|---|---|
| Colores | **133 colores hexadecimales distintos**; los más repetidos son tonos de Tailwind (`#eff6ff`, `#b91c1c`, `#1a56db`, `#2563eb`, `#1d4ed8`...) | Muchos CSS no usan los tokens (p. ej. `ChatWidget.css`: 41 colores fijos y 0 variables) |
| Juegos de tokens | **2**: `globals.css` (app, 44 variables) y `landing-tokens.css` (páginas públicas, prefijo `et-`) | Dos primarios distintos: app `#2563EB`, páginas públicas `#0055CC` |
| Tipografía | Inter; **91 tamaños de letra distintos** en los CSS | Existe una escala (`--text-xs` … `--text-2xl`) pero casi no se usa |
| Radios / sombras | **45 radios y 58 sombras distintos** | Hay tokens (`--radius-*`, `--shadow-*`) poco usados |
| Botones | **~20 familias** (`.btn`, `.com-btn`, `.et-btn`, `.cp-btn`, `.sp-action-btn`, `.ls-btn`, `.prac-tool-btn`...) | Mismo control con estilos distintos por pantalla |
| Puntos de corte | 639, 640, 767, 480, 1023, 900, 860, 479, 400 px | Sin escala común |
| Íconos | `lucide-react` en 59 imports + SVG en línea en 18 archivos | Dos fuentes de íconos con trazos distintos |
| Estilos en línea | 71 `style={{}}` (más en registro, completar perfil y landing) | Estilo mezclado con la lógica |
| Tailwind | Instalado y configurado en Vite, **pero ningún CSS lo importa**: no genera clases | Decidir adoptarlo o quitarlo |
| Imágenes | Banners y panel de acceso en WebP (fase 4); logo PNG | Falta el logo vectorial y sus variantes |

## 2. Tokens propuestos (derivados del logo)

```css
/* Marca */
--marca-500: #0053F4;  /* primario: botones, enlaces, foco        (logo: cuerpo de la "E") */
--marca-400: #027FFC;  /* acento: hover, gráficos, resaltes        (logo: brillo y flecha)  */
--marca-900: #011961;  /* títulos, fondos oscuros, navegación      (logo: base)             */
--marca-700: #012C9F;  /* hover de botón primario                                            */
--marca-acento: #60BFF2; /* detalles, gráficos secundarios         (logo: circuitos)         */
--marca-50:  #EEF4FF;  /* fondos suaves de selección                                         */

/* Neutros (ya existentes en globals.css, conservar) */
--color-bg #F1F5F9 · --color-surface #FFFFFF · --color-border #E2E8F0
--color-text #0F172A · --color-text-soft #64748B (solo ≥ 14 px; para texto pequeño usar #475569)

/* Semánticos (unificar los ~6 verdes/rojos/ámbar actuales en uno por intención) */
--ok, --ok-fondo · --alerta, --alerta-fondo · --peligro, --peligro-fondo · --info, --info-fondo
```

Escalas a fijar: tipografía (6 tamaños), espaciado (la actual `--space-*` sirve), radios (4: 6/10/16/999),
sombras (3), puntos de corte (3: 640, 1024, 1280).

## 3. Componentes que el rediseño debe crear (y qué reemplazan)

| Componente | Reemplaza |
|---|---|
| `Boton` (variantes primario, secundario, peligro, fantasma; tamaños sm/md/lg) | `.btn`, `.com-btn`, `.et-btn`, `.cp-btn` y demás familias |
| `Tarjeta` / `Panel` | `.av-card`, `.cdb-*`, tarjetas de cada página |
| `Chip` de estado | `.sg-chip`, `.badge--*`, `EstadoChip`, `EstadoSolicitud` (los textos ya están en `config/etiquetas.js`) |
| `Aviso` (info/éxito/alerta/peligro) | `.sg-aviso`, alertas de cada página, `AlertaPerfil` |
| `Campo` (input, select, textarea con etiqueta y error) | `.av-input`, `Input`, campos de cada formulario |
| `Modal` y `ModalConfirmacion` (con motivo) | `Modal` actual y los `window.prompt` de Solicitudes/Practicantes |
| `Tabla` con filtros | `Table`, tablas de Practicantes, Solicitudes, Reportes |
| `Pestañas`, `Filtros` | `.av-filtros`, `TabBar` del panel de coordinación |
| `EstadoVacio` / `EstadoError` | `LimiteDeError`, mensajes "sin datos" de cada página |
| `Insignia` de conteo | `.com-insignia` (ya en `shared/styles/insignia.css`) |
| `Avatar` | `comunicacion/Avatar` + iniciales en Navbar/Sidebar (ya comparten `getInitials`) |

## 4. Lo que ya está preparado

- **Lógica separada por feature** con `index.js`: el rediseño de una pantalla no toca otras.
- **Textos de roles y estados** en `config/etiquetas.js`; **colores de gráficos** en `shared/styles/paletaGraficos.js`.
- **Piezas visuales extraídas** de las páginas grandes (`dashboard/components`, `horas/components`...): se rediseñan una a una.
- **`ShellContext`**: el layout (Sidebar, Navbar) se puede sustituir sin tocar las páginas.
- **Recorrido en Chrome** (`edutrack-backend/verificacion/navegador`): tras rediseñar, comprueba que todas las
  pantallas cargan sin errores (los títulos y controles cambiarán: tomar una línea base nueva).

## 5. Orden sugerido

1. Marca: SVG del logo y variantes; tokens del punto 2 en `globals.css`; fusionar `landing-tokens.css`.
2. Componentes base del punto 3 en `shared/components` (con sus estados: hover, foco, deshabilitado, error).
3. Layout (Sidebar agrupado por secciones, Navbar) vía `ShellContext`.
4. Pantallas por feature, empezando por las de más uso: panel del estudiante, Mis horas, Solicitudes, panel de coordinación.
5. Correos con la misma marca (ver el análisis de correos).
