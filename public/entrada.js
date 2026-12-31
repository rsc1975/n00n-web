// En la raíz: manda a la página en el idioma del navegador o, si no lo tenemos, a la inglesa. Sin JavaScript se
// queda la inglesa, que es la que hay aquí.
const lenguas = ['es', 'en', 'pt', 'de', 'fr', 'it', 'ja'];
const suya = navigator.languages.map((l) => l.slice(0, 2).toLowerCase()).find((l) => lenguas.includes(l));
location.replace(`${suya ?? 'en'}/${location.hash}`);
