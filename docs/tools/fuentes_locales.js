#!/usr/bin/env node
// Genera docs/fonts/ (fuentes alojadas en capas.dev en lugar de Google Fonts).
// Las páginas no deben cargar fuentes de terceros: Google recibiría la IP de cada
// visitante (RGPD; en Alemania se ha sancionado incrustar Google Fonts en remoto).
//
// Uso (desde la raíz del repositorio):
//   mkdir /tmp/fuentes && cd /tmp/fuentes && npm pack @fontsource-variable/inter \
//     @fontsource/ibm-plex-mono @fontsource/ibm-plex-sans @fontsource/zilla-slab && \
//     for f in *.tgz; do mkdir -p "${f%.tgz}" && tar -xzf "$f" -C "${f%.tgz}"; done
//   node docs/tools/fuentes_locales.js /tmp/fuentes docs/fonts
// Copia solo los subconjuntos latin y latin-ext (woff2) y escribe docs/fonts/fonts.css.
// Inter (variable, 100-900), IBM Plex Mono 400/500/600, IBM Plex Sans 400/500 y
// Zilla Slab 500/600/700 (estas dos solo las usa 404.html). Licencia SIL OFL 1.1.
const fs = require('fs'), path = require('path');
const [D, OUT] = process.argv.slice(2);
const pk = n => path.join(D, fs.readdirSync(D).find(x => x.startsWith(n) && !x.endsWith('.tgz')), 'package');
const blocks = [];
function take(pkgDir, cssFile, family, renameFrom) {
  const css = fs.readFileSync(path.join(pkgDir, cssFile), 'utf8');
  const re = /\/\* ([^*]+) \*\/\s*@font-face\s*\{([^}]+)\}/g; let m;
  while ((m = re.exec(css))) {
    const name = m[1].trim();
    if (!/-latin(-ext)?-/.test(name + '-') || /italic/.test(name)) continue;
    let body = m[2];
    const w = body.match(/url\(\.\/files\/([^)]+\.woff2)\)/)[1];
    fs.copyFileSync(path.join(pkgDir, 'files', w), path.join(OUT, w));
    body = body.replace(/src:[^;]+;/, `src: url(${w}) format('woff2');`);
    if (renameFrom) body = body.replace(`'${renameFrom}'`, `'${family}'`);
    blocks.push(`/* ${name} */\n@font-face {${body}}`);
  }
}
const inter = pk('fontsource-variable-inter');
take(inter, 'wght.css', 'Inter', 'Inter Variable');
for (const w of [400, 500, 600]) take(pk('fontsource-ibm-plex-mono'), `${w}.css`, 'IBM Plex Mono');
for (const w of [400, 500]) take(pk('fontsource-ibm-plex-sans'), `${w}.css`, 'IBM Plex Sans');
for (const w of [500, 600, 700]) take(pk('fontsource-zilla-slab'), `${w}.css`, 'Zilla Slab');
const head = `/* Fuentes alojadas en capas.dev (antes se cargaban de Google Fonts, lo que
   enviaba la IP de cada visitante a Google). Archivos de Fontsource (npm), solo
   los subconjuntos latin y latin-ext. Licencia: SIL Open Font License 1.1 (ver
   OFL-*.txt en esta carpeta). Regenerar: node docs/tools/fuentes_locales.js. */\n`;
fs.writeFileSync(path.join(OUT, 'fonts.css'), head + blocks.join('\n\n') + '\n');
for (const [n, f] of [['fontsource-variable-inter', 'OFL-Inter.txt'], ['fontsource-ibm-plex-mono', 'OFL-IBM-Plex.txt'], ['fontsource-zilla-slab', 'OFL-Zilla-Slab.txt']])
  fs.copyFileSync(path.join(pk(n), 'LICENSE'), path.join(OUT, f));
console.log(blocks.length, 'bloques');
