/* v2 phone layer (Dec. 11, 2026 prototype): Semafor-style chart cards, chip filters, folding sections, "Up next" panel.
   Runs after each page's own script. Text is moved, never deleted: notes, method and sources go into "Know more". */
(function(){
const H = window.HEAD || {}, C = window.CHARTS || {}, $ = id => document.getElementById(id);
const f0 = n => Math.round(n).toLocaleString('en-US');
const phone = matchMedia('(max-width:599px)').matches;
const page = (location.pathname.split('/').pop() || 'index.html').replace(/\?.*/, '') || 'index.html';
const el = (tag, cls, html) => { const e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; };
function fold(label, nodes, cls){
  const d = el('details', 'fold ' + (cls || '')); d.appendChild(el('summary', '', label));
  const body = el('div', 'fold-body'); nodes.forEach(n => body.appendChild(n)); d.appendChild(body);
  if(!phone) d.open = true;
  return d;
}

/* ---------- Charts: label · headline · chart · big numbers · Know more · See the list ---------- */
if(page === 'charts.html'){
  const c16 = {}; (C.c16 || []).forEach(r => c16[r.m] = r);
  const c11 = {}; (C.c11 || []).forEach(r => c11[r.k] = r);
  const g19 = C.c19g || [], r12 = ((C.c12 || [])[0] || {}).rows || [], y5 = (C.c5 || {}).years || [], c7 = C.c7 || {};
  const pc = (a, b) => Math.round(100 * a / b);
  const CFG = {
    c15b: ['The long tail', `${H.top10_n} schools drew more than a third of outside applications`,
      [[H.top10_out_pct + '%', `of outside applications to the ${H.ranked_outside} ranked schools were for the top ${H.top10_n}`], [H.top10_open_pct + '%', 'of open seats are at those schools'],
       [`${H.lo_out_schools} of ${H.ranked_outside}`, 'schools had fewer outside applications than open seats']]],
    c11: ['Who goes there', 'In-demand schools enroll more Asian and white students, and fewer poor ones',
      c11.t25 && c11.all ? (phone ? [] : [[Math.round(c11.t25.asian) + '%', `Asian and Pacific Islander at the top 25, vs. ${Math.round(c11.all.asian)}% at all 451`]]).concat(
       [[Math.round(c11.t25.pov) + '%', 'low-income at the top 25, vs. at least 75% at all 451']]) : []],
    c19b: ['Test scores', null, g19.length ? [[g19[0].med.toFixed(1), 'applications per seat at the median school where under 25% are proficient'],
       [g19[3].med.toFixed(1), 'where 75% or more are proficient']] : []],
    c12: ['DOE ratings', 'Schools DOE rates well for instruction and safety are more often oversubscribed',
      r12.length ? [[pc(r12[0].hi, r12[0].n) + '%', 'of schools rated “Excellent” for instruction had at least as many outside applications as open seats'], [pc(r12[3].hi, r12[3].n) + '%', 'of those rated “Needs Improvement”']] : []],
    c16: ['Seats vs. kids', null, c16.Seats ? [[pc(c16.Seats.lo, c16.Seats.lo + c16.Seats.hi) + '%', 'of 6th-grade seats are in low-demand schools'],
       [pc(c16['6th graders'].lo, c16['6th graders'].lo + c16['6th graders'].hi) + '%', 'of 6th graders attend them']] : []],
    c18: ['Empty seats', null, [[f0(H.empty_lo), 'empty 6th-grade seats at low-demand schools'], [f0(H.empty_hi), 'at high-demand schools']]],
    c5: ['Screens', null, y5.length ? [[String(y5[0].n), `middle schools screened by grades, Sept. ${y5[0].y}`], [String(y5[y5.length - 1].n), `for Sept. ${y5[y5.length - 1].y}`]] : []],
    c7: ['Citywide choice', 'Children from other districts got few seats at popular schools',
      [['~' + f0(Math.round(c7.apps / 100) * 100), 'applications from other districts, at programs with a district or borough priority'], ['~' + f0(Math.round(c7.offers / 100) * 100), 'offers'],
       [`${c7.progs_offering} of ${c7.programs_open}`, 'programs made outsiders any offer']],
      'Sept. 2025 was the first year most middle schools took applications from children in other districts. At most schools, children from the school’s own district still came first.'],
    c20: ['SHSAT feeders', 'Schools with 50+ specialized high school offers draw four times as many applications per seat as schools with few offers',
      (() => { const SS = window.SCHOOLS || [], FF = SS.filter(x => x.feed), sum = (a, k) => a.reduce((t, x) => t + (x[k] || 0), 0);
        const room = FF.filter(x => x.rgrp === 'lo').length;
        return [[pc(sum(FF, 'apps'), sum(SS, 'apps')) + '%', `of applications were to the ${FF.length} feeders, which hold ${pc(sum(FF, 'ge'), sum(SS, 'ge'))}% of general-education seats`],
                [`${room} of ${FF.length}`, 'feeders had more seats than applications']]; })()],
  };
  document.querySelectorAll('section.sec').forEach(sec => {
    const cfg = CFG[sec.id]; if(!cfg) return;
    sec.classList.add('v2card');
    const h2 = sec.querySelector('h2'), old = h2.textContent;
    h2.before(el('p', 'tag', cfg[0]));
    if(cfg[1] && cfg[1] !== old) h2.textContent = cfg[1];
    if(cfg[3]) h2.after(el('p', 'cdek', cfg[3]));
    if(cfg[2].length) (sec.querySelector(':scope > .cdek') || h2).after(el('div', 'stats', cfg[2].slice(0, 2).map(s => `<div><b>${s[0]}</b><span>${s[1]}</span></div>`).join('')));
    // everything that is not the headline, numbers, search box, chart or tooltip goes into Know more / See the list
    const keep = n => n.matches('.tag,h2,.cdek,.stats,input.search,.qfind,.fig,.cnote,.info');
    const know = [], lists = [];
    let pendingH3 = null;
    [...sec.children].forEach(n => {
      if(keep(n)) return;
      if(n.tagName === 'H3'){ pendingH3 = n; return; }
      if(n.tagName === 'DIV' && n.querySelector('table, .search') || /^t\w*l$|^tOwn$/.test(n.id || '')){
        lists.push([pendingH3 ? pendingH3.textContent : 'See the list', n, pendingH3]); pendingH3 = null; return; }
      if(n.matches('.note') && pendingH3){ know.push(pendingH3, n); pendingH3 = null; return; }
      know.push(n);
    });
    if(old !== h2.textContent) know.unshift(el('p', 'oldhead', old));   // the original headline stays on the page, in Know more
    const CREDIT = {c19b: 'state tests, spring 2026', c20: 'specialized high school offers, fall 2026', c12: 'School Quality Reports 2024-25', c11: 'enrollment, Oct. 2025', c16: 'enrollment, Oct. 2025'};   // every source a screenshot needs
    // a credit line inside every card, so a phone screenshot carries the source and the site
    const last = sec.querySelector('.cnote') || sec.querySelector('.info') || sec.querySelector('.fig') || sec.querySelector('.stats');
    if(last) last.after(el('p', 'credit', `Source: NYC Public Schools, Sept. 2025 entry${CREDIT[sec.id] ? '; ' + CREDIT[sec.id] : ''} · <span>lienaz.github.io/nyc-middle-school-demand</span>`));
    // phone: the chart's find-a-school box goes with the list; the "Tap or hover" prompt shows only once something is tapped
    if(phone){
      const sb = sec.querySelector(':scope > input.search, :scope > .qfind'); if(sb){ if(lists.length) lists[0][1].prepend(sb); else know.push(sb); }
      const info = sec.querySelector(':scope > .info');
      if(info){ info.classList.add('idle'); new MutationObserver(() => info.classList.remove('idle')).observe(info, {childList: true, characterData: true, subtree: true}); }
    }
    if(know.length) sec.appendChild(fold('Know more', know, 'know'));
    lists.forEach(([lab, n, h]) => { if(h) h.remove(); sec.appendChild(fold(lab === 'See the list' ? lab : 'See the list: ' + lab.replace(/^The /, 'the '), [n], 'list')); });
  });
}

/* ---------- Home: chips instead of dropdowns, own-school note, stamp and how-to folded ---------- */
if(page === 'index.html'){
  const ctl = document.querySelector('#lookup .ctl');
  if(ctl){
    const set = (id, v) => { const s = $(id); s.value = v; s.dispatchEvent(new Event('input', {bubbles: true})); };
    const row = (lab, id, opts) => {
      const r = el('div', 'chiprow', `<span class="chiplab">${lab}</span>` + opts.map(o => `<button type="button" class="pill" data-v="${o[0]}">${o[1]}</button>`).join(''));
      const mark = () => r.querySelectorAll('.pill').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === $(id).value));
      r.addEventListener('click', e => { const b = e.target.closest('.pill'); if(!b) return; set(id, b.dataset.v); mark(); });
      $(id).addEventListener('input', mark); mark(); return r;
    };
    const boros = [...$('boro').options].map(o => [o.value, o.value || 'All']);
    const box = el('div', 'chips v2chips');
    // one row instead of Sort + Show: sorting by demand already separates high- from low-demand schools (the group filter stays under More filters)
    box.append(row('Sort', 'sort', [['aps', 'High demand'], ['least', 'Low demand'], ['g6', 'Top scores'], ['name', 'A–Z']]),
               row('Borough', 'boro', boros));
    ctl.after(box);
  }
  const sd = document.querySelector('#lookup .sec-dek'); if(sd && phone){ const d = fold('How to use the list', [el('p', 'sec-dek', sd.innerHTML)], 'small'); sd.replaceWith(d); }
}

/* ---------- Map: source into Know more, ranking table into See the list (phone) ---------- */
if(page === 'map.html' && phone){
  document.querySelectorAll('p.src').forEach(p => p.replaceWith(fold('Know more', [el('p', 'src', p.innerHTML)], 'know')));
}

/* ---------- Up next ---------- */
const NEXT = {   // Schools → Charts → Map → About → Schools (tab order)
  'index.html': ['charts.html', 'The charts', 'Test scores, specialized high schools, citywide choice, DOE ratings and who attends, in seven charts.'],
  'charts.html': ['map.html', 'The map', `The ${H.top10_n} schools that draw ${H.top10_out_pct}% of outside applications, and where they are.`],
  'map.html': ['about.html', 'About the data', 'Where every number comes from, what DOE counts as an application, and what we left out.'],
  'about.html': ['index.html', 'Look up a school', `Demand, seats, scores and students for all ${H.schools} schools.`],
};
const nx = NEXT[page], foot = document.querySelector('footer');
if(nx && foot){ const a = el('a', 'upnext', `<span class="tag">Up next</span><b>${nx[1]} →</b><span>${nx[2]}</span>`); a.href = nx[0]; foot.before(a); }
})();
