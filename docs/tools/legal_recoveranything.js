#!/usr/bin/env node
// Genera las páginas legales de RecoverAnything (español e inglés) para la web:
//   docs/recoveranything/{terminos,privacidad,reembolsos,aviso-legal,terceros}/index.html   (inglés)
//   docs/es/recoveranything/{...}/index.html                                                 (español)
//
// Fuentes (repositorio de RecoverAnything, de solo lectura):
//   legal/TERMINOS.md, legal/PRIVACIDAD.md, legal/REEMBOLSOS.md
//     cada uno trae la parte en español, una línea «---» con <a id="english"></a>
//     y la parte en inglés; aquí se separan.
//   TERCEROS.txt  -> se muestra tal cual dentro de <pre>.
// El aviso legal (LSSI art. 10) y los términos de venta comunes se escriben aquí:
// son de TODO capas.dev (docs/aviso-legal/, docs/terminos/ y su versión /es/), no solo
// de RecoverAnything. El titular se publica solo como «@angelazo (persona física)» +
// correo, por decisión del autor (sin nombre, NIF ni domicilio): sin marcadores.
//
// Se puede volver a ejecutar cuando se revisen los textos; no necesita dependencias.
//   node docs/tools/legal_recoveranything.js [carpeta del repositorio RecoverAnything]
// Por defecto: $RECOVERANYTHING_REPO, ../RecoverAnything junto a este repositorio o
// /home/user/RecoverAnything.

const fs = require('fs');
const path = require('path');

const DOCS = path.join(__dirname, '..');
const BASE = 'https://capas.dev';
const { FONTS_TAGS } = require('./seo_ra.js');
const CFG = require('./recoveranything_config.js'); // DESCARGAS_ACTIVAS / LISTA_ACTIVA

// Mientras los textos sean una plantilla pendiente de revisión se muestra el aviso
// y las páginas llevan noindex. Pon false cuando estén revisados por un abogado.
const PENDIENTE_REVISION = true;

// Identidad completa del titular (LSSI art. 10, TRLGDCU art. 97, RGPD art. 13). Hoy se
// publica solo «@angelazo» + correo por decisión del autor (ver docs/legal-espana.md del
// repositorio de RecoverAnything). Mientras se cobre algo en capas.dev la ley pide nombre,
// NIF y una dirección: rellénalos aquí y vuelve a ejecutar este script. Vacíos = no se
// muestran (no se publican marcadores).
const TITULAR = { nombre: '', nif: '', domicilio: '' };
function titularLineas(lang) {
  const es = lang === 'es', r = [];
  if (TITULAR.nombre) r.push(`<li>${es ? 'Nombre' : 'Name'}: ${esc(TITULAR.nombre)}</li>`);
  if (TITULAR.nif) r.push(`<li>${es ? 'NIF' : 'Tax ID (NIF)'}: ${esc(TITULAR.nif)}</li>`);
  if (TITULAR.domicilio) r.push(`<li>${es ? 'Domicilio' : 'Address'}: ${esc(TITULAR.domicilio)}</li>`);
  return r.join('\n');
}

function repoRA() {
  const cand = [process.argv[2], process.env.RECOVERANYTHING_REPO,
    path.join(DOCS, '..', '..', 'RecoverAnything'), '/home/user/RecoverAnything'].filter(Boolean);
  for (const c of cand) if (fs.existsSync(path.join(c, 'legal', 'TERMINOS.md'))) return c;
  console.error('No encuentro el repositorio de RecoverAnything (legal/TERMINOS.md). Pásalo como argumento.');
  process.exit(1);
}

// ---------- Markdown mínimo ----------
let LANG = 'en';
const TXT = { es: { TERMINOS: 'términos de uso', PRIVACIDAD: 'política de privacidad', REEMBOLSOS: 'política de reembolsos' },
  en: { TERMINOS: 'terms of use', PRIVACIDAD: 'privacy policy', REEMBOLSOS: 'refund policy' } };
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function inline(t) {
  const codes = [];
  t = t.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
  t = esc(t);
  t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, txt, url) => {
    url = url.replace(/&amp;/g, '&');
    if (/^(https?:|mailto:|#|\/)/.test(url)) return '<a href="' + esc(url) + '">' + txt + '</a>';
    return txt; // enlace relativo a un archivo del repositorio: se deja solo el texto
  });
  t = t.replace(/&lt;(https?:\/\/[^\s&]+|[\w.+-]+@[\w.-]+)&gt;/g, (m, u) => {
    const href = u.includes('@') && !u.startsWith('http') ? 'mailto:' + u : u;
    return '<a href="' + href + '">' + u + '</a>';
  });
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/(^|[\s(])\*([^*\s][^*]*)\*(?=$|[\s).,;:])/g, '$1<em>$2</em>');
  t = t.replace(/(^|[\s(])_([^_\s][^_]*)_(?=$|[\s).,;:])/g, '$1<em>$2</em>');
  // datos pendientes entre corchetes (fuera de las etiquetas)
  t = t.split(/(<[^>]+>)/).map(p => p.startsWith('<') ? p : p.replace(/\[([^\[\]]{3,})\]/g, '<span class="pending">[$1]</span>')).join('');
  return t.replace(/\u0000(\d+)\u0000/g, (_, i) => {
    const m = codes[+i].match(/^legal\/(TERMINOS|PRIVACIDAD|REEMBOLSOS)\.md$/);
    if (m) return '<a href="' + (LANG === 'es' ? '/es' : '') + '/recoveranything/' + m[1].toLowerCase() + '/">' + (TXT[LANG][m[1]]) + '</a>';
    return '<code>' + esc(codes[+i]) + '</code>';
  });
}

function mdBlocks(lines) {
  const out = [];
  let i = 0;
  const isList = l => /^\s*([-*]|\d+\.)\s+/.test(l);
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if (/^```/.test(l)) {
      const buf = []; i++;
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
      i++; out.push('<pre>' + esc(buf.join('\n')) + '</pre>'); continue;
    }
    if ((m = l.match(/^(#{1,6})\s+(.*)$/))) { out.push(`<h${m[1].length}>${inline(m[2].trim())}</h${m[1].length}>`); i++; continue; }
    if (/^\s*(---+|\*\*\*+)\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
    if (/^>/.test(l)) {
      const buf = [];
      while (i < lines.length && /^>/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ''));
      out.push('<blockquote>' + mdBlocks(buf) + '</blockquote>'); continue;
    }
    if (isList(l)) {
      const buf = [];
      while (i < lines.length && (isList(lines[i]) || (lines[i].trim() && /^\s+/.test(lines[i])) ||
        (!lines[i].trim() && i + 1 < lines.length && /^\s+(\S)/.test(lines[i + 1]) && isList(lines[i + 1])))) buf.push(lines[i++]);
      out.push(listHtml(buf)); continue;
    }
    const buf = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|>|\s*---+\s*$|```)/.test(lines[i]) && !isList(lines[i])) buf.push(lines[i++].trim());
    out.push('<p>' + inline(buf.join(' ')) + '</p>');
  }
  return out.join('\n');
}

function listHtml(buf) {
  // árbol por sangría
  const items = [];
  for (const l of buf) {
    const m = l.match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);
    if (m) items.push({ ind: m[1].replace(/\t/g, '    ').length, ord: /\d/.test(m[2]), text: m[3], kids: [] });
    else if (l.trim() && items.length) items[items.length - 1].text += ' ' + l.trim();
  }
  function build(from, ind) {
    let html = '', k = from;
    const ord = items[from].ord;
    html += ord ? '<ol>' : '<ul>';
    while (k < items.length && items[k].ind >= ind) {
      if (items[k].ind > ind) { // sublista del anterior
        const sub = build(k, items[k].ind);
        html = html.replace(/<\/li>$/, sub.html + '</li>'); k = sub.next; continue;
      }
      html += '<li>' + inline(items[k].text) + '</li>'; k++;
    }
    html += ord ? '</ol>' : '</ul>';
    return { html, next: k };
  }
  let res = '', k = 0;
  while (k < items.length) { const r = build(k, items[k].ind); res += r.html; k = r.next; }
  return res;
}

