import { bindings, defineConfig, exports, triggers } from 'cf/config'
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
    // Редакция новостей: хранит выпуски и ведёт запуск по шагам.
    exports: { NewsDesk: exports.durableObject({ storage: 'sqlite' }) },
    // Раз в день в 04:00 UTC, это 09:00 по Астане.
    triggers: [triggers.scheduled({ schedule: '0 4 * * *' })],
    env: {
      AI: bindings.ai({ dev: { remote: true } }),
      // Фото из фотостудии.
      PHOTOS: bindings.kv({ id: '96dfbfb43ba747fea1c068d6b5011221' }),
    },
  },
})
