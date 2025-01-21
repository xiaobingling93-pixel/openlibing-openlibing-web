import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueJsx(),
    vueDevTools(),
  ],
  build: {
    sourcemap: true
  },
  resolve: {
    extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.vue'],
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    host: 'localhost.beta.openlibing.com',
    proxy: {
      // '/gateway/openlibing-framework/PrTask': {
      //   target: 'http://192.168.0.88:8074',
      //   changeOrigin: true,
      //   rewrite: (path) => path.replace(/^\/gateway\/openlibing-framework/, ''),
      // },
      '/local': {
        target: 'http://192.168.0.165:8071',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/local\//, ''),
      },
      '/gateway': {
        target: 'https://beta.openlibing.com',
        changeOrigin: true,
      },
    }
  }
})
