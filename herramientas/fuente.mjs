// Recorta la Roboto variable a lo que usa la web y la deja en WOFF2. De 2,3 MB a unos 100 KB.
//
//   node herramientas/fuente.mjs /ruta/a/Roboto.ttf
//
// Solo hace falta si se añade un idioma con letras que no están en CARACTERES. Los dibujos que sobran se
// vacían sin cambiarles el número: así siguen valiendo las tablas que hablan de ellos, como la que ajusta el
// espacio entre letras. También se quita la cursiva, que aquí no se usa.
import { readFileSync, writeFileSync } from 'node:fs';
import { brotliCompressSync, constants } from 'node:zlib';

const rango = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const CARACTERES = [...new Set([
  ...rango(0x20, 0x7e), ...rango(0xa0, 0xff),
  ...[...'ŒœŸẞ–—‘’‚“”„…•‹›€™−\u2009\u200a\u202f'].map((c) => c.codePointAt(0)),
])].sort((a, b) => a - b);

const origen = readFileSync(process.argv[2]);
const tablas = new Map();
for (let i = 0; i < origen.readUInt16BE(4); i++) {
  const o = 12 + i * 16;
  const desde = origen.readUInt32BE(o + 8);
  tablas.set(origen.toString('latin1', o, o + 4), Buffer.from(origen.subarray(desde, desde + origen.readUInt32BE(o + 12))));
}
const u16 = (...v) => { const b = Buffer.alloc(v.length * 2); v.forEach((x, i) => b.writeUInt16BE(x & 0xffff, i * 2)); return b; };
const u32 = (...v) => { const b = Buffer.alloc(v.length * 4); v.forEach((x, i) => b.writeUInt32BE(x >>> 0, i * 4)); return b; };

// ─── Qué dibujo es cada letra ────────────────────────────────────────────────
function leerCmap(t) {
  const mapa = new Map();
  for (let i = 0; i < t.readUInt16BE(2); i++) {
    const o = t.readUInt32BE(4 + i * 8 + 4);
    const formato = t.readUInt16BE(o);
    if (formato === 12) {
      for (let g = 0; g < t.readUInt32BE(o + 12); g++) {
        const [a, b, gid] = [0, 4, 8].map((d) => t.readUInt32BE(o + 16 + g * 12 + d));
        for (let c = a; c <= b; c++) mapa.set(c, gid + c - a);
      }
    } else if (formato === 4) {
      const n = t.readUInt16BE(o + 6) / 2;
      for (let s = 0; s < n; s++) {
        const fin = t.readUInt16BE(o + 14 + s * 2);
        const ini = t.readUInt16BE(o + 16 + n * 2 + s * 2);
        const delta = t.readUInt16BE(o + 16 + n * 4 + s * 2);
        const donde = o + 16 + n * 6 + s * 2;
        const salto = t.readUInt16BE(donde);
        for (let c = ini; c <= fin && c !== 0xffff; c++) {
          let gid = salto ? t.readUInt16BE(donde + salto + (c - ini) * 2) : c;
          if (gid || !salto) gid = (gid + delta) & 0xffff;
          if (gid) mapa.set(c, gid);
        }
      }
    }
  }
  return mapa;
}
const cmap = leerCmap(tablas.get('cmap'));
const letras = CARACTERES.filter((c) => cmap.has(c));
const faltan = CARACTERES.filter((c) => !cmap.has(c)).map((c) => 'U+' + c.toString(16));

// ─── Los dibujos ─────────────────────────────────────────────────────────────
const total = tablas.get('maxp').readUInt16BE(4);
const largo = tablas.get('head').readInt16BE(50) === 1;
const loca = tablas.get('loca');
const glyf = tablas.get('glyf');
const pos = (g) => (largo ? loca.readUInt32BE(g * 4) : loca.readUInt16BE(g * 2) * 2);
const dibujo = (g) => glyf.subarray(pos(g), pos(g + 1));

