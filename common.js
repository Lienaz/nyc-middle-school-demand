/* Shared helpers: formatting, search, school card. Data: data/schools.js (window.SCHOOLS), data/head.js (window.HEAD). */
(function(){
const S = window.SCHOOLS || [];
const BY = {}; S.forEach(s => BY[s.dbn] = s);
const has = v => v !== undefined && v !== null;
const f0 = v => has(v) ? Math.round(v).toLocaleString('en-US') : 'n/a';
const f2 = v => has(v) ? v.toFixed(2) : 'n/a';
const pct = v => has(v) ? Math.round(v) + '%' : 'n/a';
const esc = t => String(t).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const GROUP = {hi:'At least as many applications as seats', lo:'Fewer applications than seats', own:'Own 5th graders fill 75%+ of seats'};
const norm = t => String(t).toLowerCase().replace(/[.,'’\-\/()&]/g,' ').replace(/\b0+(\d)/g,'$1').replace(/\s+/g,' ').trim();
S.forEach(s => s._q = norm(s.name + ' ' + s.dbn + ' ' + s.boro + ' ' + s.method));

/* Search: name, DBN, borough, or district ("d3", "district 3", "3"). */
function match(s, q){
  q = norm(q); if(!q) return true;
  const m = q.match(/^(?:d|dist|district|csd)\s*(\d{1,2})$/) || q.match(/^(\d{1,2})$/);
  if(m) return s.dist === +m[1];
  const ws = q.split(' '), skip = new Set(['the', 'a', 'an', 'and']);   // filler words don't have to match: DOE writes "Brooklyn School of Inquiry", readers type "the brooklyn school of inquiry"
  const key = ws.filter(w => !skip.has(w));
  return (key.length ? key : ws).every(w => s._q.includes(w));
}

function methodShort(m){ return m.replace(/ \(any label\)/g,'').replace('Open (lottery)','Lottery'); }

function demandLine(s){
  if(s.own) return {v:'Own 5th graders', i:'fill 75%+ of seats'};
  return {v: f2(s.aps) + ' per seat', i: has(s.cont) ? f2(s.oaps) + ' outside per open seat' : f0(s.apps) + ' for ' + f0(s.ge) + ' seats'};
}

function chips(s){
  let c = '';
  if(s.own) c += '<span class="chip own">Own 5th graders fill 75%+ of seats</span>';
  if(s.newg) c += '<span class="chip">New middle grades</span>';
  if(s.k6) c += '<span class="chip">Ends after 6th grade (K-6)</span>';
  return c;
}

function row(s, maxv){
  const d = demandLine(s), w = Math.min(100, 100 * (s.aps || 0) / maxv), one = 100 / maxv;
  return `<button class="row" data-dbn="${s.dbn}" aria-expanded="false"><span class="nm"><span class="dot g-${s.grp}"></span>${esc(s.name)}</span>
<span class="val">${d.v}<i>${d.i}</i></span><span class="sub">${s.dbn} · District ${s.dist}, ${s.boro} · ${esc(methodShort(s.method))}</span>
<span class="bar"><span class="g-${s.grp}" style="width:${w.toFixed(1)}%"></span><span class="one" style="left:${one.toFixed(1)}%"></span></span></button>`;
}

const tr = (k, v, sm, na) => `<tr${na ? ' class="na"' : ''}><td>${k}${sm ? `<small>${sm}</small>` : ''}</td><td>${v}</td></tr>`;

const r10 = n => n < 10 ? 'fewer than 10' : 'about ' + f0(n);
const extLine = e => e.a === 0 ? 'DOE counted no applications from outside the school.' :
  `From outside the school, DOE counted ${e.alt && e.a < 10 ? 'fewer than 10' : r10(e.a)} applications; ${e.o === 0 ? 'none' : e.o >= e.a ? 'all' : e.olt && e.o < 10 ? 'fewer than 10' : r10(e.o)} got offers.`;

function card(s){
  const H = window.HEAD || {};
  let dem = `<p class="lead">${f2(s.aps)} <small>applications per general-education seat</small></p>
<p>${f0(s.apps)} applications for ${f0(s.ge)} general-ed seats${s.own ? ` (median of all ${H.schools} schools: ${f2(H.median_aps)}). Not ranked: its own 5th graders get first priority and took ${s.csh >= .95 ? 'nearly all' : 'about ' + pct(100 * s.csh) + ' of'} the seats.` : `. Rank ${s.rk2} of ${H.ranked_aps} (median of the ${H.ranked_aps}: ${f2(H.median_aps_ranked)}).`}</p>`;
  if(s.own && s.ext) dem += `<p class="sub2"><b>${extLine(s.ext)}</b> These are DOE’s rounded counts for every group except the school’s own students${s.ext.alt || s.ext.olt ? ', added up (“less than 10” counted as 5)' : ''}.</p>`;
  if(s.progs) dem += `<p class="sub2"><b>${s.progs.length} programs.</b> Each is a separate choice on the application, so one child can count at more than one. Applications for general-ed seats, Sept. 2025 entry:</p><table class="kv progs">${s.progs.map(p_ => tr(esc(p_.n), f2(p_.a / p_.s) + ' per seat', esc(p_.m) + ' · ' + f0(p_.a) + ' applications for ' + f0(p_.s) + ' seats')).join('')}</table>`;
  if(s.g6 > s.apps) dem += `<p class="note">More 6th graders enrolled than DOE counted applications. The count covers only general-education applications in DOE’s main round, and leaves out every child who got a school they ranked higher. Children in special-education programs or placed after the main round are not in it.</p>`;
  if(s.rgrp === 'lo') dem += `<p class="note">Fewer applications than seats doesn’t mean families turned the school down: a child who listed it as a backup and got a school they ranked higher isn’t counted here (<a href="about.html#n2">note 2</a>).</p>`;
  if(matchMedia('(max-width:599px)').matches){ // phone: the two long caveats fold away
    const nn = dem.match(/<p class="note">(?:More 6th graders enrolled|Fewer applications than seats)[\s\S]*?<\/p>/g);
    if(nn){ nn.forEach(n => dem = dem.replace(n, '')); dem += `<details class="fold small"><summary>Why the application count can be low</summary><div class="fold-body">${nn.join('')}</div></details>`; }
  }
  dem += `<p class="note new26"><b>Newer round (Sept. 2026 entry):</b> ` + (has(s.a26) ? `${f0(s.a26)} applications for ${f0(s.ge26)} general-ed seats, ${f2(s.aps26)} per seat, per MySchools.` :
    s.m26x === 'nocount' ? 'MySchools lists this school’s programs but no application counts.' : 'This school is not listed on MySchools.') + ` <a href="about.html#covered">Why two rounds</a></p>`;
  if(has(s.cont)){
    dem += `<table class="kv">${tr('Continuing students (own 5th graders offered a seat)', '~' + f0(s.cont), 'DOE rounds to tens')}
${s.own ? '' : tr('Outside applications', s.oapps === 0 && s.cont >= s.apps ? 'fewer than 10' : f0(s.oapps), s.oapps === 0 && s.cont >= s.apps ? 'DOE’s rounded continuing count is at least the total; see About, note 3' : '') + tr('Open seats left after continuing students', f0(s.oseats))}
${s.own ? tr('Outside applications per open seat', 'not ranked', s.csh >= 1 ? 'DOE’s rounded continuing count equals or exceeds the general-ed seats' : 'continuing students take ' + pct(100 * s.csh) + ' of seats') :
  tr('Outside applications per open seat', f2(s.oaps), 'rank ' + s.ork + ' of ' + H.ranked_outside + ' (median ' + f2(H.median_oaps) + ')')}
${has(s.stay) ? tr('Continuing students as a share of its own 5th graders', s.stay >= 1 ? 'about all' : pct(100 * s.stay), 'DOE’s rounded continuing count ÷ 5th graders, 2024-25') : ''}</table>`;
  } else dem += `<p class="note">No continuing-student priority: DOE lists no priority group for the school’s own students, so all students who apply compete together.</p>`;
  const seats = `<table class="kv">${tr('6th-grade seats, all programs', f0(s.seats), 'incl. special-education and other programs; District 75 not included')}
${tr('6th graders enrolled, Oct. 2025', f0(s.g6))}${tr('Empty 6th-grade seats', f0(s.empty), pct(s.pfill) + ' of seats filled')}</table>`;
  let inc;
  if(has(s.incE) || has(s.incM)) inc = tr('Incoming 5th-grade proficiency (DOE scale 1.00–4.50; 3 = proficient)', 'ELA ' + f2(s.incE) + ' · math ' + f2(s.incM), 'School Quality Report 2024-25');
  else if(!has(s.g5E) && !has(s.g5M)) inc = tr('Incoming proficiency', 'DOE reports none', s.newg ? 'new school' : '', true);
  else inc = tr('Incoming proficiency: DOE reports none. Own 5th graders proficient, spring 2025', 'ELA ' + pct(s.g5E) + ' · math ' + pct(s.g5M), 'fallback; see About, note 4');
  const alg = has(s.m8t) && s.m8t < 50 ? (s.m8t === 0 ? 'DOE reports no or almost no grade 8 math results for this school; 8th graders who take the Algebra I Regents skip the state test' : 'only ' + pct(s.m8t) + ' of 8th graders took the state math test' + (has(s.algT) && has(s.g8) && s.g8 > 0 && s.algT / s.g8 >= .5 ? '; most took Algebra I Regents' : '')) : 'excludes 8th graders who took Algebra I Regents';
  const algRow = s.algHS ? tr('Algebra I Regents, 2025-26', 'n/a', 'school also has high school grades, whose students take the same exam', true)
    : !has(s.g8) ? '' : s.algT === 0 ? tr('Algebra I Regents, 2025-26', 'none took it', `none of its ${f0(s.g8)} 8th graders`)
    : tr('Algebra I Regents, 2025-26', (s.algT >= s.g8 ? 'about all took it' : Math.round(100 * s.algT / s.g8) + '% took it') + (has(s.algP) ? ' · ' + pct(s.algP) + ' passed' : ''),
         `${f0(s.algT)} test ${s.algT === 1 ? 'taker' : 'takers'}, ${f0(s.g8)} 8th graders${has(s.algP) ? '; passed = 65 or higher' : '; DOE hides the pass rate for small groups'}`);
  const scores = `<table class="kv">${inc}
${tr('Grade 6 % proficient, spring 2026', 'ELA ' + pct(s.g6E) + ' · math ' + pct(s.g6M), 'the class that entered Sept. 2025')}
${has(s.g8E) || has(s.g8M) ? tr('Grade 8 % proficient, spring 2026', 'ELA ' + pct(s.g8E) + ' · math ' + pct(s.g8M), alg) : tr('Grade 8 % proficient, spring 2026', 'n/a', s.k6 || s.newg ? 'no 8th grade' : 'DOE reports none', true)}
${algRow}</table>`;
  const doe = `<table class="kv">${tr('Impact score', f2(s.imp), 'results vs. similar students; city median 0.50')}${tr('Performance score', f2(s.perf), 'raw results vs. city; median 0.50')}
${tr('Instruction and Performance', s.rI || 'n/a', '', !s.rI)}${tr('Safety and School Climate', s.rS || 'n/a', '', !s.rS)}${tr('Relationships with Families', s.rF || 'n/a', '', !s.rF)}</table>`;
  const shv = s.sh === '0-5' ? '0–5' : has(s.sh) ? f0(s.sh) : 'not listed';
  const sh = `<table class="kv">${tr('Specialized high school offers, fall 2026', shv, s.sh === '0-5' ? 'DOE groups 0 to 5, so this could be none' : has(s.sh) ? '' : 'school not on DOE’s sending-school list', !has(s.sh))}
${has(s.sh100) ? tr('Offers per 100 8th graders', f0(s.sh100)) : ''}${tr('SHSAT feeder (25+ offers)', s.feed ? 'Yes' : typeof s.sh === 'number' ? 'No, but more than 5' : 'No',
     s.feed25 ? (s.feed ? 'also a feeder in fall 2025' : 'was a feeder in fall 2025') : '')}</table>`;
  const dm = has(s.enr) ? `<table class="kv">${tr('Students, whole school, 2025-26', f0(s.enr), 'K-8 and 6-12 schools include other grades')}
${tr('Asian and Pacific Islander · Black · Hispanic · White', [s.asian, s.black, s.hisp, s.white].map(pct).join(' · '))}${tr('Multiracial', pct(s.multi))}
${tr('Low-income (DOE poverty measure)', s.pov95 ? 'Above 95%' : pct(s.pov))}${tr('Students with disabilities', pct(s.swd))}${tr('English learners', pct(s.ell))}
${tr('Economic Need Index', s.eni95 ? 'Above 0.95' : f2(s.eni), '0–1; higher = more need')}</table>` : '<p class="note">Not in DOE’s Demographic Snapshot.</p>';
  return `<div class="sc" id="c-${s.dbn}"><button class="btn close" data-close="${s.dbn}" aria-label="Close">Close</button>
<h3>${esc(s.name)}</h3><p class="meta">${s.dbn} · District ${s.dist}, ${s.boro} · Admission: ${esc(methodShort(s.method))} · <span class="dot g-${s.grp}"></span>${s.grp === 'hi' && s.oapps === s.oseats ? 'As many applications as seats' : GROUP[s.grp]} · <a href="https://www.schools.nyc.gov/schools/${s.dbn.slice(2)}" target="_blank" rel="noopener">DOE school page ↗</a></p>${chips(s)}
${summary(s) ? `<p class="sum">${summary(s)}</p>` : ''}
<div class="grid"><div class="blk"><h4>Demand, Sept. 2025 entry</h4>${dem}</div>
${[["Seats vs. 6th graders", seats], ["Test scores", scores], ["DOE School Quality Report 2024-25", doe], ["Specialized high schools (SHSAT)", sh], ["Who attends", dm]].map(b => `<details class="blk"${matchMedia("(max-width:599px)").matches ? "" : " open"}><summary><h4>${b[0]}</h4></summary>${b[1]}</details>`).join("")}</div>
<p class="links"><a href="map.html#${s.dbn}">See it on the map</a> · <a href="https://www.schools.nyc.gov/schools/${s.dbn.slice(2)}" target="_blank" rel="noopener">Official DOE school page ↗</a> · <a href="about.html">How to read these numbers</a></p></div>`;
}

/* Two or three plain sentences about a school, from the data only (no adjectives the numbers don't support). */
function summary(s){
  const out = [], yr = y => y.replace('-', '–');
  if(s.k6){ /* grade 6 only: the 6th-grade sentence carries the trend */ }
  else if(has(s.mg) && has(s.mgB) && s.mgY === '2017-18' && has(s.g6B) && s.mgB <= s.g6B){
    out.push(`It has ${f0(s.mg)} students in grades 6–8; in 2017–18 it had only a 6th grade (${f0(s.mgB)} students).`);
  } else if(has(s.mg) && has(s.mgB) && s.mgY === '2017-18'){
    const c = Math.round(100 * (s.mg - s.mgB) / s.mgB);
    out.push(`It has ${f0(s.mg)} students in grades 6–8, ` + (Math.abs(c) < 5 ? `about the same as the ${f0(s.mgB)} it had in 2017–18.` : `${c < 0 ? 'down' : 'up'} ${Math.abs(c)}% from ${f0(s.mgB)} in 2017–18.`));
  } else if(has(s.mg) && has(s.mgB)) out.push(`It has ${f0(s.mg)} students in grades 6–8. DOE’s counts for this school code start in ${yr(s.mgY)}.`);
  else if(has(s.mg)) out.push('It enrolled its first middle-grade students in fall 2025.');
  if(has(s.g6s)){
    const back = s.mgY === '2017-18' && has(s.g6B) && s.g6B > 0 && Math.abs(s.g6s - s.g6B) / s.g6B >= .25 ? `, ${s.g6s < s.g6B ? 'down' : 'up'} from ${f0(s.g6B)} in 2017–18` : '';
    out.push(`Its 6th grade had ${f0(s.g6s)} students in Oct. 2025${back}, in ${f0(s.seats)} seats offered (${s.pfill > 100 ? 'more students than seats' : pct(s.pfill) + ' full'}).`);
  }
  // specialized high school offers, said in words (was an "SHSAT feeder" chip)
  const NF = (window.HEAD || {}).feeders;
  if(typeof s.sh === 'number') out.push(`Its 8th graders got ${f0(s.sh)} offers to the specialized high schools for fall 2026${has(s.sh100) ? ` (${f0(s.sh100)} per 100 8th graders)` : ''}${s.feed && NF ? `, making it one of ${NF} schools on this site with 25 or more (${(window.HEAD || {}).feeders_city} citywide; see <a href="about.html#n8">About, note 8</a> for the three not here)` : ''}.`);
  else if(s.sh === '0-5') out.push('Its 8th graders got 5 or fewer offers to the specialized high schools for fall 2026, possibly none: DOE shows any count from 0 to 5 as “0–5.”');
  const noSH = s.sh == null;   // only schools without an 8th grade: new schools and K-6
  if(s.newg) out.push(noSH ? 'Its middle grades are new and it has no 8th grade yet, so DOE lists no specialized high school offers for it.' : 'Its middle grades are new and it has no 8th grade yet.');
  if(s.k6) out.push(noSH ? 'It ends after 6th grade, so it has no specialized high school offers.' : 'It ends after 6th grade.');
  if(noSH && !s.newg && !s.k6) out.push('DOE lists no specialized high school offers for it.');
  return out.join(' ');
}

/* Searchable table: el = container; rows = data; cols = [{h, f(row), n:numeric, cls}]; opts.limit rows shown until "Show all". */
function searchTable(el, rows, cols, opts){
  opts = opts || {}; const lim = matchMedia('(max-width:599px)').matches ? 5 : (opts.limit || 15); let all = false;
  el.innerHTML = `<input class="search" type="search" placeholder="${opts.placeholder || 'Search by school name, DBN or district'}" aria-label="Search this list">
<p class="count"></p><div class="tblwrap"><table class="tbl"><thead><tr>${cols.map(c => `<th class="${(c.n ? 'n ' : '') + (c.cls || '')}">${c.h}</th>`).join('')}</tr></thead><tbody></tbody></table></div>
<button class="btn more" hidden>Show all</button>`;
  const inp = el.querySelector('input'), tb = el.querySelector('tbody'), cnt = el.querySelector('.count'), more = el.querySelector('.more');
  function draw(){
    const q = inp.value, hit = picked && q === picked.name ? rows.filter(r => r.dbn === picked.dbn) : rows.filter(r => match(r._s || r, q)), show = (all || q) ? hit : hit.slice(0, lim);
    tb.innerHTML = show.map(r => `<tr>${cols.map(c => `<td class="${(c.n ? 'n ' : '') + (c.cls || '')}">${c.f(r)}</td>`).join('')}</tr>`).join('');
    cnt.textContent = q ? `${hit.length} of ${rows.length} match` : `${show.length} of ${rows.length} shown`;
    more.hidden = all || q || hit.length <= lim;
  }
  // name dropdown, same as the other lookups: picking a name shows just that row
  let picked = null;
  const seen = new Set(), pool = rows.filter(r => r.dbn && r.name && !seen.has(r.dbn) && seen.add(r.dbn))   // one entry per school, even when the table lists programs
    .map(r => ({dbn: r.dbn, name: r.name, boro: r.boro || '', dist: (r._s || r).dist, _q: (r._s || r)._q}));
  inp.addEventListener('input', () => { if(picked && inp.value !== picked.name) picked = null; draw(); });
  const isDist = q => /^(?:d|dist|district|csd)\s*\d{1,2}$|^\d{1,2}$/.test(norm(q));   // a district search filters the table; no name list over it
  if(pool.length) lookup(inp, {pool, skip: isDist, pick: s => { picked = s; inp.value = s.name; draw(); }, sub: s => `${s.dbn}${s.boro ? ' · ' + esc(s.boro) : ' · District ' + s.dist}`});
  more.addEventListener('click', () => { all = true; draw(); }); draw();
  // text put in the box by a chart link is selected when the reader taps the box, so typing replaces it
  let preset = false; inp.addEventListener('focus', () => { if(preset){ preset = false; setTimeout(() => inp.select(), 0); } });
  return {set: q => { picked = null; inp.value = q; preset = true; draw(); }};   // lets a chart filter its table (e.g. 'district 26')
}

/* Lookup with a name dropdown, the same on every page: as you type (or when the empty box gets focus) every matching school
   is listed in a box that scrolls on its own; tap one, or arrow down + Enter, to pick it.
   inp = the input; opts.pool = schools to list; opts.pick(s) = what picking does; opts.sub(s) = grey second line;
   opts.enter() = what Enter does with nothing highlighted (default: pick the first match); opts.onType(q) = runs on every keystroke. */
function lookup(inp, opts){
  let box = inp.closest('.qfind');
  if(!box){ box = document.createElement('div'); box.className = 'qfind qin'; inp.parentNode.insertBefore(box, inp); box.appendChild(inp); }
  inp.classList.remove('search');
  let res = box.querySelector('.qres');
  if(!res){ res = document.createElement('ul'); res.className = 'qres'; res.hidden = true; box.appendChild(res); }
  inp.setAttribute('autocomplete', 'off'); inp.setAttribute('role', 'combobox'); inp.setAttribute('aria-expanded', 'false');
  const sub = opts.sub || (s => `${s.dbn} · ${esc(s.boro)}`);
  let hits = [], cur = -1;
  const order = q => { const n = norm(q).replace(/^(the|a|an) /, '');
    return (a, b) => { const pa = norm(a.name).replace(/^(the|a|an) /, '').startsWith(n) || a.dbn.toLowerCase() === n ? 0 : 1, pb = norm(b.name).replace(/^(the|a|an) /, '').startsWith(n) || b.dbn.toLowerCase() === n ? 0 : 1;
      return pa - pb || norm(a.name).replace(/^(the|a|an) /, '').localeCompare(norm(b.name).replace(/^(the|a|an) /, '')); }; };
  const close = () => { res.hidden = true; cur = -1; inp.setAttribute('aria-expanded', 'false'); };
  const open = () => { const q = inp.value.trim(); if(opts.skip && opts.skip(q)) { hits = []; close(); return; } hits = opts.pool.filter(s => match(s, q)).sort(order(q)); cur = -1;
    res.innerHTML = `<li class="cnt">${q ? `${hits.length} of ${opts.pool.length} schools match` : `All ${opts.pool.length} schools, A–Z`}</li>`
      + hits.map((s, i) => `<li><a href="#${s.dbn}" data-i="${i}"><b>${esc(s.name)}</b><span>${sub(s)}</span></a></li>`).join('')
      + (hits.length ? '' : '<li class="none">No school matches. Check the spelling, or try the DBN (like 20K686).</li>');
    res.hidden = false; res.scrollTop = 0; inp.setAttribute('aria-expanded', 'true'); };
  const choose = i => { const s = hits[i]; if(!s) return; close(); opts.pick(s); };
  const hl = i => { const a = res.querySelectorAll('a'); if(!a.length) return; cur = Math.max(0, Math.min(a.length - 1, i)); a.forEach((x, k) => x.classList.toggle('on', k === cur)); a[cur].scrollIntoView({block: 'nearest'}); };
  inp.addEventListener('input', () => { if(opts.onType) opts.onType(inp.value); open(); });
  inp.addEventListener('focus', open);
  inp.addEventListener('keydown', e => {
    if(e.key === 'ArrowDown'){ e.preventDefault(); if(res.hidden) open(); hl(cur + 1); }
    else if(e.key === 'ArrowUp'){ e.preventDefault(); hl(cur - 1); }
    else if(e.key === 'Escape'){ close(); }
    else if(e.key === 'Enter'){ e.preventDefault(); if(opts.skip && opts.skip(inp.value.trim())) { close(); inp.blur(); return; } if(cur >= 0) choose(cur); else if(opts.enter) { close(); opts.enter(); } else choose(0); } });
  res.addEventListener('mousedown', e => e.preventDefault());   // keep focus in the box while tapping a name
  res.addEventListener('click', e => { const a = e.target.closest('a[data-i]'); if(!a) return; e.preventDefault(); choose(+a.dataset.i); inp.blur(); });
  document.addEventListener('click', e => { if(!box.contains(e.target)) close(); });
  return {close, open};
}

window.LZ = {S, BY, has, f0, f2, pct, esc, GROUP, norm, match, methodShort, row, card, chips, searchTable, demandLine, summary, extLine, lookup};
})();
