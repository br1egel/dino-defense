// node tools/durchspielen/spielen.js [missions, e.g. 1,2,7 or 1-14] [EASY|NORMAL|HARD] [tries]: a player made of code plays whole missions, from the start screen to the result.
// Consecutive missions in one list are one campaign: credits and upgrades are earned on the way. Needs Playwright (NODE_PATH=$(npm root -g))
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '../..');
const arg = process.argv[2] || '1-14', list = arg.includes('-') ? (([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i))(arg.split('-').map(Number)) : arg.split(',').map(Number), diff = process.argv[3] || 'NORMAL', TRIES = +(process.argv[4] || 6), LOUD = process.env.LOUD;
(async () => {
  const web = http.createServer((q, r) => fs.readFile(path.join(root, decodeURIComponent(q.url.split('?')[0])), (e, d) => { if (!e && /html/.test(q.url)) d = String(d).replace('window.TK = ', 'window.__e = s => eval(s); window.TK = '); r.writeHead(e ? 404 : 200, { 'Content-Type': /js$/.test(q.url) ? 'text/javascript' : 'text/html' }); r.end(d); })); await new Promise(ok => web.listen(0, ok));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 320, height: 180 } }), err = []; p.setDefaultTimeout(300000);
  p.on('pageerror', e => err.push(e.message)); p.on('console', m => m.type() === 'error' && !/404|favicon/.test(m.text()) && err.push(m.text().slice(0, 200)));
  await p.goto(`http://localhost:${web.address().port}/index.html?q=low`); await p.waitForFunction(() => window.TK && !document.getElementById('boot'), null, { timeout: 120000 }); const X = s => p.evaluate(s => window.__e(s), s);
  await X(fs.readFileSync(path.join(__dirname, 'bot.js'), 'utf8')); let bad = 0;
  await X(`PROG.difficulty = "${diff}"; 0`);
  // who starts later has what the missions before pay at least
  if (list[0] > 1) await X(`for (let i = 0; i < ${list[0] - 1}; i++) { PROG.completedMissions[i] = true; PROG.credits += Math.round((240 + i * 90) * (i > 5 ? 1.25 : 1)) + 350; } BOT.buy()`);
  for (const [n, m] of list.entries()) {
    if (n && list[n - 1] === m - 1 && await X('state') === 'RESULT') await X(`BOT.buy(); document.getElementById('btnNextMis').click(); 0`); else await X(`startPlayFromUI(${m - 1}); 0`);
    let tries = 1, total = 0, r, ok = false; const why = [];
    for (;;) {
      await X('contextLost = true; if (state === "PAUSED") setScreen("PLAYING"); 0'); await p.waitForTimeout(tries === 1 ? 2500 : 300); await X('BOT.minHp = 999; 0'); let t0 = 0;
      for (;;) { r = await X('BOT.run(10)'); t0 += 10; if (LOUD && t0 % 30 === 0 || LOUD === '2') console.log(JSON.stringify(r)); await p.waitForTimeout(20); if (r.state !== 'PLAYING' || t0 > 1800 || m === 5 && await X('misProg.crown')) break; }
      total += t0; if (r.state === 'RESULT' || m === 5 && r.ziel && await X('misProg.crown')) { ok = true; break; }
      if (r.state !== 'PLAYING') why.push(`${r.t}s ${r.ziel} [${r.goal}] ${await X('document.getElementById("endTip").textContent.slice(0, 90)')}`); else { why.push(`ZEIT ${JSON.stringify(r)}`); break; }
      if (tries++ >= TRIES) break; await X(`if (PROG.credits > 250) BOT.buy(); document.getElementById('btnAgain').click(); 0`);
    }
    if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} Mission ${m}: ${ok ? `Versuch ${tries}` : 'nicht geschafft'}, ${Math.round(total / 6) / 10} min Spielzeit, ${r.kills} erlegt, Steckenbleiben ${r.stuck}, Credits ${r.cred}${why.length ? '\n       ' + why.join('\n       ') : ''}`); if (err.length) { console.log('  FEHLER', err.splice(0, 4).join(' | ')); bad++; }
  }
  await b.close(); web.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL', e.message.slice(0, 600)); process.exit(1); });
