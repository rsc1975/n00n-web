/**
 * Qué cabe en un widget y a qué tamaño. Es la misma cuenta que hace la app (`WidgetLayout.java`, y `choose` en
 * `WidgetRenderer.java`), con las mismas proporciones: se prueba a poner la hora con todo lo demás, debajo o al
 * lado, y se quitan cosas hasta que la hora queda grande. Si allí cambia, se cambia aquí.
 *
 * Un píxel de la web hace de un dp del móvil.
 */

/** Alto de una línea de datos respecto a su letra. En una casilla, sin aire: ahí cada píxel es hora. */
const LINEA = 1.4;
const APRETADA = 1.2;
/** Lo que se estrecha en una casilla el texto de abajo, que ahí las esquinas ya redondean. */
const SUBIDO = 0.94;
/** Lo que mide de ancho la campana, y con el hueco que la separa de su hora, por cada píxel de letra. */
export const CAMPANA = 1.1;
export const CON_CAMPANA = 1.45;

const acotar = (v, min, max) => Math.min(Math.max(v, min), max);

export const margen = (ancho, alto) => acotar(Math.min(ancho, alto) * 0.09, 5, 18);

/** Lo que no llega a esto es de una casilla: lleva la hora y una campana, y nada más. */
export const esCasilla = (ancho, alto) => ancho < 110 && alto < 140;

/**
 * `hora(ancho, alto)` dice lo más grande que se puede poner ahí: `{ talla, cifra, lineas }`.
 * `datos` va por orden de importancia: lo último es lo primero que se quita. De cada uno, `ancho` es lo que mide
 * por cada píxel de letra, y `que`, si es la fecha, la alarma o solo la campana. En una `casilla`, todo más apretado.
 */
export function repartir(ancho, alto, hora, datos, casilla = false) {
  const sola = hora(ancho, alto);
  for (let n = datos.length; n > 0; n--) {
    const con = junto(ancho, alto, hora, datos.slice(0, n), casilla);
    if (!con) continue;
    // La hora manda: solo cede sitio si sigue siendo lo que más se ve.
    const { cifra } = con.hora;
    const grande =
      cifra < 14 ? cifra >= sola.cifra * 0.95 : cifra >= sola.cifra * 0.62 || cifra >= 44;
    if (grande) return con;
  }
  return { hora: sola, alLado: false, datos: [], letra: 0, linea: 0, hueco: 0, pie: 0 };
}

function junto(ancho, alto, hora, datos, casilla) {
  // Una campana se reconoce más pequeña que una letra.
  const campana = datos.length === 1 && datos[0].que === 'campana';
  const minima = campana ? 8 : casilla ? 10 : 11;
  const ideal = campana
    ? acotar(Math.min(ancho, alto) * 0.24, 10, 12)
    : acotar(Math.min(alto, ancho * 0.8) * 0.105, 12, 22);
  const linea = casilla ? APRETADA : LINEA;
  // En una casilla, abajo ya redondea: un texto que la ocupe a lo ancho sube un poco. La campana va en el centro.
  const subido = casilla && datos.at(-1).que !== 'campana';
  const masAncho = Math.max(...datos.map((d) => d.ancho));
  let mejor = null;

  let debajo = Math.min(ideal, ancho / masAncho);
  if (subido) debajo = Math.max(debajo * SUBIDO, Math.min(debajo, minima));
  if (debajo >= minima) {
    const hueco = debajo * (casilla ? 0.3 : 0.5);
    const pie = subido ? debajo * 0.45 : 0;
    const queda = alto - datos.length * debajo * linea - hueco - pie;
    if (queda > 0) mejor = { hora: hora(ancho, queda), alLado: false, datos, letra: debajo, linea: debajo * linea, hueco, pie };
  }
  // Al lado: aprovecha los huecos anchos y bajos.
  const lado = campana ? ideal : Math.min(Math.max(ideal, alto * 0.16), 22);
  const hueco = lado * (casilla ? 0.3 : 1.1);
  const queda = ancho - masAncho * lado - hueco;
  if (queda > 0 && datos.length * lado * linea <= alto) {
    const cabe = hora(queda, alto);
    // En una casilla, a un lado descentra la hora: solo si debajo no hay manera.
    if (!mejor || cabe.cifra > mejor.hora.cifra * (casilla ? 1.3 : 1.1)) {
      mejor = { hora: cabe, alLado: true, datos, letra: lado, linea: lado * linea, hueco, pie: 0 };
    }
  }
  return mejor;
}

/**
 * De la fecha más larga a ninguna, hasta que quepa junto a la alarma. Se acorta también si con eso la hora gana mucho.
 *
 * `fechas` va de la más larga a la más corta. `alarmas`, de contarla entera a contarla con menos, por si no cabe. Con
 * `urge`, si solo cabe una cosa es la alarma.
 */
export function elegir(ancho, alto, hora, { fechas = [], alarmas = [], urge = false, casilla = false }) {
  let mejor = null;
  for (const alarma of alarmas.length ? alarmas : [null]) {
    if (mejor?.datos.some((d) => d.que !== 'fecha')) break;
    for (const fecha of [...fechas, null]) {
      const datos = [fecha, alarma].filter(Boolean);
      const prueba = repartir(ancho, alto, hora, urge ? datos.reverse() : datos, casilla);
      if (!mejor || prueba.datos.length > mejor.datos.length ||
        (prueba.datos.length === mejor.datos.length && prueba.hora.cifra > mejor.hora.cifra * 1.3)) mejor = prueba;
    }
  }
  return mejor;
}

/**
 * Lo mismo, con un reloj en cifras que puede llevar «a. m.» detrás: `conMitad` y `sinMitad` son las dos maneras de medirlo.
 *
 * En dos líneas no se ve. Sin guardarle sitio puede caber más, y la hora ir en una línea. Esto último, solo si el hueco es
 * para una: así el reloj no cambia de forma según la alarma.
 */
export function elegirCifras(ancho, alto, conMitad, sinMitad, que) {
  const una = elegir(ancho, alto, conMitad, que);
  if (una.hora.lineas === 1) return { ...una, mitad: true };
  const otra = elegir(ancho, alto, sinMitad, que);
  const mas = otra.datos.length - una.datos.length;
  const cambia = mas > 0 || (mas === 0 && sinMitad(ancho, alto).lineas === 1);
  return cambia ? { ...otra, mitad: false } : { ...una, mitad: true };
}

/** La esfera ocupa todo el hueco que le dejen. */
export const esfera = (ancho, alto) => {
  const talla = Math.min(ancho, alto);
  return { talla, cifra: talla, lineas: 1 };
};

/** Entre las horas y los minutos cuando van en dos líneas, respecto al alto de una cifra. */
export const ENTRE = 0.2;

/** Las cifras, en una línea o en dos. `m` es lo que mide cada cosa por píxel de letra. */
export const cifras = (m, lineas, segundos) => (ancho, alto) => {
  const una = Math.min(ancho / m.unaLinea, alto / m.cifra);
  const dos = Math.min(ancho / m.dosLineas, alto / (m.cifra * (2 + ENTRE)));
  // Partirla cuesta leerla: solo si así se ve bastante más grande.
  const partida = lineas === 'dos' || (lineas !== 'una' && !segundos && dos > una * 1.3);
  return partida
    ? { talla: dos, cifra: dos * m.cifra, lineas: 2 }
    : { talla: una, cifra: una * m.cifra, lineas: 1 };
};
