// node apply.js <index.html before it> <output> <client.js before it> <client output> <ui.html before it> <ui output>: woman or man, three kinds of clothing, cloth, skin and hair to choose.
// rep changes the page, net changes page and client.js alike (multiplayer/pruefen.js compares the two)
const fs = require('fs'), [,, src, out, csrc, cout, usrc, uout] = process.argv, f = n => fs.readFileSync(__dirname + '/' + n, 'utf8');
let s = fs.readFileSync(src, 'utf8').replace(/\r\n/g, '\n'), c = fs.readFileSync(csrc, 'utf8').replace(/\r\n/g, '\n'), h = fs.readFileSync(usrc, 'utf8').replace(/\r\n/g, '\n');
const swap = (t, a, b, cnt) => { const n = t.split(a).length - 1; if (n !== cnt) { console.error('MATCH', n, 'expected', cnt, ':', a.slice(0, 90)); process.exitCode = 1; return t } // a replacement that ends in a comment must not swallow the rest of its line
  if (/(^|\s)\/\/ [^\n]*$/.test(b) && !/(^|\s)\/\/ [^\n]*$/.test(a) && t.split(a).slice(1).some(r => /^[^\n]*\S/.test(r))) { console.error('SWALLOWED', b.slice(-90)); process.exitCode = 1; }
  return t.split(a).join(b) };
const rep = (a, b, cnt = 1) => { s = swap(s, a, b, cnt) }, net = (a, b, cnt = 1) => { c = swap(c, a, b, cnt); s = swap(s, a, b, cnt) }, ui = (a, b) => { h = swap(h, a, b, 1); s = swap(s, a, b, 1) };
eval(f('gestalt.patch.js'));
if (!process.exitCode) { fs.writeFileSync(out, s); fs.writeFileSync(cout, c); fs.writeFileSync(uout, h); console.log('ok', s.length) }
