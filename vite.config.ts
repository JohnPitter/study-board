import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/** `src/content/<trilha>/(index|fN|missao).ts` → chunk `trilha-<trilha>` (carregado sob demanda). */
const TRACK_MODULE = /\/src\/content\/([a-z0-9-]+)\/(?:index|f\d+|missao)\.ts$/;

export default defineConfig({
  plugins: [react()],
  base: './',
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true },
  build: {
    rollupOptions: {
      // Amostras/fixture de dev (`src/dev`) não têm efeito colateral: sem isto, a galeria (que passa as
      // amostras pelo motor de linguagens) faria o Rollup embutir as amostras no chunk principal, via
      // o import do fixture que só vale em `npm run dev`.
      treeshake: { moduleSideEffects: (id) => !id.replace(/\\/g, '/').includes('/src/dev/') },
      output: {
        manualChunks(id) {
          const m = TRACK_MODULE.exec(id.replace(/\\/g, '/'));
          return m ? `trilha-${m[1]}` : undefined;
        },
      },
    },
  },
});
