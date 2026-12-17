import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// GitHub Pages publica el sitio en /Tiempos/
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
