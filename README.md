# n00n, la web

<img src="public/icono.svg" width="96" alt="El icono: un reloj a las 22:10 con un aviso en la esquina">

La web de n00n, un widget de reloj para Android con alarmas que se ven. La app está en otro repo.

Está en español, inglés, portugués, alemán, francés e italiano. Los relojes no son capturas: van en hora, en el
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
| `src/textos/` | Los textos, un fichero por idioma. Un texto nuevo va en los seis |
| `src/pagina.mjs` | La página |
| `public/estilo.css` | El estilo |
| `public/reparto.js` | Qué cabe en un widget y a qué tamaño. Es `WidgetLayout.java` de la app |
| `public/disenos.js` | Los doce diseños y sus colores. Salen de `designs.ts` de la app |
| `public/reloj.js` | Dibuja el widget |
| `public/pagina.js` | Lo que se mueve en la página: el que se estira, las cuentas atrás y los interruptores |
| `construir.mjs` | Monta todo en `dist/` |
| `herramientas/` | Lo que hace la letra recortada y las imágenes. Solo se usa si cambian |

## Publicar

Lo que llega a `main` se publica solo en GitHub Pages, si pasa las pruebas
([`publicar.yml`](.github/workflows/publicar.yml)).

### Pasarla a n00n.dvlpr.tech

Mientras no tenga dominio propio sale en https://dvlpr.tech/n00n-web/. Para cambiarla, en este orden, que al revés
deja de verse:

1. En el DNS de `dvlpr.tech`, un registro `CNAME` con nombre `n00n` y destino `rsc1975.github.io`. En Cloudflare,
   **solo DNS**, con la nube en gris: si no, GitHub no puede sacar el certificado.
2. Decírselo a GitHub:

   ```bash
   gh api -X PUT repos/rsc1975/n00n-web/pages -f cname=n00n.dvlpr.tech
   ```

3. Volver a publicar, para que los enlaces completos lleven la dirección nueva:

   ```bash
   gh workflow run publicar.yml -R rsc1975/n00n-web
   ```

4. Cuando esté el certificado, que puede tardar un rato, obligar a entrar por HTTPS:

   ```bash
   gh api -X PUT repos/rsc1975/n00n-web/pages -F https_enforced=true
   ```

## Cuando esté en Google Play

Cambiar «Próximamente en Google Play» (`pronto`, en los seis idiomas) por el enlace a la ficha, en los dos sitios de
`src/pagina.mjs` donde sale.

## La letra

Roboto, recortada a lo que usa la web, con [licencia OFL](public/fuentes/OFL.txt).
