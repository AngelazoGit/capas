// Piezas comunes del SEO de las páginas de RecoverAnything (las usan
// make_guias_recoveranything.js y legal_recoveranything.js).
const BASE = 'https://capas.dev';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Fuentes alojadas en el propio capas.dev (docs/fonts/, ver docs/tools/fuentes_locales.js).
// Antes se cargaban de Google Fonts, lo que enviaba la IP de cada visitante a Google
// (RGPD: transferencia sin necesidad). No se debe volver a enlazar ningún CDN de fuentes.
const FONTS_URL = '/fonts/fonts.css';
const FONTS_TAGS = '<link rel="preload" href="/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="stylesheet" href="' + FONTS_URL + '">';

// Rutas públicas fijas (indexables) de RecoverAnything: [ruta en inglés, ruta en español, lastmod]
const FECHA = '2026-12-26';
const PAGINAS_FIJAS = [
  ['/recoveranything/', '/es/recoveranything/', FECHA],
  ['/recoveranything/pro/', '/es/recoveranything/pro/', FECHA],
];
module.exports = { BASE, esc, FONTS_URL, FONTS_TAGS, PAGINAS_FIJAS, FECHA };
