import { fileURLToPath, URL } from 'node:url';
import { loadEnv } from "vite";

import { defineConfig } from '@vben/vite-config';

import basicSsl from '@vitejs/plugin-basic-ssl';

// import ElementPlus from 'unplugin-element-plus/vite';

export default defineConfig(async ({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const devHost = 'beta.openlibing.com';

  return {
    application: {},
    vite: {
      build: {
        sourcemap: !!(env.VITE_APP_ENV !== 'gamma' && env.VITE_APP_ENV !== 'production'),
      },
      plugins: [basicSsl()],
      resolve: {
        extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.vue'],
        alias: {
          '@': fileURLToPath(new URL('src', import.meta.url)),
        },
      },
      server: {
        host: `localhost.${devHost}`,
        proxy: {
          '/api': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/api/, ''),
            // mock代理目标地址
            target: 'http://localhost:5320/api',
            ws: true,
          },
          '/local': {
            target: 'http://192.168.0.94:8091',
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/local\//, ''),
          },
          '/gateway': {
            target: `https://${devHost}`,
            changeOrigin: true,
            secure: false,
            headers: {
              Host: devHost,
              Referer: `https://${devHost}`,
            },
          },
        },
      },
    },
  };
});
