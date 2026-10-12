---
name: EduTrack
description: Gestión de prácticas preprofesionales; sistema visual «Fotocheck institucional».
colors:
  marca-900: "#011961"
  marca-700: "#012C9F"
  marca-500: "#0053F4"
  marca-400: "#027FFC"
  marca-cian: "#60BFF2"
  marca-50: "#E6EEFF"
  marca-tinta: "#011961"
  sobre-acento: "#FFFFFF"
  parte-institucion: "#011961"
  parte-institucion-tinta: "#FFFFFF"
  parte-empresa: "#5B3CC4"
  parte-empresa-tinta: "#FFFFFF"
  parte-estudiante: "#2E9BD6"
  parte-estudiante-tinta: "#011961"
  parte-estudiante-hover: "#4AAAE0"
  fondo: "#F4F6FA"
  superficie: "#FFFFFF"
  superficie-2: "#F7F9FF"
  hundido: "#EDF0F5"
  linea: "#DDE3EC"
  linea-control: "#8A94A6"
  texto: "#1A1F2E"
  texto-2: "#4A5468"
  texto-3: "#5F6B80"
  sobre-oscuro: "#FFFFFF"
  sobre-oscuro-2: "#B9C6E8"
  ok: "#12704A"
  ok-fondo: "#E3F4EC"
  pendiente: "#8A5300"
  pendiente-fondo: "#FFF4D6"
  peligro: "#B42318"
  peligro-fondo: "#FDE8E6"
  info: "#0043C4"
  info-fondo: "#E6EEFF"
  neutro: "#4A5468"
  neutro-fondo: "#EDF0F5"
typography:
  headline:
    fontFamily: "'Inter Variable', 'Inter', 'Segoe UI', system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  title:
    fontFamily: "'Inter Variable', 'Inter', 'Segoe UI', system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  figure:
    fontFamily: "'Inter Variable', 'Inter', 'Segoe UI', system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 700
    lineHeight: 1
    fontFeature: "tnum"
  body:
    fontFamily: "'Inter Variable', 'Inter', 'Segoe UI', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  body-ui:
    fontFamily: "'Inter Variable', 'Inter', 'Segoe UI', system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "'Barlow Semi Condensed', 'Arial Narrow', 'Segoe UI', sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.08em"
rounded:
  sm: "6px"
  md: "10px"
  lg: "16px"
  full: "999px"
spacing:
  e-1: "4px"
  e-2: "8px"
  e-3: "12px"
  e-4: "16px"
  e-5: "24px"
  e-6: "32px"
  e-7: "48px"
  e-8: "64px"
components:
  boton-primario:
    backgroundColor: "{colors.marca-500}"
    textColor: "{colors.sobre-acento}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "40px"
  boton-primario-hover:
    backgroundColor: "{colors.marca-700}"
  boton-secundario:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.texto}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "40px"
  boton-fantasma:
    backgroundColor: "transparent"
    textColor: "{colors.marca-500}"
    rounded: "{rounded.sm}"
  boton-peligro:
    backgroundColor: "{colors.peligro}"
    textColor: "{colors.sobre-acento}"
    rounded: "{rounded.sm}"
  campo:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.texto}"
    rounded: "{rounded.sm}"
    padding: "9px 12px"
    height: "40px"
  panel:
    backgroundColor: "{colors.superficie}"
    rounded: "{rounded.md}"
    padding: "24px"
  estado-ok:
    backgroundColor: "{colors.ok-fondo}"
    textColor: "{colors.ok}"
    rounded: "{rounded.full}"
    padding: "4px 10px"
  banda-empresa:
    backgroundColor: "{colors.parte-empresa}"
    textColor: "{colors.parte-empresa-tinta}"
    typography: "{typography.label}"
    padding: "5px 8px"
  banda-estudiante:
    backgroundColor: "{colors.parte-estudiante}"
    textColor: "{colors.parte-estudiante-tinta}"
    typography: "{typography.label}"
    padding: "5px 8px"
  barra-superior:
    backgroundColor: "{colors.marca-900}"
    textColor: "{colors.sobre-oscuro}"
    height: "56px"
---

# Design System: EduTrack

Fuente normativa: `src/shared/styles/tokens.css` (tokens `--ds-*`) y `src/shared/ui/*`. Este documento describe lo que está construido. Si el código y este archivo discrepan, se corrige uno de los dos a propósito; no se inventan valores nuevos en una pantalla.

## Overview

**Creative North Star: "Fotocheck institucional"**

Cada práctica tiene tres partes: institución, empresa y estudiante. Cada parte lleva su banda de color, como el fotocheck de una credencial. La pantalla siempre deja ver qué parte debe actuar ahora. Todo lo demás es neutro: cartulina blanca sobre un fondo frío, tablas densas y cifras tabulares.

