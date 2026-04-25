import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // THE VITE FIX: Force Vite to properly bundle the legacy CommonJS exports
  optimizeDeps: {
    include: ['react-grid-layout']
  },
  build: {
    commonjsOptions: {
      transformMixedEsModules: true,
    }
  }
})