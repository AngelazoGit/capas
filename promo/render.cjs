// Uso: node render.cjs <lang> <dirFotogramas> [w h fps]  |  node render.cjs <lang> <dir> shots  (solo capturas de prueba)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const [lang, dir, a3, a4, a5] = process.argv.slice(2); const shots = a3 === 'shots';
  const w = shots ? 1080 : +a3 || 1080, h = shots ? 1920 : +a4 || 1920, fps = +a5 || 30, DUR = 32;
  fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  pg.on('pageerror', e => { console.error('ERR', e.message); process.exit(1); });
  await pg.goto('file://' + path.join(__dirname, 'promo.html') + `?lang=${lang}&w=${w}&h=${h}`);
  console.log('fonts ok:', await pg.evaluate(() => window.ready));
  const ts = shots ? [1.5, 4, 6.3, 7.0, 9, 11.3, 12.15, 13.6, 15.9, 18.6, 20.8, 23.6, 25.6, 28, 30.5] : Array.from({ length: DUR * fps }, (_, i) => i / fps);
  for (let i = 0; i < ts.length; i++) {
    await pg.evaluate(t => window.render(t), ts[i]);
    await pg.screenshot({ path: path.join(dir, shots ? `s${String(i).padStart(2, '0')}.jpg` : `f${String(i).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 95 });
  }
  await b.close(); console.log('frames:', ts.length);
})();
