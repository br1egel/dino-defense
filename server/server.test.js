"use strict";
const test = require("node:test"), assert = require("node:assert"), { WebSocket } = require("ws"), { createServer, subnet } = require("./index.js");
let srv, port;
test.before(async () => { srv = createServer({ hostSilentMs: 600, env: { MAX_PLAYERS: "2", MAX_ROOMS: "2" } }); await new Promise(r => srv.listen(0, r)); port = srv.address().port; });
test.after(() => srv.stop());
const open = (hello, origin) => new Promise((ok, no) => {
  const ws = new WebSocket(`ws://127.0.0.1:${port}/ws`, { origin: origin || `http://127.0.0.1:${port}` }), q = [], wait = [];
  ws.next = t => new Promise((r, x) => { const i = q.findIndex(e => e[1] === t); if (i >= 0) return r(q.splice(i, 1)[0]); const w = [t, e => { clearTimeout(T); r(e); }], T = setTimeout(() => { wait.splice(wait.indexOf(w), 1); x(new Error("no " + t)); }, 1500); wait.push(w); });
  ws.say = (...e) => ws.send(JSON.stringify(e));
  ws.on("message", d => { for (const e of JSON.parse(d)) { const i = wait.findIndex(w => w[0] === e[1]); if (i >= 0) wait.splice(i, 1)[0][1](e); else q.push(e); } });
  ws.on("open", () => { ws.send(JSON.stringify(Object.assign({ v: 1, name: "A" }, hello))); ok(ws); }); ws.on("error", no); ws.on("unexpected-response", (r, s) => no(new Error(String(s.statusCode))));
});
test("room, relay, host rights and host change", async () => {
  const a = await open({}), ha = await a.next("hello"), code = ha[3]; assert.match(code, /^[A-Z2-9]{5}$/); assert.equal(ha[4], ha[2]);
  const b = await open({ code: code.toLowerCase(), name: "<b>B</b>" }), hb = await b.next("hello"); assert.equal(hb[4], ha[2]); assert.equal((await a.next("in"))[2], hb[2]);
  a.say([0, "s", 0, []]); assert.deepEqual(await b.next("s"), [ha[2], "s", 0, []]);
  b.say([0, "die", 1], [-1, "hd", 7]); assert.deepEqual(await a.next("hd"), [hb[2], "hd", 7]); await assert.rejects(a.next("die"));
  const c = await open({ code }); assert.match((await c.next("err"))[2], /voll/);
  a.close(); assert.equal((await b.next("host"))[2], hb[2]); b.say([0, "s", 1]); b.close();
});
test("unknown room is refused, a returning player may reopen it", async () => {
  const a = await open({ code: "ZZZZZ" }); assert.match((await a.next("err"))[2], /nicht/);
  const b = await open({ code: "ZZZZZ", again: 1 }); assert.equal((await b.next("hello"))[3], "ZZZZZ"); b.close();
});
test("foreign origins and garbage", async () => {
  await assert.rejects(open({}, "https://evil.example"), /403/);
  const a = await open({}); await a.next("hello"); const closed = new Promise(r => a.on("close", r)); a.send("{"); assert.equal(await closed, 1007);
  const b = await open({}); await b.next("hello"); b.send("[null,[0],[\"x\",1],{},[0,5]]"); b.send("null"); b.send("{}"); b.say([99, "p"]); await new Promise(r => setTimeout(r, 100)); assert.equal(b.readyState, 1); b.close();
});
test("files", async () => {
  const u = `http://127.0.0.1:${port}`, r = await fetch(u + "/"); assert.equal(r.status, 200); assert.match(r.headers.get("content-security-policy"), /default-src 'self'/); assert.match(await r.text(), /DINO DEFENSE/);
  assert.equal((await fetch(u + "/", { headers: { "If-None-Match": r.headers.get("etag") } })).status, 304);
  for (const p of ["/server/index.js", "/.env", "/assets/../server/index.js", "/%2e%2e/etc/passwd", "/.git/config"]) assert.equal((await fetch(u + p)).status, 404, p);
  assert.equal((await (await fetch(u + "/api/health")).json()).ok, true);
});
test("odd messages neither stop the server nor reach the others", async () => {
  const x = await open({ name: { toString: 1 }, code: { a: 1 } }); assert.match((await x.next("hello"))[3], /^[A-Z2-9]{5}$/); x.close();
  const a = await open({ name: { toString: 1 } }), code = (await a.next("hello"))[3], b = await open({ code }); await b.next("hello");
  b.send("[[0,\"p\"," + "[".repeat(20000) + "]".repeat(20000) + "]]"); b.say([0, "p", 1e20]); b.send('[[0,"p",1e999]]'); b.say([0, "p", "x".repeat(400)]); b.say([0, "ok", 1]);
  await a.next("ok"); await assert.rejects(a.next("p")); a.close(); b.close();
});
test("a returning player takes over the old seat, even in a full room", async () => {
  const a = await open({}), ha = await a.next("hello"), b = await open({ code: ha[3] }), hb = await b.next("hello");
  const b2 = await open({ code: ha[3], again: 1, key: hb[6] }), h2 = await b2.next("hello"); assert.equal(h2[2], hb[2]); b2.say([0, "hi"]); assert.equal((await a.next("hi"))[0], hb[2]);
  assert.match((await b.next("err"))[2], /anderen Fenster/); await assert.rejects(a.next("out")); const c = await open({ code: ha[3], key: "falsch" }); assert.match((await c.next("err"))[2], /voll/);
  b2.close(); await a.next("out"); const b3 = await open({ code: ha[3], key: hb[6] }); assert.equal((await b3.next("hello"))[2], hb[2]); a.close(); b3.close();
});
test("a silent host is replaced", async () => {
  const a = await open({}), ha = await a.next("hello"), b = await open({ code: ha[3] }), hb = await b.next("hello"); a.say([0, "s", 0, []]); await b.next("s");
  const t = setInterval(() => b.say([0, "p", 1]), 50); assert.equal((await b.next("host"))[2], hb[2]); clearInterval(t); a.close(); b.close();
});
test("a reserved number cannot be claimed, and nobody haunts the room", async () => {
  const a = await open({ code: "YYYYY", again: 1, key: "x", pid: 1 }); await a.next("hello"); const b = await open({ code: "YYYYY" }), hb = await b.next("hello"); b.close(); await a.next("out");
  const evil = await open({ code: "YYYYY", again: 1, pid: hb[2] }), he = await evil.next("hello"); assert.notEqual(he[2], hb[2]); a.close(); evil.close();
});
test("IPv6 counts per network", () => {
  assert.equal(subnet("2001:db8:0:1:aaaa::1"), subnet("2001:db8::1:0:0:0:5")); assert.notEqual(subnet("2001:db8:0:1::1"), subnet("2001:db8:0:2::1"));
  assert.equal(subnet("::ffff:1.2.3.4"), "1.2.3.4"); assert.equal(subnet("1.2.3.4"), "1.2.3.4"); assert.equal(subnet("?"), "?");
});
test("guessing room codes is stopped", async () => {   // last: this address is blocked for a minute afterwards
  let stopped = 0; for (let i = 0; i < 25 && !stopped; i++) { try { const w = await open({ code: "QQQQ" + "ABCDEFGHJKLMNPQRSTUVWXYZ2"[i] }); await w.next("err"); w.close(); } catch (e) { assert.match(e.message, /429/); stopped = i; } }
  assert.ok(stopped > 10);
});
