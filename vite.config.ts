import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Served at the root of its own domain (SITE_URL in src/seo.ts). If it ever moves under a path,
  // set it here (e.g. '/personality-test/'); the router follows it (src/basename.ts).
  base: '/',
  plugins: [react(), tailwindcss()],
})
