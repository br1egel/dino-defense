// node standalone.js <html from bauquellen/standalone.js> <raptor.js> <output>: puts the raptor into the single-file version
const fs = require('fs'), [,, i, r, o] = process.argv; let h = fs.readFileSync(i, 'utf8');
const rep = (a, b) => { if (h.split(a).length !== 2) throw Error('MATCH ' + a); h = h.replace(a, () => b); };
rep('  const el = document.createElement("script"); el.src = "assets/raptor.js";', '  const el = {};');
rep('  document.head.appendChild(el);\n}\n// Nearest model vertex', '  el.onload();\n}\n// Nearest model vertex');
const k = h.indexOf('<script>'); h = h.slice(0, k) + '<script>' + fs.readFileSync(r, 'utf8') + '</script>\n' + h.slice(k); fs.writeFileSync(o, h); console.log(h.length);
