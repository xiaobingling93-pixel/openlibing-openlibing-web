import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import vueDevTools from 'vite-plugin-vue-devtools'
import axios from 'axios';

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
      '/local': {
        target: 'http://192.168.0.74:8077',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/local\//, ''),
      },
      '/gateway': {
        target: 'https://beta.openlibing.com',
        changeOrigin: true,
        secure: false,
        headers: {
          Host: 'beta.openlibing.com',
          Referer: 'https://beta.openlibing.com',
          'Csrf-Token-Open-Li-Bing': 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJhY2NvdW50SWQiOiI4NzU0MDcyIiwiZXhwIjoxNzQ4NTYxNTkzfQ.aLDwRYUuDT7c3Ovuydr49cRz8KyVdSxxnCZdQJCA4Gw'
        }
      },
    }
  }
})