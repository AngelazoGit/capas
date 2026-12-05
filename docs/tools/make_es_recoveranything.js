// Genera la versión española de las páginas de RecoverAnything que están
// escritas en inglés con atributos data-es / data-es-html (igual que
// make_es.js hace con la portada):
//   docs/tools/src/recoveranything/index.html     -> docs/recoveranything/index.html (en) y docs/es/recoveranything/index.html
//   docs/tools/src/recoveranything/pro/...        -> docs/recoveranything/pro/... y docs/es/recoveranything/pro/...
//   docs/tools/src/recoveranything/gracias-lista/ -> idem
// Las fuentes (en src/) llevan las dos variantes de lo que depende de los
// interruptores de docs/tools/recoveranything_config.js:
//   data-on="descargas" | data-on="lista"   -> solo se conserva si el interruptor es true
//   data-off="descargas" | data-off="lista" -> solo se conserva si el interruptor es false
// Así las páginas generadas no llevan ni rastro de lo que aún no existe.
// Las páginas legales NO pasan por aquí: las genera legal_recoveranything.js.
//
// Uso (necesita playwright):  node docs/tools/make_es_recoveranything.js
//
// Atributos que entiende, además de data-es y data-es-html:
//   <html data-es-title data-es-desc data-es-ogdesc data-es-ogalt>  -> <head> en español
//   data-es-src / data-es-alt (imágenes), data-es-href (enlaces),
//   data-es-value, data-es-placeholder, data-es-label (aria-label y title).
// Los enlaces internos a /recoveranything/... y a "/" se reescriben a /es/...
// salvo descargas, la API y los archivos estáticos.

const { chromium } = require('playwright');
const { generar: generarGuias } = require('./make_guias_recoveranything.js');
const fs = require('fs');
const path = require('path');

const DOCS = path.join(__dirname, '..');
const SRC = path.join(__dirname, 'src');
const CFG = require('./recoveranything_config.js');
const FLAGS = { descargas: !!CFG.DESCARGAS_ACTIVAS, lista: !!CFG.LISTA_ACTIVA };
// Imagen social en español, si existe (docs/recoveranything/og-es.png)
const OG_ES = fs.existsSync(path.join(DOCS, 'recoveranything', 'og-es.png')) ? 'https://capas.dev/recoveranything/og-es.png' : null;
const PAGES = [
  'recoveranything/index.html',
  'recoveranything/pro/index.html',
  'recoveranything/gracias-lista/index.html',
];

// Se ejecuta dentro de la página (en y es): descripción del modo «muy pronto» y datos
// estructurados (SoftwareApplication, FAQPage, BreadcrumbList) construidos a partir de lo
// que la página muestra, para que el JSON-LD y el texto visible nunca difieran.
// Solo se aplica a las páginas que tienen los marcadores #ld-app / #ld-faq / #ld-bc.
function seoEnPagina(a) {
  const root = document.documentElement, es = root.getAttribute('lang') === 'es';
  const q = s => document.querySelector(s);
  if (!a.descargas) {
    const d = root.getAttribute(es ? 'data-es-desc-soon' : 'data-desc-soon');
    if (d) ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]'].forEach(sel => { const m = q(sel); if (m) m.setAttribute('content', d); });
  }
  if (!q('#ld-app')) return;
  const url = q('link[rel="canonical"]').getAttribute('href');
  const desc = q('meta[name="description"]').getAttribute('content');
  const base = 'https://capas.dev';
  const app = { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'RecoverAnything', applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Windows, macOS, Linux', description: desc, url, inLanguage: es ? 'es' : 'en', image: q('meta[property="og:image"]').getAttribute('content'),
    author: { '@type': 'Person', name: '@angelazo' },
    softwareHelp: { '@type': 'CreativeWork', url: base + (es ? '/es/recoveranything/guias/' : '/recoveranything/guides/') } };
  // Modo «muy pronto»: sin Offer (no se puede obtener todavía). Con descargas activas: oferta gratis.
  if (a.descargas) app.offers = { '@type': 'Offer', price: '0', priceCurrency: 'EUR', availability: 'https://schema.org/InStock',
    description: es ? 'Versión gratis para uso personal (guarda hasta 1 GB de cada disco)' : 'Free version for personal use (saves up to 1 GB from each disk)' };
  const faq = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [...document.querySelectorAll('#faq .faq details')].map(d => ({
    '@type': 'Question', name: d.querySelector('summary').textContent.trim(), acceptedAnswer: { '@type': 'Answer', text: d.querySelector('div').textContent.trim() } })) };
  const bc = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'CAPAS', item: base + (es ? '/es/' : '/') },
    { '@type': 'ListItem', position: 2, name: 'RecoverAnything', item: url } ] };
  q('#ld-app').textContent = JSON.stringify(app); q('#ld-faq').textContent = JSON.stringify(faq); q('#ld-bc').textContent = JSON.stringify(bc);
}

