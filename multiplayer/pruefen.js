// Bricht ab, wenn index.html nicht mehr den Stand von client.js, ui.html und ui.css enthält
const fs = require("fs"), path = require("path"), page = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
const old = ["client.js", "ui.html", "ui.css"].filter(n => !page.includes(fs.readFileSync(path.join(__dirname, n), "utf8")));
if (old.length) { console.error("Nicht auf demselben Stand wie index.html:", old.join(", ")); process.exit(1); }
// zwei Funktionen gleichen Namens: die zweite ersetzt die erste still
const seen = new Set(), twice = [...page.matchAll(/^function\*? ?([A-Za-z_$][\w$]*)/gm)].map(m => m[1]).filter(n => seen.has(n) || !seen.add(n));
if (twice.length) { console.error("Doppelter Funktionsname:", twice.join(", ")); process.exit(1); }
console.log("index.html passt zu den Quellen");
