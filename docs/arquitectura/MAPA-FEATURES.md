# Mapa de features del frontend

Ver [ADR-002](ADR-002-modularizacion-frontend.md). `npm run fronteras` (y cada `npm run build`) comprueba estas
reglas.

```
src/
├── main.jsx                 punto de entrada (Vite)
├── app/                     composición: App, router/ (rutas.jsx + AppRouter), layout/ (Sidebar, Navbar, shell),
│                            modulos/ (módulos activos), contadores.js (contadores en vivo)
├── features/<dominio>/      api/ components/ hooks/ pages/ utils/ context/ styles/ + index.js
├── shared/                  api/ (axios), sesion/ (AuthContext), realtime/ (STOMP), context/ (toasts),
│                            layout/ (MainLayout + ShellContext), components/, hooks/ (useFetch), utils/, styles/
├── config/                  constants.js (API_URL, ROLES, carreras), etiquetas.js (textos de roles y
│                            estados), rutasPorRol.js
└── assets/                  imágenes (WebP) y logo (original en assets/images/marca)
```

## Features

| Feature | Qué contiene | Usa (por su index.js) |
|---|---|---|
| `auth` | Login, registro, verificación, 2FA, recuperación, activar invitación, Google, Configuración (contraseña, 2FA, privacidad ARCO) | asistente |
| `perfil` | Perfil por rol (`context/PerfilContext`, `config/perfilPorRol`), foto, datos personales | curriculum, empresa |
| `dashboard` | Paneles de inicio de estudiante, empresa y coordinación (agregador) | convenios, empresa, horas, reportes, solicitudes |
| `solicitudes` | Solicitudes de práctica y cambio de estado | convenios, curriculum |
| `horas` | Registro de horas y progreso | solicitudes |
| `documentos` | Documentos de la práctica (subir, ver, eliminar) | solicitudes |
| `evaluaciones` | Evaluaciones empresa ↔ estudiante | solicitudes |
| `seguimiento` | Plan, bitácora, horas por revisar, constancia y verificación pública | horas, landing, solicitudes |
| `convenios` | Convenios y vencimientos | — |
| `empresa` | Practicantes y supervisores | curriculum, solicitudes |
| `curriculum` | CV del estudiante, botón Ver CV, directorio de talento | — |
| `ofertas` | Ofertas y postulaciones | curriculum, seguimiento |
| `calendario` | Fechas del mes y próximas | — |
| `comunicacion` | Piezas comunes de avisos y chat: avatar, adjuntos, selector de archivos (+ sus estilos) | — |
| `avisos` | Avisos y tareas | comunicacion |
| `mensajes` | Chat por práctica en tiempo real | comunicacion, documentos |
| `notificaciones` | Bandeja de notificaciones | — |
| `reportes` | KPIs, riesgo, por carrera y por empresa | — |
| `asistente` | EduBot (página, widget flotante, configuración) | — |
| `admin` | Usuarios e institución (administrador) | — |
| `plataforma` | Panel del dueño del servicio | — |
| `landing` | Landing, contacto, privacidad, términos | — |

Las dependencias forman un grafo sin ciclos.

## Carga

Landing y acceso van en la carga inicial; el resto de features se descarga la primera vez que se visita
(`React.lazy` en `app/router/rutas.jsx`).

## Estado

- **Global** (`shared/`): sesión (`AuthContext`), tiempo real y contadores (`TiempoRealContext`), avisos (`NotificationContext`).
- **Aplicación** (`app/`): módulos activos (`ModulosContext`), piezas del layout (`ShellContext`).
- **Por feature**: `perfil/context/PerfilContext`; el resto vive en hooks y estado local de cada página.

## Límites de error

Cada ruta de `app/router/rutas.jsx` indica su `feature`; `AppRouter` la envuelve en `LimiteDeError`. Si una
pantalla falla, el resto de la aplicación sigue funcionando.

## Módulos opcionales

`asistente`, `ofertas`, `calendario`, `mensajes`, `avisos`, `talento` (ver backend `app.modulos.*`). La tabla de
rutas y el menú llevan `modulo`; si el backend lo apaga, desaparece del menú y su ruta lleva al inicio.
