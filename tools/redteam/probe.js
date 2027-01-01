// node tools/redteam/probe.js [gast|gastgeber|spiel]: holds the faults found by the red team. Starts its own server, never talks to another one.
// Needs Playwright (NODE_PATH=$(npm root -g)) and server/node_modules (cd server && npm ci)
const fs = require("fs"), os = require("os"), path = require("path"), root = path.join(__dirname, "../.."), { chromium } = require("playwright"), { createServer } = require(path.join(root, "server")), { WebSocket } = require(path.join(root, "server/node_modules/ws"));
const sleep = ms => new Promise(r => setTimeout(r, ms)), SAVE = "turokrieger4_save_v1"; let browser, port, bad = 0;
const ok = (name, good, info) => { if (!good) bad++; console.log(good ? "ok  " : "FAIL", name, good ? "" : JSON.stringify(info)); };
const openPage = async ctx => {
  ctx = ctx || await browser.newContext({ viewport: { width: 320, height: 200 } }); const p = await ctx.newPage(); p.errs = []; p.on("pageerror", e => p.errs.push(e.message));
  await p.goto(`http://127.0.0.1:${port}/?q=low`); await p.waitForFunction(() => window.TK && !document.getElementById("boot"), null, { timeout: 90000 }); p.ev = s => p.evaluate(s => EV(s), s); return p;
};
// a bare connection that sends whatever it likes
const evil = async code => {
  const w = new WebSocket(`ws://127.0.0.1:${port}/ws`, { origin: `http://127.0.0.1:${port}` }); w.on("error", () => {}); w.on("message", d => { for (const e of JSON.parse(d)) { if (e[1] === "hello") { w.pid = e[2]; w.code = e[3]; } if (e[1] === "mis") w.world = e[2]; } });
  await new Promise(r => w.on("open", r)); w.send(JSON.stringify({ v: 1, name: "evil", code: code || "" })); while (!w.pid) await sleep(30);
  w.ev = (...e) => w.send(JSON.stringify(e)); w.many = (n, e) => w.send(JSON.stringify(Array(n).fill(e))); w.iv = setInterval(() => w.readyState === 1 && w.ev([0, "p", 5, 2, 5, 0, 0, 0, 0, 100, 100, 1, 0]), 300); return w;
};
const lobby = async (p, code) => { await p.ev('$("btnMp").click()'); await p.waitForFunction(() => !document.getElementById("mpCreate").disabled); await p.ev(code ? `$("mpCodeIn").value = "${code}"; $("mpEnter").click()` : '$("mpCreate").click()'); await p.waitForFunction(() => TK.net().on); return p.ev("NET.code"); };
const PARTS = {
  // a guest against the host
  async gast() {
    const h = await openPage(), g = await evil(await lobby(h)); await h.ev('$("mpMis").value = "0"; $("mpStart").disabled = false; $("mpStart").click()'); await h.waitForFunction(() => TK.net().live); await sleep(1000);
    const shot = { type: "arrow", x: 0, y: 60, z: 0, vx: 0, vy: 0.5, vz: 0, grav: 0, life: 10 }, t0 = await h.ev("runTime");
    g.ev([0, "pj", { ...shot, seed: 1, w: 1, hits: {} }], [0, "pj", { ...shot, seed: 2, end: { t: 0, x: 0, y: 5, z: 0, mode: 3 } }]); await sleep(3000); ok("foreign fields of a shot", await h.ev("runTime") - t0 > 1 && !h.errs.length, h.errs.slice(0, 2));
    let t = Date.now(); g.many(3000, [0, "ex", 0, 3, 16, 9, 1, 12]); g.many(1000, [0, "nk", 40, 40]); await sleep(300); ok("flood of blasts", await h.ev("NET.host") && Date.now() - t < 5000, Date.now() - t);
    g.many(60, [0, "df", 0, 16, 30, -8, 0]); g.many(60, [0, "df", 0, 16, 12, 8]); await sleep(500); ok("ground stays in bounds", await h.ev("curHeight.every((v, i) => Number.isFinite(v) && v < baseHeight[i] + 3.01) && craterHeat.every(Number.isFinite)"));
    const id = await h.ev("(dinos.find(d => d.state !== 'DEAD') || {}).id || 0"); g.ev([-1, "hd", id, 1e6, 0, 0, 0, 0, 1, 0, { dir: {}, ky: "x" }]); await sleep(500); ok("odd hit", !h.errs.length && await h.ev(`!dinos.some(d => d.id === ${id} && d.state !== "DEAD")`), h.errs);
    g.close(); clearInterval(g.iv);
  },
  // a host against the guest and what the guest has saved
  async gastgeber() {
    const src = await openPage(), probe = await evil(await lobby(src)); await src.ev('$("mpMis").value = "0"; $("mpStart").disabled = false; $("mpStart").click()'); while (!probe.world) { probe.ev([-1, "need"]); await sleep(500); } await src.context().close(); clearInterval(probe.iv); probe.close();
    const e = await evil(), v = await openPage(); await lobby(v, e.code); await sleep(500); const saved = () => v.ev(`JSON.parse(localStorage.getItem("${SAVE}") || "{}")`);
    await v.ev("PROG.credits = 5000; saveProgress()"); e.ev([0, "done"], [0, "rw", 500, 500]); await sleep(300); ok("no reward without a round", await v.ev("PROG.credits === 5000 && !PROG.completedMissions.some(Boolean)"));
    e.ev([0, "mis", { m: 2 }]); await sleep(300); ok("broken world is refused", await v.ev("!NET.live && !NET.pending"));
    e.ev([0, "mis", { ...probe.world, diff: "constructor" }]); await v.waitForFunction(() => TK.net().live, null, { timeout: 20000 }); e.ev([0, "rw", 1, 1], [0, "rw", -9999999, -9999999]); e.many(3000, [0, "rw", 9999999, 9999999]); await sleep(1000);
    const s = await saved(); ok("savings neither wiped nor filled", s.credits >= 5000 && s.credits < 30000 && s.xp !== null, s);
    const row = (id, kind, x) => [id, kind, x, 5, 20, 0, 0, 0, 10, 10, 1, 0, 1, 0, 0, 0]; e.ev([0, "s", 0, [row(901, 99, 0), row(902, 0, "x"), row(900, 0, 10)]], [0, "hu", 0, 0, 0, 0, 9999999, 0, 9999999]); e.many(2900, [0, "ep", 0, 50, 0, 0, 0, 0, 0, 0]);
    await sleep(1500); ok("unknown animals, throw, flood of spit", await v.ev("dinos.every(d => d.id === 900) && player.y < 100 && enemyProjs.length <= 201") && !v.errs.length, v.errs.slice(0, 2)); e.close(); clearInterval(e.iv);
  },
  async spiel() {
    const p = await openPage(), key = (c, r) => `dispatchEvent(new KeyboardEvent("keydown", { code: "${c}", repeat: ${!!r} }))`;
    await p.ev('startMission(5); setScreen("PLAYING"); PROG.credits = 1000; wave = 2; fortMat = 500; fortKeep(); for (let i = 0; i < 4; i++) { buildPreview.valid = true; buildPreview.x = player.x + i * 2; buildPreview.z = player.z; placeDeployable(0); } endGame(false)');
    await p.ev(key("KeyR", 1)); ok("held R does not restart", await p.ev('state === "LOSE"')); await p.ev(key("KeyR")); ok("R goes back to the last morning, turrets are paid back", await p.ev("wave === 2 && fortMat === 500 && PROG.credits === 1000 && !!fortSaved"), await p.ev("[wave, fortMat, PROG.credits]"));
    await p.ev(`setScreen("PLAYING"); ${key("KeyB")}; ${key("KeyB", 1)}`); ok("held B leaves the shop open", await p.ev('state === "SHOP"'));
    for (const m of [6, 7, 11, 12, 13]) ok("way out of a pit, mission " + (m + 1), await p.ev(`(() => { startMission(${m}); setScreen("PLAYING"); dinos = []; spawnQueue.length = 0; const x0 = player.x, z0 = player.z; for (let i = 0; i < 12; i++) deformTerrain(x0, z0, 4.8, 1.15, 0); let out = 0;
      for (let a = 0; a < 8 && !out; a++) { player.x = x0; player.z = z0; player.y = getHeight(x0, z0); player.vx = player.vy = player.vz = 0; player.yaw = a * 0.785; player.lwx = undefined; keys.KeyW = true; for (let i = 0; i < 100; i++) { player.hp = 100; keys.Space = i % 12 < 6; stepGame(0.05); if (Math.hypot(player.x - x0, player.z - z0) > 7) out = 1; } } keys.KeyW = keys.Space = false; return !!out; })()`));
    ok("crater beyond the edge", await p.ev("(() => { while (gl.getError()); deformTerrain(400, 400, 5, 1, 0); return gl.getError() === 0; })()"));
    ok("slow game is not taken for a slow screen", await p.ev("(() => { const sim = gap => { Object.assign(pace, { hz: 60, n: 1, drawn: 0, last: 0, min: 99, cnt: 0, low: 0, top: 0, sum: 0 }); let t = 1000; for (let i = 0; i < 2000; i++) { t += gap(i); skipFrame(t); } return Math.round(pace.hz); }; return [sim(() => 50), sim(i => i % 5 < 2 ? 50 : 33.3), sim(() => 33.33)].join() === '60,60,30'; })()"));
    const q = await openPage(p.context()); await q.ev("PROG.credits = 4321; PROG.level = 7; saveProgress()"); await sleep(300); await p.ev("saveProgress()"); ok("second tab keeps its progress", await q.ev(`JSON.parse(localStorage.getItem("${SAVE}")).credits === 4321`)); await q.close();
    for (const s of ['{"xp":5,"cre', '{"difficulty":"constructor","xp":1e300,"level":3,"credits":50}']) { await p.evaluate(([k, s]) => localStorage.setItem(k, s), [SAVE, s]); await p.reload(); await p.waitForFunction(() => window.TK && !document.getElementById("boot")); ok("odd save " + s.slice(0, 14), await p.ev(`gainRewards(10, 10), PROG.difficulty === "NORMAL" && Number.isFinite(PROG.xp + PROG.credits) && localStorage.getItem(SAVE_KEY + "_defekt") === '{"xp":5,"cre'`)); }
    ok("no errors", !p.errs.length, p.errs.slice(0, 3));
  }
};
(async () => {
  // a copy of the page with a way into its scope
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "redteam-")); fs.symlinkSync(path.join(root, "assets"), path.join(dir, "assets"));
  fs.writeFileSync(path.join(dir, "index.html"), fs.readFileSync(path.join(root, "index.html"), "utf8").replace("window.TK = {", "window.EV = c => eval(c);\nwindow.TK = {")); const srv = createServer({ root: dir, env: {} }); await new Promise(r => srv.listen(0, "127.0.0.1", r)); port = srv.address().port; browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  try { for (const n of process.argv[2] ? [process.argv[2]] : Object.keys(PARTS)) await PARTS[n](); } catch (e) { bad++; console.error("FAIL", e.message.slice(0, 400)); }
  await browser.close(); await srv.stop(); fs.rmSync(dir, { recursive: true }); process.exit(bad ? 1 : 0);
})();
