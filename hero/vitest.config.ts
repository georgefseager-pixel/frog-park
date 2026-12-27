import { defineConfig } from 'vitest/config';
/** Some of these play whole nights through, on whatever machine they're given. */
export default defineConfig({ test: { testTimeout: 40000 } });
