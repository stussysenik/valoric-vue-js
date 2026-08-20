import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: [
      { find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) },
      {
        find: '@valoric/design-system/src/index.css',
        replacement: fileURLToPath(new URL('../../packages/design-system/src/index.css', import.meta.url)),
      },
      {
        find: '@valoric/design-system',
        replacement: fileURLToPath(new URL('../../packages/design-system/src/index.ts', import.meta.url)),
      },
      {
        find: '@valoric/kernel',
        replacement: fileURLToPath(new URL('../../packages/kernel/src/index.ts', import.meta.url)),
      },
      {
        find: '@valoric/emitter-vue',
        replacement: fileURLToPath(new URL('../../packages/emitter-vue/src/index.ts', import.meta.url)),
      },
      {
        find: '@valoric/generative-loop',
        replacement: fileURLToPath(new URL('../../packages/generative-loop/src/index.ts', import.meta.url)),
      },
      {
        find: '@valoric/agent-sdk',
        replacement: fileURLToPath(new URL('../../packages/agent-sdk/src/index.ts', import.meta.url)),
      },
      {
        find: '@valoric/shared',
        replacement: fileURLToPath(new URL('../../packages/shared/src/index.ts', import.meta.url)),
      },
    ],
  },
});
