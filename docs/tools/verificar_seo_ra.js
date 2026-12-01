#!/usr/bin/env node
// Comprobaciones SEO/técnicas de las páginas públicas de RecoverAnything (necesita playwright).
//   node docs/tools/verificar_seo_ra.js [carpeta de capturas]
// Sirve docs/ por HTTP local, abre cada página del sitemap (y las páginas legales solo para errores)
// a 375 y 1280 px y comprueba: sin desbordamiento horizontal ni errores de consola, un único H1,
// longitud de <title> y descripción, canonical absoluto con barra final, hreflang (en, es,
// x-default) recíproco, JSON-LD válido con campos clave (y FAQ igual que el texto visible),
// imágenes con width/height y peso < 200 KB, carga diferida salvo la imagen principal,
// enlaces internos que existen, y que cada URL del sitemap es un archivo canónico.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const DOCS = path.join(__dirname, '..');
const SHOTS = process.argv[2];
const redirects = fs.readFileSync(path.join(DOCS, '_redirects'), 'utf8').split('\n').filter(l => /^\//.test(l)).map(l => l.split(/\s+/)[0]);
function fileFor(u) {
  let p = decodeURIComponent(u.split('?')[0].split('#')[0]);
  let f = path.join(DOCS, p);
  if (p.endsWith('/')) f = path.join(f, 'index.html');
  return fs.existsSync(f) && fs.statSync(f).isFile() ? f : null;
}
const srv = http.createServer((q, r) => { const f = fileFor(q.url); if (!f) { r.writeHead(404); return r.end('404'); }
  const t = { '.html': 'text/html', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.js': 'text/javascript', '.xml': 'application/xml' }[path.extname(f)] || 'application/octet-stream';
  r.writeHead(200, { 'content-type': t + (t === 'text/html' ? '; charset=utf-8' : '') }); fs.createReadStream(f).pipe(r); });
const sm = fs.readFileSync(path.join(DOCS, 'sitemap.xml'), 'utf8');
const smUrls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const legal = ['terminos', 'privacidad', 'reembolsos', 'terceros', 'gracias-lista'].flatMap(s => ['/recoveranything/' + s + '/', '/es/recoveranything/' + s + '/']);
let fails = 0, oks = 0;
const bad = (page, msg) => { fails++; console.log('FALLA  ' + page + '  ' + msg); };
const ok = () => { oks++; };
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const port = srv.address().port, origin = 'http://127.0.0.1:' + port;
  const b = await chromium.launch({ args: ['--no-sandbox', '--headless=new'] });
  const pages = smUrls.filter(u => u.includes('/recoveranything/')).map(u => u.replace('https://capas.dev', ''));
  const metrics = {};
  // 1) sitemap: cada URL es un archivo cuyo canonical es ella misma
  for (const u of smUrls) {
    const f = fileFor(u.replace('https://capas.dev', ''));
    if (!f) { bad('sitemap', 'no existe el archivo de ' + u); continue; }
    const h = fs.readFileSync(f, 'utf8'); const c = (h.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
    if (c !== u) bad('sitemap', u + ' tiene canonical ' + c); else ok();
    if (/name="robots" content="[^"]*noindex/.test(h)) bad('sitemap', u + ' es noindex');
    if (!u.endsWith('/')) bad('sitemap', u + ' sin barra final');
  }
  for (const L of legal) { const h = fs.readFileSync(fileFor(L), 'utf8'); if (!/noindex/.test(h) && smUrls.includes('https://capas.dev' + L)) bad('sitemap', L + ' debería estar fuera'); }
  // 2) páginas
  for (const u of [...pages, ...legal]) {
    const isPub = pages.includes(u);
    for (const w of [375, 1280]) {
      const ctx = await b.newContext({ viewport: { width: w, height: 800 } });
      const p = await ctx.newPage(); const errs = []; const reqs = []; let bytes = 0;
      p.on('console', m => { if (m.type() === 'error' && !/fonts\.g|ERR_FAILED|ERR_BLOCKED/.test(m.text() + (m.location().url || ''))) errs.push(m.text()); });
      p.on('pageerror', e => errs.push(String(e)));
      await p.route(/^(?!http:\/\/127\.0\.0\.1)/, r => r.abort());
      p.on('response', async r => { if (r.url().startsWith(origin)) { reqs.push(r.url()); try { bytes += (await r.body()).length; } catch (e) {} } });
      await p.addInitScript(() => { window.__cls = 0; window.__lcp = null;
        new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
        new PerformanceObserver(l => { const e = l.getEntries().pop(); window.__lcp = e ? { tag: e.element && e.element.tagName, src: e.element && (e.element.currentSrc || '').split('/').pop(), t: Math.round(e.startTime) } : null; }).observe({ type: 'largest-contentful-paint', buffered: true }); });
      await p.goto(origin + u, { waitUntil: 'load' }); await p.waitForTimeout(300);
      const d = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth, cls: window.__cls, lcp: window.__lcp }));
      if (d.sw > d.iw) bad(u + '@' + w, 'desbordamiento horizontal ' + d.sw + ' > ' + d.iw); else ok();
      if (errs.length) bad(u + '@' + w, 'errores de consola: ' + errs.join(' | ')); else ok();
      if (d.cls > 0.02) bad(u + '@' + w, 'CLS ' + d.cls.toFixed(3));
      if (w === 1280) metrics[u] = { requests: reqs.length, kb: Math.round(bytes / 1024), cls: +d.cls.toFixed(3), lcp: d.lcp };
      if (w === 1280 && isPub) await checkPage(p, u);
      const quiereCaptura = SHOTS && ((w === 375 && /recuperar-fotos-borradas\/$/.test(u)) || (w === 1280 && /recover-deleted-photos\/$/.test(u)) || /^\/(es\/)?recoveranything\/$/.test(u));
      if (quiereCaptura) { await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } window.scrollTo(0, 0); }); await p.waitForTimeout(400); }
      if (SHOTS && w === 375 && /recuperar-fotos-borradas\/$/.test(u)) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, 'guia-es-375.png'), fullPage: true }); }
      if (SHOTS && w === 1280 && /recover-deleted-photos\/$/.test(u)) { await p.screenshot({ path: path.join(SHOTS, 'guia-en-1280.png'), fullPage: true }); }
      if (SHOTS && /^\/(es\/)?recoveranything\/$/.test(u)) { await p.screenshot({ path: path.join(SHOTS, 'principal-' + (u.startsWith('/es') ? 'es' : 'en') + '-' + w + '.png'), fullPage: true }); }
      await ctx.close();
    }
  }
  async function checkPage(p, u) {
    const d = await p.evaluate(() => {
      const q = s => [...document.querySelectorAll(s)];
      return { lang: document.documentElement.lang, title: document.title, desc: (document.querySelector('meta[name=description]') || {}).content || '',
        h1: q('h1').map(h => h.textContent.trim()), canon: (document.querySelector('link[rel=canonical]') || {}).href,
        hl: q('link[rel=alternate][hreflang]').map(l => [l.getAttribute('hreflang'), l.getAttribute('href')]),
        og: ['og:title', 'og:description', 'og:url', 'og:image'].map(k => [k, (document.querySelector('meta[property="' + k + '"]') || {}).content]),
        tw: (document.querySelector('meta[name="twitter:card"]') || {}).content, robots: (document.querySelector('meta[name=robots]') || {}).content,
        ld: q('script[type="application/ld+json"]').map(s => s.textContent), text: document.body.textContent.replace(/\s+/g, ' '),
        imgs: q('img').map(i => ({ src: i.getAttribute('src'), alt: i.getAttribute('alt'), w: i.getAttribute('width'), h: i.getAttribute('height'), lazy: i.getAttribute('loading'), fp: i.getAttribute('fetchpriority') })),
        links: q('a[href]').map(a => a.getAttribute('href')), h2: q('h2').length, semantic: ['header', 'main', 'footer', 'nav'].map(t => !!document.querySelector(t)) };
    });
    const es = u.startsWith('/es/');
    if (d.lang !== (es ? 'es' : 'en')) bad(u, 'lang=' + d.lang);
    if (d.h1.length !== 1) bad(u, 'H1: ' + d.h1.length); else ok();
    if (d.title.length < 30 || d.title.length > 65) bad(u, 'title ' + d.title.length + ': ' + d.title);
    if (!/\/pro\/$/.test(u) && (d.desc.length < 110 || d.desc.length > 165)) bad(u, 'description ' + d.desc.length);
    if (d.canon !== 'https://capas.dev' + u) bad(u, 'canonical ' + d.canon); else ok();
    if (d.robots) bad(u, 'robots ' + d.robots);
    if (!d.tw || d.og.some(o => !o[1])) bad(u, 'faltan etiquetas OG/Twitter');
    if (!d.semantic.every(Boolean)) bad(u, 'falta header/main/footer/nav');
    // hreflang recíproco
    const m = Object.fromEntries(d.hl);
    if (!m.en || !m.es || !m['x-default'] || m['x-default'] !== m.en) bad(u, 'hreflang incompleto ' + JSON.stringify(m));
    else { for (const t of [m.en, m.es]) { const f = fileFor(t.replace('https://capas.dev', '')); if (!f) { bad(u, 'hreflang a archivo inexistente ' + t); continue; }
        const h = fs.readFileSync(f, 'utf8'); const get = l => (h.match(new RegExp('<link rel="alternate" hreflang="' + l + '" href="([^"]+)"')) || [])[1];
        if (get('en') !== m.en || get('es') !== m.es) bad(u, 'hreflang no recíproco con ' + t); else ok(); } }
    // JSON-LD
    const tipos = [];
    for (const s of d.ld) { let j; try { j = JSON.parse(s); } catch (e) { bad(u, 'JSON-LD no válido: ' + e.message); continue; }
      for (const o of Array.isArray(j) ? j : [j]) { tipos.push(o['@type']); if (o['@context'] !== 'https://schema.org') bad(u, 'JSON-LD sin @context');
        if (o['@type'] === 'SoftwareApplication') { for (const k of ['name', 'operatingSystem', 'applicationCategory', 'description', 'url']) if (!o[k]) bad(u, 'SoftwareApplication sin ' + k);
          if (o.applicationCategory !== 'UtilitiesApplication') bad(u, 'applicationCategory'); if (o.aggregateRating || o.review) bad(u, 'aggregateRating/review prohibidos');
          if (o.offers && !/schema\.org\/(InStock|PreOrder)/.test(o.offers.availability || '')) bad(u, 'Offer sin availability válida'); if (o.offers && !/descargas/.test(String(process.env.DL || ''))) { const cfg = require('./recoveranything_config.js'); if (!cfg.DESCARGAS_ACTIVAS) bad(u, 'Offer presente en modo «muy pronto»'); } }
        if (o['@type'] === 'FAQPage') { if (!o.mainEntity.length) bad(u, 'FAQPage vacío'); for (const q of o.mainEntity) { const norm = x => x.replace(/\s+/g, ' ').trim();
            if (!d.text.includes(norm(q.name))) bad(u, 'FAQ no visible: ' + q.name); if (!d.text.includes(norm(q.acceptedAnswer.text).slice(0, 60))) bad(u, 'respuesta FAQ no visible: ' + q.name); } }
        if (o['@type'] === 'BreadcrumbList' && !o.itemListElement.length) bad(u, 'BreadcrumbList vacío');
        if (o['@type'] === 'Article') for (const k of ['headline', 'datePublished', 'author', 'inLanguage']) if (!o[k]) bad(u, 'Article sin ' + k); } }
    if (!tipos.length && !/\/pro\/$/.test(u)) bad(u, 'sin JSON-LD'); else ok();
    // imágenes
    d.imgs.forEach((im, i) => { if (!im.alt) bad(u, 'img sin alt ' + im.src); if (!im.w || !im.h) bad(u, 'img sin width/height ' + im.src);
      const f = fileFor(im.src); if (!f) bad(u, 'img inexistente ' + im.src); else if (fs.statSync(f).size > 200 * 1024) bad(u, 'img > 200 KB ' + im.src);
      const hero = /^\/(es\/)?recoveranything\/$/.test(u) && i === 0;
      if (hero && (im.lazy === 'lazy' || im.fp !== 'high')) bad(u, 'la imagen principal debe ser eager + fetchpriority=high');
      if (!hero && im.lazy !== 'lazy') bad(u, 'img sin lazy ' + im.src); });
    // enlaces internos
    for (const h of new Set(d.links)) { if (!h.startsWith('/') || h.startsWith('//')) continue; const pth = h.split('#')[0].split('?')[0]; if (!pth) continue;
      if (!fileFor(pth) && !redirects.some(r => pth === r || pth.startsWith(r.replace(/\*$/, '')))) bad(u, 'enlace roto ' + h); }
    const palabras = d.text.split(' ').length; metrics[u].palabras = palabras; metrics[u].h2 = d.h2;
    if (/\/(guides|guias)\/.+/.test(u) && palabras < 500) bad(u, 'guía con solo ' + palabras + ' palabras');
  }
  await b.close(); srv.close();
  console.log('\nMétricas (1280 px, solo HTTP local):');
  for (const [u, m] of Object.entries(metrics)) if (m.palabras) console.log(' ', u, JSON.stringify(m));
  console.log('\n' + (fails ? fails + ' FALLOS' : 'TODO OK') + ' (' + oks + ' comprobaciones correctas)');
  process.exit(fails ? 1 : 0);
})();
