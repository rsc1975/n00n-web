import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { before, test } from 'node:test';
import { construir } from '../construir.mjs';
import { LENGUAS } from '../src/textos/index.mjs';

const SITIO = 'https://ejemplo.test/n00n';
const dist = new URL('../dist/', import.meta.url);
const leer = (f) => readFileSync(new URL(f, dist), 'utf8');
before(() => construir(`${SITIO}/`));

const paginas = ['index.html', ...Object.keys(LENGUAS).map((l) => `${l}/index.html`)];

test('los enlaces completos van por https, aunque GitHub dé la dirección con http', () => {
  assert.equal(construir('http://ejemplo.test/n00n'), SITIO);
});
test('no queda ningún hueco sin rellenar', () => {
  for (const p of paginas) assert.doesNotMatch(leer(p), /undefined|\[object|\{hora\}|\$\{/, p);
});
test('lo que enlaza cada página existe', () => {
  for (const p of paginas) {
    for (const [, ruta] of leer(p).matchAll(/(?:href|src)="([^"#]+)"/g)) {
      if (ruta.startsWith('mailto:') || ruta.startsWith('https://dvlpr.tech/')) continue;
      const url = ruta.startsWith(SITIO) ? new URL(`.${ruta.slice(SITIO.length)}`, dist) : new URL(ruta, new URL(p, dist));
      assert.ok(url.href.startsWith(dist.href), `${p}: ${ruta} es de fuera`);
      assert.ok(existsSync(url.href.endsWith('/') ? new URL('index.html', url) : url), `${p}: ${ruta}`);
    }
  }
});
test('no carga nada de fuera: lo dice la propia página', () => {
  for (const f of ['estilo.css', 'pagina.js', 'reloj.js', 'reparto.js', 'horas.js', 'disenos.js', 'entrada.js']) {
    assert.doesNotMatch(leer(f).replaceAll('http://www.w3.org/2000/svg', ''), /https?:\/\//, f);
  }
});
test('cada idioma enlaza a los demás para los buscadores', () => {
  for (const l of Object.keys(LENGUAS)) {
    const html = leer(`${l}/index.html`);
    assert.match(html, new RegExp(`<html lang="${l}">`));
    assert.ok(html.includes(`<link rel="canonical" href="${SITIO}/${l}/">`));
    for (const otra of Object.keys(LENGUAS)) assert.ok(html.includes(`hreflang="${otra}" href="${SITIO}/${otra}/"`));
  }
});
