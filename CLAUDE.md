# n00n, la web

La web de n00n. Sin dependencias ni compilador: Node monta el HTML y lo demás se sirve tal cual. Lee el
[`README.md`](README.md) antes de tocar nada.

- Este repo es **público**. Aquí no va nada de la app que no esté publicado, ni datos de nadie. Los commits, con
  `r@dvlpr.tech`.
- Comentarios y documentación, en español. **Un texto nuevo va en todos los idiomas** de `src/textos/`, con las palabras
  que usa la app en cada uno. Se traduce por el sitio donde sale y no palabra por palabra.
- Se escribe **n00n**, en minúsculas y con ceros.
- **Solo se cuenta lo que lleva la última versión publicada** de la app, no lo que está en desarrollo.
- La página no carga nada de fuera, ni cookies ni analítica: lo dice ella misma, y la política de seguridad de su
  cabecera lo impide.
- **El dibujo del widget sale de la app**, y si allí cambia, aquí también: `public/reparto.js`, de `WidgetLayout.java`;
  `public/reloj.js`, de `WidgetRenderer.java`, `TimeText.java` y `Dial.java`; `public/horas.js`, de `Language.java`;
  `public/disenos.js`, de `designs.ts`; y los colores del amanecer, en `src/pagina.mjs`, de `Sky.java`.
- **Nada de medicinas en los ejemplos**, igual que en la app y en su ficha: Google la contaría como app médica. Lo mira una
  prueba, y solo se libra el aviso del pie.
- La lima, `#c3ee4a`, solo rellena, con `#1b2400` encima. Sobre claro no se lee.
- Tras cambiar algo que se ve, míralo en claro y en oscuro, en un móvil, en alemán, que es el que más ocupa, y en
  japonés, que lleva otra letra y a 12 horas pone delante la mitad del día («午後0:30»).
- La política de privacidad no está aquí, sino en https://dvlpr.tech/n00n/privacy/, que es la que enlaza la app.