function partes(md) {
  md = md.replace(/\r\n/g, '\n');
  let es, en;
  const m = md.match(/^<a id="english"><\/a>\s*$/m);
  if (m) { es = md.slice(0, m.index); en = md.slice(m.index + m[0].length); }
  else { const j = md.lastIndexOf('\n---\n'); es = md.slice(0, j); en = md.slice(j + 5); }
  es = es.replace(/\n---\s*$/, '\n');
  return { es: es.split('\n'), en: en.split('\n') };
}

function limpiar(lines) {
  // quita el enlace «English version below» y la plantilla (la sustituye el aviso de la página)
  let l = lines.filter(x => !/English version below|Versión en español/i.test(x));
  if (PENDIENTE_REVISION) {
    for (let i = 0; i < l.length; i++) {
      if (/^>/.test(l[i])) {
        let j = i; const buf = [];
        while (j < l.length && /^>/.test(l[j])) buf.push(l[j++]);
        if (/plantilla|template/i.test(buf.join(' '))) l = l.slice(0, i).concat(l.slice(j));
        break;
      }
      if (/^##\s/.test(l[i])) break;
    }
  }
  return l;
}

// ---------- Plantilla de página ----------
const THEMEJS = `<script>
(function(){var root=document.documentElement,TK="capas-theme",b=document.getElementById("themeBtn");
try{var s=localStorage.getItem(TK);if(s)root.setAttribute("data-theme",s);}catch(e){}
function cur(){return root.getAttribute("data-theme")||((window.matchMedia&&window.matchMedia("(prefers-color-scheme:dark)").matches)?"dark":"light");}
if(b)b.addEventListener("click",function(){var n=cur()==="dark"?"light":"dark";root.setAttribute("data-theme",n);try{localStorage.setItem(TK,n);}catch(e){}});}());
</script>`;
const MARK = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12.5" fill="none" stroke="#7c6cff" stroke-width="2.6" stroke-dasharray="58 21" stroke-linecap="round"/><path d="M11 9.5h7l4 4V23H11z" fill="#6d5cf5"/><path d="M18 9.5v4h4" fill="#a99bff"/><path d="M27 6l-.6 4.4-4.4-.6" fill="none" stroke="#7c6cff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const L = {
  en: {
    pre: '', alt: 'es', home: 'RecoverAnything', capas: 'CAPAS', sales: 'Sales terms', nav: 'Main', dl: 'Download', notify: 'Notify me', skip: 'Skip to content', theme: 'Toggle light/dark theme',
    terms: 'Terms', privacy: 'Privacy', refunds: 'Refunds', notice: 'Legal notice', third: 'Third-party licenses', webprivacy: 'Website privacy &amp; cookies',
    contact: 'Contact', copy: '© 2026 @angelazo · All rights reserved', other: 'Leer en español',
    banner: '<b>Template pending review.</b> This text is a draft that the author and a lawyer must review before it takes legal effect.',
    s: { terminos: ['Terms of use', 'Terms of use (End-User License Agreement) of RecoverAnything.'], privacidad: ['Privacy policy', 'How RecoverAnything and its website handle your data.'],
      reembolsos: ['Refund policy', 'Refund policy for RecoverAnything.'], 'aviso-legal': ['Legal notice', 'Legal notice of the RecoverAnything website (Spanish LSSI, art. 10).'],
      terceros: ['Third-party licenses', 'Open-source libraries included in RecoverAnything and their licenses.'],
      sterminos: ['Sales terms', 'Sales terms for apps by @angelazo (CAPAS and RecoverAnything): who sells, how purchase works, legal guarantee, refunds and privacy.'],
      saviso: ['Legal notice', 'Legal notice of capas.dev (Spanish LSSI, art. 10).'],
      sprivacidad: ['Privacy and cookie policy', 'How capas.dev, CAPAS and RecoverAnything handle personal data, and which cookies the website uses (none).'] },
  },
  es: {
    pre: '/es', alt: 'en', home: 'RecoverAnything', capas: 'CAPAS', sales: 'Términos de venta', nav: 'Principal', dl: 'Descargar', notify: 'Avísame', skip: 'Saltar al contenido', theme: 'Cambiar tema claro/oscuro',
    terms: 'Términos', privacy: 'Privacidad', refunds: 'Reembolsos', notice: 'Aviso legal', third: 'Licencias de terceros', webprivacy: 'Privacidad web y cookies',
    contact: 'Contacto', copy: '© 2026 @angelazo · Todos los derechos reservados', other: 'Read in English',
    banner: '<b>Plantilla pendiente de revisión.</b> Este texto es un borrador que el autor y un abogado deben revisar antes de que tenga efecto legal.',
    s: { terminos: ['Términos de uso', 'Términos de uso (licencia de usuario final) de RecoverAnything.'], privacidad: ['Política de privacidad', 'Cómo tratan tus datos RecoverAnything y su web.'],
      reembolsos: ['Política de reembolsos', 'Política de reembolsos de RecoverAnything.'], 'aviso-legal': ['Aviso legal', 'Aviso legal de la web de RecoverAnything (LSSI, art. 10).'],
      terceros: ['Licencias de terceros', 'Bibliotecas de código abierto incluidas en RecoverAnything y sus licencias.'],
      sterminos: ['Términos de venta', 'Términos de venta de las apps de @angelazo (CAPAS y RecoverAnything): quién vende, cómo es la compra, garantía legal, reembolsos y privacidad.'],
      saviso: ['Aviso legal', 'Aviso legal de capas.dev (LSSI, art. 10).'],
      sprivacidad: ['Política de privacidad y cookies', 'Cómo tratan los datos personales capas.dev, CAPAS y RecoverAnything, y qué cookies usa la web (ninguna).'] },
  },
};

