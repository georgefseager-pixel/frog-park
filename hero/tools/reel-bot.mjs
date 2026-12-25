// node tools/reel-bot.mjs <out dir>: bundles reel-bot.ts for the reel job in screens.cjs
import { build } from 'vite'; import { resolve } from 'node:path';
const out = resolve(process.argv[2] ?? 'shots'), stub = 'data:text/javascript,export const it=()=>{},expect=()=>({}),describe=()=>{}';
await build({ configFile: false, logLevel: 'warn', publicDir: false, plugins: [{ name: 'no-vitest', enforce: 'pre', resolveId: (id) => (id === 'vitest' ? '\0vt' : null), load: (id) => (id === '\0vt' ? decodeURIComponent(stub.slice(stub.indexOf(',') + 1)) : null) }], build: { outDir: out, emptyOutDir: false, lib: { entry: resolve('tools/reel-bot.ts'), formats: ['iife'], name: 'bot', fileName: () => 'reel-bot.js' } } });
