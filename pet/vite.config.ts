import { defineConfig } from 'vite';

export default defineConfig({
  // Relative paths, so the built site works from any folder on any static host.
  base: './',
  server: {
    host: true, // reachable from other devices on the network
    allowedHosts: true, // lets an HTTPS tunnel (cloudflared, ngrok) reach the dev server
  },
});