// ruta: 'ra' (páginas de RecoverAnything, /recoveranything/<slug>/) o 'sitio' (páginas de
// todo capas.dev: /terminos/ y /aviso-legal/).
function pagina(lang, slug, bodyHtml, ruta = 'ra') {
  const t = L[lang], o = L[lang === 'en' ? 'es' : 'en'];
  const sitio = ruta === 'sitio';
  const key = sitio ? { terminos: 'sterminos', 'aviso-legal': 'saviso', privacidad: 'sprivacidad' }[slug] : slug;
  const p = sitio ? `/${slug}/` : `/recoveranything/${slug}/`;
  const url = BASE + t.pre + p;
  const title = t.s[key][0] + (sitio ? ' — capas.dev' : ' — RecoverAnything');
  const desc = t.s[key][1];
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${PENDIENTE_REVISION ? '<meta name="robots" content="noindex,follow">\n' : ''}<link rel="canonical" href="${url}">
<meta name="theme-color" content="#6d5cf5">
<meta property="og:type" content="website">
<meta property="og:site_name" content="CAPAS">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${BASE}${sitio ? '/og.png' : '/recoveranything/og.png'}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="alternate" hreflang="en" href="${BASE}${p}">
<link rel="alternate" hreflang="es" href="${BASE}/es${p}">
<link rel="alternate" hreflang="x-default" href="${BASE}${p}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
${FONTS_TAGS}
<link rel="stylesheet" href="/recoveranything/ra.css">
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<header class="bar">
  <div class="wrap">
    ${sitio ? `<a class="wordmark" href="${t.pre}/" aria-label="CAPAS"><span class="nm">CAPAS</span></a>` : `<a class="wordmark" href="${t.pre}/recoveranything/" aria-label="RecoverAnything">${MARK}<span class="nm">RECOVER<b>ANYTHING</b></span></a>`}
    <nav aria-label="${t.nav}">
      ${sitio ? '' : `<a class="nl nl-x" href="${t.pre}/">${t.capas}</a>\n      `}<a class="nl nl-x${sitio ? '' : ' nl-tab'}" href="${t.pre}/recoveranything/"${sitio ? '' : ' aria-current="page"'}>${t.home}</a>
      <a class="tbtn lang" href="${o.pre}${p}" hreflang="${o === L.es ? 'es' : 'en'}" lang="${o === L.es ? 'es' : 'en'}" title="${lang === 'en' ? 'Español' : 'English'}" aria-label="${lang === 'en' ? 'Español' : 'English'}"><span${lang === 'en' ? ' class="on"' : ''}>EN</span>/<span${lang === 'es' ? ' class="on"' : ''}>ES</span></a>
      <button class="tbtn" id="themeBtn" type="button" aria-label="${t.theme}" title="${t.theme}">◐</button>
      ${CFG.DESCARGAS_ACTIVAS ? `<a class="btn btn-pri btn-sm" href="${t.pre}/recoveranything/#download">${t.dl}</a>` : `<a class="btn btn-pri btn-sm" href="${t.pre}/recoveranything/pro/">${t.notify}</a>`}
    </nav>
  </div>
</header>
<main id="main">
<div class="wrap doc">
${PENDIENTE_REVISION ? `<div class="banner" role="note">${t.banner}</div>\n` : ''}${bodyHtml}
</div>
</main>
<footer>
  <div class="wrap">
    <span class="flinks">
      <a href="${t.pre}/recoveranything/${lang === 'es' ? 'guias' : 'guides'}/">${lang === 'es' ? 'Guías' : 'Guides'}</a>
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

function escribe(lang, slug, html) {
  const dir = path.join(DOCS, lang === 'es' ? 'es' : '', 'recoveranything', slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  console.log(path.relative(path.join(DOCS, '..'), path.join(dir, 'index.html')), html.length + ' bytes');
}

// ---------- Aviso legal (LSSI art. 10) de todo capas.dev ----------
function avisoLegal(lang) {
  if (lang === 'es') return `<h1>Aviso legal</h1>
<p>En cumplimiento del artículo 10 de la Ley 34/2002, de servicios de la sociedad de la información y de comercio electrónico (LSSI-CE), se facilitan los datos del titular de este sitio web.</p>
<h2>Titular</h2>
<ul>
<li>Titular: @angelazo (persona física)</li>
${titularLineas('es')}
<li>Sitio web: <a href="https://capas.dev/">capas.dev</a> (incluye CAPAS y RecoverAnything)</li>
<li>Correo electrónico de contacto: <a href="mailto:contacto@capas.dev">contacto@capas.dev</a></li>
</ul>
<h2>Objeto</h2>
<p>Este sitio presenta los programas CAPAS y RecoverAnything, ${CFG.DESCARGAS_ACTIVAS ? 'permite descargar sus versiones gratuitas y, cuando estén disponibles,' : 'anuncia que la versión gratuita llegará muy pronto y permite'} apuntarse al aviso de lanzamiento de RecoverAnything.</p>
<h2>Propiedad intelectual</h2>
<p>Los programas, textos, imágenes y el diseño de este sitio son del titular, con todos los derechos reservados salvo lo que indique la licencia de cada producto (por ejemplo, el núcleo de CAPAS es de código abierto con licencia MIT) y las bibliotecas de terceros, que mantienen sus licencias (ver <a href="/es/recoveranything/terceros/">licencias de terceros</a>). El uso de RecoverAnything se rige por sus <a href="/es/recoveranything/terminos/">términos de uso</a>, y las compras por los <a href="/es/terminos/">términos de venta</a>.</p>
<h2>Responsabilidad</h2>
<p>El titular se esfuerza por que la información de este sitio sea exacta, pero no garantiza que esté libre de errores. Ningún programa de recuperación o análisis puede garantizar un resultado concreto; ver los términos de cada producto.</p>
<h2>Datos personales y cookies</h2>
<p>Qué datos personales se tratan en este sitio (visitas, correo de contacto, lista de espera y compras de CAPAS y RecoverAnything), con qué base, durante cuánto tiempo y cómo ejercer tus derechos: <a href="/es/privacidad/">política de privacidad y cookies</a>. Este sitio no usa cookies ni analítica. Lo que hace el programa RecoverAnything en tu equipo se detalla en su <a href="/es/recoveranything/privacidad/">política de privacidad</a>.</p>
<h2>Ley aplicable</h2>
<p>Este aviso se rige por la ley española. Los consumidores conservan los derechos que les reconoce la ley de su lugar de residencia.</p>`;
  return `<h1>Legal notice</h1>
<p>In accordance with article 10 of Spanish Law 34/2002 on information society services and electronic commerce (LSSI-CE), the details of the owner of this website are provided below.</p>
<h2>Owner</h2>
<ul>
<li>Owner: @angelazo (an individual)</li>
${titularLineas('en')}
<li>Website: <a href="https://capas.dev/">capas.dev</a> (includes CAPAS and RecoverAnything)</li>
<li>Contact email: <a href="mailto:contacto@capas.dev">contacto@capas.dev</a></li>
</ul>
<h2>Purpose</h2>
<p>This site presents the CAPAS and RecoverAnything programs, ${CFG.DESCARGAS_ACTIVAS ? 'lets you download their free versions and, when they are available,' : 'announces that the free version is coming very soon and lets you'} join the RecoverAnything launch notice list.</p>
<h2>Intellectual property</h2>
<p>The programs, texts, images and design of this site belong to the owner, all rights reserved except as stated in each product's license (for example, the CAPAS core is open source under the MIT license) and for third-party libraries, which keep their own licenses (see <a href="/recoveranything/terceros/">third-party licenses</a>). Use of RecoverAnything is governed by its <a href="/recoveranything/terminos/">terms of use</a>, and purchases by the <a href="/terminos/">sales terms</a>.</p>
<h2>Liability</h2>
<p>The owner strives to keep the information on this site accurate but does not guarantee it is free of errors. No recovery or analysis program can guarantee a specific result; see each product's terms.</p>
<h2>Personal data and cookies</h2>
<p>Which personal data this site processes (visits, contact emails, the waiting list and purchases of CAPAS and RecoverAnything), on what basis, for how long and how to exercise your rights: <a href="/privacidad/">privacy and cookie policy</a>. This site uses no cookies and no analytics. What the RecoverAnything program does on your computer is detailed in its <a href="/recoveranything/privacidad/">privacy policy</a>.</p>
<h2>Governing law</h2>
<p>This notice is governed by Spanish law. Consumers keep the rights granted by the law of their place of residence.</p>`;
}

// ---------- Términos de venta comunes (una sola URL para la cuenta de Stripe) ----------
const CAPAS_LICENCIA = 'https://github.com/AngelazoGit/capas/blob/main/LICENSE';
function terminosVenta(lang) {
  if (lang === 'es') return `<h1>Términos de venta de las apps de @angelazo</h1>
<p>Estos términos comunes se aplican a la compra de licencias de pago de las apps que publica @angelazo (titular de capas.dev, persona física): hoy <strong>CAPAS</strong> y <strong>RecoverAnything</strong>. Cada producto tiene además sus propios términos (apartado 7). Contacto: <a href="mailto:contacto@capas.dev">contacto@capas.dev</a>. Datos del titular: <a href="/es/aviso-legal/">aviso legal</a>.</p>
<h2>1. Quién vende</h2>
<p>La <strong>licencia de uso</strong> de cada app la concede siempre @angelazo. El pago lo procesa <strong>Stripe</strong>: cuando se usa Stripe Managed Payments, Stripe actúa como revendedor y comerciante registrado (<em>merchant of record</em>), cobra, gestiona los impuestos y emite la factura, y su venta se rige además por las condiciones de Stripe. Si no, vende directamente @angelazo y Stripe solo procesa el pago. Los precios incluyen los impuestos que correspondan salvo que se indique otra cosa al pagar. El <strong>importe total</strong>, con todos los impuestos, aparece en la página de pago de Stripe <strong>antes de confirmar</strong> la compra y no hay gastos adicionales de entrega. CAPAS se vende en dólares estadounidenses (USD) y RecoverAnything en euros (EUR). Formas de pago: las que ofrezca la página de pago de Stripe (tarjeta y otros medios según tu país).</p>
<p>Los planes de pago de RecoverAnything todavía no están a la venta: hasta entonces solo se ofrece su versión gratuita.</p>
<h2>2. Cómo es la compra</h2>
<ul>
<li>Antes de pagar tienes que <strong>aceptar estos términos</strong> y los del producto (casilla en la página de pago).</li>
<li>Para que la licencia te llegue <strong>de inmediato</strong> por correo, <strong>consientes expresamente</strong> la entrega inmediata del contenido digital y <strong>reconoces que, una vez entregado, pierdes el derecho de desistimiento de 14 días</strong> (art. 103 m del texto refundido de la Ley General para la Defensa de los Consumidores y Usuarios, TRLGDCU).</li>
<li>Recibirás un <strong>correo de confirmación</strong> con el resumen de la compra, la clave de licencia, estos enlaces y la constancia de ese consentimiento (es la confirmación en soporte duradero).</li>
<li>Si la compra se hiciera <strong>sin</strong> ese consentimiento expreso, o mientras no se te haya entregado la licencia, puedes <strong>desistir en 14 días naturales</strong> desde la compra sin dar explicaciones: basta con decirlo por escrito a <a href="mailto:contacto@capas.dev">contacto@capas.dev</a> (puedes usar el modelo de formulario de desistimiento del TRLGDCU, pero no es obligatorio). Te devolveremos el importe por el mismo medio de pago en un máximo de 14 días.</li>
</ul>
<h2>3. Garantía legal de conformidad</h2>
<p>Los contenidos digitales que compras tienen la <strong>garantía legal de conformidad</strong> del TRLGDCU, que <strong>no se puede excluir ni limitar</strong> por contrato y es independiente de la política de reembolsos. Si el programa no es conforme (por ejemplo, no funciona como se describe), tienes derecho a que se ponga en conformidad o, si no es posible, a la reducción del precio o la resolución del contrato, según la ley. Cubre las faltas de conformidad que existan al entregarse la licencia y se manifiesten en los <strong>dos años</strong> siguientes (art. 120 TRLGDCU). Escribe a <a href="mailto:contacto@capas.dev">contacto@capas.dev</a>.</p>
<h2>4. Reembolsos</h2>
<p>Resumen: puedes probar la versión gratuita antes de comprar, y los reembolsos se rigen por la política de cada producto. RecoverAnything: <a href="/es/recoveranything/reembolsos/">política de reembolsos</a>. CAPAS: no tiene una política de reembolsos propia; se aplican el desistimiento y la garantía legal de los apartados 2 y 3, y un cobro duplicado o erróneo se devuelve siempre.</p>
<h2>5. Privacidad</h2>
<p>Los datos de las compras (de CAPAS y de RecoverAnything) se tratan como explica la <a href="/es/privacidad/">política de privacidad y cookies</a> de capas.dev. Lo que hace el programa RecoverAnything en tu equipo: su <a href="/es/recoveranything/privacidad/">política de privacidad</a>.</p>
<h2>6. Contacto</h2>
<p>Dudas, reclamaciones o peticiones de reembolso: <a href="mailto:contacto@capas.dev">contacto@capas.dev</a>. Los consumidores pueden acudir además a las vías de consumo de su país y a los tribunales de su domicilio.</p>
<p><strong>Resolución de litigios:</strong> el titular no está adherido a ninguna entidad de resolución alternativa de litigios de consumo ni al Sistema Arbitral de Consumo. La plataforma europea de resolución de litigios en línea (ODR) cerró el 20 de julio de 2025. Puedes presentar una reclamación ante los servicios de consumo de tu comunidad autónoma o de tu país y, si vives en otro país de la UE, pedir ayuda al Centro Europeo del Consumidor.</p>
<h2>7. Términos de cada producto</h2>
<ul>
<li><strong>RecoverAnything</strong>: <a href="/es/recoveranything/terminos/">términos de uso (licencia)</a> · <a href="/es/recoveranything/reembolsos/">reembolsos</a> · <a href="/es/recoveranything/privacidad/">privacidad</a>.</li>
<li><strong>CAPAS</strong>: el núcleo es de código abierto con <a href="${CAPAS_LICENCIA}">licencia MIT</a>; las ediciones de pago se activan con una licencia firmada (ver las <a href="/es/#pricing">ediciones y precios</a>).</li>
</ul>
<h2>8. Ley aplicable</h2>
<p>Estos términos se rigen por la ley española. Los consumidores conservan los derechos que les reconoce la ley de su lugar de residencia.</p>`;
  return `<h1>Sales terms for apps by @angelazo</h1>
<p>These common terms apply to purchases of paid licenses of the apps published by @angelazo (owner of capas.dev, an individual): currently <strong>CAPAS</strong> and <strong>RecoverAnything</strong>. Each product also has its own terms (section 7). Contact: <a href="mailto:contacto@capas.dev">contacto@capas.dev</a>. Owner details: <a href="/aviso-legal/">legal notice</a>.</p>
<h2>1. Who sells</h2>
<p>The <strong>license to use</strong> each app is always granted by @angelazo. Payment is processed by <strong>Stripe</strong>: when Stripe Managed Payments is used, Stripe acts as reseller and merchant of record, charges you, handles taxes and issues the invoice, and its sale is also governed by Stripe's terms. Otherwise @angelazo sells directly and Stripe only processes the payment. Prices include applicable taxes unless stated otherwise at checkout. The <strong>total amount</strong>, with all taxes, is shown on Stripe's payment page <strong>before you confirm</strong> the purchase, and there are no extra delivery costs. CAPAS is sold in US dollars (USD) and RecoverAnything in euros (EUR). Payment methods: those offered on Stripe's payment page (card and others depending on your country).</p>
<p>RecoverAnything's paid plans are not on sale yet: until then only its free version is offered.</p>
<h2>2. How purchase works</h2>
<ul>
<li>Before paying you must <strong>accept these terms</strong> and the product's terms (checkbox on the payment page).</li>
<li>So that the license reaches you <strong>immediately</strong> by email, you <strong>expressly consent</strong> to immediate delivery of the digital content and <strong>acknowledge that once delivered you lose the 14-day right of withdrawal</strong> (art. 103 m of the Spanish consumer protection law, TRLGDCU).</li>
<li>You will receive a <strong>confirmation email</strong> with the purchase summary, the license key, these links and a record of that consent (this is the confirmation on a durable medium).</li>
<li>If a purchase were made <strong>without</strong> that express consent, or while the license has not been delivered to you, you may <strong>withdraw within 14 calendar days</strong> of the purchase without giving any reason: just say so in writing to <a href="mailto:contacto@capas.dev">contacto@capas.dev</a> (you may use the model withdrawal form of the TRLGDCU, but it is not required). We will refund you by the same payment method within 14 days at the latest.</li>
</ul>
<h2>3. Legal guarantee of conformity</h2>
<p>The digital content you buy carries the <strong>legal guarantee of conformity</strong> of the TRLGDCU, which <strong>cannot be excluded or limited</strong> by contract and is independent of the refund policy. If the program is not in conformity (for example, it does not work as described), you are entitled to have it brought into conformity or, if that is not possible, to a price reduction or termination of the contract, as provided by law. It covers lack of conformity existing when the license is delivered that becomes apparent within the following <strong>two years</strong> (art. 120 TRLGDCU). Write to <a href="mailto:contacto@capas.dev">contacto@capas.dev</a>.</p>
<h2>4. Refunds</h2>
<p>Summary: you can try the free version before buying, and refunds follow each product's policy. RecoverAnything: <a href="/recoveranything/reembolsos/">refund policy</a>. CAPAS: it has no separate refund policy; withdrawal and the legal guarantee in sections 2 and 3 apply, and a duplicate or erroneous charge is always refunded.</p>
<h2>5. Privacy</h2>
<p>Purchase data (for both CAPAS and RecoverAnything) is processed as explained in the capas.dev <a href="/privacidad/">privacy and cookie policy</a>. What the RecoverAnything program does on your computer: its <a href="/recoveranything/privacidad/">privacy policy</a>.</p>
<h2>6. Contact</h2>
<p>Questions, complaints or refund requests: <a href="mailto:contacto@capas.dev">contacto@capas.dev</a>. Consumers may also use the consumer channels of their country and the courts of their place of residence.</p>
<p><strong>Dispute resolution:</strong> the owner is not a member of any consumer alternative dispute resolution body or of the Spanish Consumer Arbitration System. The EU online dispute resolution (ODR) platform closed on 20 July 2025. You can file a complaint with the consumer authorities of your region or country and, if you live in another EU country, ask the European Consumer Centre for help.</p>
<h2>7. Terms of each product</h2>
<ul>
<li><strong>RecoverAnything</strong>: <a href="/recoveranything/terminos/">terms of use (license)</a> · <a href="/recoveranything/reembolsos/">refunds</a> · <a href="/recoveranything/privacidad/">privacy</a>.</li>
<li><strong>CAPAS</strong>: the core is open source under the <a href="${CAPAS_LICENCIA}">MIT license</a>; paid editions are activated with a signed license (see the <a href="/#pricing">editions and prices</a>).</li>
</ul>
<h2>8. Governing law</h2>
<p>These terms are governed by Spanish law. Consumers keep the rights granted by the law of their place of residence.</p>`;
}

// ---------- Política de privacidad y cookies de todo capas.dev ----------
// Cubre la web, el correo de contacto, la lista de espera, las compras (CAPAS y
// RecoverAnything) y lo que hacen los programas. Debe coincidir con lo que hacen de verdad
// el sitio (sin cookies ni recursos de terceros), worker/ (licencias de CAPAS), tienda/ del
// repositorio de RecoverAnything y el código de los dos programas. Revísala si cambia algo.
const PRIV_FECHA = { es: '5 de diciembre de 2026', en: '5 December 2026' };
function privacidadSitio(lang) {
  if (lang === 'es') return `<h1>Política de privacidad y cookies de capas.dev</h1>
<p>Versión 1.0 · Última actualización: ${PRIV_FECHA.es}</p>
<p>Esta política explica qué datos personales se tratan cuando visitas capas.dev, escribes al titular, te apuntas a la lista de espera o compras una licencia de CAPAS o de RecoverAnything, y qué hacen los propios programas. RecoverAnything tiene además su <a href="/es/recoveranything/privacidad/">política de privacidad del programa</a>, con el detalle de lo que guarda en tu equipo.</p>
<h2>Resumen</h2>
<ul>
<li>La web <strong>no usa cookies</strong>, ni analítica, ni publicidad, ni contenidos de terceros: las fuentes, las imágenes y los scripts se sirven desde capas.dev.</li>
<li>Solo tratamos tu correo (y los datos del pedido) si nos escribes, te apuntas a la lista de espera o compras.</li>
<li>No vendemos ni cedemos tus datos y no los usamos para publicidad ni para hacer perfiles.</li>
<li>CAPAS y RecoverAnything analizan tus archivos <strong>en tu equipo</strong>: tus archivos no se envían a ningún sitio.</li>
</ul>
<h2 id="responsable">1. Responsable del tratamiento</h2>
<ul>
<li>Responsable: @angelazo, persona física, titular de capas.dev (más datos en el <a href="/es/aviso-legal/">aviso legal</a>).</li>
${titularLineas('es')}
<li>Contacto para cualquier asunto de privacidad: <a href="mailto:contacto@capas.dev">contacto@capas.dev</a> (para RecoverAnything también <a href="mailto:recoveranything@capas.dev">recoveranything@capas.dev</a>).</li>
<li>No se ha designado delegado de protección de datos (no es obligatorio para esta actividad).</li>
</ul>
<h2 id="tratamientos">2. Qué datos tratamos, para qué, con qué base y cuánto tiempo</h2>
<h3 id="web">2.1. Visitas a la web</h3>
<p>Como en cualquier web, tu navegador envía tu <strong>dirección IP</strong>, el tipo de navegador, la página pedida y la hora. capas.dev se sirve a través de <strong>Cloudflare</strong>, que trata esos datos para entregar las páginas, protegerlas de ataques y abusos y, si una conexión falla, recibir informes técnicos de error de red. El titular no los usa para identificarte ni hace estadísticas de visitantes.</p>
<ul>
<li><strong>Base jurídica:</strong> interés legítimo en ofrecer una web que funcione y sea segura (art. 6.1.f RGPD).</li>
<li><strong>Conservación:</strong> los registros técnicos de Cloudflare se conservan durante un tiempo limitado y luego se borran.</li>
</ul>
<h3 id="contacto">2.2. Correo de contacto y soporte</h3>
<p>Si escribes a contacto@capas.dev o a recoveranything@capas.dev tratamos tu dirección de correo, tu nombre si lo das, el mensaje y lo que adjuntes (por ejemplo, un informe de fallo). Los mensajes llegan por el reenvío de correo de Cloudflare al buzón del titular.</p>
<ul>
<li><strong>Finalidad:</strong> contestarte y resolver lo que pides.</li>
<li><strong>Base jurídica:</strong> la ejecución del contrato o de medidas precontractuales si es sobre una compra (art. 6.1.b RGPD); en lo demás, el interés legítimo en atender a quien escribe (art. 6.1.f).</li>
<li><strong>Conservación:</strong> lo necesario para atenderte y, como máximo, un año después de cerrar la consulta, salvo que haga falta más tiempo para atender una reclamación.</li>
</ul>
<h3 id="lista">2.3. Lista de espera de RecoverAnything</h3>
${CFG.LISTA_ACTIVA
    ? '<p>Si te apuntas con el formulario guardamos tu <strong>correo</strong>, el plan que te interesa, el idioma, las fechas de alta y de confirmación y la versión del texto que aceptaste. Hay <strong>doble confirmación</strong>: solo quedas apuntado si pulsas el enlace del correo que te mandamos; las solicitudes sin confirmar se borran a las 48 horas.</p>'
    : '<p>Hoy te apuntas escribiendo a contacto@capas.dev con el asunto «Avísame RecoverAnything». Guardamos tu <strong>correo</strong> y lo que nos digas que te interesa (versión gratis, Pro o Técnico).</p>'}
<ul>
<li><strong>Finalidad:</strong> mandarte <strong>un aviso</strong> cuando salga lo que te interesa. Nada más: ni boletines ni publicidad.</li>
<li><strong>Base jurídica:</strong> tu <strong>consentimiento</strong> (art. 6.1.a RGPD). Puedes retirarlo cuando quieras ${CFG.LISTA_ACTIVA ? 'con el enlace de baja de cada correo o ' : ''}escribiendo a contacto@capas.dev, sin que afecte a lo hecho antes.</li>
<li><strong>Conservación:</strong> hasta que te des de baja o, como máximo, 12 meses después del lanzamiento.</li>
</ul>
<h3 id="compras">2.4. Compras de licencias (CAPAS y RecoverAnything)</h3>
<p>El pago se hace en la página de pago de <strong>Stripe</strong> (stripe.com). Los datos de la tarjeta los recibe solo Stripe; el titular no los ve. Del comprador se tratan el <strong>correo</strong>, el nombre, el país y los datos de facturación que pida Stripe, el producto, la edición o el plan, el importe, la moneda, la fecha, los números de pedido y si aceptaste los términos y la entrega inmediata.</p>
<ul>
<li><strong>Finalidad:</strong> entregarte la <strong>clave de licencia</strong> por correo y poder volver a mandártela; atender el desistimiento, la garantía, los reembolsos y el soporte; y cumplir las obligaciones fiscales y contables.</li>
<li><strong>Base jurídica:</strong> la ejecución del contrato (art. 6.1.b RGPD) y el cumplimiento de obligaciones legales, fiscales y de consumo (art. 6.1.c).</li>
<li><strong>Conservación:</strong> mientras pueda hacer falta reenviarte la clave o atender la garantía y, después, durante los plazos de la normativa fiscal y mercantil (hasta 6 años). El servidor de licencias de CAPAS guarda por cada pedido el correo, la edición, la clave y la fecha, y lo borra solo a los 6 años. RecoverAnything no tiene base de datos de clientes: su clave se vuelve a calcular a partir de los datos del pago en Stripe.</li>
<li>Cuando la venta se hace con <strong>Stripe Managed Payments</strong>, Stripe actúa como revendedor (<em>merchant of record</em>) y es responsable, por su cuenta, de los datos de la compraventa y de la factura: se aplica además su <a href="https://stripe.com/es/privacy">política de privacidad</a>.</li>
</ul>
<h3 id="descargas">2.5. Descargas</h3>
<p>Las descargas de CAPAS${CFG.DESCARGAS_ACTIVAS ? ' y de RecoverAnything' : ''} se sirven desde <strong>GitHub</strong> (github.com). Al descargar, GitHub recibe tu IP como en cualquier visita a una web, y la trata como responsable según su propia declaración de privacidad.</p>
<h3 id="programas">2.6. Lo que hacen los programas</h3>
<ul>
<li><strong>CAPAS</strong> analiza los archivos en tu equipo y nunca ejecuta ni envía lo que analiza. Para avisarte de versiones nuevas consulta la última versión publicada en <strong>GitHub</strong> (api.github.com) al arrancar (se desactiva en la casilla «Buscar actualizaciones al iniciar») o cuando lo pides; GitHub recibe tu IP y un identificador del programa, nada más. La licencia se comprueba sin conexión y no lleva datos personales. La API REST de Studio solo escucha en tu propio equipo.</li>
<li><strong>RecoverAnything</strong> no se conecta a Internet por su cuenta. Solo si pulsas «Buscar actualizaciones» hace una petición a capas.dev (Cloudflare recibe tu IP). La licencia se comprueba sin conexión; lleva el correo de la compra, pero se queda en tu equipo. Los informes de fallo se guardan en tu equipo y no se envían. Detalle: <a href="/es/recoveranything/privacidad/">política de privacidad del programa</a>.</li>
<li><strong>Puente con IAs (MCP)</strong> de los dos programas: el servidor funciona en tu equipo. Si conectas un asistente de IA, ese asistente recibe lo que lee a través del programa (listas de archivos, vistas previas o fragmentos), y lo trata el proveedor que <strong>tú</strong> elijas según su propia política; el titular no recibe nada. Para material privado, usa un modelo que funcione en tu equipo.</li>
</ul>
<h2 id="destinatarios">3. Destinatarios y encargados del tratamiento</h2>
<p>No cedemos tus datos a nadie para sus propios fines, salvo obligación legal (por ejemplo, a la Agencia Tributaria o a un juzgado). Los tratan, por cuenta del titular y con contrato de encargo de tratamiento, estos proveedores:</p>
<ul>
<li><strong>Cloudflare, Inc.</strong> (EE. UU.): alojamiento y entrega de la web, protección frente a ataques, reenvío del correo y los servidores de licencias y de la lista de espera (Workers y KV).</li>
<li><strong>Stripe</strong> (Stripe Payments Europe, Ltd., Irlanda, y empresas de su grupo): pagos. Con Managed Payments, además, responsable por su cuenta de la venta (ver 2.4).</li>
<li><strong>Resend</strong> (EE. UU.): envío de los correos con la clave de licencia${CFG.LISTA_ACTIVA ? ' y de los de la lista de espera' : ''}.</li>
<li>El proveedor del buzón de correo del titular, donde llegan los mensajes de contacto y soporte.</li>
<li>En su caso, la asesoría fiscal del titular, para las obligaciones fiscales y contables.</li>
</ul>
<p><strong>GitHub, Inc.</strong> (EE. UU.) trata tu IP como responsable independiente cuando descargas o cuando CAPAS busca actualizaciones (ver 2.5 y 2.6).</p>
<h2 id="transferencias">4. Transferencias internacionales</h2>
<p>Cloudflare, Stripe, Resend y GitHub pueden tratar datos en Estados Unidos u otros países fuera del Espacio Económico Europeo. Esas transferencias se amparan en la decisión de adecuación del <strong>Marco de Privacidad de Datos UE-EE. UU.</strong> (<em>EU-U.S. Data Privacy Framework</em>) para las empresas adheridas a él y, en su defecto, en las <strong>cláusulas contractuales tipo</strong> de la Comisión Europea (art. 46 RGPD) incluidas en sus contratos de tratamiento de datos. Puedes pedir más información en contacto@capas.dev.</p>
<h2 id="derechos">5. Tus derechos</h2>
<p>Puedes pedir el <strong>acceso</strong> a tus datos, su <strong>rectificación</strong> o <strong>supresión</strong>, la <strong>limitación</strong> del tratamiento, la <strong>portabilidad</strong> y <strong>oponerte</strong> al tratamiento basado en el interés legítimo, y <strong>retirar tu consentimiento</strong> en cualquier momento. Escribe a <a href="mailto:contacto@capas.dev">contacto@capas.dev</a> desde la dirección afectada o indicándola; si hay dudas sobre tu identidad podremos pedirte lo mínimo para comprobarla. Contestamos en un mes como máximo (ampliable dos meses más en casos complejos, avisándote). Borrar tus datos de compra no anula tu licencia, pero puede impedir que se te vuelva a mandar la clave; los datos que la ley obliga a conservar se bloquean hasta que venza su plazo.</p>
<p>Si crees que no hemos atendido bien tus derechos, puedes reclamar ante la <strong>Agencia Española de Protección de Datos</strong> (C/ Jorge Juan, 6, 28001 Madrid; <a href="https://www.aepd.es">www.aepd.es</a>) o ante la autoridad de protección de datos de tu país.</p>
<h2 id="obligatorio">6. Datos obligatorios y decisiones automatizadas</h2>
<p>Para comprar hace falta un correo (es donde se entrega la licencia) y para la lista de espera también; sin él no podemos hacerlo. No se toman decisiones automatizadas con efectos sobre ti ni se elaboran perfiles.</p>
<h2 id="seguridad">7. Seguridad</h2>
<p>Pedimos los mínimos datos, todo viaja cifrado (HTTPS), los secretos de los servidores (claves de firma y de los proveedores) no están en el código y el acceso de administración exige un secreto. Si hubiera una brecha de seguridad con riesgo para ti, se notificaría a la AEPD y, si el riesgo fuera alto, también a ti.</p>
<h2 id="cookies">8. Cookies y almacenamiento en tu navegador</h2>
<p><strong>capas.dev no instala cookies</strong>, propias ni de terceros, ni usa analítica, píxeles de seguimiento ni publicidad. Por eso no hay aviso ni banner de cookies.</p>
<p>Lo único que la web puede guardar en tu navegador es una <strong>preferencia que eliges tú</strong>, en el almacenamiento local (<code>localStorage</code>), que no se envía a ningún servidor:</p>
<ul>
<li><code>capas-theme</code>: el tema claro u oscuro, si pulsas el botón ◐. Se guarda hasta que lo borres.</li>
<li><code>capas-lang</code>: el idioma, si pulsas el botón EN/ES de la portada de CAPAS. Se guarda hasta que lo borres.</li>
</ul>
<p>Sirven solo para darte el servicio que pides (recordar tu elección), por lo que están exentas de consentimiento (art. 22.2 de la LSSI y guía sobre el uso de las cookies de la AEPD). Puedes borrarlas desde la configuración de tu navegador («Borrar datos de sitios»).</p>
<p>Otros detalles:</p>
<ul>
<li>Cloudflare puede instalar una <strong>cookie técnica de seguridad</strong> (como <code>__cf_bm</code> o <code>cf_clearance</code>) solo si detecta tráfico sospechoso o tiene que hacer una comprobación anti-bots. Es necesaria para proteger la web y está exenta de consentimiento.</li>
<li>Para proteger las direcciones de correo frente al spam, la web carga un pequeño script de Cloudflare desde el propio capas.dev que las descifra en tu navegador. No usa cookies ni envía datos.</li>
<li>Al pulsar «Comprar» pasas a la página de pago de Stripe (stripe.com) y, al descargar, a GitHub: son otras webs con sus propias políticas de cookies.</li>
</ul>
<p>Si algún día se añaden cookies que no sean técnicas (por ejemplo, de analítica), se pedirá antes tu consentimiento, con la opción de rechazarlas tan fácil como la de aceptarlas.</p>
<h2 id="cambios">9. Cambios</h2>
<p>Si esta política cambia, la versión vigente estará en esta página con su fecha. Si el cambio es importante y tenemos tu correo por una compra o por la lista de espera, te avisaremos.</p>`;
  return `<h1>capas.dev privacy and cookie policy</h1>
<p>Version 1.0 · Last updated: ${PRIV_FECHA.en}</p>
<p>This policy explains which personal data is processed when you visit capas.dev, write to the owner, join the waiting list or buy a CAPAS or RecoverAnything license, and what the programs themselves do. RecoverAnything also has its <a href="/recoveranything/privacidad/">program privacy policy</a>, detailing what it stores on your computer.</p>
<h2>Summary</h2>
<ul>
<li>The website <strong>uses no cookies</strong>, no analytics, no ads and no third-party content: fonts, images and scripts are served from capas.dev.</li>
<li>We only process your email (and order data) if you write to us, join the waiting list or buy.</li>
<li>We do not sell or share your data and do not use it for advertising or profiling.</li>
<li>CAPAS and RecoverAnything analyze your files <strong>on your computer</strong>: your files are not sent anywhere.</li>
</ul>
<h2 id="responsable">1. Controller</h2>
<ul>
<li>Controller: @angelazo, an individual, owner of capas.dev (more details in the <a href="/aviso-legal/">legal notice</a>).</li>
${titularLineas('en')}
<li>Contact for any privacy matter: <a href="mailto:contacto@capas.dev">contacto@capas.dev</a> (for RecoverAnything also <a href="mailto:recoveranything@capas.dev">recoveranything@capas.dev</a>).</li>
<li>No data protection officer has been appointed (not required for this activity).</li>
</ul>
<h2 id="tratamientos">2. What data we process, why, on what basis and for how long</h2>
<h3 id="web">2.1. Website visits</h3>
<p>As with any website, your browser sends your <strong>IP address</strong>, browser type, the page requested and the time. capas.dev is served through <strong>Cloudflare</strong>, which processes this data to deliver the pages, protect them from attacks and abuse and, if a connection fails, receive technical network error reports. The owner does not use it to identify you and keeps no visitor statistics.</p>
<ul>
<li><strong>Legal basis:</strong> legitimate interest in running a working, secure website (art. 6(1)(f) GDPR).</li>
<li><strong>Retention:</strong> Cloudflare's technical logs are kept for a limited time and then deleted.</li>
</ul>
<h3 id="contacto">2.2. Contact and support email</h3>
<p>If you write to contacto@capas.dev or recoveranything@capas.dev we process your email address, your name if you give it, the message and anything you attach (for example, a crash report). Messages reach the owner's mailbox through Cloudflare's email forwarding.</p>
<ul>
<li><strong>Purpose:</strong> to reply and solve what you ask.</li>
<li><strong>Legal basis:</strong> performance of the contract or pre-contractual steps if it is about a purchase (art. 6(1)(b) GDPR); otherwise, legitimate interest in answering people who write (art. 6(1)(f)).</li>
<li><strong>Retention:</strong> as long as needed to help you and at most one year after the query is closed, unless longer is needed to handle a claim.</li>
</ul>
<h3 id="lista">2.3. RecoverAnything waiting list</h3>
${CFG.LISTA_ACTIVA
    ? '<p>If you sign up with the form we store your <strong>email</strong>, the plan you are interested in, the language, the sign-up and confirmation dates and the version of the text you accepted. There is <strong>double opt-in</strong>: you are only signed up if you click the link in the email we send you; unconfirmed requests are deleted after 48 hours.</p>'
    : '<p>Today you sign up by writing to contacto@capas.dev with the subject “Avísame RecoverAnything”. We keep your <strong>email</strong> and what you tell us you are interested in (free version, Pro or Technician).</p>'}
<ul>
<li><strong>Purpose:</strong> to send you <strong>one notice</strong> when what you are interested in launches. Nothing else: no newsletters or ads.</li>
<li><strong>Legal basis:</strong> your <strong>consent</strong> (art. 6(1)(a) GDPR). You can withdraw it at any time ${CFG.LISTA_ACTIVA ? 'with the unsubscribe link in every email or ' : ''}by writing to contacto@capas.dev, without affecting what was done before.</li>
<li><strong>Retention:</strong> until you unsubscribe or, at most, 12 months after the launch.</li>
</ul>
<h3 id="compras">2.4. License purchases (CAPAS and RecoverAnything)</h3>
<p>Payment is made on <strong>Stripe</strong>'s payment page (stripe.com). Card details go only to Stripe; the owner never sees them. For the buyer we process the <strong>email</strong>, the name, country and billing details Stripe asks for, the product, edition or plan, amount, currency, date, order numbers and whether you accepted the terms and immediate delivery.</p>
<ul>
<li><strong>Purpose:</strong> to deliver your <strong>license key</strong> by email and be able to resend it; to handle withdrawal, the guarantee, refunds and support; and to meet tax and accounting obligations.</li>
<li><strong>Legal basis:</strong> performance of the contract (art. 6(1)(b) GDPR) and compliance with legal, tax and consumer obligations (art. 6(1)(c)).</li>
<li><strong>Retention:</strong> as long as the key may need resending or the guarantee may apply and then for the periods required by tax and commercial law (up to 6 years). The CAPAS license server keeps, per order, the email, edition, key and date, and deletes them automatically after 6 years. RecoverAnything has no customer database: its key is recomputed from the payment data in Stripe.</li>
<li>When the sale uses <strong>Stripe Managed Payments</strong>, Stripe acts as reseller (merchant of record) and is a controller in its own right for the sale and the invoice: its <a href="https://stripe.com/privacy">privacy policy</a> also applies.</li>
</ul>
<h3 id="descargas">2.5. Downloads</h3>
<p>Downloads of CAPAS${CFG.DESCARGAS_ACTIVAS ? ' and RecoverAnything' : ''} are served from <strong>GitHub</strong> (github.com). When you download, GitHub receives your IP as with any website visit and processes it as a controller under its own privacy statement.</p>
<h3 id="programas">2.6. What the programs do</h3>
<ul>
<li><strong>CAPAS</strong> analyzes files on your computer and never runs or sends what it analyzes. To tell you about new versions it asks <strong>GitHub</strong> (api.github.com) for the latest published version at startup (you can turn this off with the “Check for updates on startup” checkbox) or when you ask; GitHub receives your IP and a program identifier, nothing else. The license is checked offline and contains no personal data. Studio's REST API only listens on your own computer.</li>
<li><strong>RecoverAnything</strong> does not connect to the Internet on its own. Only if you press “Check for updates” does it make one request to capas.dev (Cloudflare receives your IP). The license is checked offline; it carries the purchase email, but stays on your computer. Crash reports are saved on your computer and not sent. Details: <a href="/recoveranything/privacidad/">program privacy policy</a>.</li>
<li><strong>AI bridge (MCP)</strong> in both programs: the server runs on your computer. If you connect an AI assistant, that assistant receives what it reads through the program (file lists, previews or excerpts) and it is processed by the provider <strong>you</strong> choose under its own policy; the owner receives nothing. For private material, use a model that runs on your computer.</li>
</ul>
<h2 id="destinatarios">3. Recipients and processors</h2>
<p>We do not share your data with anyone for their own purposes, except where required by law (for example, to the tax authority or a court). These providers process it on the owner's behalf under a data processing agreement:</p>
<ul>
<li><strong>Cloudflare, Inc.</strong> (USA): hosting and delivery of the website, protection against attacks, email forwarding and the license and waiting-list servers (Workers and KV).</li>
<li><strong>Stripe</strong> (Stripe Payments Europe, Ltd., Ireland, and its group companies): payments. With Managed Payments, also a controller in its own right for the sale (see 2.4).</li>
<li><strong>Resend</strong> (USA): sending the license key emails${CFG.LISTA_ACTIVA ? ' and the waiting-list emails' : ''}.</li>
<li>The provider of the owner's mailbox, where contact and support messages arrive.</li>
<li>Where applicable, the owner's tax adviser, for tax and accounting obligations.</li>
</ul>
<p><strong>GitHub, Inc.</strong> (USA) processes your IP as an independent controller when you download or when CAPAS checks for updates (see 2.5 and 2.6).</p>
<h2 id="transferencias">4. International transfers</h2>
<p>Cloudflare, Stripe, Resend and GitHub may process data in the United States or other countries outside the European Economic Area. These transfers rely on the adequacy decision for the <strong>EU-U.S. Data Privacy Framework</strong> for the companies certified under it and, failing that, on the European Commission's <strong>Standard Contractual Clauses</strong> (art. 46 GDPR) included in their data processing agreements. You can ask for more information at contacto@capas.dev.</p>
<h2 id="derechos">5. Your rights</h2>
<p>You can request <strong>access</strong> to your data, its <strong>rectification</strong> or <strong>erasure</strong>, <strong>restriction</strong> of processing and <strong>portability</strong>, <strong>object</strong> to processing based on legitimate interest, and <strong>withdraw your consent</strong> at any time. Write to <a href="mailto:contacto@capas.dev">contacto@capas.dev</a> from the address concerned or stating it; if there is doubt about your identity we may ask for the minimum needed to verify it. We reply within one month at most (extendable by two more months in complex cases, after telling you). Erasing your purchase data does not cancel your license, but may prevent the key from being resent; data the law requires us to keep is blocked until its period expires.</p>
<p>If you think we have not handled your rights properly, you can lodge a complaint with the <strong>Spanish Data Protection Agency</strong> (AEPD, C/ Jorge Juan, 6, 28001 Madrid, Spain; <a href="https://www.aepd.es">www.aepd.es</a>) or with the data protection authority of your country.</p>
<h2 id="obligatorio">6. Mandatory data and automated decisions</h2>
<p>An email address is needed to buy (it is where the license is delivered) and for the waiting list; without it we cannot do either. No automated decisions with effects on you are made and no profiles are built.</p>
<h2 id="seguridad">7. Security</h2>
<p>We ask for the minimum data, everything travels encrypted (HTTPS), server secrets (signing keys and provider keys) are not in the code and administrative access requires a secret. If there were a security breach with risk to you, it would be notified to the AEPD and, if the risk were high, to you as well.</p>
<h2 id="cookies">8. Cookies and storage in your browser</h2>
<p><strong>capas.dev sets no cookies</strong>, first-party or third-party, and uses no analytics, tracking pixels or ads. That is why there is no cookie notice or banner.</p>
<p>The only thing the website may store in your browser is a <strong>preference you choose</strong>, in local storage (<code>localStorage</code>), which is never sent to any server:</p>
<ul>
<li><code>capas-theme</code>: the light or dark theme, if you press the ◐ button. Kept until you delete it.</li>
<li><code>capas-lang</code>: the language, if you press the EN/ES button on the CAPAS home page. Kept until you delete it.</li>
</ul>
<p>They only serve to provide the service you ask for (remembering your choice), so they are exempt from consent (art. 22.2 of the Spanish LSSI and the AEPD's guide on the use of cookies). You can delete them in your browser settings (“Clear site data”).</p>
<p>Other details:</p>
<ul>
<li>Cloudflare may set a <strong>technical security cookie</strong> (such as <code>__cf_bm</code> or <code>cf_clearance</code>) only if it detects suspicious traffic or has to run an anti-bot check. It is necessary to protect the website and exempt from consent.</li>
<li>To protect email addresses from spam, the website loads a small Cloudflare script from capas.dev itself that decodes them in your browser. It uses no cookies and sends no data.</li>
<li>When you press “Buy” you go to Stripe's payment page (stripe.com), and when you download, to GitHub: these are other websites with their own cookie policies.</li>
</ul>
<p>If non-technical cookies (for example, analytics) are ever added, your consent will be asked first, with rejecting as easy as accepting.</p>
<h2 id="cambios">9. Changes</h2>
<p>If this policy changes, the current version will be on this page with its date. If the change is significant and we have your email from a purchase or the waiting list, we will let you know.</p>`;
}

// ---------- Principal ----------
const repo = repoRA();
console.log('Fuente: ' + repo);
const docs = [['terminos', 'TERMINOS.md'], ['privacidad', 'PRIVACIDAD.md'], ['reembolsos', 'REEMBOLSOS.md']];
for (const [slug, f] of docs) {
  const { es, en } = partes(fs.readFileSync(path.join(repo, 'legal', f), 'utf8'));
  // La política del programa remite a la del sitio (web, cookies, contacto, CAPAS).
  const nota = slug !== 'privacidad' ? { es: '', en: '' } : {
    es: '<p class="small">La web capas.dev, sus cookies (no usa ninguna), el correo de contacto, la lista de espera y las compras de CAPAS se explican en la <a href="/es/privacidad/">política de privacidad y cookies de capas.dev</a>.</p>\n',
    en: '<p class="small">The capas.dev website, its cookies (it uses none), contact emails, the waiting list and CAPAS purchases are covered by the <a href="/privacidad/">capas.dev privacy and cookie policy</a>.</p>\n' };
  LANG = 'es'; escribe('es', slug, pagina('es', slug, nota.es + mdBlocks(limpiar(es))));
  LANG = 'en'; escribe('en', slug, pagina('en', slug, nota.en + mdBlocks(limpiar(en))));
}
// Páginas de todo el sitio: /terminos/ y /aviso-legal/ (+ /es/). El aviso legal de
// RecoverAnything redirige aquí desde docs/_redirects.
for (const lang of ['es', 'en']) {
  for (const [slug, f] of [['terminos', terminosVenta], ['aviso-legal', avisoLegal], ['privacidad', privacidadSitio]]) {
    const dir = path.join(DOCS, lang === 'es' ? 'es' : '', slug);
    fs.mkdirSync(dir, { recursive: true });
    const html = pagina(lang, slug, f(lang), 'sitio');
    fs.writeFileSync(path.join(dir, 'index.html'), html);
    console.log(path.relative(path.join(DOCS, '..'), path.join(dir, 'index.html')), html.length + ' bytes');
  }
}

const terceros = fs.readFileSync(path.join(repo, 'TERCEROS.txt'), 'utf8').replace(/\r\n/g, '\n');
const intro = {
  es: '<h1>Licencias de terceros</h1>\n<p>RecoverAnything incluye bibliotecas de código abierto que conservan sus propias licencias. Este es el texto que se incluye en cada descarga (<code>TERCEROS.txt</code>).</p>\n',
  en: '<h1>Third-party licenses</h1>\n<p>RecoverAnything includes open-source libraries that keep their own licenses. This is the text shipped with every download (<code>TERCEROS.txt</code>).</p>\n',
};
for (const lang of ['es', 'en']) escribe(lang, 'terceros', pagina(lang, 'terceros', intro[lang] + '<pre tabindex="0">' + esc(terceros) + '</pre>'));
