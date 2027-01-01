// node einladung.js : opens the page through an invitation link and checks that the game starts up and shows the lobby with the code
const { chromium } = require('playwright'), path = require('path'), root = path.join(__dirname, '../..'), { createServer } = require(path.join(root, 'server'));
(async () => {
  const s = createServer({ root }); await new Promise(r => s.listen(0, r)); const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const g = await b.newPage({ viewport: { width: 640, height: 360 } }), errs = []; g.on('pageerror', e => errs.push(e.message)); await g.goto(`http://127.0.0.1:${s.address().port}/?raum=ABCDE&q=low`);
  await g.waitForFunction(() => !!window.TK, null, { timeout: 60000 }).catch(() => errs.push('game did not start')); const r = await g.evaluate(() => [!document.getElementById('mpScr').classList.contains('hidden'), document.getElementById('mpCodeIn').value]);
  const ok = !errs.length && r[0] && r[1] === 'ABCDE'; console.log(ok ? 'ok' : 'FAIL', r, errs); await b.close(); process.exit(ok ? 0 : 1);
})();
