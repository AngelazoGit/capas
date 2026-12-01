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
const CFG = require('./recoveranything_config.js'); // DESCARGAS_ACTIVAS / LISTA_ACTIVA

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
    pre: '', alt: 'es', home: 'RecoverAnything', capas: 'CAPAS', sales: 'Sales terms', nav: 'Main', dl: 'Download', notify: 'Notify me', skip: 'Skip to content', theme: 'Toggle light/dark theme',
    terms: 'Terms', privacy: 'Privacy', refunds: 'Refunds', notice: 'Legal notice', third: 'Third-party licenses',
    contact: 'Contact', copy: '© 2026 @angelazo · All rights reserved', other: 'Leer en español',
    banner: '<b>Template pending review.</b> This text is a draft that the author and a lawyer must review before it takes legal effect.',
    s: { terminos: ['Terms of use', 'Terms of use (End-User License Agreement) of RecoverAnything.'], privacidad: ['Privacy policy', 'How RecoverAnything and its website handle your data.'],
      reembolsos: ['Refund policy', 'Refund policy for RecoverAnything.'], 'aviso-legal': ['Legal notice', 'Legal notice of the RecoverAnything website (Spanish LSSI, art. 10).'],
      terceros: ['Third-party licenses', 'Open-source libraries included in RecoverAnything and their licenses.'],
      sterminos: ['Sales terms', 'Sales terms for apps by @angelazo (CAPAS and RecoverAnything): who sells, how purchase works, legal guarantee, refunds and privacy.'],
      saviso: ['Legal notice', 'Legal notice of capas.dev (Spanish LSSI, art. 10).'] },
  },
  es: {
    pre: '/es', alt: 'en', home: 'RecoverAnything', capas: 'CAPAS', sales: 'Términos de venta', nav: 'Principal', dl: 'Descargar', notify: 'Avísame', skip: 'Saltar al contenido', theme: 'Cambiar tema claro/oscuro',
    terms: 'Términos', privacy: 'Privacidad', refunds: 'Reembolsos', notice: 'Aviso legal', third: 'Licencias de terceros',
    contact: 'Contacto', copy: '© 2026 @angelazo · Todos los derechos reservados', other: 'Read in English',
    banner: '<b>Plantilla pendiente de revisión.</b> Este texto es un borrador que el autor y un abogado deben revisar antes de que tenga efecto legal.',
    s: { terminos: ['Términos de uso', 'Términos de uso (licencia de usuario final) de RecoverAnything.'], privacidad: ['Política de privacidad', 'Cómo tratan tus datos RecoverAnything y su web.'],
      reembolsos: ['Política de reembolsos', 'Política de reembolsos de RecoverAnything.'], 'aviso-legal': ['Aviso legal', 'Aviso legal de la web de RecoverAnything (LSSI, art. 10).'],
      terceros: ['Licencias de terceros', 'Bibliotecas de código abierto incluidas en RecoverAnything y sus licencias.'],
      sterminos: ['Términos de venta', 'Términos de venta de las apps de @angelazo (CAPAS y RecoverAnything): quién vende, cómo es la compra, garantía legal, reembolsos y privacidad.'],
      saviso: ['Aviso legal', 'Aviso legal de capas.dev (LSSI, art. 10).'] },
  },
};

