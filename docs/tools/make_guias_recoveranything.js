#!/usr/bin/env node
// Genera las guías de RecoverAnything (SEO por intención de búsqueda) y el sitemap:
//   docs/recoveranything/guides/<slug-en>/index.html   (inglés)
//   docs/es/recoveranything/guias/<slug-es>/index.html (español)
//   + los índices docs/recoveranything/guides/index.html y docs/es/recoveranything/guias/index.html
//   + docs/sitemap.xml (CAPAS, páginas públicas de RecoverAnything y guías, con hreflang)
// Fuentes del contenido: docs/tools/src/recoveranything/guias/contenido-{es,en}.js
// Los interruptores de recoveranything_config.js se aplican aquí también (modo «muy pronto»).
// Lo llama make_es_recoveranything.js al terminar; también se puede ejecutar solo:
//   node docs/tools/make_guias_recoveranything.js
const fs = require('fs');
const path = require('path');
const { BASE, esc, FONTS_TAGS, PAGINAS_FIJAS, FECHA } = require('./seo_ra.js');
const CFG = require('./recoveranything_config.js');
const DOCS = path.join(__dirname, '..');
const SRC = path.join(__dirname, 'src', 'recoveranything', 'guias');
const DL = !!CFG.DESCARGAS_ACTIVAS;
const CONT = { es: require(path.join(SRC, 'contenido-es.js')), en: require(path.join(SRC, 'contenido-en.js')) };
const IDS = Object.keys(CONT.es);
const FICHA = { updated: FECHA }; // fecha de la última revisión de cada guía

