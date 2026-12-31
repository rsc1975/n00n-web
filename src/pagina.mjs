import { LENGUAS, REGION } from './textos/index.mjs';

export const POLITICA = 'https://dvlpr.tech/n00n/privacy/';
const CORREO = 'apps@dvlpr.tech';

const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Con las medidas de `branding/generate.mjs`. Las agujas las pone en hora `pagina.js`; sin él, son las 22:10. */
export const LOGO = `<svg class="logo" viewBox="0 -33 450 122" role="img" aria-label="n00n"><g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="22" stroke="currentColor"><path transform="translate(11 0)" d="M0 0V78M0 30A30 30 0 0 1 60 30V78"/><g transform="translate(157 28)"><circle r="50"/><path class="aguja-hora" stroke-width="12" d="M0 0V-18" transform="rotate(305)"/><path class="aguja-minuto" stroke-width="12" d="M0 0V-27" transform="rotate(60)"/></g><g class="ojo" transform="translate(293 28)"><circle r="50"/><g class="guino"><path stroke-width="13" d="M-4 0H25"/><circle cx="-24" r="7.5" stroke="none"/></g></g><path transform="translate(379 0)" d="M0 0V78M0 30A30 30 0 0 1 60 30V78"/></g></svg>`;
const CAMPANA =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3a6 6 0 0 0-6 6v4.2L4.3 16.4A.9.9 0 0 0 5.1 17.8H18.9A.9.9 0 0 0 19.7 16.4L18 13.2V9A6 6 0 0 0 12 3zM9.6 19.2a2.5 2.5 0 0 0 4.8 0z"/></svg>';

const PORTADA = ['lumbre', 'numeros', 'rayo', 'puntos', 'papel', 'esfera', 'martes', 'consola', 'carta'];
const TAMANOS = [[1, 1], [2, 1], [2, 2], [4, 2]];

/** El cielo del amanecer, con los colores de `Sky.java` de la app. `avance` va de 0, de noche, a 1, de día. */
const CIELO = [[5, 2, 3], [67, 16, 8], [178, 58, 18], [255, 157, 66], [255, 244, 226]];
function cielo(avance) {
  const franjas = Array.from({ length: 6 }, (_, i) => {
    const t = avance ** (1.7 - 0.9 * (i / 5)) * (CIELO.length - 1);
    const de = Math.min(Math.floor(t), CIELO.length - 2);
    return `rgb(${CIELO[de].map((c, j) => Math.round(c + (CIELO[de + 1][j] - c) * (t - de))).join(' ')})`;
  });
  return `linear-gradient(${franjas.join(', ')})`;
}

