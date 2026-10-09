import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Sin Tailwind: el sistema de diseño son tokens CSS propios (shared/styles/tokens.css, ver ADR-003)
export default defineConfig({
  plugins: [react()],
})