const MARK = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12.5" fill="none" stroke="#7c6cff" stroke-width="2.6" stroke-dasharray="58 21" stroke-linecap="round"/><path d="M11 9.5h7l4 4V23H11z" fill="#6d5cf5"/><path d="M18 9.5v4h4" fill="#a99bff"/><path d="M27 6l-.6 4.4-4.4-.6" fill="none" stroke="#7c6cff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const THEMEJS = `<script>
(function(){var root=document.documentElement,TK="capas-theme",b=document.getElementById("themeBtn");
try{var s=localStorage.getItem(TK);if(s)root.setAttribute("data-theme",s);}catch(e){}
function cur(){return root.getAttribute("data-theme")||((window.matchMedia&&window.matchMedia("(prefers-color-scheme:dark)").matches)?"dark":"light");}
if(b)b.addEventListener("click",function(){var n=cur()==="dark"?"light":"dark";root.setAttribute("data-theme",n);try{localStorage.setItem(TK,n);}catch(e){}});}());
</script>`;

const T = {
  en: { pre: '', dir: 'guides', nav: 'Main', capas: 'CAPAS', guides: 'Guides', home: 'RecoverAnything', skip: 'Skip to content', theme: 'Toggle light/dark theme',
    dl: 'Download', notify: 'Notify me', crumbs: 'Breadcrumb', faq: 'Frequently asked questions', more: 'More guides', all: 'All guides →',
    back: 'About RecoverAnything', ogLocale: 'en_US', ogAlt: 'es_ES', ogImg: '/recoveranything/og.png', ogAltText: 'RecoverAnything — file recovery for Windows, macOS and Linux',
    ctaSoon: 'Coming very soon · Notify me', ctaDl: '↓ Download free', updated: 'Updated',
    noteSoon: l => `<div class="note"><b>RecoverAnything is coming very soon and cannot be downloaded yet.</b> The advice above works with any recovery program; the steps below show how RecoverAnything does it. <a href="/recoveranything/pro/">Notify me when it launches</a>.</div>`,
    free: 'The free version scans, previews and verifies without limits and saves up to 1 GB from each disk, for personal use.',
    freeSoon: 'The free version is coming very soon: it scans, previews and verifies without limits and saves up to 1 GB from each disk, for personal use.',
    idxTitle: 'Guides to Recover Deleted Files, Photos and Disks', idxDesc: 'Step-by-step guides to recover deleted photos, files from a formatted USB or SD card, a disk that asks to be formatted and an emptied Recycle Bin.',
    idxH1: 'Guides to recover deleted files', idxLead: 'Pick your situation. Each guide says what to do first, what not to do, where to look before using any program, and how to recover your files with RecoverAnything, with its honest limits (SSD, TRIM, overwritten data).',
    copy: '© 2026 @angelazo · All rights reserved', terms: 'Terms', privacy: 'Privacy', refunds: 'Refunds', notice: 'Legal notice', webprivacy: 'Website privacy &amp; cookies', third: 'Third-party licenses', contact: 'Contact', sales: 'Sales terms' },
  es: { pre: '/es', dir: 'guias', nav: 'Principal', capas: 'CAPAS', guides: 'Guías', home: 'RecoverAnything', skip: 'Saltar al contenido', theme: 'Cambiar tema claro/oscuro',
    dl: 'Descargar', notify: 'Avísame', crumbs: 'Migas de pan', faq: 'Preguntas frecuentes', more: 'Más guías', all: 'Todas las guías →',
    back: 'Sobre RecoverAnything', ogLocale: 'es_ES', ogAlt: 'en_US', ogImg: '/recoveranything/og-es.png', ogAltText: 'RecoverAnything — recuperación de archivos para Windows, macOS y Linux',
    ctaSoon: 'Disponible muy pronto · Avísame', ctaDl: '↓ Descargar gratis', updated: 'Actualizado',
    noteSoon: l => `<div class="note"><b>RecoverAnything llegará muy pronto y todavía no se puede descargar.</b> Los consejos de arriba sirven con cualquier programa de recuperación; los pasos de abajo muestran cómo lo hace RecoverAnything. <a href="/es/recoveranything/pro/">Avísame cuando salga</a>.</div>`,
    free: 'La versión gratis busca, previsualiza y verifica sin límites y guarda hasta 1 GB de cada disco, para uso personal.',
    freeSoon: 'La versión gratis llegará muy pronto: busca, previsualiza y verifica sin límites y guarda hasta 1 GB de cada disco, para uso personal.',
    idxTitle: 'Guías para recuperar archivos borrados, fotos y discos', idxDesc: 'Guías paso a paso para recuperar fotos borradas, archivos de un USB o tarjeta SD formateada, un disco que pide formatear y una papelera vaciada.',
    idxH1: 'Guías para recuperar archivos borrados', idxLead: 'Elige tu situación. Cada guía te dice qué hacer primero, qué no hacer, dónde mirar antes de usar ningún programa y cómo recuperar tus archivos con RecoverAnything, con sus límites sin rodeos (SSD, TRIM, datos sobrescritos).',
    copy: '© 2026 @angelazo · Todos los derechos reservados', terms: 'Términos', privacy: 'Privacidad', refunds: 'Reembolsos', notice: 'Aviso legal', webprivacy: 'Privacidad web y cookies', third: 'Licencias de terceros', contact: 'Contacto', sales: 'Términos de venta' },
};
const IMG = {
  recover: { en: 'app-recover.png', es: 'app-recover-es.png', w: 1380, h: 860 },
  results: { en: 'app-results.png', es: 'app-results-es.png', w: 1380, h: 860 },
  home: { en: 'app-home.png', es: 'app-home-es.png', w: 1380, h: 860 },
  live: { en: 'live.png', es: 'live.png', w: 1280, h: 800 },
};

const dirOf = lang => T[lang].pre + '/recoveranything/' + T[lang].dir + '/';
const urlGuide = (id, lang) => dirOf(lang) + CONT[lang][id].slug + '/';
const abs = p => BASE + p;
const mainUrl = lang => T[lang].pre + '/recoveranything/';
const proUrl = lang => T[lang].pre + '/recoveranything/pro/';

function tokens(html, lang) {
  return html
    .replace(/\{\{img:(\w+)\|([^|}]+)\|([^}]+)\}\}/g, (m, k, alt, cap) => {
      const im = IMG[k]; if (!im) throw new Error('imagen desconocida ' + k);
      return `<figure class="appshot"><div class="chrome" aria-hidden="true"><span class="d"></span><span class="d"></span><span class="d"></span><span class="lbl">RecoverAnything</span></div><img src="/recoveranything/${im[lang]}" alt="${esc(alt)}" width="${im.w}" height="${im.h}" loading="lazy" decoding="async"></figure>\n<p class="appcap">${cap}</p>`;
    })
    .replace(/\{\{g:(\w+)\|([^}]+)\}\}/g, (m, id, t) => `<a href="${urlGuide(id, lang)}">${t}</a>`)
    .replace(/\{\{home\|([^}]+)\}\}/g, (m, t) => `<a href="${mainUrl(lang)}">${t}</a>`)
    .replace(/\{\{pro\|([^}]+)\}\}/g, (m, t) => `<a href="${proUrl(lang)}">${t}</a>`);
}
const plain = h => h.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

function cta(lang) {
  const t = T[lang];
  return `<div class="cta">${DL ? `<a class="btn btn-pri" href="${mainUrl(lang)}#download">${t.ctaDl}</a>` : `<a class="btn btn-pri" href="${proUrl(lang)}">${t.ctaSoon}</a>`}<a class="btn btn-am" href="${mainUrl(lang)}">${t.back}</a></div>`;
}

function head(lang, { title, desc, path: p, altPath, type, extraLd }) {
  const t = T[lang], u = abs(p);
  const enP = lang === 'en' ? p : altPath, esP = lang === 'es' ? p : altPath;
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${u}">
<meta name="theme-color" content="#6d5cf5">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="CAPAS">
<meta property="og:locale" content="${t.ogLocale}">
<meta property="og:locale:alternate" content="${t.ogAlt}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${u}">
<meta property="og:image" content="${BASE}${t.ogImg}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(t.ogAltText)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${BASE}${t.ogImg}">
<link rel="alternate" hreflang="en" href="${abs(enP)}">
<link rel="alternate" hreflang="es" href="${abs(esP)}">
<link rel="alternate" hreflang="x-default" href="${abs(enP)}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
${FONTS_TAGS}
<link rel="stylesheet" href="/recoveranything/ra.css">
${extraLd.map(o => '<script type="application/ld+json">' + JSON.stringify(o) + '</script>').join('\n')}
</head>`;
}

