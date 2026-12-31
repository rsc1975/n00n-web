import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CAMPANA, cifras, elegir, elegirCifras, esCasilla, esfera, margen, repartir } from '../public/reparto.js';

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
        const altoDatos = r.datos.length * r.linea + r.pie;
        const anchoDatos = Math.max(0, ...r.datos.map((d) => d.ancho)) * r.letra;
        const altoHora = r.hora.lineas === 2 ? r.hora.cifra * 2.2 : r.hora.cifra;
        const sitio = `${ancho} × ${alto}`;
        assert.ok(r.alLado ? Math.max(altoHora, altoDatos) <= alto + 0.01 : altoHora + r.hueco + altoDatos <= alto + 0.01, sitio);
        assert.ok(anchoDatos <= ancho + 0.01, sitio);
      }
    }
  }
});

// ─── Lo mismo que mira la app en `WidgetRendererTest.java` ───────────────────

const CORTA = { que: 'fecha', ancho: 3.4 };
const SOLA = { que: 'campana', ancho: CAMPANA };
const CUENTA = { que: 'alarma', ancho: 4.1 };
/** Con «a. m.»: más ancha en una línea, e igual en dos. */
const LARGA = { ...ROBOTO, unaLinea: 3.4 };
const dentro = (ancho, alto, borde = 0) => {
  const m = margen(ancho, alto) + borde;
  return [ancho - m * 2, alto - m * 2];
};
/** De 48 × 48 a 85 × 115, según el móvil. */
const CASILLAS = [[48, 48], [60, 93], [60, 92], [57, 102], [72, 84], [82, 113]];

test('una casilla se sabe por la medida', () => {
  for (const [ancho, alto] of CASILLAS) assert.ok(esCasilla(ancho, alto), `${ancho} × ${alto}`);
  for (const [ancho, alto] of [[127, 51], [130, 102], [57, 220], [160, 184]]) assert.ok(!esCasilla(ancho, alto), `${ancho} × ${alto}`);
});
test('en una casilla van la hora y una campana, y la hora se queda casi igual de grande', () => {
  for (const [ancho, alto] of CASILLAS) {
    const sin = elegir(...dentro(ancho, alto), hora, { casilla: true });
    const con = elegir(...dentro(ancho, alto), hora, { casilla: true, alarmas: [SOLA] });
    const sitio = `${ancho} × ${alto}`;
    assert.deepEqual(con.datos, [SOLA], sitio);
    if (ancho > 48 && ancho !== 72) assert.ok(con.hora.cifra >= sin.hora.cifra * 0.85, sitio);
  }
});
test('a la esfera más pequeña no se le pone campana, que la dejaría en nada', () => {
  assert.deepEqual(elegir(...dentro(48, 48), esfera, { casilla: true, alarmas: [SOLA] }).datos, []);
  assert.deepEqual(elegir(...dentro(60, 93), esfera, { casilla: true, alarmas: [SOLA] }).datos, [SOLA]);
});
test('la cuenta atrás sí va en una casilla, y deja aire debajo para las esquinas', () => {
  for (const [ancho, alto] of [[60, 93], [57, 102], [72, 84]]) {
    const r = elegir(...dentro(ancho, alto, 2), hora, { casilla: true, urge: true, alarmas: [CUENTA, SOLA] });
    assert.deepEqual(r.datos, [CUENTA], `${ancho} × ${alto}`);
    assert.ok(r.alLado || r.pie > 0);
  }
});
test('una fecha que no cabe no se lleva consigo la alarma', () => {
  const r = elegir(...dentro(57, 220), hora, { fechas: [{ que: 'fecha', ancho: 9 }], alarmas: [ALARMA] });
  assert.deepEqual(r.datos, [ALARMA]);
});
test('si la alarma no cabe entera, se cuenta con menos', () => {
  const entera = { que: 'alarma', ancho: 9 };
  const r = elegir(...dentro(57, 220), hora, { fechas: [CORTA], alarmas: [entera, ALARMA] });
  assert.ok(r.datos.includes(ALARMA));
});
test('un «a. m.» que no se ve no le quita sitio a la alarma, ni parte la hora', () => {
  const conMitad = cifras(LARGA, 'auto', false);
  for (const alarmas of [[], [ALARMA], [{ que: 'alarma', ancho: 6 }, ALARMA]]) {
    const r = elegirCifras(...dentro(130, 102), conMitad, hora, { fechas: [CORTA], alarmas });
    assert.equal(r.hora.lineas, 1);
    assert.equal(r.datos.some((d) => d.que === 'alarma'), alarmas.length > 0);
  }
  // Donde se ve, no se le quita.
  assert.equal(elegirCifras(...dentro(336, 184), conMitad, hora, { fechas: [CORTA], alarmas: [ALARMA] }).mitad, true);
});