/** `raiz` es cómo se llega desde esta página a la raíz de la web; `sitio`, la dirección completa. */
export function pagina(lengua, { sitio, raiz, entrada = false }) {
  const t = LENGUAS[lengua];
  const reloj = new Intl.DateTimeFormat(REGION[lengua], { hour: 'numeric', minute: '2-digit' });
  /** Una hora: `pagina.js` la pasa a 12 o a 24 según el aparato. */
  const hora = (h, m = 0) =>
    `<time datetime="${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}">${reloj.format(new Date(2026, 0, 1, h, m))}</time>`;
  const segundos = (n) => (lengua === 'ja' ? `${n}秒` : `${n} s`);
  const con = (texto, valor) => esc(texto).replace('{hora}', valor);
  const politica = `${POLITICA}#${lengua}`;
  const interruptor = (nombre, si) =>
    `<button class="interruptor" type="button" role="switch" aria-checked="${si}" aria-label="${esc(nombre)}"><i></i></button>`;

  return `<!doctype html>
<html lang="${lengua}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; style-src 'self' 'unsafe-inline'; base-uri 'none'; form-action 'none'">
${entrada ? `<script src="${raiz}entrada.js"></script>\n` : ''}<title>${esc(t.titulo)}</title>
<meta name="description" content="${esc(t.descripcion)}">
<link rel="canonical" href="${sitio}/${lengua}/">
${Object.keys(LENGUAS).map((l) => `<link rel="alternate" hreflang="${l}" href="${sitio}/${l}/">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${sitio}/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="n00n">
<meta property="og:title" content="${esc(t.titulo)}">
<meta property="og:description" content="${esc(t.descripcion)}">
<meta property="og:url" content="${sitio}/${lengua}/">
<meta property="og:image" content="${sitio}/compartir.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#d5e1db">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#1b2622">
<link rel="icon" href="${raiz}icono.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${raiz}icono-180.png">
<link rel="preload" href="${raiz}fuentes/roboto.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${raiz}estilo.css">
<script type="module" src="${raiz}pagina.js"></script>
</head>
<body>
<a class="saltar" href="#contenido">${esc(t.saltar)}</a>
<header class="cabecera"><div class="ancho">
${LOGO}
<details class="lenguas">
<summary aria-label="${esc(t.idioma)}: ${t.nombre}">${t.nombre}</summary>
<ul>
${Object.entries(LENGUAS).map(([l, { nombre }]) => `<li><a href="${raiz}${l}/" lang="${l}" hreflang="${l}"${l === lengua ? ' aria-current="page"' : ''}>${nombre}</a></li>`).join('\n')}
</ul>
</details>
</div></header>
<main id="contenido">
<div class="inicio">
<div class="ancho">
<div class="casillas">
<div class="lema">
<h1>${esc(t.lema).split(/(?<=\.) |(?<=。)/).map((f) => `<span>${f}</span>`).join(' ')}</h1>
<p>${esc(t.entrada)}</p>
<p><strong class="pronto">${esc(t.pronto)}</strong></p>
<p class="menor">${esc(t.requisitos)}</p>
</div>
<div class="relojes" role="img" aria-label="${esc(t.mosaico)}">
${PORTADA.map((d) => `<div class="en-${d}" data-reloj="${d}"></div>`).join('\n')}
</div>
</div>
</div>
</div>

<section class="prueba" aria-labelledby="prueba">
<div class="ancho">
<div class="prueba-texto">
<h2 id="prueba">${esc(t.prueba.titulo)}</h2>
<p>${esc(t.prueba.texto)}</p>
<fieldset class="tamanos">
<legend>${esc(t.prueba.tamano)} <output></output></legend>
${TAMANOS.map(([c, f]) => `<button type="button" data-tamano="${c},${f}">${c} × ${f}</button>`).join('\n')}
</fieldset>
<fieldset class="disenos">
<legend>${esc(t.prueba.diseno)}</legend>
${Object.entries(t.disenos).map(([id, nombre]) => `<label><input type="radio" name="diseno" value="${id}"${id === 'numeros' ? ' checked' : ''}><span>${esc(nombre)}</span></label>`).join('\n')}
</fieldset>
<p class="menor">${esc(t.prueba.nota)}</p>
</div>
<div class="pantalla">
<div class="rejilla">
${'<i></i>'.repeat(25)}
<div class="estirable"><div class="muestra"></div><button class="tirador" type="button" aria-label="${esc(t.prueba.tirador)}" aria-describedby="ayuda"></button></div>
</div>
<p id="ayuda" class="oculto">${esc(t.prueba.ayuda)}</p>
</div>
</div>
</section>

<section class="ancho alarmas" aria-labelledby="alarmas">
<h2 id="alarmas">${esc(t.alarmas.titulo)}</h2>
<p class="entradilla">${con(t.alarmas.texto, hora(8))}</p>
<ol class="fases">
<li>
<p class="cuando">${hora(7)}</p>
<div class="escena" aria-hidden="true"><div class="nota"><span class="nota-icono">${CAMPANA}</span><p><b>${con(t.alarmas.proxima, hora(8))}</b><span>${esc(t.alarmas.ejemplo)}</span></p><span class="cuenta" data-cuenta="60">59:59</span><span class="nota-boton">${esc(t.alarmas.saltar)}</span></div></div>
<h3>${esc(t.alarmas.aviso.titulo)}</h3>
<p>${esc(t.alarmas.aviso.texto)}</p>
</li>
<li>
<p class="cuando">${hora(7, 30)}</p>
<div class="escena" aria-hidden="true"><div class="cerca" data-reloj="esfera" data-son="7:30" data-fase="falta" data-minutos="30" data-color="#ff6f59"></div></div>
<h3>${esc(t.alarmas.falta.titulo)}</h3>
<p>${esc(t.alarmas.falta.texto)}</p>
</li>
<li>
<p class="cuando">${hora(8)}</p>
<div class="escena llena" aria-hidden="true"><i></i><i></i><p>${esc(t.alarmas.ejemplo)}</p><p class="suena-hora">${hora(8)}</p><span>${esc(t.alarmas.posponer)}</span><span class="parar">${esc(t.alarmas.parar)}</span></div>
<h3>${esc(t.alarmas.suena.titulo)}</h3>
<p>${esc(t.alarmas.suena.texto)}</p>
</li>
</ol>
<div class="escalones">
<div>
<h3>${esc(t.escalones.titulo)}</h3>
<p>${esc(t.escalones.texto)}</p>
</div>
<ol>
<li><b>${esc(t.escalones.ve)}</b><span>${segundos(0)}</span></li>
<li><b>${esc(t.escalones.vibra)}</b><span>${segundos(10)}</span></li>
<li><b>${esc(t.escalones.suena)}</b><span>${segundos(20)}</span></li>
</ol>
</div>
<div class="amanecer">
<div>
<h3>${esc(t.amanecer.titulo)}</h3>
<p>${esc(t.amanecer.texto)}</p>
</div>
<div class="cielos" aria-hidden="true">
${[0, 0.25, 0.5, 0.75, 1].map((avance) => `<i style="background:${cielo(avance)}"></i>`).join('')}
<span>${hora(7, 59)}</span><span>${hora(8)}</span>
</div>
</div>
</section>

<section class="ancho ademas" aria-labelledby="ademas">
<h2 id="ademas">${esc(t.ademas.titulo)}</h2>
<ul>
<li>
<div class="escena" aria-hidden="true"><div class="temporizador" data-reloj="n00n" data-fase="falta" data-arena data-minutos="5" data-color="#c3ee4a"></div></div>
<h3>${esc(t.ademas.temporizador.titulo)}</h3>
<p>${esc(t.ademas.temporizador.texto)}</p>
</li>
<li>
<div class="escena" aria-hidden="true"><div class="nota"><span class="nota-icono">${CAMPANA}</span><p><b>${esc(t.ejemplos.recordatorio)}</b><span>${esc(t.ejemplos.cada)}</span></p><span class="cuenta">${hora(16)}</span><span class="nota-boton">${esc(t.ejemplos.hecho)}</span></div></div>
<h3>${esc(t.ademas.recordatorios.titulo)}</h3>
<p>${esc(t.ademas.recordatorios.texto)}</p>
</li>
<li>
<div class="escena"><div class="lista">
<div><i style="background:#ffc933"></i><p><b>${hora(7)}</b><span>${esc(t.ejemplos.trabajo)}</span></p>${interruptor(t.ejemplos.trabajo, true)}</div>
<div><i style="background:#4cc9f0"></i><p><b>${hora(10)}</b><span>${esc(t.ejemplos.finde)}</span></p>${interruptor(t.ejemplos.finde, false)}</div>
</div></div>
<h3>${esc(t.ademas.lista.titulo)}</h3>
<p>${esc(t.ademas.lista.texto)}</p>
</li>
<li>
<div class="escena negra" aria-hidden="true"><div class="salva" data-reloj="aire"></div></div>
<h3>${esc(t.ademas.salva.titulo)}</h3>
<p>${esc(t.ademas.salva.texto)}</p>
</li>
</ul>
</section>

<section class="privacidad" aria-labelledby="privacidad">
<div class="ancho">
<h2 id="privacidad">${esc(t.privacidad.titulo)}</h2>
<p>${esc(t.privacidad.texto)}</p>
<p><a href="${politica}">${esc(t.privacidad.enlace)}</a></p>
</div>
</section>
</main>

<footer class="ancho pie">
<div>
${LOGO}
<p><strong class="pronto">${esc(t.pronto)}</strong></p>
</div>
<nav><a href="${politica}">${esc(t.pie.politica)}</a> <a href="mailto:${CORREO}">${esc(t.pie.contacto)}</a></nav>
<p class="menor">${esc(t.pie.sanitario)}</p>
<p class="menor">${esc(t.pie.marcas)}</p>
</footer>
</body>
</html>
`;
}

/** La de «no está». No se sabe el idioma, así que no dice nada que haya que traducir. */
export const noEsta = (sitio) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>404 · n00n</title>
<link rel="icon" href="${sitio}/icono.svg" type="image/svg+xml">
<link rel="stylesheet" href="${sitio}/estilo.css">
</head>
<body class="no-esta">
<a href="${sitio}/">${LOGO}</a>
<h1>404</h1>
</body>
</html>
`;
