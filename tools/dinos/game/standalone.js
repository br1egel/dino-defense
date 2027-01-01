// node standalone.js <output> [figures]: the whole game as one file, with models, pictures, textures and sounds inside
const fs = require('fs'), R = __dirname + '/../../../', o = process.argv[2]; let h = fs.readFileSync(R + 'index.html', 'utf8').replace(/\r\n/g, '\n');
const k = h.indexOf('<script>'), read = n => fs.readFileSync(`${R}assets/${n}.js`, 'utf8'), tag = n => `<script>${read(n)}</script>\n`;
const figures = process.argv[3] ? process.argv[3].split(',') : ['mensch','frau'].flatMap(f => ['',2,3,4,5,6,7].map(i => f+i));
// Read at the start, or by a loader that knows TK_INLINE
const now = ['textures', 'sounds-tiere', 'sounds-axt', 'sounds', 'raptor', 'haut', 'stalker', 'trike', 'brachio', 'para', 'stego', 'croc', 'plesio', 'rex', 'anky', 'weapons','umbau','waffen-neu','krieger','krieger-waffen','flugsaurier','sattel','bilder',...figures];
// Fetched later by a script element: kept as text, and handed over when the game asks for the file (the phone version falls back to the full one)
const later = ['laub', 'stoffe', 'natur', 'geraete', ...fs.readdirSync(R + 'assets').filter(n => /^boden-[a-z]+\.js$/.test(n)).map(n => n.slice(0, -3))];
const shim = `<script>{ const add = document.head.appendChild; document.head.appendChild = function (el) {
  const m = el.tagName === 'SCRIPT' && /^assets\\/(.+?)(-klein)?\\.js$/.exec(el.getAttribute('src') || ''), t = m && document.getElementById('datei-' + m[1]);
  if (!t) return add.call(this, el);
  const s = document.createElement('script'); s.textContent = t.textContent; add.call(this, s); s.remove(); setTimeout(() => el.onload && el.onload()); return el;
}; }</script>\n`;
const pic = n => 'data:image/webp;base64,' + fs.readFileSync(`${R}assets/${n}.webp`, 'base64');
let head = h.slice(0, k), body = h.slice(k);
const mis = '`url(assets/bild-mission${i + 1}.webp)`'; if (!body.includes(mis)) throw new Error('misPic not found');
const shots = fs.readdirSync(R + 'assets').filter(n => /^bild-mission\d+\.webp$/.test(n)).sort((a, b) => a.match(/\d+/) - b.match(/\d+/)).map(n => pic(n.slice(0, -5)));
body = body.replace(mis, () => '`url(${TK_MIS[i]})`');
const put = s => s.replace(/assets\/(bild-[a-z0-9-]+)\.webp/g, (_, n) => pic(n)); head = put(head); body = put(body);
fs.writeFileSync(o, head + `<script>window.TK_INLINE = 1; window.TK_MIS = ${JSON.stringify(shots)};</script>\n` + shim + later.map(n => `<script type="text/plain" id="datei-${n}">${read(n)}</script>\n`).join('') + now.map(tag).join('') + body);
