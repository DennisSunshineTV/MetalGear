import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

// Projektordner mit großem Laufwerksbuchstaben: unter Windows liefern manche Shells "c:\…",
// was Vites HTML-Proxy für das Inline-CSS in index.html sonst durcheinanderbringt.
const root = fileURLToPath(new URL('.', import.meta.url)).replace(/^[a-z]:/, (d) => d.toUpperCase());

// Relative Pfade, damit der Build auf jedem statischen Hoster (und als Einzeldatei) läuft.
export default defineConfig({
  root,
  base: './',
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 2000,
    assetsInlineLimit: 0,
  },
  server: { open: false },
});