La interfaz es de trabajo diario para coordinación: densa, escaneable y sin adorno. El color no decora. Aparece solo para nombrar una parte (franja o banda) o un estado (con texto). La landing pública es la única superficie que usa fotos, y solo fotos reales del proyecto.

**Key Characteristics:**
- Barra superior marina en los dos temas, con la banda del rol del usuario.
- Tres microfranjas (I / E / A) al final de cada fila; la parte que debe actuar va encendida.
- Rótulos condensados en mayúsculas sobre una sans de trabajo para los datos.
- Retícula de 8 px, 6 tamaños de letra, 4 radios, 3 sombras.
- Contraste AA en todo: texto ≥ 4,5:1, bordes de controles ≥ 3:1, en claro y en oscuro.

## Colors

Neutros fríos con tinte marino; azul del logo para la acción; tres colores de parte y cinco de estado, todos con su tinta.

### Primary
- **Azul del logo** (`marca-500`): acción principal, enlaces, foco, pestaña activa, contadores, barra de progreso.
- **Azul presionado** (`marca-700`): hover y presionado del primario.
- **Azul brillo** (`marca-400`): solo gráficos y texto ≥ 18 px (3,9:1). Nunca texto pequeño.
- **Selección tenue** (`marca-50`): ítem activo del riel, selección de texto, halo de foco de campos.

### Secondary
- **Marino institucional** (`marca-900`): barra superior, pie público, chip de filtro activo, fondo del cajón móvil. No cambia en tema oscuro.
- **Cian de circuito** (`marca-cian`): detalles sobre marino (anillo de foco en la barra, títulos del pie).
- **Tinta marina** (`marca-tinta`): el marino usado como color de texto (títulos de marca, códigos, iniciales del avatar). En oscuro pasa a `#C9D7FF`.

### Tertiary: las tres partes
- **Institución** (`parte-institucion`, tinta blanca).
- **Empresa, violeta** (`parte-empresa`, tinta blanca). Elegido en Fase 1; el ámbar queda para «Pendiente».
- **Estudiante, cian** (`parte-estudiante`, tinta marina; hover `parte-estudiante-hover`). Elegido en Fase 1; el verde azulado chocaría con «Aprobada».

### Neutral
- **Fondo frío** (`fondo`): lienzo de la app.
- **Cartulina** (`superficie`): paneles, tablas, diálogos, campos.
- **Cartulina 2** (`superficie-2`): cabecera de tabla, fila enfocada o expandida, hover.
- **Hundido** (`hundido`): pistas de progreso, esqueletos, controles deshabilitados, franjas apagadas.
- **Línea** (`linea`): divisores y bordes de contenedores (decorativos).
- **Línea de control** (`linea-control`): borde de campos y botón secundario (3,1:1).
- **Texto / Texto 2 / Texto 3** (`texto`, `texto-2`, `texto-3`): principal, secundario, metadatos y placeholder. Los tres ≥ 4,5:1.
- **Sobre oscuro 1 y 2** (`sobre-oscuro`, `sobre-oscuro-2`): texto sobre la barra y el pie marinos.

### Estados
Cada estado es un par tinta / fondo: `ok`, `pendiente`, `peligro`, `info`, `neutro`. La tinta va sobre su fondo tenue (chips, avisos) o como color de icono. Los textos salen de `src/config/etiquetas.js`; el componente solo decide el tono.

### Named Rules
**The Franja Rule.** Los colores de parte se pintan solo como franja o banda (`FranjasPartes`, `BandaRol`, avatar del estudiante en la credencial, franjas del pie público). Nunca como fondo de panel, color de botón, texto de enlace ni color de gráfico de estado.

**The Estado con Texto Rule.** Un estado nunca es solo color. Siempre lleva su palabra («Aprobada», «Pendiente»…), y el punto o icono es un apoyo.

**The Neutros Cargan Rule.** Las tablas y los paneles son neutros. Si una pantalla tiene color, debe poder explicarse como parte, estado o acción.

## Typography

**Body Font:** Inter Variable (con Inter, Segoe UI, system-ui)
**Label Font:** Barlow Semi Condensed 600/700 (con Arial Narrow)
**Mono:** ui-monospace, Cascadia Mono, Consolas (códigos)

Ambas fuentes se sirven desde el proyecto (`@fontsource`, en `shared/styles/fuentes.css`); no hay Google Fonts en tiempo de ejecución.

**Character:** Inter carga los datos con cifras tabulares; Barlow condensada en mayúsculas es la voz de la credencial: rótulos de banda, cabeceras de tabla, títulos de grupo del riel.

