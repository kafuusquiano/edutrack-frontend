# ADR-003: Sistema de diseño con tokens CSS propios y componentes en `shared/ui`

**Estado:** Aceptado
**Fecha:** 2026-10-09
**Decide:** dueño del producto (rediseño visual, fase 2)

## Contexto

La auditoría midió el estado visual del frontend (`docs/DESIGN-SYSTEM.md`):

- **Medidas sueltas:** 133 colores, 91 tamaños de letra, 45 radios y 58 sombras distintos.
- **Botones:** unas 20 familias de botón.
- **Tokens:** dos juegos que no coinciden. `globals.css` tiene el primario `#2563EB` y `landing-tokens.css` tiene `#0055CC`. Ninguno es el azul del logo.
- **Fuente:** Inter está declarada pero no se carga, así que se ve la fuente del sistema.
- **Tailwind:** estaba instalado y configurado en Vite, pero ningún CSS lo importaba, así que no generaba ninguna clase.

En la Fase 1 se aprobó la dirección «Fotocheck institucional». Exige un sistema que las pantallas compartan.

### Restricciones

- **Sin cambios de golpe:** el rediseño avanza por lotes de pantallas, así que el sistema nuevo debe convivir con el antiguo sin cambiar ninguna pantalla hasta que le toque.
- **Arquitectura y peso:** se mantienen las capas de ADR-002, y el JS inicial no puede crecer.

## Decisión

### Tokens CSS propios

El archivo es `src/shared/styles/tokens.css` y usa el prefijo `--ds-` mientras conviva con los tokens heredados.

- **Color:**
  - marca: los 5 azules del logo;
  - las tres partes de la práctica, cada una con su tinta;
  - neutros fríos;
  - 5 tonos de estado, cada uno con tinta y fondo.
- **Escalas:** 6 tamaños de letra, retícula de 8 px, 4 radios, 3 sombras y 3 duraciones de movimiento. Las duraciones valen 0 con `prefers-reduced-motion`.
- **Contraste:** se midió en la Fase 1. Todo el texto llega a 4,5:1 o más, y los bordes de los controles a 3:1 o más.

### Componentes en `src/shared/ui/`

Se exportan desde `index.js`:

- **Acciones:** `Boton`.
- **Formularios:** `Campo` (input, select o textarea, con la ayuda y el error enlazados por ARIA).
- **Datos:**
  - `Tabla`: cabeceras ordenables, esqueleto de carga, estados vacío y error, y fichas por debajo de 640 px;
  - `Progreso`.
- **Contenedores:** `Panel` y `EncabezadoPagina`.
- **Diálogos:**
  - `Dialogo`: foco atrapado, Escape y hoja inferior en móvil;
  - `ModalConfirmacion`: con motivo obligatorio y que acepta promesas. Reemplaza a `window.prompt`.
- **Mensajes:** `Aviso`, `EstadoVacio` y `EstadoError`.
- **Indicadores:** `Estado`, `Contador` y `Avatar`.
- **Navegación:** `Pestanas` (con flechas del teclado) y `Filtros`.
- **Movimiento distintivo:** `FranjasPartes` y `BandaRol`.

Los textos de estado siguen saliendo de `config/etiquetas.js`. Los componentes solo deciden el tono.

### Ámbito `.ds`

`shared/ui/base.css` aplica la fuente, la selección, el foco, el cursor y las barras de desplazamiento solo bajo la clase `.ds`. La Fase 3 la pone en `<body>` junto con el nuevo layout. Hasta entonces, las pantallas antiguas no cambian.

### Fuentes servidas por el proyecto

`@fontsource-variable/inter` y `@fontsource/barlow-semi-condensed` (600 y 700) se cargan en `shared/styles/fuentes.css`. No hay Google Fonts en tiempo de ejecución, así que no hay terceros ni dependencia de su disponibilidad. El navegador descarga solo los subconjuntos que usa.

### Tailwind se quita

Se eliminan `tailwindcss` y `@tailwindcss/vite`, y también el plugin en `vite.config.js`.

### Íconos

Se usa un solo juego, `lucide-react`. Los SVG en línea de las pantallas se reemplazan al rediseñar cada una.

### Galería viva

`galeria/` es una entrada aparte de Vite que renderiza los componentes reales con sus estados. Se lanza con `npm run galeria` o `npm run galeria:build`, y no forma parte del build de la app.

## Opciones consideradas

| Opción | A favor | En contra |
|---|---|---|
| **Tokens CSS propios + componentes (elegida)** | Sigue la forma del código actual (CSS por componente). No añade dependencias de ejecución. Permite migrar pantalla por pantalla. | Hay que escribir y mantener los componentes. |
| Adoptar Tailwind | Las utilidades ya estaban instaladas. | Habría que reescribir unas 70 hojas CSS. Convive mal con el CSS existente durante la migración. El marcado se llena de clases. |
| Librería de componentes (MUI, Chakra, shadcn) | Componentes accesibles ya hechos. | Su estética predeterminada choca con la dirección elegida. Pesa más en el JS inicial. shadcn además necesita Tailwind. |

## Consecuencias

- **Más fácil:**
  - una pantalla se rediseña importando `shared/ui` y borrando su CSS propio;
  - el color de estado y los textos salen siempre del mismo sitio;
  - los cambios de marca se hacen en un solo archivo.
- **Más difícil:** durante la migración conviven tres juegos de tokens (`--color-*`, `--et-*` y `--ds-*`).
- **Pendiente:** la Fase 7 retira `globals.css` heredado, `landing-tokens.css`, `paneles.css`, `estados.css` y `dashboard.css`, y quita el prefijo si conviene. El modo oscuro se añade redefiniendo los `--ds-*`.

## Actualización (fase 7, octubre 2026)

- Retirados `landing-tokens.css`, `paneles.css`, `estados.css`, `dashboard.css`, `insignia.css` y los componentes `Button`, `Input`, `Modal`, `Table`. `globals.css` queda como reset que usa los `--ds-*`.
- El prefijo `--ds-` se mantiene: es corto y evita choques con variables de librerías.
- Modo oscuro opcional bajo `:root[data-tema="oscuro"]` (claro por defecto; «Sistema» sigue a `prefers-color-scheme`). Dos tokens nuevos lo hacen posible sin tocar pantallas: `--ds-marca-tinta` (marino como color de texto) y `--ds-sobre-acento` (texto sobre rellenos de acento). La barra y las franjas siguen marinas en los dos temas.
