import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => readFileSync(resolve(root, 'src', f), 'utf8');
const strip = (code) => code.replace(/^import .*$/gm, '').replace(/^export (const|function) /gm, '$1 ');
const js = ['data.js', 'logic.js', 'app.js'].map((f) => strip(read(f))).join('\n');
const html = read('index.html')
  .replace('/*STYLES*/', () => read('styles.css'))
  .replace('/*SCRIPT*/', () => js.replace(/<\/script/gi, '<\\/script'));
mkdirSync(resolve(root, 'dist'), { recursive: true });
writeFileSync(resolve(root, 'dist/index.html'), html);
const frag = html.match(/<title>.*?<\/title>/s)[0] + '\n' + html.match(/<style>.*?<\/style>/s)[0] + '\n' + html.match(/<body>(.*)<\/body>/s)[1];
writeFileSync(resolve(root, 'dist/artifact.html'), frag);
console.log(`built dist/index.html (${(html.length / 1024).toFixed(1)} KB)`);
