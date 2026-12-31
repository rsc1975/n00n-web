# n00n, la web

<img src="public/icono.svg" width="96" alt="El icono: un reloj a las 22:10 con un aviso en la esquina">

La web de n00n, un widget de reloj para Android con alarmas que se ven. La app está en otro repo.

Está en español, inglés, portugués, alemán, francés, italiano y japonés. Los relojes no son capturas: van en hora, en el
idioma de la página, y se recolocan al estirarlos con la misma cuenta que en el móvil.

## Verla mientras se cambia

Hace falta Node.js 24. No hay dependencias que instalar.

```bash
npm run dev
```

Se abre en `http://localhost:4173` y se vuelve a montar en cada visita. Las pruebas:

```bash
npm test
```

## Dónde está cada cosa

| | Qué hay |
|---|---|
| `src/textos/` | Los textos, un fichero por idioma. Un texto nuevo va en todos |
| `src/pagina.mjs` | La página |
| `public/estilo.css` | El estilo |
| `public/reparto.js` | Qué cabe en un widget y a qué tamaño. Es `WidgetLayout.java` de la app, y `choose` de `WidgetRenderer.java` |
| `public/horas.js` | Cómo se escribe la hora en cada sitio. Es `Language.java` de la app |
| `public/disenos.js` | Los doce diseños y sus colores. Salen de `designs.ts` de la app |
| `public/reloj.js` | Dibuja el widget |
| `public/pagina.js` | Lo que se mueve en la página: el que se estira, las cuentas atrás y los interruptores |
| `construir.mjs` | Monta todo en `dist/` |
| `herramientas/` | Lo que hace la letra recortada y las imágenes. Solo se usa si cambian |

## Publicar

Lo que llega a `main` se publica solo en GitHub Pages, si pasa las pruebas
([`publicar.yml`](.github/workflows/publicar.yml)).

### La dirección

Está en **https://n00n.dvlpr.tech** desde el 31 de diciembre de 2026. La de antes, https://dvlpr.tech/n00n-web/, lleva a
esta. El dominio está puesto en GitHub Pages, y de ahí lo saca `publicar.yml` para los enlaces completos.

En el DNS de `dvlpr.tech` es un registro `CNAME` con nombre `n00n` y destino `rsc1975.github.io`. En Cloudflare, **solo
DNS**, con la nube en gris: si no, GitHub no puede sacar ni renovar el certificado.

## Cuando esté en Google Play

Cambiar «Próximamente en Google Play» (`pronto`, en todos los idiomas) por el enlace a la ficha, en los dos sitios de
`src/pagina.mjs` donde sale.

## La letra

Roboto, recortada a lo que usa la web, con [licencia OFL](public/fuentes/OFL.txt). No lleva japonés, que pesaría varios
megas: lo pone la letra del aparato, y las cifras siguen siendo las de Roboto.
