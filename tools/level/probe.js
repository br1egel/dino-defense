// node tools/level/probe.js: plays missions 7 to 11 in a browser and holds the errors found so far. Needs Playwright (NODE_PATH=$(npm root -g))
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '../..');
// go: a level-up resets the health, so it is set again every second
const L = 'const L = () => TK.level(), go = n => { for (let i = 0; i < n; i++) { TK.level({ hp: 1e6 }); TK.fastForward(1); } }; ', TESTS = {
  // every fire can be lit, the cold hurts, the last hunters end the mission
  frost: L + `TK.setMission(6); TK.level({ hp: 1e5 }); TK.view(-20, 80, 0, 0); TK.fastForward(70); const cold = L(); for (const [x, z] of [[8, 62], [-61, 9], [33, -8], [0, -68]]) { TK.view(x + 3, z, x, z); TK.fastForward(5); }
    const lit = L().lv.p.every(v => v >= 1); TK.clearDinos(); for (let n = 0; !L().done && n < 40; n++) { TK.fastForward(3); TK.clearDinos(); } return { cold: cold.cold < 50 && cold.hp < 1e5, lit, done: L().done };`,
  canyon: L + `TK.setMission(7); TK.level({ hp: 1e6 }); let n = 0, rubble = 0; while (!L().done && n++ < 400 && L().state === 'PLAYING') { const l = L(), g = l.gen; TK.view(g[0] + 2.5, g[2] + 1, 0, 0); if (l.lv.stop[0] === 'G') { rubble++; TK.level({ blast: 1 }); } if (n % 3 === 0) TK.clearDinos(); TK.fastForward(1); } return { rubble: rubble >= 4, done: L().done };`,
  cave: L + `TK.setMission(8); TK.level({ hp: 1e6 }); for (let i = 0; i < 5; i++) TK.level({ nest: i }); TK.fastForward(90); const lost = L().state === 'LOSE' || L().state; TK.setMission(8); TK.level({ hp: 1e6 }); for (let i = 0; i < 5; i++) TK.level({ nest: i }); const nests = L().nests === 5 && !L().done; TK.view(73, -79, 0, 0); TK.fastForward(1); return { lost, nests, done: L().done };`,
  isles: L + `TK.setMission(9); TK.level({ hp: 1e6 }); let lo = 9, hi = -9; for (let i = 0; i < 8; i++) { go(13); lo = Math.min(lo, L().water); hi = Math.max(hi, L().water); } for (const [x, z] of [[58, 46], [-46, 50], [-68, -20], [62, -18], [-14, -62]]) { TK.view(x, z, 0, 0); TK.fastForward(0.3); } const parts = L().caches === 5; for (let n = 0; !L().done && n < 50; n++) { TK.view(2, 12, 0, 0); go(1); } return { tide: lo < -2 && hi > 0.4, parts, done: L().done };`,
  // the lava rises and burns; the king comes in the crater and his death ends the mission
  vulkan: L + `TK.setMission(10); TK.level({ hp: 1e6 }); go(60); const up = L().water > -2; TK.level({ hp: 1e6 }); TK.view(110, 40, 0, 0); TK.fastForward(0.5); const burnt = L().hp < 1e6; TK.view(10, 5, 0, 0); go(2); const king = L().dinos.some(d => d[0] === 2); for (let n = 0; !L().done && n < 60; n++) { TK.view(10, 5, 0, 0); TK.level({ king: 1 }); go(1); } return { up, burnt, king, done: L().done };`,
  // the host picks another mission while this one still runs; lvSafe lifts whoever stands under the lava; old missions stay as they were
  misc: L + `const o = {}; for (const [m, k] of [[7, 6], [10, 6], [8, 10], [9, 1]]) { TK.setMission(m); TK.level({ hp: 1e6, pick: k }); TK.fastForward(3); const w = L().water; o['pick' + m + '-' + k] = w === w; }
    TK.setMission(10); TK.level({ hp: 1e6, lv: { y: 12 }, safe: 1 }); o.safe = L().p[1] > 15; TK.level({ lv: { y: 27.9 }, safe: 1 }); o.crater = Math.hypot(L().p[0], L().p[2]) < 20 && L().p[1] > 26;
    for (let m = 0; m < 6; m++) { TK.setMission(m); TK.fastForward(8); const l = L(); o['old' + (m + 1)] = l.lv === null && !l.bar && l.counts.props === 0 && l.counts.hill === 0; } return o;`
};
(async () => {
  const web = http.createServer((q, r) => fs.readFile(path.join(root, decodeURIComponent(q.url.split('?')[0])), (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': /js$/.test(q.url) ? 'text/javascript' : 'text/html' }); r.end(d); })); await new Promise(ok => web.listen(0, ok));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), only = process.argv.slice(2), todo = Object.keys(TESTS).filter(k => !only.length || only.includes(k)); let bad = 0;
  await Promise.all([0, 1, 2].map(async () => { while (todo.length) { const k = todo.shift(), p = await b.newPage({ viewport: { width: 160, height: 90 } }), err = []; p.on('pageerror', e => err.push(e.message)); let r;
    try { await p.goto(`http://localhost:${web.address().port}/index.html?q=low`); await p.waitForFunction(() => window.TK, null, { timeout: 60000 }); r = await p.evaluate(`(() => { ${TESTS[k]} })()`); } catch (e) { err.push(e.message.slice(0, 300)); }
    const ok = r && !err.length && Object.values(r).every(v => v === true); if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', k, JSON.stringify(r), err.slice(0, 3).join(' | ')); await p.close(); } }));
  await b.close(); web.close(); process.exit(bad ? 1 : 0);
})();
