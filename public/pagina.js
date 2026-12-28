import { DISENOS } from './disenos.js';
import { Reloj, alSegundo, cuentaAtras, hora } from './reloj.js';

const $ = (que, en = document) => en.querySelector(que);
const $$ = (que, en = document) => [...en.querySelectorAll(que)];
const MINUTO = 60_000;

for (const nodo of $$('time')) {
  const [h, m] = nodo.dateTime.split(':').map(Number);
  nodo.textContent = m ? hora(h, 0).replace(':00', `:${m}`) : hora(h, 0);
}

// ─── Los relojes sueltos ─────────────────────────────────────────────────────

const PROXIMA = { fase: 'puesta', hora: 8, color: '#ffc933' };

for (const nodo of $$('[data-reloj]')) {
  const { reloj: diseno, fase, minutos, color, arena, son } = nodo.dataset;
  // Las que cuentan vuelven a empezar al llegar a cero: aquí no suena nada.
  const cuenta = fase && { fase, color, arena: arena !== undefined, acaba: Date.now() + minutos * MINUTO, dura: minutos * MINUTO };
  const reloj = new Reloj(nodo, { diseno, aviso: cuenta || (diseno === 'aire' ? null : PROXIMA) });
  /** Lo que hay que adelantarlo para que ahora sean las que dice `data-son`. */
  const ponerEnHora = () => son && (reloj.desfase = new Date().setHours(...son.split(':'), 0, 0) - Date.now());
  ponerEnHora();
  if (cuenta) {
    alSegundo.add((ahora) => {
      if (reloj.aviso.acaba > ahora) return;
      reloj.aviso.acaba = +ahora + reloj.aviso.dura;
      ponerEnHora();
    });
  }
  reloj.pintar();
}
for (const nodo of $$('[data-cuenta]')) {
  let acaba = Date.now() + nodo.dataset.cuenta * MINUTO - 1000;
  alSegundo.add((ahora) => {
    if (acaba <= ahora) acaba = +ahora + nodo.dataset.cuenta * MINUTO - 1000;
    nodo.textContent = cuentaAtras(acaba - ahora);
  });
}

// ─── El logotipo, en hora ────────────────────────────────────────────────────

const enHora = (ahora) => {
  const minutos = ahora.getMinutes();
  const gira = (que, grados) => $$(que).forEach((a) => a.setAttribute('transform', `rotate(${grados})`));
  gira('.aguja-hora', (ahora.getHours() % 12) * 30 + minutos / 2);
  gira('.aguja-minuto', minutos * 6);
};
enHora(new Date());
alSegundo.add((ahora, cambia) => cambia && enHora(ahora));

// ─── El que se estira ────────────────────────────────────────────────────────

const LADO = 5;
const HUECO = 8;
const rejilla = $('.rejilla');
const caja = $('.estirable');
const tirador = $('.tirador');
const muestra = new Reloj($('.muestra'), { diseno: 'numeros', aviso: PROXIMA, fijo: true });
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
let talla = [2, 2];
let animacion = 0;

const casilla = () => {
  const { width, height } = rejilla.getBoundingClientRect();
  return [(width + HUECO) / LADO, (height + HUECO) / LADO];
};
const medida = ([c, f]) => {
  const [w, h] = casilla();
  return [c * w - HUECO, f * h - HUECO];
};
function poner(ancho, alto) {
  caja.style.width = `${ancho}px`;
  caja.style.height = `${alto}px`;
  muestra.pintar(ancho, alto);
}
function decir() {
  $('.tamanos output').textContent = talla.join(' × ');
  for (const b of $$('[data-tamano]')) b.setAttribute('aria-pressed', b.dataset.tamano === talla.join());
}
/** Va hasta su casilla en un momento, recolocándose por el camino. */
function encajar(nueva, ms = 260) {
  talla = nueva;
  decir();
  cancelAnimationFrame(animacion);
  const de = [caja.offsetWidth, caja.offsetHeight];
  const a = medida(talla);
  if (quieto.matches || !ms) return poner(...a);
  const empieza = performance.now();
  const paso = (t) => {
    const x = Math.min(1, Math.max(0, (t - empieza) / ms));
    const k = 1 - (1 - x) ** 3;
    poner(...de.map((v, i) => v + (a[i] - v) * k));
    if (x < 1) animacion = requestAnimationFrame(paso);
  };
  animacion = requestAnimationFrame(paso);
}
const entre = (v) => Math.min(LADO, Math.max(1, v));

tirador.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  tirador.focus({ preventScroll: true });
  tirador.setPointerCapture(e.pointerId);
  cancelAnimationFrame(animacion);
  const de = [caja.offsetWidth - e.clientX, caja.offsetHeight - e.clientY];
  const [min, max] = [medida([1, 1]), medida([LADO, LADO])];
  const mover = (m) => {
    const ahora = [m.clientX, m.clientY].map((v, i) => Math.min(max[i], Math.max(min[i], de[i] + v)));
    poner(...ahora);
    const [w, h] = casilla();
    talla = [entre(Math.round((ahora[0] + HUECO) / w)), entre(Math.round((ahora[1] + HUECO) / h))];
    decir();
  };
  const soltar = () => {
    tirador.removeEventListener('pointermove', mover);
    encajar(talla);
  };
  tirador.addEventListener('pointermove', mover);
  tirador.addEventListener('lostpointercapture', soltar, { once: true });
});
tirador.addEventListener('keydown', (e) => {
  const va = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
  if (!va) return;
  e.preventDefault();
  encajar(talla.map((v, i) => entre(v + va[i])));
});
for (const boton of $$('[data-tamano]')) {
  boton.addEventListener('click', () => encajar(boton.dataset.tamano.split(',').map(Number)));
}
$('.disenos').addEventListener('change', (e) => {
  if (DISENOS[e.target.value]) {
    muestra.diseno = e.target.value;
    poner(caja.offsetWidth, caja.offsetHeight);
  }
});
new ResizeObserver(() => encajar(talla, 0)).observe(rejilla);

// Al llegar a él se estira una vez, para que se vea que se puede.
new IntersectionObserver(
  ([entrada], vigia) => {
    if (!entrada.isIntersecting) return;
    vigia.disconnect();
    if (talla.join() === '2,2') encajar([4, 3], 900);
  },
  { threshold: 0.6 },
).observe(rejilla);

// ─── Lo demás ────────────────────────────────────────────────────────────────

for (const boton of $$('.interruptor')) {
  boton.addEventListener('click', () =>
    boton.setAttribute('aria-checked', boton.getAttribute('aria-checked') !== 'true'));
}
const lenguas = $('.lenguas');
document.addEventListener('click', (e) => !lenguas.contains(e.target) && (lenguas.open = false));
lenguas.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  lenguas.open = false;
  $('summary', lenguas).focus();
});
