// node figur.js : the choice of the figure is kept, odd numbers from storage are ignored, figures nobody wears give their memory back
const { chromium } = require('playwright'), path = require('path'), root = path.join(__dirname, '../..'), { createServer } = require(path.join(root, 'server'));
(async () => {
  const s = createServer({ root }); await new Promise(r => s.listen(0, r)); const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const g = await b.newPage({ viewport: { width: 640, height: 360 } }), errs = [], bad = []; g.on('pageerror', e => errs.push(e.message)); const url = `http://127.0.0.1:${s.address().port}/?q=low`, KEY = 'turokrieger_figur_v1', saved = () => g.evaluate(k => localStorage.getItem(k), KEY);
  const open = async () => { await g.goto(url); await g.waitForFunction(() => !!window.TK, null, { timeout: 60000 }); await g.evaluate(() => document.getElementById('btnDressStart').click()); }, is = async (n, v) => { if (!v) bad.push(n); };
  const sel = () => g.evaluate(() => [...document.querySelectorAll('#dParts .sel')].map(e => e.dataset.look).join());
  const noModels = r => r.abort(); await g.route(/assets\/.*\.js/, noModels);   // the choice itself needs no models, so the page starts faster
  await open(); await g.evaluate(() => { for (const k of ['fig1', 'wear2', 'skin3']) document.querySelector(`[data-look="${k}"]`).click(); document.getElementById('btnDressClose').click(); }); const n = await saved(); await is('saved', n && await g.evaluate(() => document.getElementById('dressScr').classList.contains('hidden')));
  await open(); await is('kept ' + await sel(), await sel() === 'fig1,wear2,cloth0,skin3,hair0');
  for (const odd of ['-1', '99999', 'abc', '1000000000', '']) { await g.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, odd]); await open(); await is('odd ' + odd, await sel() === 'fig0,wear0,cloth0,skin0,hair0'); }
  // the highest number there is today (woman, scales, last colours), one above it, and the first of the new clothes
  const last = await g.evaluate(() => { for (const k of ['fig1', 'wear6', 'cloth5', 'skin4', 'hair5']) document.querySelector(`[data-look="${k}"]`).click(); return localStorage.getItem('turokrieger_figur_v1'); });
  await open(); await is('last ' + await sel(), await sel() === 'fig1,wear6,cloth5,skin4,hair5'); await g.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, String(+last + 1)]); await open(); await is('above', await sel() === 'fig0,wear0,cloth0,skin0,hair0');
  // slow line: until the new clothes are there the old ones are drawn, without an error
  await g.evaluate(k => localStorage.removeItem(k), KEY); await g.unroute(/assets\/.*\.js/, noModels); await g.route(/assets\/mensch6\.js/, async r => { await new Promise(z => setTimeout(z, 2500)); r.continue().catch(() => 0); });
  await open(); await g.waitForTimeout(3000); await g.evaluate(() => document.querySelector('[data-look="wear5"]').click()); await g.waitForTimeout(4500); await is('slow line', !errs.length);
  const ok = !errs.length && !bad.length; console.log(ok ? 'ok' : 'FAIL', bad, errs); await b.close(); process.exit(ok ? 0 : 1);
})();
