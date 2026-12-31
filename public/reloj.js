/**
 * El widget de n00n, dibujado en la web con la cuenta y las medidas de la app: `WidgetRenderer.java`,
 * `TimeText.java` y `Dial.java`. Va en SVG, y se vuelve a dibujar cuando cambia la hora o el tamaño.
 */
import { DISENOS } from './disenos.js';
import { escribir } from './horas.js';
import { CAMPANA as ANCHO_CAMPANA, CON_CAMPANA, ENTRE, cifras, elegir, elegirCifras, esCasilla, esfera, margen } from './reparto.js';

const CHICO = 0.45; // los segundos y el «a. m.», respecto a la hora
const DATOS = '500 100px Roboto';

/** Las de Android. Las tres últimas son del aparato: cambian un poco de uno a otro, como en el móvil. */
const LETRAS = {
  normal: { peso: 500, familia: 'Roboto' },
  fina: { peso: 100, familia: 'Roboto' },
  gruesa: { peso: 900, familia: 'Roboto' },
  estrecha: { peso: 500, familia: 'Roboto', ancho: 'condensed' },
  ancha: { peso: 700, familia: 'Roboto', separa: 0.06 },
  remates: { peso: 400, familia: '"Noto Serif", Georgia, serif' },
  consola: { peso: 400, familia: '"Droid Sans Mono", ui-monospace, Menlo, Consolas, monospace' },
  manuscrita: { peso: 700, familia: '"Dancing Script", "Snell Roundhand", "Segoe Script", cursive' },
};
const CAMPANA =
  'M12 3a6 6 0 0 0-6 6v4.2L4.3 16.4A.9.9 0 0 0 5.1 17.8H18.9A.9.9 0 0 0 19.7 16.4L18 13.2V9A6 6 0 0 0 12 3zM9.6 19.2a2.5 2.5 0 0 0 4.8 0z';
/** En el sitio de la campana, cuando la hora no cabe con su «a. m.». Es un dibujo, y vale en todos los idiomas. */
const MARCO = 'M4.5,0h16a4.5,4.5 0 0,1 4.5,4.5v9a4.5,4.5 0 0,1 -4.5,4.5h-16a4.5,4.5 0 0,1 -4.5,-4.5v-9a4.5,4.5 0 0,1 4.5,-4.5z';
const LETRA_M = 'M12.5,14.5V3.5h2.9l1.9,5.4l1.9,-5.4h2.9v11h-2.5V8l-1.5,4.2h-1.6L15,8v6.5z';
const AM = `${MARCO}M2.2,14.5L5.6,3.5h2.8l3.4,11H9.1l-0.6,-2.2H5.5l-0.6,2.2zM6.1,10.1h1.8L7,6.6z${LETRA_M}`;
const PM = `${MARCO}M3,3.5h4.5a3.6,3.6 0 0,1 0,7.2H5.6v3.8H3zM5.6,5.8v2.6h1.7a1.3,1.3 0 0,0 0,-2.6z${LETRA_M}`;
const ARENA = 'M6 2v6l4 4-4 4v6h12v-6l-4-4 4-4V2zm10 14.5V20H8v-3.5l4-4zm-4-5-4-4V4h8v3.5z';

const lengua = document.documentElement.lang;
const escrita = escribir(lengua);
const { doce, mitad, mitadDelante } = escrita;
export const { hora } = escrita;
const formato = (opciones) => {
  const f = new Intl.DateTimeFormat(lengua, opciones);
  return (fecha) => f.format(fecha);
};
const FECHAS = {
  no: [],
  corta: [formato({ weekday: 'short', day: 'numeric', month: 'short' }), formato({ weekday: 'short', day: 'numeric' })],
};
FECHAS.larga = [formato({ weekday: 'long', day: 'numeric', month: 'long' }), ...FECHAS.corta];

const dos = (n) => String(n).padStart(2, '0');
export const cuentaAtras = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor(s / 60) % 60;
  return h ? `${h}:${dos(m)}:${dos(s % 60)}` : `${dos(m)}:${dos(s % 60)}`;
};

// ─── Medir ───────────────────────────────────────────────────────────────────

