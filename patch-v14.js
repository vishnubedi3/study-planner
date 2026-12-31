// Keeps checkboxes in step with the saved state (v13 -> v14) in study-planner.html
const fs = require('fs');
let s = fs.readFileSync('study-planner.html', 'utf8');

function rep(oldText, newText) {
  const n = s.split(oldText).length - 1;
  if (n !== 1) { console.error('anchor count ' + n + ' for: ' + oldText.slice(0, 70)); process.exit(1); }
  s = s.replace(oldText, newText);
}

rep(`  function sync(){
    const doneN = tasks.filter(function(t){ return done.has(t.id); }).length;`, `  function paintBoxes(){
    rowMap.forEach(function(r, id){ if (r.input) r.input.checked = done.has(id); });
  }

  function sync(){
    paintBoxes();
    const doneN = tasks.filter(function(t){ return done.has(t.id); }).length;`);

rep(`    try { localStorage.setItem(KEY, JSON.stringify(Array.from(done))); } catch (e) {}
    rowMap.forEach(function(r, id){ r.input.checked = done.has(id); });
    sync();`, `    try { localStorage.setItem(KEY, JSON.stringify(Array.from(done))); } catch (e) {}
    paintBoxes();
    sync();`);

rep(`'<input type="checkbox" data-id="' + t.id + '"'`, `'<input type="checkbox" autocomplete="off" data-id="' + t.id + '"'`);

rep(`  pullCloud();
  setInterval(pullCloud, 60000);
})();`, `  pullCloud();
  setInterval(pullCloud, 60000);

  /* a browser can restore old checkbox states on reload or back — repaint them from state */
  window.addEventListener('load', function(){ paintBoxes(); sync(); });
  window.addEventListener('pageshow', function(){ paintBoxes(); sync(); });
  document.addEventListener('visibilitychange', function(){ if (!document.hidden) { paintBoxes(); sync(); } });
  setTimeout(function(){ paintBoxes(); sync(); }, 300);
})();`);

rep(`Study Atlas · build v13 · 31 Dec 2026, 09:45 IST`, `Study Atlas · build v14 · 31 Dec 2026, 22:30 IST`);

fs.writeFileSync('study-planner.html', s);
console.log('patched bytes: ' + s.length);
