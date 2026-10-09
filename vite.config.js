import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// TODO: REDISEÑO — Tailwind está instalado pero ningún CSS lo importa (no genera clases). Decidir en el
// rediseño: adoptarlo (añadir @import "tailwindcss" en globals.css) o quitar el plugin y la dependencia
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
})