### Hierarchy
Seis tamaños (`--ds-t-*`): 12, 14, 16, 20, 24 y 32 px. No hay otros en la app con sesión.
- **Cifra** (`2xl`, 700, tabular): cifras destacadas.
- **Título de página** (`xl`, 800, 1.2, -0.015em): `EncabezadoPagina`. Uno por pantalla.
- **Título de sección / diálogo** (`lg`, 700, 1.3): títulos de diálogo, valor de `Progreso`.
- **Título de panel** (`base`, 700, 1.3).
- **Lectura** (`base`, 400, 1.5): párrafos; máximo 60–70ch.
- **Interfaz** (`sm`): tablas, botones (600), etiquetas de campo (600), riel (500). Los campos usan 16 px por debajo de 1024 px para evitar el zoom de iOS.
- **Rótulo** (`xs`, Barlow 700, mayúsculas, 0.08em): cabeceras de tabla, bandas, etiquetas de ficha en móvil, grupos del riel (11 px, 0.1em).

### Named Rules
**The Cifra Tabular Rule.** Toda cifra que se compara (horas, conteos, porcentajes, tablas) usa `font-variant-numeric: tabular-nums`.

**The Rótulo Condensado Rule.** Barlow va solo en mayúsculas, en rótulos cortos. Nunca en párrafos ni en títulos.

## Layout

- **Retícula de 8 px** (`--ds-e-1`…`--ds-e-8`: 4, 8, 12, 16, 24, 32, 48, 64). El 4 y el 12 son ajustes finos.
- **Estructura con sesión** (`MainLayout`): barra superior de 56 px a lo ancho, riel izquierdo de 248 px, área de trabajo de hasta 1440 px con relleno 24/32 px.
- **Puntos de corte:** 640, 1024 y 1280 px (en `@media` se escriben `max-width: 639px`, `1023px`). Por debajo de 1024 px el riel pasa a cajón; por debajo de 640 px las tablas pasan a fichas, los diálogos a hoja inferior y los rellenos a 16 px.
- **Sin desbordamiento a 375 px.** `min-width: 0` en contenedores flex/grid; el área principal usa `overflow-x: clip`.
- **Densidad:** filas de tabla de 12 px de alto de relleno; la fila enfocada se expande en su sitio.

## Elevation & Depth

Plano por defecto, con capas tonales (fondo frío, cartulina, cartulina 2, hundido) y bordes de 1 px. Las sombras tienen tinte marino en claro y negro en oscuro.

### Shadow Vocabulary
- **Sombra 1** (`--ds-sombra-1`): apoyo mínimo para piezas pequeñas que se levantan del plano.
- **Sombra 2** (`--ds-sombra-2`): menús desplegables y elementos flotantes.
- **Sombra 3** (`--ds-sombra-3`): diálogos.
- **Foco** (`--ds-foco`): anillo de 2 px de `marca-500` separado por 2 px de superficie. En la barra marina el anillo es `marca-cian`.

### Named Rules
**The Plano Rule.** Paneles y tablas no llevan sombra: se separan por borde `linea` y tono. Solo flota lo que de verdad flota (menú, diálogo).

## Shapes

Cuatro radios: `sm` 6 px (botones, campos, ítems del riel), `md` 10 px (paneles, tablas, avisos, fichas), `lg` 16 px (diálogos; hoja inferior con esquinas solo arriba), `full` (chips de estado, filtros, contadores). Las franjas y bandas de parte son casi rectas (4 px y 3 px): son cinta de credencial, no píldoras.

## Components

Todo se importa desde `src/shared/ui` (`index.js`). No se crean botones, campos ni chips propios en una pantalla.

### Buttons (`Boton`)
- **Shape:** `sm`, alto 40 px (32 px en `sm`), solo icono 40×40.
- **Variantes:** `primario` (azul, tinta `sobre-acento`), `secundario` (cartulina con borde `linea-control`), `fantasma` (texto azul, hover `marca-50`), `peligro` (rojo de estado).
- **Estados:** foco `--ds-foco`; presionado baja 1 px; deshabilitado al 55 %; `aria-busy` con giro.
- Un solo primario por zona de acción.

### Chips (`Estado`, `Filtros`, `Contador`)
- **Estado:** píldora con punto de 6 px y texto, tinta sobre fondo del estado.
- **Filtro:** píldora de 32 px con borde `linea`; activo en marino con texto blanco y conteo tabular.
- **Contador:** píldora azul de 20 px, cifras tabulares; en `Pestanas` en cero pasa a `hundido`.

### Cards / Containers (`Panel`, `EncabezadoPagina`)
- **Corner Style:** `md`. **Background:** `superficie`. **Border:** 1 px `linea`. **Shadow:** ninguna.
- **Padding:** 24 px (16 px en móvil); variante `sin-relleno` para tablas con cabecera separada.

