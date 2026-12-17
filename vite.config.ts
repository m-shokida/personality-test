import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Served from GitHub Pages at https://m-shokida.github.io/personality-test/
  base: '/personality-test/',
  plugins: [react(), tailwindcss()],
})