const lienzo = document.createElement('canvas').getContext('2d');
const medidas = new Map();
const anchoDatos = (texto) => {
  lienzo.font = DATOS;
  return (lienzo.measureText(texto).width * 1.02) / 100;
};
function medir(nombre, segundos, sufijo) {
  const clave = `${nombre}${segundos}${sufijo}`;
  if (medidas.has(clave)) return medidas.get(clave);
  const { peso, familia, ancho = 'normal', separa = 0 } = LETRAS[nombre];
  lienzo.font = `${peso} ${ancho} 200px ${familia}`;
  const mide = (texto) => lienzo.measureText(texto).width / 200 + texto.length * separa;
  const cifra = Math.max(...Array.from('0123456789', mide));
  let largo = cifra * 4 + mide(':');
  if (segundos) largo += (cifra * 2 + mide(':')) * CHICO;
  if (sufijo) largo += Math.max(...[9, 21].map((h) => mide(`\u200a${mitad(h)}`))) * CHICO;
  const caja = lienzo.measureText('0123456789');
  const sube = caja.actualBoundingBoxAscent / 200;
  const m = {
    unaLinea: largo * 1.02,
    dosLineas: cifra * 2 * 1.02,
    sube,
    cifra: sube + caja.actualBoundingBoxDescent / 200,
  };
  medidas.set(clave, m);
  return m;
}

// ─── Dibujar ─────────────────────────────────────────────────────────────────

const r = (n) => Math.round(n * 100) / 100;
const escapar = (t) => t.replace(/[&<]/g, (c) => (c === '&' ? '&amp;' : '&lt;'));
const texto = (x, y, talla, color, dentro, extra = '') =>
  `<text x="${r(x)}" y="${r(y)}" font-size="${r(talla)}" fill="${color}" ${extra}>${dentro}</text>`;

function marcas(tipo, d, color) {
  const c = d / 2;
  const chica = d < 96;
  const raya = (grados, y1, y2, grosor, alfa) =>
    `<path d="M${c} ${r(y1)}V${r(y2)}" transform="rotate(${grados} ${c} ${c})" stroke-width="${r(grosor)}" opacity="${alfa}"/>`;
  let dentro = '';
  if (tipo === 'numeros') {
    for (let h = 1; h <= 12; h++) {
      if (chica && h % 3) continue;
      const a = ((h * 30 - 90) * Math.PI) / 180;
      const talla = d * (chica ? 0.17 : 0.115);
      dentro += texto(c + Math.cos(a) * c * 0.77, c + Math.sin(a) * c * 0.77 + talla * 0.356, talla, color, h,
        `opacity="${h % 3 ? 0.67 : 1}" text-anchor="middle" stroke="none" class="datos"`);
    }
  } else if (tipo === 'puntos') {
    for (let h = 0; h < 12; h++) {
      const principal = h % 3 === 0;
      dentro += `<circle cx="${c}" cy="${r(d * 0.09)}" r="${r(d * (principal ? 0.026 : 0.016))}" fill="${color}" stroke="none" opacity="${principal ? 1 : chica ? 0.43 : 0.59}" transform="rotate(${h * 30} ${c} ${c})"/>`;
    }
  } else if (tipo === 'aro') {
    dentro = `<circle cx="${c}" cy="${c}" r="${r(c * 0.88)}" stroke-width="${r(d * 0.012)}" opacity=".35"/>`;
  } else {
    for (let m = 0; m < 60; m++) {
      const enHora = m % 5 === 0;
      if (!enHora && chica) continue;
      const principal = m % 15 === 0;
      const y = d * 0.07;
      dentro += raya(m * 6, y, y + d * (principal ? 0.085 : enHora ? 0.06 : 0.03),
        d * (principal ? 0.026 : enHora ? 0.018 : 0.008), principal ? 1 : enHora ? 0.75 : 0.35);
    }
  }
  return `<g stroke="${color}">${dentro}</g>`;
}

