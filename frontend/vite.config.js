import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import cacheComponents from './plugins/vitePluginCacheComponents.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    cacheComponents({
      ttl: 5 * 60 * 1000,  // 5-minute data cache TTL
      maxSize: 10,          // keep at most 10 component instances in memory
    }),
  ],
  server: {
    port: 3000,
    open: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false
      }
    }
  }
})
