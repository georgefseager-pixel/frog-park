import { defineConfig } from 'vite';

export default defineConfig({
  // Relative paths, so the built site works from any folder on any static host.
  base: './',
  // The built game is committed to the repository's pet/ folder, so the website can serve it as is.
  build: { outDir: '../pet', emptyOutDir: true, chunkSizeWarningLimit: 1000 },
  server: {
    host: true, // reachable from other devices on the network
    allowedHosts: true, // lets an HTTPS tunnel (cloudflared, ngrok) reach the dev server
  },
});
