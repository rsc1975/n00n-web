import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cifras, esfera, repartir } from '../public/reparto.js';

// Lo que mide Roboto Medium, más o menos.
const ROBOTO = { unaLinea: 2.6, dosLineas: 1.17, cifra: 0.73 };
const FECHA = { que: 'fecha', ancho: 6 };
const ALARMA = { que: 'alarma', ancho: 3.6 };
const hora = cifras(ROBOTO, 'auto', false);

test('en una casilla la hora va en dos líneas, y nada más si no cabe', () => {
  const r = repartir(44, 60, hora, [FECHA, ALARMA]);
  assert.equal(r.hora.lineas, 2);
  assert.deepEqual(r.datos, []);
});
test('en 2 × 2 caben la hora, la fecha y la alarma, una debajo de otra', () => {
  const r = repartir(132, 156, hora, [FECHA, ALARMA]);
  assert.equal(r.datos.length, 2);
  assert.equal(r.alLado, false);
});
test('en un hueco ancho y bajo, los datos se ponen al lado', () => {
  assert.equal(repartir(300, 60, esfera, [FECHA, ALARMA]).alLado, true);
});
test('con segundos no se parte en dos líneas', () => {
  assert.equal(cifras(ROBOTO, 'auto', true)(44, 60).lineas, 1);
});
test('nada se sale, de una casilla a la pantalla entera', () => {
  for (let ancho = 40; ancho <= 420; ancho += 10) {
    for (let alto = 40; alto <= 800; alto += 20) {
      for (const principal of [hora, esfera]) {
        const r = repartir(ancho, alto, principal, [FECHA, ALARMA]);
        const altoDatos = r.datos.length * r.letra * 1.4;
        const anchoDatos = Math.max(0, ...r.datos.map((d) => d.ancho)) * r.letra;
        const altoHora = r.hora.lineas === 2 ? r.hora.cifra * 2.2 : r.hora.cifra;
        const sitio = `${ancho} × ${alto}`;
        assert.ok(r.alLado ? Math.max(altoHora, altoDatos) <= alto + 0.01 : altoHora + r.hueco + altoDatos <= alto + 0.01, sitio);
        assert.ok(anchoDatos <= ancho + 0.01, sitio);
      }
    }
  }
});
