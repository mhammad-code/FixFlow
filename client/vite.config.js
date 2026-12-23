// Forward development API requests to the local Express server.
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const { PORT } = loadEnv(mode, '../server', 'PORT')
  const demo = mode === 'demo'
  const apiPort = demo ? 5019 : PORT || 5000
  return {
    cacheDir: demo ? 'node_modules/.vite-demo' : undefined,
    plugins: [react(), tailwindcss()],
    server: {
      host: '127.0.0.1',
      port: demo ? 5174 : 5173,
      strictPort: true,
      proxy: { '/api': 'http://127.0.0.1:' + apiPort },
    },
  }
})