### Inputs / Fields (`Campo`)
- **Style:** 40 px, borde `linea-control`, radio `sm`; etiqueta 600 encima, ayuda y error debajo enlazados por ARIA.
- **Focus:** borde `marca-500` y halo de 3 px `marca-50`.
- **Error:** borde y texto `peligro`, halo `peligro-fondo`. **Disabled:** fondo `hundido`.

### Tabla (`Tabla`)
Cabecera en rótulo condensado sobre `superficie-2`; filas con borde superior `linea`; hover y fila activa en `superficie-2`; fila expandible en su sitio; esqueleto, vacío y error incluidos. Por debajo de 640 px cada fila es una ficha con etiquetas de `data-etiqueta` y orden por `select`.

### Diálogos (`Dialogo`, `ModalConfirmacion`)
Velo marino al 45 %, caja `lg` con `sombra-3`, anchos 420/560/760 px. Foco atrapado y Escape. En móvil, hoja inferior con botones a lo ancho. `ModalConfirmacion` exige motivo cuando aplica; nunca `window.prompt`.

### Mensajes (`Aviso`, `EstadoVacio`, `EstadoError`)
Aviso: fondo del estado, icono en la tinta del estado, texto en `texto`. Vacío y error: centrados, título 600 y texto a 44ch, con acción opcional.

### Navigation (`Pestanas`, riel, barra)
- **Pestañas:** texto `texto-2`; activa en azul con subrayado de 2 px; flechas del teclado.
- **Riel:** grupos (Prácticas, Comunicación, Gestión) con rótulo condensado; activo en `marca-50` con texto `info`.
- **Barra superior:** marina, marca, institución, notificaciones y cuenta con la `BandaRol`.

### Franjas de parte (`FranjasPartes`, `BandaRol`) — componente distintivo
- **FranjasPartes:** tres celdas I / E / A de 22×26 px en rótulo condensado; apagadas en `hundido`; la parte que debe actuar se ensancha a 30 px y toma su color y tinta.
- **BandaRol:** rótulo en mayúsculas sobre el color de la parte. La de institución es blanca con tinta marina en los dos temas, porque va sobre la barra marina.
- **Avatar del estudiante** en una credencial: cian sólido con tinta marina.

### Progreso (`Progreso`)
Cifra `lg` tabular, total y porcentaje; pista de 6 px en `hundido`, relleno azul, verde `ok` al completar.

### Tema oscuro (`shared/utils/tema.js`)
- Opcional: Configuración → Apariencia, con `claro` (por defecto), `oscuro` o `sistema`. Se guarda en `localStorage` (`edutrack-tema`) y se aplica como `<html data-tema="…">`.
- Funciona solo redefiniendo `--ds-*` en `:root[data-tema="oscuro"]`. Las pantallas no llevan reglas propias de tema.
- El primario se aclara (`#6EA0FF`) y su relleno lleva tinta oscura vía `sobre-acento`. Usa siempre `sobre-acento` sobre rellenos de acento, nunca `#FFF` fijo.
- `marca-900` y las partes no cambian: la barra, el pie y las franjas siguen marinos.
- Mismo piso de contraste que en claro.

## Do's and Don'ts

### Do:
- **Do** usar solo tokens `--ds-*`; cualquier color, tamaño, radio o sombra fuera de la escala es un error.
- **Do** importar componentes de `src/shared/ui` y textos de estado de `config/etiquetas.js`.
- **Do** mostrar en cada fila qué parte debe actuar con `FranjasPartes`.
- **Do** acompañar todo estado con su palabra.
- **Do** usar `marca-tinta` para texto marino y `sobre-acento` para texto sobre rellenos de acento, para que el tema oscuro funcione.
- **Do** usar cifras tabulares en tablas, contadores y progreso.
- **Do** respetar `prefers-reduced-motion`: las duraciones `--ds-dur-*` ya valen 0.
- **Do** usar un solo juego de íconos: `lucide-react`.
- **Do** comprobar AA en los dos temas: texto ≥ 4,5:1 y bordes de control ≥ 3:1.

### Don't:
- **Don't** usar los colores de parte fuera de franjas y bandas.
- **Don't** usar color como única señal de un estado.
- **Don't** usar `marca-400` para texto de menos de 18 px.
- **Don't** fijar hex en el CSS de una pantalla ni `#FFF` sobre un relleno de acento.
- **Don't** poner sombra a paneles o tablas.
- **Don't** usar carruseles.
- **Don't** usar fotos de stock ni ilustraciones genéricas; solo fotos reales del proyecto, y solo en la landing pública.
- **Don't** añadir rótulos encima de los títulos de sección (antetítulos): el rótulo condensado es para bandas, cabeceras de tabla y grupos del riel.
- **Don't** añadir puntos de corte fuera de 640 / 1024 / 1280.
