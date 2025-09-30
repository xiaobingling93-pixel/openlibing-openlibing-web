import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import vueDevTools from 'vite-plugin-vue-devtools'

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
    // host: 'localhost.beta.openlibing.com',
    host: 'localhost.gamma.openlibing.com',
    proxy: {
      '/local': {
        target: 'http://192.168.0.74:8077',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/local\//, ''),
      },
      '/gateway': {
        // target: 'https://beta.openlibing.com',
        target: 'https://gamma.openlibing.com',
        changeOrigin: true,
        secure: false,
        headers: {
          // Host: 'beta.openlibing.com',
          Host: 'gamma.openlibing.com',
          // Referer: 'https://beta.openlibing.com',
          Referer: 'https://gamma.openlibing.com',
        }
      },
    }
  }
})