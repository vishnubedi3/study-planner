// Rewords the block countdown pill (v12 -> v13) in study-planner.html
const fs = require('fs');
let s = fs.readFileSync('study-planner.html', 'utf8');

function rep(oldText, newText) {
  const n = s.split(oldText).length - 1;
  if (n !== 1) { console.error('anchor count ' + n + ' for: ' + oldText.slice(0, 70)); process.exit(1); }
  s = s.replace(oldText, newText);
}

rep(`        leftText = 'in ' + n + (n === 1 ? ' day' : ' days');`, `        leftText = n === 1 ? 'starts tomorrow' : 'starts in ' + n + ' days';`);

rep(`Study Atlas · build v12 · 31 Dec 2026, 09:35 IST`, `Study Atlas · build v13 · 31 Dec 2026, 09:45 IST`);

fs.writeFileSync('study-planner.html', s);
console.log('patched bytes: ' + s.length);