function agujas(estilo, d, ahora, look, aviso) {
  const c = d / 2;
  const corta = estilo.marcas === 'numeros' ? 0.085 : 0;
  const aguja = (grados, grosor, desde, hasta, eje, color) =>
    `<g transform="rotate(${r(grados)} ${c} ${c})"><path d="M${c} ${r(d * desde + grosor / 2)}V${r(d * hasta)}" stroke="${color}" stroke-width="${r(grosor)}"/>` +
    (eje ? `<circle cx="${c}" cy="${c}" r="${r(eje)}" fill="${color}"/>` : '') + '</g>';
  const s = ahora.getSeconds();
  const m = ahora.getMinutes() + s / 60;
  const h = (ahora.getHours() % 12) + m / 60;
  let dentro = marcas(estilo.marcas, d, look.texto);
  dentro += aguja(h * 30, d * 0.062, 0.25 + corta / 2, 0.5, 0, look.detalle);
  dentro += aguja(m * 6, d * 0.036, 0.11 + corta, 0.5, d * 0.042, look.texto);
  if (estilo.segundos) dentro += aguja(s * 6, d * 0.012, 0.09 + corta, 0.6, d * 0.024, look.detalle);
  if (aviso?.fase === 'falta' && aviso.quedan <= 3_600_000) {
    // Lo que le queda por recorrer a la aguja de los minutos.
    const grosor = d * 0.045;
    const radio = c - grosor / 2;
    const fin = new Date(+ahora + aviso.quedan);
    const hasta = (fin.getMinutes() + fin.getSeconds() / 60) * 6;
    const barre = (aviso.quedan / 60_000) * 6;
    const punto = (g) => `${r(c + radio * Math.sin((g * Math.PI) / 180))} ${r(c - radio * Math.cos((g * Math.PI) / 180))}`;
    dentro += `<path d="M${punto(hasta - barre)}A${r(radio)} ${r(radio)} 0 ${barre > 180 ? 1 : 0} 1 ${punto(hasta)}" stroke="${aviso.color}" stroke-width="${r(grosor)}"/>`;
  } else if (aviso?.fase === 'puesta') {
    const falta = (aviso.hora * 60 - (ahora.getHours() * 60 + ahora.getMinutes()) + 1440) % 1440;
    if (falta <= 720) {
      dentro += `<path d="M${c} ${r(d * 0.026)}V${r(d * 0.03)}" transform="rotate(${(aviso.hora % 12) * 30} ${c} ${c})" stroke="${aviso.color}" stroke-width="${r(d * 0.05)}"/>`;
    }
  }
  return `<g fill="none" stroke-linecap="round">${dentro}</g>`;
}

/**
 * Cómo se cuenta la alarma, de lo que más dice a lo que menos. En una casilla, solo una campana: quien pone ese widget
 * quiere leer el reloj y saber que sonará. La cuenta atrás sí va, que dura poco.
 */
function alarmas(aviso, casilla) {
  const campana = { que: 'campana', ancho: ANCHO_CAMPANA };
  if (aviso.fase === 'falta') {
    const cuenta = { que: 'alarma', texto: cuentaAtras(aviso.quedan), ancho: anchoDatos('00:00') + CON_CAMPANA };
    return casilla ? [cuenta, campana] : [cuenta];
  }
  // Aquí siempre es la próxima: suena antes de 24 horas, y la campana puede salir.
  if (casilla) return [campana];
  const entera = hora(aviso.hora, 0);
  const formas = [{ que: 'alarma', texto: entera, ancho: anchoDatos(entera) + CON_CAMPANA }];
  if (doce) {
    const corta = escrita.corta(aviso.hora, 0);
    formas.push({ que: 'alarma', texto: corta, ancho: anchoDatos(corta) + CON_CAMPANA, dibujo: aviso.hora < 12 ? AM : PM });
  }
  return formas;
}

const oscuro = matchMedia('(prefers-color-scheme: dark)');
const vivos = new Set();

/**
 * Un widget dentro de `nodo`, que manda en el tamaño.
 *
 * `aviso`: la alarma. `fase` es «puesta» o «falta»; `hora`, la que enseña; `acaba`, cuándo llega a cero
 * la cuenta atrás; `color`, el suyo. Con `arena`, es el temporizador.
 * `desfase`: los milisegundos que va adelantado, para enseñar otra hora.
 */
