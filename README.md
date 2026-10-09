# EduTrack — Frontend

Sistema de Gestión y Seguimiento de Prácticas Preprofesionales.

## Stack
- React 18 + Vite 5 · React Router 6
- Axios · @stomp/stompjs (tiempo real) · Recharts (reportes) · lucide-react (íconos)
- Login con Google (`@react-oauth/google`)

## Instalación
```bash
npm install
npm run dev
```

## Variables de entorno
Copia `.env.example` a `.env.local` y configura:
- `VITE_API_URL` — URL de la API (p. ej. `http://localhost:8080/api`)
- `VITE_GOOGLE_CLIENT_ID` — cliente OAuth de Google (el origen del frontend debe estar autorizado en la consola de Google)

## Scripts
| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run fronteras` | Comprueba las fronteras entre capas y features (sin ciclos, solo por `index.js`) |
| `npm run build` | `fronteras` + build de producción |
| `npm run preview` | Sirve el build |

## Estructura
```
src/
├── app/         composición: App, rutas (router/rutas.jsx), layout (Sidebar, Navbar), módulos activos
├── features/    un dominio por carpeta (horas, solicitudes, seguimiento...) con api/ components/ pages/... e index.js
├── shared/      sesión, tiempo real, cliente HTTP, componentes base, utilidades, kit de estilos
├── config/      constantes, etiquetas de roles y estados, rutas por rol
└── assets/      imágenes (WebP) y logo
```
Cada feature solo se usa desde fuera por su `index.js`. Las pantallas se cargan por feature la primera vez que
se visitan (landing y acceso van en la carga inicial). Detalle en
[docs/arquitectura/MAPA-FEATURES.md](docs/arquitectura/MAPA-FEATURES.md) y
[ADR-002](docs/arquitectura/ADR-002-modularizacion-frontend.md).

## Pruebas en navegador
El recorrido en Chrome real de las 76 pantallas (6 roles) vive en el backend:
`edutrack-backend/verificacion/navegador`.

## Despliegue
Deploy automático en Vercel apuntando a este repositorio (`npm run build`).