(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox', '--headless=new'] });
  for (const rel of PAGES) {
    const src = path.join(SRC, rel);
    if (!fs.existsSync(src)) { console.log('falta ' + rel); continue; }
    const p = await b.newPage();
    // sin red: ni fuentes ni nada externo; solo el archivo local
    await p.route(/^(?!file:)/, r => r.abort());
    await p.goto('file://' + src, { waitUntil: 'domcontentloaded' });
    // 1) interruptores: se quitan las variantes que no corresponden (vale para en y es)
    const htmlEn = await p.evaluate(([flags, seoSrc]) => {
      const seoEnPagina = new Function('return ' + seoSrc)();
      for (const k of Object.keys(flags)) {
        document.querySelectorAll('[data-on="' + k + '"]').forEach(e => { if (flags[k]) e.removeAttribute('data-on'); else e.remove(); });
        document.querySelectorAll('[data-off="' + k + '"]').forEach(e => { if (!flags[k]) e.removeAttribute('data-off'); else e.remove(); });
      }
      seoEnPagina(flags);
      return '<!doctype html>\n' + document.documentElement.outerHTML + '\n';
    }, [FLAGS, seoEnPagina.toString()]);
    const outEn = path.join(DOCS, rel);
    fs.mkdirSync(path.dirname(outEn), { recursive: true });
    fs.writeFileSync(outEn, htmlEn);
    console.log('docs/' + rel + ' (' + htmlEn.length + ' bytes)');
    // 2) versión española
    const html = await p.evaluate(([flags, seoSrc, ogEs]) => {
      const seoEnPagina = new Function('return ' + seoSrc)();
      const root = document.documentElement;
      const d = n => root.getAttribute('data-es-' + n);
      root.setAttribute('lang', 'es');
      document.querySelectorAll('[data-es]').forEach(e => { e.textContent = e.getAttribute('data-es'); });
      document.querySelectorAll('[data-es-html]').forEach(e => { e.innerHTML = e.getAttribute('data-es-html'); });
      document.querySelectorAll('[data-es-src]').forEach(e => e.setAttribute('src', e.getAttribute('data-es-src')));
      document.querySelectorAll('[data-es-alt]').forEach(e => e.setAttribute('alt', e.getAttribute('data-es-alt')));
      document.querySelectorAll('[data-es-value]').forEach(e => e.setAttribute('value', e.getAttribute('data-es-value')));
      document.querySelectorAll('[data-es-placeholder]').forEach(e => e.setAttribute('placeholder', e.getAttribute('data-es-placeholder')));
      document.querySelectorAll('[data-es-label]').forEach(e => { const v = e.getAttribute('data-es-label'); e.setAttribute('aria-label', v); if (e.hasAttribute('title')) e.setAttribute('title', v); });
      // enlaces internos -> /es/...
      document.querySelectorAll('a[href]').forEach(a => {
        const o = a.getAttribute('data-es-href');
        if (o) { a.setAttribute('href', o); return; }
        const h = a.getAttribute('href');
        if (h === '/') { a.setAttribute('href', '/es/'); return; }
        // páginas legales de todo el sitio (aviso legal, términos de venta, privacidad y cookies)
        if (/^\/(aviso-legal|terminos|privacidad)\/(#[\w-]*)?$/.test(h)) { a.setAttribute('href', '/es' + h); return; }
        if (h.startsWith('/recoveranything/') && !/^\/recoveranything\/(descargar|api|clave|comprar)/.test(h) && !/\.[a-z0-9]+(\?|$)/i.test(h)) a.setAttribute('href', '/es' + h);
      });
      // el interruptor de idioma marca ES
      const lang = document.getElementById('langLink');
      if (lang) { lang.setAttribute('hreflang', 'en'); lang.setAttribute('lang', 'en'); lang.setAttribute('title', 'English'); lang.setAttribute('aria-label', 'English');
        lang.querySelectorAll('span').forEach((s, i) => s.classList.toggle('on', i === 1)); }
      // head
      const set = (sel, attr, val) => { const el = document.querySelector(sel); if (el && val) el.setAttribute(attr, val); };
      if (d('title')) document.title = d('title');
      set('meta[name="description"]', 'content', d('desc'));
      set('meta[property="og:title"]', 'content', d('title'));
      set('meta[name="twitter:title"]', 'content', d('title'));
      set('meta[property="og:description"]', 'content', d('ogdesc'));
      set('meta[name="twitter:description"]', 'content', d('ogdesc'));
      set('meta[property="og:image:alt"]', 'content', d('ogalt'));
      // og:locale y la imagen social en español (si existe og-es.png)
      set('meta[property="og:locale"]', 'content', 'es_ES');
      set('meta[property="og:locale:alternate"]', 'content', 'en_US');
      if (ogEs) { set('meta[property="og:image"]', 'content', ogEs); set('meta[name="twitter:image"]', 'content', ogEs); }
      const can = document.querySelector('link[rel="canonical"]');
      if (can) {
        const u = can.getAttribute('href').replace('https://capas.dev/', 'https://capas.dev/es/');
        can.setAttribute('href', u);
        set('meta[property="og:url"]', 'content', u);
      }
      // los JSON-LD siguen en inglés salvo la URL; se actualiza inLanguage
      seoEnPagina(flags);
      ['title', 'desc', 'ogdesc', 'ogalt', 'desc-soon'].forEach(n => root.removeAttribute('data-es-' + n));
      root.removeAttribute('data-desc-soon');
      return '<!doctype html>\n' + root.outerHTML + '\n';
    }, [FLAGS, seoEnPagina.toString(), OG_ES]);
    const out = path.join(DOCS, 'es', rel);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, html);
    console.log('docs/es/' + rel + ' (' + html.length + ' bytes)');
    await p.close();
  }
  await b.close();
  generarGuias(); // guías (en y es) y sitemap
})();
