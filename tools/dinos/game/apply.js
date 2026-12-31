// node apply.js <index.html with the raptor, without the giants> <output>: applies dinos.patch.js on its own, outside the full build
const fs = require('fs'), [,, src, out] = process.argv; let s = fs.readFileSync(src, 'utf8').replace(/\r\n/g, '\n');
const f = n => fs.readFileSync(__dirname + '/' + n, 'utf8');
const rep = (a, b, cnt = 1) => { const n = s.split(a).length - 1; if (n !== cnt) { console.error('MATCH', n, 'expected', cnt, ':', a.slice(0, 90)); process.exitCode = 1; return } s = s.split(a).join(b) };
eval(f('dinos.patch.js')); if (!process.exitCode) { fs.writeFileSync(out, s); console.log('ok', s.length) }
