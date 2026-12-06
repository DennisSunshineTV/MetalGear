// Fügt den Vite-Build zu einer einzigen, eigenständigen HTML-Datei zusammen (dist-single/index.html).
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const dist = 'dist';
const inlined = new Set();
let html = readFileSync(join(dist, 'index.html'), 'utf8');

html = html.replace(/<link rel="stylesheet"[^>]*href="\.\/(assets\/[^"]+\.css)"[^>]*>/g, (_, file) => {
  inlined.add(file);
  return `<style>\n${readFileSync(join(dist, file), 'utf8')}\n</style>`;
});

html = html.replace(/<script type="module"[^>]*src="\.\/(assets\/[^"]+\.js)"[^>]*><\/script>/g, (_, file) => {
  inlined.add(file);
  const js = readFileSync(join(dist, file), 'utf8').replace(/<\/script/gi, '<\\/script');
  return `<script type="module">\n${js}\n</script>`;
});

const leftovers = readdirSync(join(dist, 'assets')).filter((f) => !inlined.has(`assets/${f}`));
mkdirSync('dist-single', { recursive: true });
writeFileSync(join('dist-single', 'index.html'), html);
console.log(`dist-single/index.html geschrieben (${(html.length / 1024).toFixed(0)} KB)`);
if (leftovers.length) console.log('Hinweis: nicht eingebettete Dateien:', leftovers.join(', '));
