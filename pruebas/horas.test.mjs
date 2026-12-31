import assert from 'node:assert/strict';
import { test } from 'node:test';
import { escribir } from '../public/horas.js';

/** El espacio que va delante del «a. m.» cambia de un navegador a otro. */
const limpia = (t) => t.replace(/[\u00a0\u202f]/g, ' ');

// La misma tabla que `LanguageTest.java` y `time.test.ts` de la app.
test('las siete y media de cada país', () => {
  for (const [lengua, aparato, esperada] of [
    ['es', 'es-ES', '7:30'], ['es', 'es-MX', '7:30 a. m.'], ['en', 'en-US', '7:30 AM'], ['en', 'en-GB', '07:30'],
    ['de', 'de-DE', '07:30'], ['fr', 'fr-FR', '07:30'], ['fr', 'fr-CA', '07:30'], ['it', 'it-IT', '07:30'],
    ['pt', 'pt-BR', '07:30'], ['pt', 'pt-PT', '07:30'], ['ja', 'ja-JP', '7:30'], ['ja', 'en-US', '午前7:30'],
  ]) assert.equal(limpia(escribir(lengua, aparato).hora(7, 30)), esperada, `${lengua}, en un aparato ${aparato}`);
});
test('las doce, de noche y de día', () => {
  assert.equal(escribir('es', 'es-ES').hora(0, 5), '0:05');
  assert.equal(escribir('de', 'de-DE').hora(0, 5), '00:05');
  assert.equal(limpia(escribir('en', 'en-US').hora(0, 5)), '12:05 AM');
  assert.equal(limpia(escribir('en', 'en-US').hora(12, 30)), '12:30 PM');
  assert.equal(escribir('ja', 'en-US').hora(12, 30), '午後0:30');
});
test('las cifras grandes del reloj van como el resto', () => {
  assert.equal(escribir('es', 'es-ES').cifras(7), '7');
  assert.equal(escribir('de', 'de-DE').cifras(7), '07');
  assert.equal(escribir('en', 'en-US').cifras(19), '7');
});