const usados = new Set([0, ...letras.map((c) => cmap.get(c))]);
for (const g of usados) {
  // Las letras con tilde se componen de otros dibujos, que también hacen falta.
  const d = dibujo(g);
  if (!d.length || d.readInt16BE(0) >= 0) continue;
  let o = 10;
  for (let flags = 0x20; flags & 0x20; ) {
    flags = d.readUInt16BE(o);
    usados.add(d.readUInt16BE(o + 2));
    o += 4 + (flags & 1 ? 4 : 2) + (flags & 8 ? 2 : flags & 0x40 ? 4 : flags & 0x80 ? 8 : 0);
  }
}
const juntar = (trozos, alinear) => {
  const donde = [0];
  const partes = [];
  let n = 0;
  for (const t of trozos) {
    partes.push(t);
    n += t.length;
    if (n % alinear) { const r = Buffer.alloc(alinear - (n % alinear)); partes.push(r); n += r.length; }
    donde.push(n);
  }
  return [Buffer.concat(partes), donde];
};
const nada = Buffer.alloc(0);
const cada = (f) => Array.from({ length: total }, (_, g) => (usados.has(g) ? f(g) : nada));
const [glyfNuevo, donde] = juntar(cada(dibujo), 4);
tablas.set('glyf', glyfNuevo);
tablas.set('loca', u32(...donde));
tablas.get('head').writeInt16BE(1, 50);

// ─── Cómo cambian con el grosor y el ancho ───────────────────────────────────
const gvar = tablas.get('gvar');
const ejes = gvar.readUInt16BE(4);
const compartidas = gvar.readUInt32BE(8);
const datos = gvar.readUInt32BE(16);
const CURSIVA = 2; // el tercer eje: wght, wdth, ital
function puntos(b, o) {
  let n = b[o++];
  if (!n) return o;
  if (n & 0x80) n = ((n & 0x7f) << 8) | b[o++];
  while (n > 0) { const c = b[o++]; const k = (c & 0x7f) + 1; o += c & 0x80 ? k * 2 : k; n -= k; }
  return o;
}
function variaciones(g) {
  const lee = (i) => (gvar.readUInt16BE(14) & 1 ? gvar.readUInt32BE(20 + i * 4) : gvar.readUInt16BE(20 + i * 2) * 2);
  const b = gvar.subarray(datos + lee(g), datos + lee(g + 1));
  if (!b.length) return nada;
  const cuenta = b.readUInt16BE(0);
  let h = 4;
  let d = b.readUInt16BE(2);
  const comun = cuenta & 0x8000 ? b.subarray(d, (d = puntos(b, d))) : nada;
  const cabeceras = [];
  const cuerpos = [];
  for (let i = 0; i < (cuenta & 0xfff); i++) {
    const inicio = h;
    const mide = b.readUInt16BE(h);
    const indice = b.readUInt16BE(h + 2);
    h += 4;
    let cima = compartidas + (indice & 0xfff) * ejes * 2;
    let de = gvar;
    if (indice & 0x8000) { cima = h; de = b; h += ejes * 2; }
    if (indice & 0x4000) h += ejes * 4;
    if (de.readInt16BE(cima + CURSIVA * 2) === 0) { cabeceras.push(b.subarray(inicio, h)); cuerpos.push(b.subarray(d, d + mide)); }
    d += mide;
  }
  if (!cabeceras.length) return nada;
  const cab = Buffer.concat(cabeceras);
  return Buffer.concat([u16((cuenta & 0x8000) | cabeceras.length, 4 + cab.length), cab, comun, ...cuerpos]);
}
const [cuerpo, saltos] = juntar(cada(variaciones), 4);
const tuplas = gvar.subarray(compartidas, compartidas + gvar.readUInt16BE(6) * ejes * 2);
const cabeza = 20 + saltos.length * 4;
tablas.set('gvar', Buffer.concat([
  u16(1, 0, ejes, gvar.readUInt16BE(6)), u32(cabeza), u16(total, 1), u32(cabeza + tuplas.length), u32(...saltos), tuplas, cuerpo,
]));