export class Reloj {
  constructor(nodo, { diseno = 'n00n', aviso = null, tema = null, desfase = 0, fijo = false } = {}) {
    Object.assign(this, { nodo, diseno, aviso, tema, desfase });
    nodo.classList.add('widget');
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.svg.setAttribute('aria-hidden', 'true');
    nodo.append(this.svg);
    vivos.add(this);
    if (!fijo) new ResizeObserver(() => this.pintar()).observe(nodo);
    this.pintar();
  }

  /** Si hay que repintarlo cada segundo y no solo al cambiar el minuto. */
  get deprisa() {
    return DISENOS[this.diseno].segundos || this.aviso?.fase === 'falta';
  }

  pintar(ancho = this.nodo.clientWidth, alto = this.nodo.clientHeight) {
    if (!ancho || !alto) return;
    const ya = Date.now();
    const ahora = new Date(ya + this.desfase);
    const estilo = DISENOS[this.diseno];
    const look = estilo.colores[this.tema ?? (oscuro.matches ? 'oscuro' : 'claro')];
    const aviso = this.aviso && { ...this.aviso, quedan: this.aviso.acaba ? Math.max(0, this.aviso.acaba - ya) : 0 };
    const falta = aviso?.fase === 'falta';
    const lado = Math.min(ancho, alto);
    const circulo = estilo.redonda && Math.max(ancho, alto) < lado * 1.25;
    // En redondo, una esfera va sola. Con el temporizador en marcha cede lo justo para la cuenta, salvo en pequeño.
    const soloEsfera = circulo && estilo.agujas;
    const sola = soloEsfera && !(aviso?.arena && lado >= 90);
    const casilla = esCasilla(ancho, alto);
    // En una casilla, sin segundos: con ellos la hora no se parte en dos líneas y se queda diminuta.
    const segundos = estilo.segundos && !casilla;

    let mx = margen(ancho, alto) + (falta ? 2 : 0);
    let my = mx;
    if (estilo.redonda && !sola) {
      mx = Math.max(mx, lado * 0.17);
      my = Math.max(my, lado * 0.1);
    }
    const w = Math.max(1, ancho - mx * 2);
    const h = Math.max(1, alto - my * 2);

    const que = {
      casilla,
      urge: falta,
      fechas: casilla || soloEsfera ? [] : FECHAS[estilo.fecha].map((f) => ({ que: 'fecha', texto: f(ahora), ancho: anchoDatos(f(ahora)) * 1.12 })),
      alarmas: !aviso || sola ? [] : alarmas(aviso, casilla),
    };
    let sufijo = doce && w >= 110;
    let m = null;
    let mejor;
    if (estilo.agujas) {
      mejor = elegir(w, h, esfera, que);
    } else {
      m = medir(estilo.letra, segundos, sufijo);
      const sin = medir(estilo.letra, segundos, false);
      const [largas, cortas] = [m, sin].map((medidas) => cifras(medidas, estilo.lineas, segundos));
      mejor = sufijo ? elegirCifras(w, h, largas, cortas, que) : elegir(w, h, cortas, que);
      if (sufijo && !mejor.mitad) {
        m = sin;
        sufijo = false;
      }
    }

    const { hora: puesta, datos, letra, linea, hueco, pie, alLado } = mejor;
    const altoHora = estilo.agujas ? puesta.talla : puesta.cifra * (puesta.lineas === 2 ? 2 + ENTRE : 1);
    const anchoHora = estilo.agujas ? puesta.talla : puesta.talla * (puesta.lineas === 2 ? m.dosLineas : m.unaLinea);
    const altoDatos = datos.length * linea;
    const anchoLado = alLado ? Math.max(...datos.map((d) => d.ancho)) * letra : 0;
    const x0 = alLado ? (ancho - anchoHora - hueco - anchoLado) / 2 : (ancho - anchoHora) / 2;
    const y0 = alLado ? (alto - altoHora) / 2 : (alto - altoHora - hueco - altoDatos - pie) / 2;
    const cx = x0 + anchoHora / 2;

    let dentro = '';
    if (estilo.agujas) {
      dentro += `<g transform="translate(${r(x0)} ${r(y0)})">${agujas(estilo, r(puesta.talla), ahora, look, aviso)}</g>`;
    } else {
      const { peso, familia, ancho: estira, separa = 0 } = LETRAS[estilo.letra];
      const { talla } = puesta;
      const modo = `text-anchor="middle" style='font-family:${familia};font-weight:${peso}${estira ? ';font-stretch:75%' : ''}${separa ? `;letter-spacing:${separa}em` : ''}'`;
      const horas = escrita.cifras(ahora.getHours());
      const minutos = dos(ahora.getMinutes());
      // Con letras separadas, la última deja un hueco detrás que descentra.
      const centro = cx + (separa * talla) / 2;
      const base = y0 + m.sube * talla;
      if (puesta.lineas === 2) {
        dentro += texto(centro, base, talla, look.texto, horas, modo);
        dentro += texto(centro, base + puesta.cifra * (1 + ENTRE), talla, look.detalle, minutos, modo);
      } else {
        const chico = (t) => (t ? `<tspan font-size="${r(talla * CHICO)}">${escapar(t)}</tspan>` : '');
        const delante = sufijo && mitadDelante ? `${mitad(ahora.getHours())}\u200a` : '';
        const resto = (segundos ? `:${dos(ahora.getSeconds())}` : '') + (sufijo && !mitadDelante ? `\u200a${mitad(ahora.getHours())}` : '');
        dentro += texto(centro, base, talla, look.texto, `${chico(delante)}${horas}:${minutos}${chico(resto)}`, modo);
      }
    }
    datos.forEach((d, i) => {
      const y = (alLado ? (alto - altoDatos) / 2 : y0 + altoHora + hueco) + (i + 0.5) * linea + 0.35 * letra;
      const x = x0 + anchoHora + hueco;
      if (d.que === 'fecha') {
        dentro += texto(alLado ? x : cx, y, letra, look.texto, escapar(d.texto), `class="datos" opacity=".78" text-anchor="${alLado ? 'start' : 'middle'}"`);
        return;
      }
      const mide = d.texto ? anchoDatos(d.texto) + 1.4 : ANCHO_CAMPANA;
      const xi = alLado ? x : cx - (mide * letra) / 2;
      dentro += d.dibujo
        ? `<path d="${d.dibujo}" fill-rule="evenodd" fill="${look.detalle}" transform="translate(${r(xi)} ${r(y - letra * 0.83)}) scale(${r(letra * 0.05)})"/>`
        : `<path d="${aviso.arena ? ARENA : CAMPANA}" fill="${look.detalle}" transform="translate(${r(xi)} ${r(y - letra * 0.93)}) scale(${r((letra * ANCHO_CAMPANA) / 24)})"/>`;
      if (d.texto) dentro += texto(xi + letra * 1.4, y, letra, look.texto, escapar(d.texto), 'class="datos"');
    });

    const { style } = this.nodo;
    style.setProperty('--fondo', estilo.opacidad ? look.fondo : 'transparent');
    style.setProperty('--borde', falta ? aviso.color : 'transparent');
    style.borderRadius = estilo.redonda ? '1000px' : `${Math.min(28, lado * 0.3)}px`;
    this.svg.setAttribute('viewBox', `0 0 ${ancho} ${alto}`);
    this.svg.innerHTML = dentro;
  }
}

// ─── Que avancen ─────────────────────────────────────────────────────────────

let minuto = -1;
export const alSegundo = new Set();
function latido() {
  if (!document.hidden) {
    const ahora = new Date();
    const cambia = ahora.getMinutes() !== minuto;
    minuto = ahora.getMinutes();
    for (const reloj of vivos) if (cambia || reloj.deprisa) reloj.pintar();
    for (const f of alSegundo) f(ahora, cambia);
  }
  setTimeout(latido, 1000 - (Date.now() % 1000) + 5);
}
const repintar = () => {
  medidas.clear();
  for (const reloj of vivos) reloj.pintar();
};
oscuro.addEventListener('change', repintar);
document.addEventListener('visibilitychange', () => !document.hidden && repintar());
/** Se mide con la letra ya cargada: con otra, saldría descuadrado. */
Promise.all(
  ['500 20px Roboto', '100 20px Roboto', '900 20px Roboto'].map((f) => document.fonts.load(f, '0')),
).then(repintar, repintar);
latido();
