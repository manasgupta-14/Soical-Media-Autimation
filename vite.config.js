import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiTarget = env.API_PROXY_TARGET || 'http://localhost:5050';
  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      strictPort: true,
      // ngrok URLs ko allow karta hai, warna Vite "Blocked request" error deta hai.
      allowedHosts: ['.ngrok-free.app', '.ngrok-free.dev', '.ngrok.app', '.ngrok.io'],
      // The browser only ever talks to one address, so the session cookie stays first-party.
      proxy: {
        '/api': { target: apiTarget, timeout: 0, proxyTimeout: 0 },
        // Instagram yahin se signed media link download karta hai.
        '/public': { target: apiTarget },
      },
    },
  };
});