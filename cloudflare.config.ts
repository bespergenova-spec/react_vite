import { bindings, defineConfig } from 'cf/config'
import * as entrypoint from './worker/index.ts' with { type: 'cf-worker' }

export default defineConfig({
  worker: {
    name: 'react-vite',
    compatibilityDate: '2026-12-01',
    entrypoint,
    assets: {
      notFoundHandling: 'single-page-application',
      runWorkerFirst: ['/api/*'],
    },
    env: {
      AI: bindings.ai({ dev: { remote: true } }),
      // Фото из фотостудии.
      PHOTOS: bindings.kv({ id: '96dfbfb43ba747fea1c068d6b5011221' }),
    },
  },
})
