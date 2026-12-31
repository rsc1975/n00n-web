/**
 * Cómo se escribe la hora, igual que en la app (`Language.java`).
 *
 * A 12 o a 24 horas, y a 24 con un cero delante o sin él, lo dice el aparato de quien mira: «7:30» en España y en Japón, y
 * «07:30» en casi todos los demás. El «a. m.» y dónde va, el idioma de la página.
 */
export function escribir(lengua, aparato) {
  const doce = new Intl.DateTimeFormat(aparato, { hour: 'numeric' }).resolvedOptions().hour12;
  const lasSiete = new Intl.DateTimeFormat(aparato, { timeStyle: 'short' }).formatToParts(new Date(2026, 0, 1, 7, 30));
  const conCero = !doce && lasSiete.find((p) => p.type === 'hour').value.length === 2;

  const meridiano = new Intl.DateTimeFormat(lengua, { hour: 'numeric', hour12: true });
  const mitad = (h) => meridiano.formatToParts(new Date(2026, 0, 1, h)).find((p) => p.type === 'dayPeriod')?.value ?? '';
  /** En japonés va delante, y las doce son las cero: «午後0:30». */
  const mitadDelante = meridiano.formatToParts(new Date(2026, 0, 1, 7))[0].type === 'dayPeriod';

  const cifras = (h) => (doce ? String(h % 12 || (mitadDelante ? 0 : 12)) : String(h).padStart(conCero ? 2 : 1, '0'));
  /** Sin la mitad del día, que ya la dice un dibujo. */
  const corta = (h, m) => `${cifras(h)}:${String(m).padStart(2, '0')}`;
  const hora = (h, m) => {
    if (!doce) return corta(h, m);
    return mitadDelante ? `${mitad(h)}${corta(h, m)}` : `${corta(h, m)}\u202f${mitad(h)}`;
  };
  return { doce, cifras, corta, hora, mitad, mitadDelante };
}
