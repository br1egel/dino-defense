// node apply.js <index.html without the fortress> <output> <client.js without it> <client output>: puts the fortress into the game.
// rep changes the page, net changes page and client.js alike (multiplayer/pruefen.js compares the two)
const fs = require('fs'), [,, src, out, csrc, cout] = process.argv, f = n => fs.readFileSync(__dirname + '/' + n, 'utf8');
let s = fs.readFileSync(src, 'utf8').replace(/\r\n/g, '\n'), c = fs.readFileSync(csrc, 'utf8').replace(/\r\n/g, '\n');
const swap = (t, a, b, cnt) => { const n = t.split(a).length - 1; if (n !== cnt) { console.error('MATCH', n, 'expected', cnt, ':', a.slice(0, 90)); process.exitCode = 1; return t } return t.split(a).join(b) };
const rep = (a, b, cnt = 1) => { s = swap(s, a, b, cnt) }, net = (a, b, cnt = 1) => { c = swap(c, a, b, cnt); s = swap(s, a, b, cnt) };
eval(f('festung.patch.js')); if (!process.exitCode) { fs.writeFileSync(out, s); fs.writeFileSync(cout, c); console.log('ok', s.length) }
