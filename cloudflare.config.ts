import { defineConfig } from '@cloudflare/config'

export default defineConfig({
  worker: {
    name: 'react-vite-app',
    entrypoint: './src/worker.ts',
    compatibilityDate: '2024-12-01',
    compatibilityFlags: ['nodejs_compat'],
  },
})
