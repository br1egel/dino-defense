// node standalone.js <output>: the whole game as one file, with models, photo materials and sounds inside
const fs = require('fs'), R = __dirname + '/../../../', o = process.argv[2]; let h = fs.readFileSync(R + 'index.html', 'utf8').replace(/\r\n/g, '\n');
const k = h.indexOf('<script>'), tag = n => `<script>${fs.readFileSync(`${R}assets/${n}.js`, 'utf8')}</script>\n`;
fs.writeFileSync(o, h.slice(0, k) + '<script>window.TK_INLINE = 1;</script>\n' + ['textures', 'sounds-tiere', 'sounds', 'raptor', 'trike', 'brachio', 'para', 'stego', 'croc', 'plesio', 'rex', 'anky', 'weapons', 'umbau'].map(tag).join('') + h.slice(k));
