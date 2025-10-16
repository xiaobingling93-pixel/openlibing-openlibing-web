import { fileURLToPath, URL } from 'node:url';

import { defineConfig } from '@vben/vite-config';

// import ElementPlus from 'unplugin-element-plus/vite';

export default defineConfig(async () => {
  return {
    application: {},
    vite: {
      // plugins: [
      //   ElementPlus({
      //     format: 'esm',
      //   }),
      // ],
      resolve: {
        extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.vue'],
        alias: {
          '@': fileURLToPath(new URL('src', import.meta.url)),
        },
      },
      server: {
        host: 'localhost.beta.openlibing.com',
        proxy: {
          '/api': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/api/, ''),
            // mock代理目标地址
            target: 'http://localhost:5320/api',
            ws: true,
          },
        },
      },
    },
  };
});
