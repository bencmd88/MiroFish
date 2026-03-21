import fs from 'fs'
import path from 'path'

const CACHE_DIRECTIVE = '@cache-component'
const VIRTUAL_MODULE_ID = 'virtual:cache-components'
const RESOLVED_VIRTUAL_MODULE_ID = '\0' + VIRTUAL_MODULE_ID

/**
 * vite-plugin-cache-components
 *
 * Scans Vue SFCs for the `<!-- @cache-component -->` directive and exposes
 * a virtual module (`virtual:cache-components`) containing the list of
 * component names that should be preserved by Vue's <KeepAlive>.
 *
 * Usage in a component:
 *   <!-- @cache-component -->
 *   <template>...</template>
 *
 * Usage in vite.config.js:
 *   import cacheComponents from './plugins/vitePluginCacheComponents.js'
 *   plugins: [vue(), cacheComponents({ ttl: 5 * 60 * 1000 })]
 *
 * Usage in App.vue:
 *   import { cachedComponents, cacheMaxSize } from 'virtual:cache-components'
 */
export default function cacheComponentsPlugin(options = {}) {
  const {
    ttl = 5 * 60 * 1000,  // default 5-minute TTL for data cache
    maxSize = 10,          // max KeepAlive instances kept in memory
    scanDirs = ['src/views', 'src/components'],
  } = options

  let root = process.cwd()

  const scanCachedComponents = (rootDir) => {
    const components = []

    for (const dir of scanDirs) {
      const absDir = path.join(rootDir, dir)
      if (!fs.existsSync(absDir)) continue

      const scanRecursive = (currentDir) => {
        const entries = fs.readdirSync(currentDir, { withFileTypes: true })
        for (const entry of entries) {
          const fullPath = path.join(currentDir, entry.name)
          if (entry.isDirectory()) {
            scanRecursive(fullPath)
          } else if (entry.name.endsWith('.vue')) {
            const content = fs.readFileSync(fullPath, 'utf-8')
            if (content.includes(CACHE_DIRECTIVE)) {
              const name = entry.name.replace('.vue', '')
              if (!components.includes(name)) {
                components.push(name)
              }
            }
          }
        }
      }

      scanRecursive(absDir)
    }

    return components
  }

  return {
    name: 'vite-plugin-cache-components',

    configResolved(config) {
      root = config.root
    },

    resolveId(id) {
      if (id === VIRTUAL_MODULE_ID) {
        return RESOLVED_VIRTUAL_MODULE_ID
      }
    },

    load(id) {
      if (id === RESOLVED_VIRTUAL_MODULE_ID) {
        const components = scanCachedComponents(root)
        return [
          `export const cachedComponents = ${JSON.stringify(components)};`,
          `export const cacheTTL = ${ttl};`,
          `export const cacheMaxSize = ${maxSize};`,
        ].join('\n')
      }
    },

    // Invalidate virtual module on hot update so KeepAlive list stays fresh
    handleHotUpdate({ file, server }) {
      if (file.endsWith('.vue')) {
        const mod = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_MODULE_ID)
        if (mod) {
          server.moduleGraph.invalidateModule(mod)
          server.ws.send({ type: 'full-reload' })
        }
      }
    },
  }
}
