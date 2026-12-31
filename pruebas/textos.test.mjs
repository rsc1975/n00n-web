import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { DISENOS } from '../public/disenos.js';
import { LENGUAS } from '../src/textos/index.mjs';

/** Todas las claves, con su camino: «alarmas.falta.titulo». */
const claves = (o, antes = '') =>
  Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? claves(v, `${antes}${k}.`) : [`${antes}${k}`]));
const valores = (o) => Object.values(o).flatMap((v) => (typeof v === 'object' ? valores(v) : [v]));
const de = (o, camino) => camino.split('.').reduce((v, k) => v[k], o);

/** La misma lista que la app: con recordatorios de medicinas, para Google Play sería una app médica. */
const MEDICINAS =
  /medic|médic|medik|farmac|pharma|apothe|arznei|remédio|pastilla|píldora|\bpills?\b|tablett|comprim|compress|ibuprof|vitamin|薬|服用|錠剤|医療|ビタミン/i;

test('la portada manda a todos los idiomas que hay', () => {
  const entrada = readFileSync(new URL('../public/entrada.js', import.meta.url), 'utf8');
  const lenguas = entrada.match(/const lenguas = \[(.*)\]/)[1].match(/\w+/g);
  assert.deepEqual(lenguas.sort(), Object.keys(LENGUAS).sort());
});

for (const [lengua, textos] of Object.entries(LENGUAS)) {
  test(`${lengua}: tiene los mismos textos que el español, y ninguno vacío`, () => {
    assert.deepEqual(claves(textos).sort(), claves(LENGUAS.es).sort());
    assert.ok(valores(textos).every((v) => v.trim()));
  });
  test(`${lengua}: los huecos son los mismos`, () => {
    for (const c of claves(LENGUAS.es)) {
      assert.deepEqual(de(textos, c).match(/\{\w+\}/g), de(LENGUAS.es, c).match(/\{\w+\}/g), c);
    }
  });
  test(`${lengua}: n00n va siempre en minúsculas y con ceros`, () => {
    for (const v of valores(textos)) assert.doesNotMatch(v, /N00n|N00N|\bn[o0]on\b/);
  });
  test(`${lengua}: nada habla de medicinas, salvo el aviso del pie`, () => {
    for (const c of claves(textos)) if (c !== 'pie.sanitario') assert.doesNotMatch(de(textos, c), MEDICINAS, c);
  });
  test(`${lengua}: hay nombre para cada diseño`, () => {
    assert.deepEqual(Object.keys(textos.disenos), Object.keys(DISENOS));
  });
}
