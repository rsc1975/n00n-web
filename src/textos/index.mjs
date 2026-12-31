import es from './es.mjs';
import en from './en.mjs';
import pt from './pt.mjs';
import de from './de.mjs';
import fr from './fr.mjs';
import it from './it.mjs';
import ja from './ja.mjs';

/** Los de la app. El inglés es el que sale a quien no tiene ninguno de estos. */
export const LENGUAS = { es, en, pt, de, fr, it, ja };
/** Cómo se escribe la hora mientras el navegador no diga otra cosa. */
export const REGION = { es: 'es-ES', en: 'en-US', pt: 'pt-BR', de: 'de-DE', fr: 'fr-FR', it: 'it-IT', ja: 'ja-JP' };
