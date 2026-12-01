// Piezas comunes del SEO de las páginas de RecoverAnything (las usan
// make_guias_recoveranything.js y legal_recoveranything.js).
const BASE = 'https://capas.dev';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// La hoja de Google Fonts no debe bloquear el pintado: se carga con media="print" y
// pasa a "all" al terminar (con <noscript> de respaldo). Con font-display=swap el
// texto se ve ya con la fuente del sistema.
const FONTS_URL = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600&display=swap';
const FONTS_TAGS = '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
  '<link rel="stylesheet" href="' + FONTS_URL + '" media="print" onload="this.media=\'all\'">\n' +
  '<noscript><link rel="stylesheet" href="' + FONTS_URL + '"></noscript>';

// Rutas públicas fijas (indexables) de RecoverAnything: [ruta en inglés, ruta en español, lastmod]
const FECHA = '2026-12-01';
const PAGINAS_FIJAS = [
  ['/recoveranything/', '/es/recoveranything/', FECHA],
  ['/recoveranything/pro/', '/es/recoveranything/pro/', FECHA],
];
module.exports = { BASE, esc, FONTS_URL, FONTS_TAGS, PAGINAS_FIJAS, FECHA };