// ─── La lista de letras, en formato 4 ────────────────────────────────────────
const tramos = [];
for (const c of letras) {
  const g = cmap.get(c);
  const t = tramos.at(-1);
  if (t && c === t.fin + 1 && g === t.gid + (c - t.ini)) t.fin = c;
  else tramos.push({ ini: c, fin: c, gid: g });
}
tramos.push({ ini: 0xffff, fin: 0xffff, gid: 0x10000 });
const n = tramos.length;
const pot = Math.floor(Math.log2(n));
tablas.set('cmap', Buffer.concat([
  u16(0, 1, 3, 1), u32(12),
  u16(4, 16 + n * 8, 0, n * 2, 2 ** (pot + 1), pot, n * 2 - 2 ** (pot + 1)),
  u16(...tramos.map((t) => t.fin)), u16(0),
  u16(...tramos.map((t) => t.ini)), u16(...tramos.map((t) => t.gid - t.ini)), u16(...tramos.map(() => 0)),
]));
tablas.delete('GSUB'); // versalitas, fracciones y demás

// ─── WOFF2 ───────────────────────────────────────────────────────────────────
const CONOCIDAS = ('cmap,head,hhea,hmtx,maxp,name,OS/2,post,cvt ,fpgm,glyf,loca,prep,CFF ,VORG,EBDT,EBLC,gasp,hdmx,kern,LTSH,PCLT,' +
  'VDMX,vhea,vmtx,BASE,GDEF,GPOS,GSUB,EBSC,JSTF,MATH,CBDT,CBLC,COLR,CPAL,SVG ,sbix,acnt,avar,bdat,bloc,bsln,cvar,fdsc,feat,fmtx,' +
  'fvar,gvar').split(',');
const base128 = (v) => { const r = [v & 0x7f]; while ((v = Math.floor(v / 128))) r.unshift((v & 0x7f) | 0x80); return Buffer.from(r); };
const head = tablas.get('head');
head.writeUInt16BE(head.readUInt16BE(16) | 0x800, 16);
// `loca` tiene que ir justo detrás de `glyf`: si no, el navegador la rechaza.
const orden = [...tablas.keys()].filter((t) => t !== 'loca').sort();
orden.splice(orden.indexOf('glyf') + 1, 0, 'loca');
const indice = [];
for (const nombre of orden) {
  const i = CONOCIDAS.indexOf(nombre);
  const tal = nombre === 'glyf' || nombre === 'loca' ? 0xc0 : 0; // sin transformar
  indice.push(Buffer.from([tal | (i < 0 ? 63 : i)]), i < 0 ? Buffer.from(nombre, 'latin1') : nada, base128(tablas.get(nombre).length));
}
const crudo = Buffer.concat(orden.map((t) => tablas.get(t)));
const comprimido = brotliCompressSync(crudo, {
  params: {
    [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_FONT,
    [constants.BROTLI_PARAM_QUALITY]: 11,
    [constants.BROTLI_PARAM_LGWIN]: 22,
    [constants.BROTLI_PARAM_SIZE_HINT]: crudo.length,
  },
});
const directorio = Buffer.concat(indice);
const relleno = Buffer.alloc((4 - ((48 + directorio.length + comprimido.length) % 4)) % 4);
const mide = 48 + directorio.length + comprimido.length + relleno.length;
const suelto = 12 + 16 * orden.length + orden.reduce((s, t) => s + Math.ceil(tablas.get(t).length / 4) * 4, 0);
const salida = new URL('../public/fuentes/roboto.woff2', import.meta.url);
writeFileSync(salida, Buffer.concat([
  Buffer.from('wOF2'), u32(0x00010000, mide), u16(orden.length, 0), u32(suelto, comprimido.length), u16(1, 0), u32(0, 0, 0, 0, 0),
  directorio, comprimido, relleno,
]));
console.log(`${letras.length} letras, ${usados.size} dibujos, ${Math.round(mide / 1024)} KB`, faltan.length ? `Sin dibujo: ${faltan}` : '');