function shell(lang, altPath, bodyInner, headHtml, current) {
  const t = T[lang], o = T[lang === 'en' ? 'es' : 'en'];
  return `${headHtml}
<body>
<a class="skip" href="#main">${t.skip}</a>
<header class="bar">
  <div class="wrap">
    <a class="wordmark" href="${mainUrl(lang)}" aria-label="RecoverAnything">${MARK}<span class="nm">RECOVER<b>ANYTHING</b></span></a>
    <nav aria-label="${t.nav}">
      <a class="nl nl-x" href="${t.pre}/">${t.capas}</a>
      <a class="nl nl-x nl-tab" href="${mainUrl(lang)}">${t.home}</a>
      <a class="nl nl-g" href="${dirOf(lang)}"${current === 'index' ? ' aria-current="page"' : ''}>${t.guides.toUpperCase()}</a>
      <a class="tbtn lang" id="langLink" href="${altPath}" hreflang="${lang === 'en' ? 'es' : 'en'}" lang="${lang === 'en' ? 'es' : 'en'}" title="${lang === 'en' ? 'Español' : 'English'}" aria-label="${lang === 'en' ? 'Español' : 'English'}"><span${lang === 'en' ? ' class="on"' : ''}>EN</span>/<span${lang === 'es' ? ' class="on"' : ''}>ES</span></a>
      <button class="tbtn" id="themeBtn" type="button" aria-label="${t.theme}" title="${t.theme}">◐</button>
      ${DL ? `<a class="btn btn-pri btn-sm" href="${mainUrl(lang)}#download">${t.dl}</a>` : `<a class="btn btn-pri btn-sm" href="${proUrl(lang)}">${t.notify}</a>`}
    </nav>
  </div>
</header>
<main id="main">
${bodyInner}
</main>
<footer>
  <div class="wrap">
    <span class="flinks">
      <a href="${dirOf(lang)}">${t.guides}</a>
      <a href="${t.pre}/recoveranything/terminos/">${t.terms}</a>
      <a href="${t.pre}/recoveranything/privacidad/">${t.privacy}</a>
      <a href="${t.pre}/recoveranything/reembolsos/">${t.refunds}</a>
      <a href="${t.pre}/terminos/">${t.sales}</a>
      <a href="${t.pre}/aviso-legal/">${t.notice}</a>
      <a href="${t.pre}/privacidad/">${t.webprivacy}</a>
      <a href="${t.pre}/recoveranything/terceros/">${t.third}</a>
      <a href="mailto:contacto@capas.dev">${t.contact}: contacto@capas.dev</a>
      <a href="${t.pre || ''}/">CAPAS</a>
    </span>
    <span class="copy">${t.copy}</span>
  </div>
</footer>
${THEMEJS}
</body>
</html>
`;
}

const person = { '@type': 'Person', name: '@angelazo' };
function crumbLd(lang, items) {
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it[0], item: abs(it[1]) })) };
}
function crumbHtml(lang, items) {
  const t = T[lang];
  return `<nav class="crumbs" aria-label="${t.crumbs}">` + items.map((it, i) => i < items.length - 1 ? `<a href="${it[1]}">${esc(it[0])}</a>` : `<span aria-current="page">${esc(it[0])}</span>`).join(' <span aria-hidden="true">›</span> ') + '</nav>';
}

