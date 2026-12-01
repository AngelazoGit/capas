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
// El aviso legal (LSSI art. 10) se escribe aquí, con datos pendientes marcados.
//
// Se puede volver a ejecutar cuando se revisen los textos; no necesita dependencias.
//   node docs/tools/legal_recoveranything.js [carpeta del repositorio RecoverAnything]
// Por defecto: $RECOVERANYTHING_REPO, ../RecoverAnything junto a este repositorio o
// /home/user/RecoverAnything.

const fs = require('fs');
const path = require('path');

const DOCS = path.join(__dirname, '..');
const BASE = 'https://capas.dev';

// Mientras los textos sean una plantilla pendiente de revisión se muestra el aviso
// y las páginas llevan noindex. Pon false cuando estén revisados por un abogado.
const PENDIENTE_REVISION = true;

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
    pre: '', alt: 'es', home: '← RecoverAnything', nav: 'Main', dl: 'Download', skip: 'Skip to content', theme: 'Toggle light/dark theme',
    terms: 'Terms', privacy: 'Privacy', refunds: 'Refunds', notice: 'Legal notice', third: 'Third-party licenses',
    copy: '© 2026 @angelazo · All rights reserved', other: 'Leer en español',
    banner: '<b>Template pending review.</b> This text is a draft that the author and a lawyer must review before it takes legal effect. Details in brackets are pending.',
    s: { terminos: ['Terms of use', 'Terms of use (End-User License Agreement) of RecoverAnything.'], privacidad: ['Privacy policy', 'How RecoverAnything and its website handle your data.'],
      reembolsos: ['Refund policy', 'Refund policy for RecoverAnything.'], 'aviso-legal': ['Legal notice', 'Legal notice of the RecoverAnything website (Spanish LSSI, art. 10).'],
      terceros: ['Third-party licenses', 'Open-source libraries included in RecoverAnything and their licenses.'] },
  },
  es: {
    pre: '/es', alt: 'en', home: '← RecoverAnything', nav: 'Principal', dl: 'Descargar', skip: 'Saltar al contenido', theme: 'Cambiar tema claro/oscuro',
    terms: 'Términos', privacy: 'Privacidad', refunds: 'Reembolsos', notice: 'Aviso legal', third: 'Licencias de terceros',
    copy: '© 2026 @angelazo · Todos los derechos reservados', other: 'Read in English',
    banner: '<b>Plantilla pendiente de revisión.</b> Este texto es un borrador que el autor y un abogado deben revisar antes de que tenga efecto legal. Los datos entre corchetes están pendientes.',
    s: { terminos: ['Términos de uso', 'Términos de uso (licencia de usuario final) de RecoverAnything.'], privacidad: ['Política de privacidad', 'Cómo tratan tus datos RecoverAnything y su web.'],
      reembolsos: ['Política de reembolsos', 'Política de reembolsos de RecoverAnything.'], 'aviso-legal': ['Aviso legal', 'Aviso legal de la web de RecoverAnything (LSSI, art. 10).'],
      terceros: ['Licencias de terceros', 'Bibliotecas de código abierto incluidas en RecoverAnything y sus licencias.'] },
  },
};

