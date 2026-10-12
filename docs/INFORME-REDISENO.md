# Informe final del rediseño de EduTrack (octubre 2026)

Rediseño visual completo del frontend y de los correos, sin cambiar la lógica de negocio. Dirección
«Fotocheck institucional»: las tres partes de una práctica (institución, empresa, estudiante) se muestran como
franjas de credencial, con la paleta del logo. Guía de uso: `DESIGN.md`. Detalle técnico: `docs/DESIGN-SYSTEM.md`
y `docs/arquitectura/ADR-003-sistema-de-diseno.md`.

## Fases y commits

| Fase | Contenido | Commit |
|---|---|---|
| 0 | `PRODUCT.md`, línea base de 76 pantallas y capturas | front `5b83ad7`, back `0dbb0ee` |
| 1 | Logo en SVG, íconos, dirección visual y paleta | `c0bcead` |
| 2 | Tokens `--ds-*`, fuentes y componentes de `shared/ui`; Tailwind fuera | `be615e2` |
| 3 | Barra marina, riel agrupado y cajón móvil | `90ae1a0` |
| 4 · lote 1 | Inicio del estudiante, Mis horas, Solicitudes | `7686b32` |
| 4 · lote 2 | Inicio de coordinación, Seguimiento, Por revisar (constancia con QR) | `98855da` |
| 4 · lote 3 | Mensajes, Avisos, Notificaciones | `5bb928a` |
| 4 · lote 4 | Empresa (Inicio, Practicantes, Supervisores, Talento) y Ofertas | `ceb1337` |
| 4 · lote 5 | Documentos, Evaluaciones, Reportes, Calendario, Convenios, Perfil, Configuración, Admin, Plataforma, EduBot | `f15e552` |
| 5 | Portada, páginas públicas y acceso | `c7201d9` |
| 6 | Correos (paleta, contraste AA, preencabezado, texto plano) | back `a1df9a9` |
| 7 | Retiro del CSS heredado, modo oscuro, documentación | (este cierre) |

## Qué cambió para quien usa EduTrack

- **Una sola apariencia** en la app, la portada, el acceso y los correos; responsive desde 375 px.
- **«Te toca»**: los inicios y las listas muestran qué parte debe actuar en cada práctica (franja encendida).
- **Menos ventanas encima de ventanas**: el detalle de solicitudes, practicantes y la cola de coordinación se abre en
  la propia fila; los motivos de rechazo se escriben ahí y las confirmaciones usan un diálogo propio.
- **Datos reales en lugar de relleno**: se quitaron el carrusel de estudiantes de ejemplo, la pestaña «Tendencia» con
  meses inventados y los textos «CAPTURA: …» de la portada.
- **Accesibilidad**: contraste AA en ambos temas, foco visible, objetivos de 44 px en pantallas táctiles, títulos
  y estados anunciados a lectores de pantalla, movimiento reducido respetado.
- **Modo oscuro** opcional (Configuración → Apariencia).
- **Correos** con la misma marca, versión en texto plano y vista previa en la bandeja.

## Verificación hecha

- Build y `scripts/verificar-fronteras.mjs` en cada lote.
- Recorrido en Chrome de las 76 pantallas hasta el lote 3; desde el lote 4, por pedido del usuario, solo código
  y build: **la verificación en navegador de los lotes 4–5 y las fases 5–7 queda a cargo del usuario.**
- Revisiones de acabado (impeccable) y de código en los lotes 1–3; revisión de seguridad de los correos.
- `VistaPreviaCorreosTest`: 8/8.

## Pendiente o a decidir

- Verificar en navegador lo hecho desde el lote 4 (ver lista de rutas en cada entrega).
- Fecha mínima de avisos y ofertas en UTC (deuda #4 en `DEUDA-TECNICA.md`): cambio de comportamiento sin aprobar.
- Rótulos sobre los títulos de la portada y de las páginas públicas: `DESIGN.md` los desaconseja; decidir si se quitan.
- Puntos de corte fuera de la escala 640/1024/1280 en algunas pantallas (899, 1080, 860, 1100, 479).
- Datos legales: `[RAZÓN SOCIAL]`, `[RUC]`, `[FECHA DE ACTUALIZACIÓN]` en privacidad y términos.
- Ajenos al rediseño: contraseña de aplicación del correo rechazada por Gmail, `GEMINI_MODEL` retirado en `.env`,
  rotar las claves que quedaron en el historial de git.
