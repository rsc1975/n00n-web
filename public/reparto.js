/**
 * Qué cabe en un widget y a qué tamaño. Es la misma cuenta que hace la app (`WidgetLayout.java`), con las
 * mismas proporciones: se prueba a poner la hora con todo lo demás, debajo o al lado, y se quitan cosas hasta
 * que la hora queda grande. Si allí cambia, se cambia aquí.
 *
 * Un píxel de la web hace de un dp del móvil.
 */
export const LINEA = 1.4;

const acotar = (v, min, max) => Math.min(Math.max(v, min), max);

export const margen = (ancho, alto) => acotar(Math.min(ancho, alto) * 0.09, 5, 18);

/**
 * `hora(ancho, alto)` dice lo más grande que se puede poner ahí: `{ talla, cifra, lineas }`.
 * `datos` va por orden de importancia: lo último es lo primero que se quita. De cada uno, `ancho` es lo que mide
 * por cada píxel de letra.
 */
export function repartir(ancho, alto, hora, datos) {
  const sola = hora(ancho, alto);
  for (let n = datos.length; n > 0; n--) {
    const con = junto(ancho, alto, hora, datos.slice(0, n));
    if (!con) continue;
    // La hora manda: solo cede sitio si sigue siendo lo que más se ve.
    const { cifra } = con.hora;
    const grande =
      cifra < 14 ? cifra >= sola.cifra * 0.95 : cifra >= sola.cifra * 0.62 || cifra >= 44;
    if (grande) return con;
  }
  return { hora: sola, alLado: false, datos: [], letra: 0, hueco: 0 };
}

function junto(ancho, alto, hora, datos) {
  const ideal = acotar(Math.min(alto, ancho * 0.8) * 0.105, 12, 22);
  const masAncho = Math.max(...datos.map((d) => d.ancho));
  let mejor = null;

  const debajo = Math.min(ideal, ancho / masAncho);
  if (debajo >= 11) {
    const hueco = debajo * 0.5;
    const queda = alto - datos.length * debajo * LINEA - hueco;
    if (queda > 0) mejor = { hora: hora(ancho, queda), alLado: false, datos, letra: debajo, hueco };
  }
  // Al lado: aprovecha los huecos anchos y bajos.
  const lado = Math.min(Math.max(ideal, alto * 0.16), 22);
  const hueco = lado * 1.1;
  const queda = ancho - masAncho * lado - hueco;
  if (queda > 0 && datos.length * lado * LINEA <= alto) {
    const cabe = hora(queda, alto);
    if (!mejor || cabe.cifra > mejor.hora.cifra * 1.1) {
      mejor = { hora: cabe, alLado: true, datos, letra: lado, hueco };
    }
  }
  return mejor;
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