function pagina(lang, slug, bodyHtml) {
  const t = L[lang], o = L[lang === 'en' ? 'es' : 'en'];
  const p = `/recoveranything/${slug}/`;
  const url = BASE + t.pre + p;
  const title = t.s[slug][0] + ' — RecoverAnything';
  const desc = t.s[slug][1];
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
<meta property="og:image" content="${BASE}/recoveranything/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="alternate" hreflang="en" href="${BASE}${p}">
<link rel="alternate" hreflang="es" href="${BASE}/es${p}">
<link rel="alternate" hreflang="x-default" href="${BASE}${p}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600&display=swap">
<link rel="stylesheet" href="/recoveranything/ra.css">
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<header class="bar">
  <div class="wrap">
    <a class="wordmark" href="${t.pre}/recoveranything/" aria-label="RecoverAnything">${MARK}<span class="nm">RECOVER<b>ANYTHING</b></span></a>
    <nav aria-label="${t.nav}">
      <a class="nl" href="${t.pre}/recoveranything/">${t.home}</a>
      <a class="tbtn lang" href="${o.pre}${p}" hreflang="${o === L.es ? 'es' : 'en'}" lang="${o === L.es ? 'es' : 'en'}" title="${lang === 'en' ? 'Español' : 'English'}" aria-label="${lang === 'en' ? 'Español' : 'English'}"><span${lang === 'en' ? ' class="on"' : ''}>EN</span>/<span${lang === 'es' ? ' class="on"' : ''}>ES</span></a>
      <button class="tbtn" id="themeBtn" type="button" aria-label="${t.theme}" title="${t.theme}">◐</button>
      <a class="btn btn-pri btn-sm" href="${t.pre}/recoveranything/#download">${t.dl}</a>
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
      <a href="${t.pre}/recoveranything/terminos/">${t.terms}</a>
      <a href="${t.pre}/recoveranything/privacidad/">${t.privacy}</a>
      <a href="${t.pre}/recoveranything/reembolsos/">${t.refunds}</a>
      <a href="${t.pre}/recoveranything/aviso-legal/">${t.notice}</a>
      <a href="${t.pre}/recoveranything/terceros/">${t.third}</a>
      <a href="mailto:recoveranything@capas.dev">recoveranything@capas.dev</a>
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

// ---------- Aviso legal (LSSI art. 10) ----------
const P = s => '<span class="pending">' + s + '</span>';
function avisoLegal(lang) {
  if (lang === 'es') return `<h1>Aviso legal</h1>
<p>En cumplimiento del artículo 10 de la Ley 34/2002, de servicios de la sociedad de la información y de comercio electrónico (LSSI-CE), se facilitan los datos del titular de este sitio web.</p>
<h2>Titular</h2>
<ul>
<li>Titular: ${P('[NOMBRE O RAZÓN SOCIAL]')} (nombre comercial: @angelazo)</li>
<li>NIF: ${P('[NIF]')}</li>
<li>Domicilio: ${P('[DIRECCIÓN]')}</li>
<li>Correo electrónico de contacto: <a href="mailto:recoveranything@capas.dev">recoveranything@capas.dev</a></li>
<li>Datos de inscripción registral, si procede: ${P('[SI PROCEDE]')}</li>
<li>Sitio web: <a href="https://capas.dev/recoveranything/">capas.dev/recoveranything</a></li>
</ul>
<p><em>Los datos entre corchetes están pendientes: el titular los completará antes de la venta de los planes de pago.</em></p>
<h2>Objeto</h2>
<p>Esta web presenta el programa RecoverAnything, permite descargar su versión gratuita y, cuando estén disponibles, apuntarse a la lista de espera de los planes de pago.</p>
<h2>Propiedad intelectual</h2>
<p>El programa, los textos, las imágenes y el diseño de esta web son del titular, todos los derechos reservados, salvo las bibliotecas de terceros, que mantienen sus licencias (ver <a href="/es/recoveranything/terceros/">licencias de terceros</a>). El uso del programa se rige por los <a href="/es/recoveranything/terminos/">términos de uso</a>.</p>
<h2>Responsabilidad</h2>
<p>El titular se esfuerza por que la información de esta web sea exacta, pero no garantiza que esté libre de errores. Ningún programa de recuperación puede garantizar que se recupere un archivo concreto; ver los términos de uso.</p>
<h2>Datos personales</h2>
<p>El tratamiento de datos personales se describe en la <a href="/es/recoveranything/privacidad/">política de privacidad</a>.</p>
<h2>Ley aplicable</h2>
<p>Este aviso se rige por la ley española. Los consumidores conservan los derechos que les reconoce la ley de su lugar de residencia.</p>`;
  return `<h1>Legal notice</h1>
<p>In accordance with article 10 of Spanish Law 34/2002 on information society services and electronic commerce (LSSI-CE), the details of the owner of this website are provided below.</p>
<h2>Owner</h2>
<ul>
<li>Owner: ${P('[NOMBRE O RAZÓN SOCIAL]')} (trade name: @angelazo)</li>
<li>Tax ID (NIF): ${P('[NIF]')}</li>
<li>Address: ${P('[DIRECCIÓN]')}</li>
<li>Contact email: <a href="mailto:recoveranything@capas.dev">recoveranything@capas.dev</a></li>
<li>Commercial register details, if applicable: ${P('[IF APPLICABLE]')}</li>
<li>Website: <a href="https://capas.dev/recoveranything/">capas.dev/recoveranything</a></li>
</ul>
<p><em>Bracketed details are pending: the owner will complete them before the paid plans go on sale.</em></p>
<h2>Purpose</h2>
<p>This website presents the RecoverAnything program, lets you download its free version and, when they are available, join the waitlist for the paid plans.</p>
<h2>Intellectual property</h2>
<p>The program, texts, images and design of this website belong to the owner, all rights reserved, except third-party libraries, which keep their own licenses (see <a href="/recoveranything/terceros/">third-party licenses</a>). Use of the program is governed by the <a href="/recoveranything/terminos/">terms of use</a>.</p>
<h2>Liability</h2>
<p>The owner strives to keep the information on this website accurate but does not guarantee it is free of errors. No recovery program can guarantee that a specific file will be recovered; see the terms of use.</p>
<h2>Personal data</h2>
<p>The processing of personal data is described in the <a href="/recoveranything/privacidad/">privacy policy</a>.</p>
<h2>Governing law</h2>
<p>This notice is governed by Spanish law. Consumers keep the rights granted by the law of their place of residence.</p>`;
}

// ---------- Principal ----------
const repo = repoRA();
console.log('Fuente: ' + repo);
const docs = [['terminos', 'TERMINOS.md'], ['privacidad', 'PRIVACIDAD.md'], ['reembolsos', 'REEMBOLSOS.md']];
for (const [slug, f] of docs) {
  const { es, en } = partes(fs.readFileSync(path.join(repo, 'legal', f), 'utf8'));
  LANG = 'es'; escribe('es', slug, pagina('es', slug, mdBlocks(limpiar(es))));
  LANG = 'en'; escribe('en', slug, pagina('en', slug, mdBlocks(limpiar(en))));
}
escribe('es', 'aviso-legal', pagina('es', 'aviso-legal', avisoLegal('es')));
escribe('en', 'aviso-legal', pagina('en', 'aviso-legal', avisoLegal('en')));

const terceros = fs.readFileSync(path.join(repo, 'TERCEROS.txt'), 'utf8').replace(/\r\n/g, '\n');
const intro = {
  es: '<h1>Licencias de terceros</h1>\n<p>RecoverAnything incluye bibliotecas de código abierto que conservan sus propias licencias. Este es el texto que se incluye en cada descarga (<code>TERCEROS.txt</code>).</p>\n',
  en: '<h1>Third-party licenses</h1>\n<p>RecoverAnything includes open-source libraries that keep their own licenses. This is the text shipped with every download (<code>TERCEROS.txt</code>).</p>\n',
};
for (const lang of ['es', 'en']) escribe(lang, 'terceros', pagina(lang, 'terceros', intro[lang] + '<pre tabindex="0">' + esc(terceros) + '</pre>'));
