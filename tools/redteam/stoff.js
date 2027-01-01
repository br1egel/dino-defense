// node stoff.js : the cloth of all new clothes stays finite, moves in a sprint, comes to rest, survives a broken number, and the bodies of a duel do not change through it
const { chromium } = require('playwright'), path = require('path'), root = path.join(__dirname, '../..'), { createServer } = require(path.join(root, 'server'));
(async () => {
  const s = createServer({ root }); await new Promise(r => s.listen(0, r)); const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const g = await b.newPage({ bypassCSP: true, viewport: { width: 320, height: 200 } }), errs = [], bad = []; g.on('pageerror', e => errs.push(e.message));
  // the page keeps its parts to itself: one line lets the test in
  await g.route(/\/(\?q=low)?$/, async r => { const a = await r.fetch(), t = await a.text(), m = "function stepGame(rawDt) {\n"; if (!t.includes(m)) bad.push('page'); r.fulfill({ response: a, body: t.replace(m, 'window.__e = c => eval(c);\n' + m) }); });
  await g.goto(`http://127.0.0.1:${s.address().port}/?q=low`); await g.waitForFunction(() => !!window.TK && !!window.__e, null, { timeout: 60000 }); await g.evaluate(() => { window.requestAnimationFrame = () => 0; });
  for (const [fig, wear] of [[1, 5], [0, 4], [1, 3], [0, 6]]) {
    await g.evaluate(([f, w]) => __e(`window.P={pid:1,col:1,look:lookCode({fig:${f},wear:${w},cloth:0,skin:0,hair:0}),wep:1,hp:100,x:0,y:0,z:0,yaw:0,pitch:0,fireT:0,onGround:true,man:null};needLook(lookOf(P));0`), [fig, wear]);
    await g.waitForFunction(() => __e('figAt(lookOf(P).k)?1:0'), null, { timeout: 60000 });
    const r = await g.evaluate(() => __e(`(()=>{const go=(n,v)=>{let e=0,nan=0;for(let i=0;i<n;i++){P.z-=v/60;stepMan(P,1/60);const A=P.man.anim;for(const q of A.M)if(!isFinite(q))nan++;for(const l of A.sw_.L)e=Math.max(e,Math.hypot(...l.e))}return [e,nan]};
      go(60,0);const run=go(90,11);go(120,0);const rest=go(30,0),last=P.man.anim.sw_.L.map(l=>Math.hypot(...l.v)),K=P.man.anim.sw_.K,n=K.sway.length,balls=JSON.stringify(manBalls(P.man)),keep=P.man.anim.sw_.L;for(const l of keep)l.e=[9,9,9];const same=balls===JSON.stringify(manBalls(P.man));
      P.y=NaN;stepMan(P,1/60);P.y=0;go(3,0);const after=go(20,0);return {n,nb:K.nb,run,rest,calm:Math.max(...last),same,after}})()`));
    if (!(r.n >= 5 && r.nb <= 45)) bad.push(`bones ${fig},${wear}`); if (r.run[1] || r.rest[1] || r.after[1]) bad.push(`numbers ${fig},${wear}`); if (r.run[0] < 0.05 || r.run[0] > 0.6) bad.push(`sprint ${fig},${wear} ${r.run[0]}`); if (r.calm > 0.35) bad.push(`rest ${fig},${wear} ${r.calm}`); if (!r.same) bad.push(`hits ${fig},${wear}`);
  }
  const ok = !errs.length && !bad.length; console.log(ok ? 'ok' : 'FAIL', bad, errs); await b.close(); process.exit(ok ? 0 : 1);
})();
