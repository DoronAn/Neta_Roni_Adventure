// The dice page: a plain roll is an even 1-20; a strength roll stays in 10-20 and leans high; and the page says
// nothing but what a dice page needs (every Hebrew word in it is on a short allowed list).
// Run: node tests/dice.test.js
const fs = require("fs"), vm = require("vm"), path = require("path");
const root = path.join(__dirname, "..");
const ctx = { crypto: require("crypto").webcrypto }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, "dice.js"), "utf8") + "\n;this.Dice=Dice;", ctx);
const { Dice } = ctx;
const fail = [];
const N = 100000;

const fair = new Array(21).fill(0);
for (let i = 0; i < N; i++) {
  const r = Dice.fair();
  if (!Number.isInteger(r) || r < 1 || r > 20) { fail.push(`fair roll out of range: ${r}`); break; }
  fair[r]++;
}
for (let f = 1; f <= 20; f++) {
  const share = fair[f] / N;
  if (share < 0.045 || share > 0.055) fail.push(`fair: ${f} came ${(share * 100).toFixed(2)}% of the time, not about 5%`);
}

let sum = 0, twenties = 0;
for (let i = 0; i < N; i++) {
  const r = Dice.strong();
  if (!Number.isInteger(r) || r < 10 || r > 20) { fail.push(`strength roll out of range: ${r}`); break; }
  sum += r; if (r === 20) twenties++;
}
const mean = sum / N;
if (mean < 16 || mean > 17) fail.push(`strength: average ${mean.toFixed(2)}, not between 16 and 17`);
if (twenties / N < 0.13 || twenties / N > 0.2) fail.push(`strength: 20 came ${(twenties / N * 100).toFixed(1)}% of the time`);

const ALLOWED = new Set(["קובייה", "מגלגלים", "גלגול", "על", "איזה", "כוח", "מטילים", "צריך", "להפעיל", "בדפדפן"]);
for (const f of ["dice.html", "dice.js"]) {
  for (const w of fs.readFileSync(path.join(root, f), "utf8").match(/[א-ת]+/g) || [])
    if (!ALLOWED.has(w)) fail.push(`${f}: "${w}" isn't on the dice page's word list`);
}

if (fail.length) { console.error(fail.join("\n")); process.exit(1); }
console.log(`dice ok: fair 1-20 even over ${N} rolls; strength average ${mean.toFixed(2)}, 20 in ${(twenties / N * 100).toFixed(1)}%`);
