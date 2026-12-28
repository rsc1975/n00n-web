import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DISENOS } from '../public/disenos.js';
import { LENGUAS } from '../src/textos/index.mjs';

/** Todas las claves, con su camino: «alarmas.falta.titulo». */
const claves = (o, antes = '') =>
  Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? claves(v, `${antes}${k}.`) : [`${antes}${k}`]));
const valores = (o) => Object.values(o).flatMap((v) => (typeof v === 'object' ? valores(v) : [v]));
const de = (o, camino) => camino.split('.').reduce((v, k) => v[k], o);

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
  test(`${lengua}: hay nombre para cada diseño`, () => {
    assert.deepEqual(Object.keys(textos.disenos), Object.keys(DISENOS));
  });
}
