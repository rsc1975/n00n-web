// Para verla mientras se cambia: node servir.mjs, y http://localhost:4173. Se vuelve a montar en cada visita.
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = fileURLToPath(new URL('.', import.meta.url));
const PUERTO = Number(process.env.PORT) || 4173;
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml',
};
createServer(async (req, res) => {
  try {
    let ruta = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (ruta.endsWith('/')) {
      // En otro proceso, para que coja los cambios de los textos y de la página.
      execFileSync(process.execPath, ['construir.mjs'], { cwd: AQUI, env: { ...process.env, SITIO: `http://localhost:${PUERTO}` } });
      ruta += 'index.html';
    }
    const cuerpo = await readFile(join(AQUI, 'dist', ruta));
    res.writeHead(200, { 'content-type': TIPOS[extname(ruta)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(cuerpo);
  } catch (e) {
    res.writeHead(e.code === 'ENOENT' ? 404 : 500, { 'content-type': 'text/plain; charset=utf-8' });
    res.end(e.code === 'ENOENT' ? 'No está' : String(e.stderr ?? e));
  }
}).listen(PUERTO, '127.0.0.1', () => console.log(`http://localhost:${PUERTO}`));
