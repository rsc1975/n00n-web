// Hace public/compartir.png, la imagen que sale al mandar el enlace, e icono-180.png, la del iPhone.
//
//   node herramientas/imagenes.mjs
//
// Hace falta Chrome. Los relojes son los de la web, a las 22:10 y sin fecha, para que valga en todos los idiomas.
import { execFile } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { LOGO } from '../src/pagina.mjs';

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const publico = fileURLToPath(new URL('../public/', import.meta.url));

const compartir = `<!doctype html><html lang="en"><meta charset="utf-8"><link rel="stylesheet" href="/estilo.css">
<style>
  body { --fuerte: #fff; --ojo: #c3ee4a; --ojo-dentro: transparent; width: 1200px; height: 630px; overflow: hidden; background: #0f1513; }
  .logo { position: absolute; left: 72px; top: 246px; width: 510px; }
  .r { position: absolute; }
</style>
${LOGO}
<div class="r" data-d="lumbre" style="left:660px;top:48px;width:250px;height:226px"></div>
<div class="r" data-d="puntos" style="left:926px;top:48px;width:226px;height:226px"></div>
<div class="r" data-d="rayo" style="left:660px;top:290px;width:226px;height:292px"></div>
<div class="r" data-d="numeros" style="left:902px;top:290px;width:250px;height:292px"></div>
<script type="module">
  import { DISENOS } from '/disenos.js';
  import { Reloj } from '/reloj.js';
  const desfase = new Date().setHours(22, 10, 0, 0) - Date.now();
  for (const n of document.querySelectorAll('.r')) {
    DISENOS[n.dataset.d].fecha = 'no';
    new Reloj(n, { diseno: n.dataset.d, tema: 'oscuro', desfase, aviso: n.dataset.d === 'lumbre' ? { fase: 'puesta', hora: 8, color: '#ffc933' } : null });
  }
</script>`;
const icono = `<!doctype html><style>body{margin:0}img{display:block;width:180px}</style><img src="/icono.svg">`;

const TIPOS = { css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', woff2: 'font/woff2' };
const servidor = createServer(async (req, res) => {
  const paginas = { '/compartir': compartir, '/icono': icono };
  if (paginas[req.url]) return res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(paginas[req.url]);
  try {
    const cuerpo = await readFile(join(publico, req.url));
    res.writeHead(200, { 'content-type': TIPOS[req.url.split('.').pop()] ?? 'application/octet-stream' }).end(cuerpo);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((listo) => servidor.listen(0, '127.0.0.1', listo));
const perfil = mkdtempSync(join(tmpdir(), 'n00n-web-'));
try {
  for (const [que, ancho, alto, fichero] of [['compartir', 1200, 630, 'compartir.png'], ['icono', 180, 180, 'icono-180.png']]) {
    await promisify(execFile)(CHROME, [
      '--headless=new', '--hide-scrollbars', '--no-first-run', '--force-device-scale-factor=1', '--force-prefers-reduced-motion',
      `--user-data-dir=${perfil}`, `--window-size=${ancho},${alto}`, '--virtual-time-budget=4000',
      `--screenshot=${join(publico, fichero)}`, `http://127.0.0.1:${servidor.address().port}/${que}`,
    ], { timeout: 45_000 });
    console.log(fichero);
  }
} finally {
  servidor.close();
  rmSync(perfil, { recursive: true, force: true });
}
