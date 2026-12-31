// node tools/gegenstaende/einbauen.js [index.html]   puts gear.js and models.js between the markers in index.html
const fs = require("fs"), path = require("path"), f = process.argv[2] || path.join(__dirname, "../../index.html"), rd = n => fs.readFileSync(path.join(__dirname, n), "utf8").trimEnd();
const A = "// GEGENSTAENDE-ANFANG", B = "// GEGENSTAENDE-ENDE", s = fs.readFileSync(f, "utf8"), a = s.indexOf(A), b = s.indexOf(B);
if (a < 0 || b < a) throw new Error("Marken fehlen in " + f);
fs.writeFileSync(f, s.slice(0, a) + A + "\n" + rd("gear.js").replace("//@MODELS@", () => rd("models.js")) + "\n" + s.slice(b));