// ruta: 'ra' (páginas de RecoverAnything, /recoveranything/<slug>/) o 'sitio' (páginas de
// todo capas.dev: /terminos/ y /aviso-legal/).
function pagina(lang, slug, bodyHtml, ruta = 'ra') {
  const t = L[lang], o = L[lang === 'en' ? 'es' : 'en'];
  const sitio = ruta === 'sitio';
  const key = sitio ? (slug === 'terminos' ? 'sterminos' : 'saviso') : slug;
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
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600&display=swap">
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
      <a href="${t.pre}/recoveranything/terminos/">${t.terms}</a>
      <a href="${t.pre}/recoveranything/privacidad/">${t.privacy}</a>
      <a href="${t.pre}/recoveranything/reembolsos/">${t.refunds}</a>
      <a href="${t.pre}/terminos/">${t.sales}</a>
      <a href="${t.pre}/aviso-legal/">${t.notice}</a>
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
<li>Sitio web: <a href="https://capas.dev/">capas.dev</a> (incluye CAPAS y RecoverAnything)</li>
<li>Correo electrónico de contacto: <a href="mailto:contacto@capas.dev">contacto@capas.dev</a></li>
</ul>
<h2>Objeto</h2>
<p>Este sitio presenta los programas CAPAS y RecoverAnything, ${CFG.DESCARGAS_ACTIVAS ? 'permite descargar sus versiones gratuitas y, cuando estén disponibles,' : 'anuncia que la versión gratuita llegará muy pronto y permite'} apuntarse al aviso de lanzamiento de RecoverAnything.</p>
<h2>Propiedad intelectual</h2>
<p>Los programas, textos, imágenes y el diseño de este sitio son del titular, con todos los derechos reservados salvo lo que indique la licencia de cada producto (por ejemplo, el núcleo de CAPAS es de código abierto con licencia MIT) y las bibliotecas de terceros, que mantienen sus licencias (ver <a href="/es/recoveranything/terceros/">licencias de terceros</a>). El uso de RecoverAnything se rige por sus <a href="/es/recoveranything/terminos/">términos de uso</a>, y las compras por los <a href="/es/terminos/">términos de venta</a>.</p>
<h2>Responsabilidad</h2>
<p>El titular se esfuerza por que la información de este sitio sea exacta, pero no garantiza que esté libre de errores. Ningún programa de recuperación o análisis puede garantizar un resultado concreto; ver los términos de cada producto.</p>
<h2>Datos personales</h2>
<p>El tratamiento de datos personales de RecoverAnything se describe en su <a href="/es/recoveranything/privacidad/">política de privacidad</a>.</p>
<h2>Ley aplicable</h2>
<p>Este aviso se rige por la ley española. Los consumidores conservan los derechos que les reconoce la ley de su lugar de residencia.</p>`;
  return `<h1>Legal notice</h1>
<p>In accordance with article 10 of Spanish Law 34/2002 on information society services and electronic commerce (LSSI-CE), the details of the owner of this website are provided below.</p>
<h2>Owner</h2>
<ul>
<li>Owner: @angelazo (an individual)</li>
<li>Website: <a href="https://capas.dev/">capas.dev</a> (includes CAPAS and RecoverAnything)</li>
<li>Contact email: <a href="mailto:contacto@capas.dev">contacto@capas.dev</a></li>
</ul>
<h2>Purpose</h2>
<p>This site presents the CAPAS and RecoverAnything programs, ${CFG.DESCARGAS_ACTIVAS ? 'lets you download their free versions and, when they are available,' : 'announces that the free version is coming very soon and lets you'} join the RecoverAnything launch notice list.</p>
<h2>Intellectual property</h2>
<p>The programs, texts, images and design of this site belong to the owner, all rights reserved except as stated in each product's license (for example, the CAPAS core is open source under the MIT license) and for third-party libraries, which keep their own licenses (see <a href="/recoveranything/terceros/">third-party licenses</a>). Use of RecoverAnything is governed by its <a href="/recoveranything/terminos/">terms of use</a>, and purchases by the <a href="/terminos/">sales terms</a>.</p>
<h2>Liability</h2>
<p>The owner strives to keep the information on this site accurate but does not guarantee it is free of errors. No recovery or analysis program can guarantee a specific result; see each product's terms.</p>
<h2>Personal data</h2>
<p>The processing of personal data for RecoverAnything is described in its <a href="/recoveranything/privacidad/">privacy policy</a>.</p>
<h2>Governing law</h2>
<p>This notice is governed by Spanish law. Consumers keep the rights granted by the law of their place of residence.</p>`;
}

// ---------- Términos de venta comunes (una sola URL para la cuenta de Stripe) ----------
const CAPAS_LICENCIA = 'https://github.com/AngelazoGit/capas/blob/main/LICENSE';
function terminosVenta(lang) {
  if (lang === 'es') return `<h1>Términos de venta de las apps de @angelazo</h1>
<p>Estos términos comunes se aplican a la compra de licencias de pago de las apps que publica @angelazo (titular de capas.dev, persona física): hoy <strong>CAPAS</strong> y <strong>RecoverAnything</strong>. Cada producto tiene además sus propios términos (apartado 7). Contacto: <a href="mailto:contacto@capas.dev">contacto@capas.dev</a>. Datos del titular: <a href="/es/aviso-legal/">aviso legal</a>.</p>
<h2>1. Quién vende</h2>
<p>La <strong>licencia de uso</strong> de cada app la concede siempre @angelazo. El pago lo procesa <strong>Stripe</strong>: cuando se usa Stripe Managed Payments, Stripe actúa como revendedor y comerciante registrado (<em>merchant of record</em>), cobra, gestiona los impuestos y emite la factura, y su venta se rige además por las condiciones de Stripe. Si no, vende directamente @angelazo y Stripe solo procesa el pago. Los precios incluyen los impuestos que correspondan salvo que se indique otra cosa al pagar.</p>
<p>Los planes de pago de RecoverAnything todavía no están a la venta: hasta entonces solo se ofrece su versión gratuita.</p>
<h2>2. Cómo es la compra</h2>
<ul>
<li>Antes de pagar tienes que <strong>aceptar estos términos</strong> y los del producto (casilla en la página de pago).</li>
<li>Para que la licencia te llegue <strong>de inmediato</strong> por correo, <strong>consientes expresamente</strong> la entrega inmediata del contenido digital y <strong>reconoces que, una vez entregado, pierdes el derecho de desistimiento de 14 días</strong> (art. 103 m del texto refundido de la Ley General para la Defensa de los Consumidores y Usuarios, TRLGDCU).</li>
<li>Recibirás un <strong>correo de confirmación</strong> con el resumen de la compra, la clave de licencia y estos enlaces.</li>
</ul>
<h2>3. Garantía legal de conformidad</h2>
<p>Los contenidos digitales que compras tienen la <strong>garantía legal de conformidad</strong> del TRLGDCU, que <strong>no se puede excluir ni limitar</strong> por contrato y es independiente de la política de reembolsos. Si el programa no es conforme (por ejemplo, no funciona como se describe), tienes derecho a que se ponga en conformidad o, si no es posible, a la reducción del precio o la resolución del contrato, según la ley. Escribe a <a href="mailto:contacto@capas.dev">contacto@capas.dev</a>.</p>
<h2>4. Reembolsos</h2>
<p>Resumen: puedes probar la versión gratuita antes de comprar, y los reembolsos se rigen por la política de cada producto. RecoverAnything: <a href="/es/recoveranything/reembolsos/">política de reembolsos</a>. CAPAS: no tiene una política de reembolsos propia publicada; consulta la <a href="/es/#pricing">página del producto</a> o escribe al contacto de arriba.</p>
<h2>5. Privacidad</h2>
<p>RecoverAnything: <a href="/es/recoveranything/privacidad/">política de privacidad</a>. CAPAS: no tiene una política de privacidad propia publicada; consulta la <a href="/es/">página del producto</a> o escribe al contacto de arriba.</p>
<h2>6. Contacto</h2>
<p>Dudas, reclamaciones o peticiones de reembolso: <a href="mailto:contacto@capas.dev">contacto@capas.dev</a>. Los consumidores pueden acudir además a las vías de consumo de su país y a los tribunales de su domicilio.</p>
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
<p>The <strong>license to use</strong> each app is always granted by @angelazo. Payment is processed by <strong>Stripe</strong>: when Stripe Managed Payments is used, Stripe acts as reseller and merchant of record, charges you, handles taxes and issues the invoice, and its sale is also governed by Stripe's terms. Otherwise @angelazo sells directly and Stripe only processes the payment. Prices include applicable taxes unless stated otherwise at checkout.</p>
<p>RecoverAnything's paid plans are not on sale yet: until then only its free version is offered.</p>
<h2>2. How purchase works</h2>
<ul>
<li>Before paying you must <strong>accept these terms</strong> and the product's terms (checkbox on the payment page).</li>
<li>So that the license reaches you <strong>immediately</strong> by email, you <strong>expressly consent</strong> to immediate delivery of the digital content and <strong>acknowledge that once delivered you lose the 14-day right of withdrawal</strong> (art. 103 m of the Spanish consumer protection law, TRLGDCU).</li>
<li>You will receive a <strong>confirmation email</strong> with the purchase summary, the license key and these links.</li>
</ul>
<h2>3. Legal guarantee of conformity</h2>
<p>The digital content you buy carries the <strong>legal guarantee of conformity</strong> of the TRLGDCU, which <strong>cannot be excluded or limited</strong> by contract and is independent of the refund policy. If the program is not in conformity (for example, it does not work as described), you are entitled to have it brought into conformity or, if that is not possible, to a price reduction or termination of the contract, as provided by law. Write to <a href="mailto:contacto@capas.dev">contacto@capas.dev</a>.</p>
<h2>4. Refunds</h2>
<p>Summary: you can try the free version before buying, and refunds follow each product's policy. RecoverAnything: <a href="/recoveranything/reembolsos/">refund policy</a>. CAPAS: it has no separate refund policy published; see the <a href="/#pricing">product page</a> or write to the contact above.</p>
<h2>5. Privacy</h2>
<p>RecoverAnything: <a href="/recoveranything/privacidad/">privacy policy</a>. CAPAS: it has no separate privacy policy published; see the <a href="/">product page</a> or write to the contact above.</p>
<h2>6. Contact</h2>
<p>Questions, complaints or refund requests: <a href="mailto:contacto@capas.dev">contacto@capas.dev</a>. Consumers may also use the consumer channels of their country and the courts of their place of residence.</p>
<h2>7. Terms of each product</h2>
<ul>
<li><strong>RecoverAnything</strong>: <a href="/recoveranything/terminos/">terms of use (license)</a> · <a href="/recoveranything/reembolsos/">refunds</a> · <a href="/recoveranything/privacidad/">privacy</a>.</li>
<li><strong>CAPAS</strong>: the core is open source under the <a href="${CAPAS_LICENCIA}">MIT license</a>; paid editions are activated with a signed license (see the <a href="/#pricing">editions and prices</a>).</li>
</ul>
<h2>8. Governing law</h2>
<p>These terms are governed by Spanish law. Consumers keep the rights granted by the law of their place of residence.</p>`;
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
// Páginas de todo el sitio: /terminos/ y /aviso-legal/ (+ /es/). El aviso legal de
// RecoverAnything redirige aquí desde docs/_redirects.
for (const lang of ['es', 'en']) {
  for (const [slug, f] of [['terminos', terminosVenta], ['aviso-legal', avisoLegal]]) {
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
