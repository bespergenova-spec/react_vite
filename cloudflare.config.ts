import { bindings, defineConfig } from '@cloudflare/config'

export default defineConfig({
  worker: {
    name: 'react-vite-app',
    compatibilityDate: '2026-12-01',
    compatibilityFlags: ['nodejs_compat'],
    entrypoint: './worker/index.ts',
    assets: {
      notFoundHandling: 'single-page-application',
      // В Worker попадают только запросы к API, остальное отдаёт сайт.
      runWorkerFirst: ['/api/*'],
    },
    env: {
      // Workers AI: локально работает через удалённый binding.
      AI: bindings.ai({ dev: { remote: true } }),
    },
  },
})
