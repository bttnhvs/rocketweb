import { defineConfig } from 'vitest/config';

// Server (Lambda) tests – separate from the Angular tests (`ng test`).
export default defineConfig({
  test: { include: ['server/**/*.test.ts'], environment: 'node' },
});