function guidePage(lang, id) {
  const t = T[lang], g = CONT[lang][id], alt = lang === 'en' ? urlGuide(id, 'es') : urlGuide(id, 'en');
  const p = urlGuide(id, lang);
  const crumbs = [[t.home, mainUrl(lang)], [t.guides, dirOf(lang)], [g.card, p]];
  const faq = g.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }));
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: g.h1, description: g.desc, inLanguage: lang, url: abs(p),
      mainEntityOfPage: abs(p), image: BASE + t.ogImg, datePublished: FICHA.updated, dateModified: FICHA.updated, author: person,
      about: { '@type': 'SoftwareApplication', name: 'RecoverAnything', url: abs(mainUrl(lang)) } },
    crumbLd(lang, crumbs),
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq },
  ];
  let noted = false;
  const secs = g.sections.map(s => {
    let h = `<h2>${s.h2}</h2>\n`;
    if (!DL && !noted && /RecoverAnything/.test(s.h2) && id !== 'photorec') { h += t.noteSoon(lang) + '\n'; noted = true; }
    return h + tokens(s.html, lang);
  }).join('\n');
  const more = g.related.map(r => `<li><a href="${urlGuide(r, lang)}">${esc(CONT[lang][r].h1)}</a></li>`).join('\n');
  const body = `<article class="wrap doc guide">
${crumbHtml(lang, crumbs)}
<h1>${esc(g.h1)}</h1>
${g.lead}
${secs}
<h2>${t.faq}</h2>
${g.faq.map(([q, a]) => `<h3>${esc(q)}</h3>\n<p>${esc(a)}</p>`).join('\n')}
<h2>${t.more}</h2>
<ul>
${more}
<li><a href="${dirOf(lang)}">${t.all}</a></li>
</ul>
<hr>
${cta(lang)}
<p class="small">${DL ? t.free : t.freeSoon}</p>
<p class="small">${t.updated}: <time datetime="${FICHA.updated}">${FICHA.updated}</time></p>
</article>`;
  const h = head(lang, { title: g.title, desc: g.desc, path: p, altPath: alt, type: 'article', extraLd: ld });
  return { html: shell(lang, alt, body, h, 'guide'), rel: p };
}

function indexPage(lang) {
  const t = T[lang], p = dirOf(lang), alt = dirOf(lang === 'en' ? 'es' : 'en');
  const crumbs = [[t.home, mainUrl(lang)], [t.guides, p]];
  const ld = [
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: t.idxH1, description: t.idxDesc, inLanguage: lang, url: abs(p),
      mainEntity: { '@type': 'ItemList', itemListElement: IDS.map((id, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(urlGuide(id, lang)), name: CONT[lang][id].h1 })) } },
    crumbLd(lang, crumbs),
  ];
  const cards = IDS.map(id => `<a class="gcard" href="${urlGuide(id, lang)}"><b>${esc(CONT[lang][id].card)}</b><span>${esc(CONT[lang][id].cardText)}</span></a>`).join('\n');
  const body = `<div class="wrap doc guide">
${crumbHtml(lang, crumbs)}
<h1>${esc(t.idxH1)}</h1>
<p>${t.idxLead}</p>
<div class="gcards">
${cards}
</div>
<hr>
${cta(lang)}
</div>`;
  const h = head(lang, { title: t.idxTitle, desc: t.idxDesc, path: p, altPath: alt, type: 'website', extraLd: ld });
  return { html: shell(lang, alt, body, h, 'index'), rel: p };
}

function write(rel, html) {
  const out = path.join(DOCS, rel, 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  return out;
}

function sitemap() {
  const home = [['/', '/es/', '2026-11-29']];
  const guias = [[dirOf('en'), dirOf('es'), FECHA], ...IDS.map(id => [urlGuide(id, 'en'), urlGuide(id, 'es'), FICHA.updated])];
  const filas = [...home, ...PAGINAS_FIJAS, ...guias];
  const entry = (loc, en, es, d, prio) => `  <url><loc>${abs(loc)}</loc><lastmod>${d}</lastmod>
    <xhtml:link rel="alternate" hreflang="en" href="${abs(en)}"/>
    <xhtml:link rel="alternate" hreflang="es" href="${abs(es)}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(en)}"/>
  </url>`;
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${filas.flatMap(([en, es, d]) => [entry(en, en, es, d), entry(es, en, es, d)]).join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(DOCS, 'sitemap.xml'), xml);
  return filas.length * 2;
}

function generar() {
  const out = [];
  for (const lang of ['en', 'es']) {
    out.push(write(dirOf(lang), indexPage(lang).html));
    for (const id of IDS) out.push(write(urlGuide(id, lang), guidePage(lang, id).html));
  }
  const n = sitemap();
  console.log(out.length + ' páginas de guías generadas; sitemap con ' + n + ' URL');
}
module.exports = { generar };
if (require.main === module) generar();
