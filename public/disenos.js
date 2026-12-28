/** Los doce diseños de la app y sus colores. Salen de `client/src/core/designs.ts`: si allí cambian, aquí también. */
const n00n = {
  claro: { fondo: '#f2f6f4', texto: '#0f1513', detalle: '#0f1513' },
  oscuro: { fondo: '#0f1513', texto: '#f2f7f4', detalle: '#c3ee4a' },
};
const temp3st = {
  claro: { fondo: '#f3f5f9', texto: '#10141c', detalle: '#8a6100' },
  oscuro: { fondo: '#10141c', texto: '#e3e8f1', detalle: '#ffc933' },
};
const tvesday = {
  claro: { fondo: '#f4f4f5', texto: '#121212', detalle: '#e50914' },
  oscuro: { fondo: '#121212', texto: '#ffffff', detalle: '#ff3b45' },
};
/** En el móvil salen del fondo de pantalla. Aquí, del verde que hace de fondo. */
const pantalla = {
  claro: { fondo: '#e0f2e6', texto: '#171d1a', detalle: '#2c6a4c' },
  oscuro: { fondo: '#171d1a', texto: '#eef2ee', detalle: '#96d5b0' },
};
const fijo = (fondo, texto, detalle) => {
  const c = { fondo, texto, detalle };
  return { claro: c, oscuro: c };
};

const BASE = {
  agujas: false,
  lineas: 'auto',
  letra: 'normal',
  marcas: 'rayas',
  segundos: false,
  fecha: 'corta',
  redonda: false,
  opacidad: 1,
  colores: n00n,
};

export const DISENOS = {
  n00n: {},
  esfera: { agujas: true },
  rayo: { letra: 'estrecha', lineas: 'dos', colores: temp3st },
  martes: { agujas: true, marcas: 'aro', segundos: true, redonda: true, colores: tvesday },
  fondo: { letra: 'ancha', colores: pantalla },
  papel: { letra: 'remates', fecha: 'larga', colores: fijo('#f6f0e4', '#231d14', '#c2410c') },
  numeros: { agujas: true, marcas: 'numeros', colores: fijo('#1d3fd1', '#ffffff', '#ffd84d') },
  aire: { letra: 'fina', opacidad: 0, colores: fijo('#000000', '#ffffff', '#ffffff') },
  lumbre: { letra: 'gruesa', lineas: 'dos', fecha: 'no', colores: fijo('#c3ee4a', '#1b2400', '#4d6800') },
  consola: { letra: 'consola', segundos: true },
  puntos: { agujas: true, marcas: 'puntos', redonda: true, colores: fijo('#d9ccff', '#241547', '#6b2fe0') },
  carta: { letra: 'manuscrita', colores: fijo('#1f3a2d', '#f1ead6', '#f0a83c') },
};
for (const id in DISENOS) DISENOS[id] = { ...BASE, ...DISENOS[id] };
