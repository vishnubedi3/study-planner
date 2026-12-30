// Applies the cloud-sync changes (v10 -> v11) to study-planner.html
const fs = require('fs');
let s = fs.readFileSync('study-planner.html', 'utf8');

function rep(oldText, newText) {
  const n = s.split(oldText).length - 1;
  if (n !== 1) { console.error('anchor count ' + n + ' for: ' + oldText.slice(0, 70)); process.exit(1); }
  s = s.replace(oldText, newText);
}

rep(`  const validIds = new Set(tasks.map(function(t){ return t.id; }));
`, `  const validIds = new Set(tasks.map(function(t){ return t.id; }));

  /* ---------- cloud sync (Supabase) ---------- */
  const SYNC_URL = 'https://ziikdvwbncdcxmwlmsqd.supabase.co/rest/v1/progress';
  const SYNC_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InppaWtkdndibmNkY3htd2xtc3FkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg2MTU2MzgsImV4cCI6MjExNDE5MTYzOH0.O1SE-0T6T_P2-UH1PmrQuC2nvDtTniXj9-CB8-Io4H0';
  const SYNC_ROW = 'study-atlas';
  const SYNC_HEADERS = { 'apikey': SYNC_KEY, 'Authorization': 'Bearer ' + SYNC_KEY, 'Content-Type': 'application/json' };
  const STAMP_KEY = 'study-atlas-stamp';
  let pushTimer = null;

  function localStamp(){ try { return +(localStorage.getItem(STAMP_KEY) || 0); } catch (e) { return 0; } }
  function setLocalStamp(v){ try { localStorage.setItem(STAMP_KEY, String(v)); } catch (e) {} }

  function applyDone(next){
    done = new Set(next);
    try { localStorage.setItem(KEY, JSON.stringify(Array.from(done))); } catch (e) {}
    rowMap.forEach(function(r, id){ r.input.checked = done.has(id); });
    sync();
    applyFilters();
    renderUpNext();
  }

  function pushCloud(){
    clearTimeout(pushTimer);
    pushTimer = setTimeout(function(){
      fetch(SYNC_URL, {
        method: 'POST',
        headers: Object.assign({ 'Prefer': 'resolution=merge-duplicates,return=minimal' }, SYNC_HEADERS),
        body: JSON.stringify([{ id: SYNC_ROW, done: Array.from(done), updated: localStamp() }])
      }).catch(function(){});
    }, 400);
  }

  function pullCloud(){
    fetch(SYNC_URL + '?id=eq.' + SYNC_ROW + '&select=done,updated&t=' + Date.now(), { headers: SYNC_HEADERS, cache: 'no-store' })
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(rows){
        const row = rows && rows[0];
        if (!row) { setLocalStamp(Date.now()); pushCloud(); return; }
        const rStamp = +row.updated || 0;
        if (rStamp > localStamp()) {
          const remote = (row.done || []).filter(function(id){ return validIds.has(id); });
          applyDone(remote);
          setLocalStamp(rStamp);
        } else if (localStamp() > rStamp) {
          pushCloud();
        }
      })
      .catch(function(){});
  }
`);

rep(`  function save(){
    try { localStorage.setItem(KEY, JSON.stringify(Array.from(done))); } catch (e) {}
  }`, `  function save(){
    try { localStorage.setItem(KEY, JSON.stringify(Array.from(done))); } catch (e) {}
    setLocalStamp(Date.now());
    pushCloud();
  }`);

rep(`  if (stored) {
    done = new Set(stored.filter(function(id){ return validIds.has(id); }));
  } else {`, `  if (stored) {
    done = new Set(stored.filter(function(id){ return validIds.has(id); }));
    if (!localStamp()) setLocalStamp(Date.now());
  } else {`);

rep(`  applyFilters();
  spy();
  setInterval(renderCountdown, 60000);
})();`, `  applyFilters();
  spy();
  setInterval(renderCountdown, 60000);
  pullCloud();
  setInterval(pullCloud, 60000);
})();`);

rep(`Study Atlas · build v10 · 30 Dec 2026, 14:25 IST`, `Study Atlas · build v11 · 30 Dec 2026, 14:30 IST`);

fs.writeFileSync('study-planner.html', s);
console.log('patched bytes: ' + s.length);
