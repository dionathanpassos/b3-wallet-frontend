import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// O proxy faz o navegador chamar /api na mesma origem (localhost:5173) e o Vite repassa ao Spring.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        configure: (proxy) => {
          // O navegador envia "Origin: http://localhost:5173" em POST/PUT/DELETE. O Spring compara com o
          // Host (8080), considera a chamada cross-origin e responde 403 "Invalid CORS request" se o CORS
          // não liberar essa origem. Sem o header Origin, o Spring trata como chamada normal (igual ao Postman).
          proxy.on('proxyReq', (proxyReq) => proxyReq.removeHeader('origin'));
        },
      },
    },
  },
});
