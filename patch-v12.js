// Applies the v12 fixes (rest days, 125 tasks, 1-day label) to study-planner.html
const fs = require('fs');
let s = fs.readFileSync('study-planner.html', 'utf8');

function rep(oldText, newText) {
  const n = s.split(oldText).length - 1;
  if (n !== 1) { console.error('anchor count ' + n + ' for: ' + oldText.slice(0, 70)); process.exit(1); }
  s = s.replace(oldText, newText);
}

rep(`      { label:'Mon 18 Jan', iso:'2027-01-18', tasks:[
        ['No study','no']
      ]},
      { label:'Tue 19 Jan', iso:'2027-01-19', tasks:[
        ['No study','no']
      ]},
      { label:'Wed 20 Jan', iso:'2027-01-20', tasks:[
        ['No study','no']
      ]},`, `      { label:'Mon 18 Jan', iso:'2027-01-18', tasks:[] },
      { label:'Tue 19 Jan', iso:'2027-01-19', tasks:[] },
      { label:'Wed 20 Jan', iso:'2027-01-20', tasks:[] },`);

rep(`      const rows = d.tasks.map(function(t){`, `      const rows = d.tasks.length ? d.tasks.map(function(t){`);

rep(`          '</label></li>';
      }).join('');
      return '<article class="day'`, `          '</label></li>';
      }).join('') : '<li class="tli rest"><span class="ttext">No study</span></li>';
      return '<article class="day'`);

rep(`      const all = dd === d.tasks.length;`, `      const all = d.tasks.length > 0 && dd === d.tasks.length;`);

rep(`      let label;
      if (isPending) label = pendingN + ' pending';`, `      let label;
      if (!d.tasks.length) label = 'no study';
      else if (isPending) label = pendingN + ' pending';`);

rep(`      const any = d.tasks.some(function(t){ return !rowMap.get(t.id).li.hidden; });`, `      const any = d.tasks.length === 0 || d.tasks.some(function(t){ return !rowMap.get(t.id).li.hidden; });`);

rep(`Seven blocks, 128 tasks, five subjects`, `Seven blocks, 125 tasks, five subjects`);

rep(`<span>of 128 done</span>`, `<span>of 125 done</span>`);

rep(`(16 of 128 done)?`, `(16 of 125 done)?`);

rep(`' · ' + w.days.length + ' days</span>'`, `' · ' + w.days.length + (w.days.length === 1 ? ' day' : ' days') + '</span>'`);

rep(`Study Atlas · build v11 · 30 Dec 2026, 14:30 IST`, `Study Atlas · build v12 · 31 Dec 2026, 09:35 IST`);

fs.writeFileSync('study-planner.html', s);
console.log('patched bytes: ' + s.length);
