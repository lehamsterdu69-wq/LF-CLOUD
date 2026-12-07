import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Base relative : le build fonctionne à la racine comme dans un sous-dossier
  // (GitHub Pages publie ce dépôt sous /LF-CLOUD/).
  base: './',
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
  },
  build: {
    target: 'es2022',
  },
})
