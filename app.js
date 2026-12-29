{
const $ = i => document.getElementById(i);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
// Team colors: main, trim.
const C={ATL:['#b3152c','#fdb927'],BOS:['#00703c','#ba9653'],BKN:['#26282c','#ffffff'],CHA:['#00697d','#a99be0'],CHI:['#b50d33','#0a0a0a'],CLE:['#6f1238','#fdbb30'],DAL:['#00508f','#b8c4ca'],DEN:['#122a4d','#fec524'],DET:['#1d428a','#e0263c'],GS:['#1b3f86','#ffc72c'],HOU:['#ba0c2f','#c4ced4'],IND:['#0b2a55','#fdbb30'],LAC:['#1c2f55','#e0263c'],LAL:['#552583','#fdb927'],MEM:['#46608f','#f5b112'],MIA:['#8a0f2e','#f9a01b'],MIL:['#0b5128','#eee1c6'],MIN:['#1f4f78','#78be20'],NO:['#14294d','#c9a96a'],NY:['#0b5aa6','#f58426'],OKC:['#0069a8','#ef6b3c'],ORL:['#0060a8','#c4ced4'],PHI:['#1450a0','#ed174c'],PHX:['#3a1d74','#f26a21'],POR:['#a81e24','#c9cdd1'],SAC:['#5a2d81','#a7b1b8'],SA:['#3a3f45','#c4ced4'],TOR:['#a50f2d','#b4975a'],UTAH:['#4b1a86','#79a3dc'],WSH:['#0d2c5c','#e31837']};
// Team logos, saved from the NBA's own site in logos/. A few have a second version for dark backgrounds.
// They're backgrounds, so if one can't load the page just shows the name.
const DARK = ['BOS', 'HOU', 'LAC', 'PHI', 'SA', 'UTAH'];
document.head.append(Object.assign(document.createElement('style'), {textContent: Object.keys(C).map(t => `.l-${t}{background-image:url(logos/${t}.svg)}`).join('') + DARK.map(t => `:root:not(.light) .l-${t}:not(.plate){background-image:url(logos/${t}-dark.svg)}`).join('')}));
const logo = (t, cls = '') => `<i class="lg l-${t}${cls && ' ' + cls}" aria-hidden="true"></i>`, plate = t => logo(t, 'plate');
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const pct = v => v > 0 && v < .01 ? '<1%' : v > .99 && v < 1 ? '>99%' : Math.round(v * 100) + '%';
// One side's chance in a game. The favorite is rounded and the other side gets the rest, so the two always add up to 100%.
const chance = p => p >= .5 || p < .01 ? pct(p) : 100 - Math.round(+((1 - p) * 100).toFixed(6)) + '%';
const an = v => (/^(8|11|18)/.test(pct(v)) ? 'an ' : 'a ') + pct(v);
const pt = v => (v > 0 ? '+' : v < 0 ? '\u2212' : '') + Math.abs(v * 100).toFixed(1);
const nth = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const day = s => new Date(s.slice(0, 10) + 'T12:00');
const short = s => day(s).toLocaleDateString('en-US', {month: 'short', day: 'numeric'});
const paint = t => `background:${C[t][0]};border-color:${C[t][1]}`;
const link = t => '#' + t.toLowerCase();
// The trophy: a ball about to drop into a net.
const cup = `<button class="cup" id="cup" aria-label="Trophy, press to animate"><svg viewBox="0 0 60 120" aria-hidden="true"><defs><clipPath id="egg"><circle cx="30" cy="24" r="19"/></clipPath></defs>${[...Array(10).keys()].map(n => `<circle class="spark" cx="30" cy="24" r="1.8" fill="${n % 2 ? '#fff' : '#f7b718'}" style="--a:${n * 36}deg;--n:${n}"/>`).join('')}<path d="M12 40h36c-2 26-8 40-8 64H20c0-24-6-38-8-64z" fill="#c8901a"/><path d="M34 40h14c-2 26-8 40-8 64h-6z" fill="#96690d"/><path d="M17 46l24 40M29 46l13 24M13 60l22 38M43 46L19 86M31 46L18 70M47 60L25 98" stroke="#f9d678" stroke-width="1.6" fill="none"/><path d="M14 104h32v6H14z" fill="#f7b718"/><path d="M8 110h44v10H8z" fill="#7d5610"/><path d="M9 39h42" stroke="#f9d678" stroke-width="4" stroke-linecap="round"/><g class="ball"><circle cx="30" cy="24" r="19" fill="#f7b718"/><g clip-path="url(#egg)"><path d="M30 5a19 19 0 0 1 0 38a26 26 0 0 0 0-38z" fill="#c8901a"/><path d="M30 4v40M10 24h40M16 8c9 9 9 23 0 32M44 8c-9 9-9 23 0 32" stroke="#7d5610" stroke-width="1.6" fill="none"/><path class="shine" d="M22-4h9L22 60h-9z" fill="#fff" opacity=".6"/></g></g></svg></button>`;

const swap2 = (away, home, p) => `<div class="odd" aria-hidden="true"><i style="flex:${1 - p};--team:${C[away][0]}"></i><i style="flex:${p};--team:${C[home][0]}"></i></div>`;
const isOut = t => D.teams[t].out;
// A long shot for the playoffs. Its screens lead with what is still within reach.
const longShot = t => !isOut(t) && !D.seasonOver && D.teams[t].playoffs < .25;
// A menu acts at once on a tap or click. With the keyboard it waits for Enter, so arrowing through the list goes nowhere.
const choose = (s, act) => {
  let keyed = false;
  s.addEventListener('pointerdown', () => { keyed = false; });
  s.addEventListener('keydown', e => { if (e.key === 'Enter' && keyed && s.value) { e.preventDefault(); keyed = false; act(s.value); } else if (e.key !== 'Tab') keyed = !(e.key === 'Enter' || e.key === ' '); });
  s.addEventListener('change', () => { if (!keyed && s.value) act(s.value); });
};
let D, P, shown = '', opener;
// Sections that start closed. The label says what's inside. Opened ones stay open until the page is reloaded,
// also when a live score or the Back link redraws them.
const opened = new Set();
const fold = (key, label, note, body, h = 2) => `<details class="fold" data-fold="${esc(key)}"${opened.has(key) ? ' open' : ''}><summary><h${h}>${esc(label)}</h${h}>${note ? `<small>${esc(note)}</small>` : ''}</summary>${body}</details>`;
document.addEventListener('toggle', e => { const k = e.target.dataset?.fold; if (k) opened[e.target.open ? 'add' : 'delete'](k); }, true);
// Bars grow when they come into view.
const eye = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('wait'); eye.unobserve(e.target); } }));
// Whatever is below the screen dissolves in the first time it's scrolled to. Only this script hides anything, so a page without it still shows it all.
const faded = new WeakSet();
const arrive = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach(({target: e}, i) => {
  arrive.unobserve(e); e.classList.remove('below');
  e.animate([{opacity: 0, filter: 'blur(6px)', transform: 'translateY(24px)'}, {opacity: 1, filter: 'none', transform: 'none'}], {duration: 1000, delay: Math.min(i, 6) * 60, easing: 'ease', fill: 'backwards'});
}));
const reveal = root => {
  root.querySelectorAll('.bar, .track, .field, .chance, .score, #chart').forEach(e => { e.classList.add('wait'); eye.observe(e); });
  if (calm.matches) return;
  const late = [...root.querySelectorAll('section > :not(table, .cards, #livecards), tbody tr, .card')].filter(e => !faded.has(e) && !e.parentElement.closest('.fold') && e.getBoundingClientRect().top >= innerHeight);
  root.querySelectorAll('section > *, tbody tr, .card').forEach(e => faded.add(e));
  late.forEach(e => { e.classList.add('below'); arrive.observe(e); });
};

// Set each morning: D is the prediction, P the teams, Q the saved picks, G the recaps.
const named = t => logo(t) + esc(nm(t));
const T_ = t => D.teams[t], nm = t => D.teams[t].name, ROUND = {r1: 'First round', r2: 'Semifinals', cf: 'Conference finals'};
const CHECK = '<svg class="tick" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.5l2.8 2.8L10 3.2"/></svg>';
const CROSS = '<svg class="tick" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 3l6 6M9 3l-6 6"/></svg>';
const loser = m => m.pick === m.hi ? m.lo : m.hi;
const and = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l.at(-1) : l[0] || '';
const seriesText = m => m.final ? `${nm(m.pick)} won ${Math.max(...m.won)}\u2013${Math.min(...m.won)}` : m.won[0] + m.won[1] ? (m.won[0] === m.won[1] ? `Tied ${m.won[0]}\u2013${m.won[1]}` : `${nm(m.won[0] > m.won[1] ? m.hi : m.lo)} lead ${Math.max(...m.won)}\u2013${Math.min(...m.won)}`) : '';

const home = () => {
  const d = D, T = d.teams, B = d.bracket, F = B.final, lose = loser(F), done = F.final;
  const best = Object.keys(T).sort((a, b) => T[b].title - T[a].title || T[b].final - T[a].final || T[b].playoffs - T[a].playoffs || T[b].rating - T[a].rating);
  $('date').textContent = (done ? 'Final result, ' : '') + day(d.updated).toLocaleDateString('en-US', {weekday: 'long', month: 'long', day: 'numeric'});
  $('pick').textContent = done ? `${nm(F.pick)} beat the ${nm(lose)} in ${F.won[0] + F.won[1]}` : `${nm(F.pick)} over the ${nm(lose)} in ${F.length}`;
  const past = d.history.map(e => e.pick), other = past.findLastIndex(t => t !== F.pick), since = other < 0 ? '' : short(d.history[other + 1]?.date || d.updated);
  const held = other < 0 ? '' : other >= past.length - 2 ? ` That's a new pick: it was the ${nm(past[other])} before.` : ` This has been the pick since ${since}.`;
  $('why').textContent = done ? '' : `${d.news ? d.news + ' ' : ''}The model has them winning the title in ${pct(T[F.pick].title)} of simulated seasons, and this exact Finals comes up in ${pct(F.chance)}.${best[0] !== F.pick ? ` The ${nm(best[0])} have better odds (${pct(T[best[0]].title)}) but lose in this bracket.` : ''}${held}`;
  aged();
  if (d.seasonOver) $('bh').textContent = 'The playoff bracket';
  $('bnote').textContent = `${d.seasonOver ? '' : 'Today\'s seeds, assuming injured players return on their estimated dates. '}Percentages are each team's chance to win that series if it happens. Gold and a check mark the pick. This is the likeliest path, but any one bracket is a long shot.`;

  const tile = (m, t, round) => { const won = m.pick === t, s = m.seeds[t === m.hi ? 0 : 1], odds = won ? m.prob : 1 - m.prob;
    return `<a href="${link(t)}" data-t="${esc(t)}" class="tile${won ? ' won' : ''}" style="--team:${C[t][0]}" aria-label="${esc(`${round}: ${T[t].city} ${T[t].name}, seed ${s}, ${m.final ? (won ? 'won' : 'lost') : `${chance(odds)} to beat the ${nm(t === m.hi ? m.lo : m.hi)}${won ? `, picked to win in ${m.length}` : ''}`}`)}"><small>${s}</small>${plate(t)}<b>${esc(t)}</b><small>${m.final ? (won ? 'won' : 'lost') : chance(odds)}</small>${won && !m.final ? `<em>in ${m.length}</em>` : ''}${won ? CHECK : ''}</a>`; };
  const game = round => m => `<div class="game">${tile(m, m.hi, round)}${tile(m, m.lo, round)}</div>`;
  const side = c => ['r1', 'r2', 'cf'].map((k, r) => `<div class="round" style="--r:${r}">${B[c][k].map(game(`${c} ${ROUND[k].toLowerCase().replace('conference ', '')}`)).join('')}</div>`);
  const col = (c, k) => `<a class="cols" href="${c ? `#round-${c.toLowerCase()}-${k}` : '#series-final'}" aria-label="${c ? `${c} ${ROUND[k].toLowerCase()}` : 'NBA Finals'}, see each series">${c ? {r1: 'Round 1', r2: 'Semis', cf: c + ' final'}[k] : 'NBA Finals'}</a>`;
  $('bracket').innerHTML = '<a class="conf afc" href="#east">East<small>Standings</small></a><div class="conf mid"></div><a class="conf nfc" href="#west">West<small>Standings</small></a>'
    + ['r1', 'r2', 'cf'].map(k => col('East', k)).join('') + col('', 'final') + ['cf', 'r2', 'r1'].map(k => col('West', k)).join('')
    + side('East').join('') + `<div class="round super" style="--r:3">${cup}${game('NBA Finals')(F)}</div>` + side('West').reverse().join('');
  const PL = ['7th against 8th, winner is the 7 seed', '9th against 10th, loser is out', 'Last game, winner is the 8 seed'];
  $('playin').innerHTML = fold('playin', 'The play-in', `${['East', 'West'].map(c => and([B[c].r1.map(m => m.lo)].flat().filter(t => B[c].playin.some(g => g.pick === t)).map(nm))).join('; ')} get through`,
    `<p class="soft">Seeds 7 to 10 play single games for the last two places in each conference.</p><div class="two">${['East', 'West'].map(c => `<div><h4>${c}</h4>${B[c].playin.map((g, i) => `<div class="row pair"><span>${named(g.pick)} over ${named(loser(g))}<small>${PL[i]}</small></span><b>${g.final ? 'Final' : pct(g.prob)}</b></div>`).join('')}</div>`).join('')}</div>`, 3);

  const inIt = best.filter(t => !isOut(t)), max = T[best[0]].title || 1;
  $('rows').innerHTML = inIt.map((t, i) => { const x = T[t]; return `<tr data-t="${esc(t)}"><th scope="row"><div>${logo(t)}<span><a href="${link(t)}">${esc(x.name)}</a><small>${esc(x.record)}, ${x.conf} #${x.seed}</small></span></div></th><td>${pct(x.playoffs)}</td><td>${pct(x.final)}</td><td class="bar"><b>${pct(x.title)}</b><i style="--w:${(x.title / max).toFixed(3)};--i:${i}"></i></td><td>${x.week == null ? 'n/a' : pt(x.week)}</td></tr>`; }).join('');
  const byName = (a, b) => T[a].name < T[b].name ? -1 : 1, out = best.filter(t => !inIt.includes(t)).sort(byName);
  $('gone').innerHTML = out.length ? 'Out of the running: ' + out.map(t => `<a href="${link(t)}">${esc(T[t].name)}</a>`).join(' ') : '';
  $('jump').innerHTML = '<option value="">Go to a team</option>' + [...best].sort(byName).map(t => `<option value="${esc(t)}">${esc(T[t].name)}</option>`).join('');
  stories();
  const mv = best.filter(t => T[t].day != null).sort((a, b) => T[b].day - T[a].day), up = mv[0], dn = mv[mv.length - 1], rose = mv.length && T[up].day >= .01, fell = mv.length && T[dn].day <= -.01;
  $('today').textContent = !mv.length ? '' : (rose || fell ? `Since ${short(d.prev)}, ` : 'Little has changed since yesterday: ') + (rose || fell ? [rose && `the ${nm(up)} gained the most (${pt(T[up].day)} points)`, fell && `the ${nm(dn)} lost the most (${pt(T[dn].day)}${rose ? '' : ' points'})`].filter(Boolean).join(' and ') + '.' : 'no team\'s title odds moved a full point.');
  const first = d.history.findIndex(e => !e.backfilled);
  $('cnote').textContent = first > 0 ? `Dashed lines, before ${short(d.history[first].date)}, were worked out afterward from the games played by then. They weren't published at the time.` : '';
  const more = open => { $('odds').classList.toggle('short', !open); $('all').setAttribute('aria-expanded', open); $('all').textContent = open ? 'Show fewer teams' : `Show all ${inIt.length} teams`; };
  $('all').hidden = inIt.length <= 8; more(inIt.length <= 8);
  $('all').addEventListener('click', () => more($('odds').classList.contains('short')));
  picker(best, inIt);
  new ResizeObserver(chart).observe($('chart'));
};
// Teams on the chart. Each keeps its color while it stays on; the choice is remembered in this browser.
const INK = [...Array(8).keys()].map(n => `var(--c${n})`), KEY = 'nba-chart-teams';
let slots = [], fresh = new Set();
const shown8 = () => slots.filter(Boolean);
const toggle = t => {
  const i = slots.indexOf(t);
  if (i >= 0) slots[i] = null;
  else { const free = INK.findIndex((_, n) => !slots[n]); if (free < 0) return; slots[free] = t; fresh.add(t); }
};
const picker = (best, alive) => {
  const top = best.slice(0, 5), name = t => D.teams[t].name;
  const save = v => { try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch {} };
  const start = list => { slots = []; list.forEach(toggle); };
  let saved; try { saved = JSON.parse(localStorage.getItem(KEY)); } catch {}
  start(Array.isArray(saved) && saved.some(t => D.teams[t]) ? saved.filter(t => D.teams[t]) : top);
  const gone = best.filter(t => !alive.includes(t)).sort((a, b) => name(a) < name(b) ? -1 : 1);
  $('chips').innerHTML = [...alive, ...gone].map(t => `<button type="button" data-t="${esc(t)}">${esc(name(t))}</button>`).join('');
  $('addgone').innerHTML = '<option value="">Add an eliminated team</option>' + gone.map(t => `<option value="${esc(t)}">${esc(name(t))}</option>`).join('');
  $('addgone').hidden = !gone.length;
  const paintChips = () => {
    const full = shown8().length >= INK.length;
    $('chips').querySelectorAll('button').forEach(c => {
      const i = slots.indexOf(c.dataset.t), on = i >= 0;
      c.setAttribute('aria-pressed', on); c.style.setProperty('--c', on ? INK[i] : ''); c.disabled = full && !on;
      c.hidden = !on && gone.includes(c.dataset.t);
    });
    $('addgone').disabled = full;
    $('limit').textContent = full ? 'That\u2019s the most that fit. Remove one to add another.' : '';
  };
  const change = (t, list) => { list ? start(list) : toggle(t); save(list ? null : shown8()); paintChips(); chart(); };
  $('chips').addEventListener('click', e => { const c = e.target.closest('button'); if (c) change(c.dataset.t); });
  $('addgone').addEventListener('change', e => { const t = e.target.value; e.target.value = ''; if (t && !slots.includes(t)) change(t); });
  $('reset').addEventListener('click', () => change(null, top));
  const lift = t => $('chart').querySelectorAll('[data-l]').forEach(p => p.classList.toggle('dim', Boolean(t) && p.dataset.l !== t));
  const over = e => { const t = e.target.closest?.('button')?.dataset.t; lift(slots.includes(t) ? t : ''); };
  $('chips').addEventListener('pointerover', e => e.pointerType === 'mouse' && over(e));
  $('chips').addEventListener('pointerleave', () => lift());
  paintChips();
};

// The end of each line has its own shape, so color isn't the only thing telling them apart.
const MARK = ['M-6 0a6 6 0 1 0 12 0a6 6 0 1 0-12 0z', 'M-5.5-5.5h11v11h-11z', 'M0-7L7 6H-7z', 'M0-7.5L7.5 0 0 7.5-7.5 0z', 'M0 7L7-6H-7z', 'M-2.5-7h5v4.5H7v5H2.5V7h-5V2.5H-7v-5h4.5z', 'M-7-5L0-1.5 7-5V2L0 6-7 2z', 'M-3.5-6h7L7 0 3.5 6h-7L-7 0z'];
const chart = () => {
  const s = $('chart'), T = D.teams, H = D.history, W = s.clientWidth, h = 290, L = 36, R = 86, lead = shown8();
  if (!W) return;
  s.setAttribute('aria-label', lead.length ? 'Title odds over time for the ' + lead.map(t => T[t].name).join(', ') : 'No teams picked');
  if (!lead.length) { s.innerHTML = `<text x="${W / 2}" y="${h / 2}" text-anchor="middle" style="fill:var(--soft)" font-size="16">Pick a team above to see its line.</text>`; return; }
  const t0 = +day(H[0].date), end = H[H.length - 1], t1 = +day(end.date), hi = Math.max(.02, ...H.flatMap(e => lead.map(t => e.title[t]))) * 1.08;
  const real = Math.max(0, H.findIndex(e => !e.backfilled)), X = e => L + (W - L - R) * (t1 > t0 ? (day(e.date) - t0) / (t1 - t0) : 1), Y = v => h - 28 - (h - 44) * v / hi, step = [.005, .01, .02, .05, .1, .2].find(n => hi / n <= 6);
  const shade = t => INK[slots.indexOf(t)];
  let o = '';
  for (let v = 0; v <= hi; v += step) o += `<path d="M${L} ${Y(v)}H${W - R}" style="stroke:var(--dim)"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" style="fill:var(--soft)">${+(v * 100).toFixed(1)}%</text>`;
  let last = -99;
  const ys = lead.map(t => [t, Y(end.title[t])]).sort((a, b) => a[1] - b[1]).map(([t, y]) => [t, last = Math.max(y, last + 16)]);
  for (let i = ys.length - 1, lim = h - 28; i >= 0; i--, lim -= 16) ys[i][1] = Math.min(ys[i][1], lim);
  lead.forEach(t => {
    const line = (list, more) => list.length > 1 ? `<path data-l="${esc(t)}" ${more} d="M${list.map(e => X(e) + ' ' + Y(e.title[t])).join('L')}" fill="none" style="stroke:${shade(t)}" stroke-width="3" stroke-linejoin="round"/>` : '';
    o += line(H.slice(0, real + 1), 'stroke-dasharray="7 5"') + line(H.slice(real), `${fresh.has(t) ? 'class="l" ' : ''}pathLength="1"`)
      + `<path data-l="${esc(t)}" d="${MARK[slots.indexOf(t)]}" transform="translate(${X(end)} ${Y(end.title[t])})" style="fill:${shade(t)};stroke:var(--bg)" stroke-width="1.5"/>`;
  });
  $('ctable').innerHTML = `<table class="stand"><thead><tr><th scope="col">Date</th>${lead.map(t => `<th scope="col">${esc(T[t].name)}</th>`).join('')}</tr></thead><tbody>${[...H].reverse().map(e => `<tr><th scope="row">${short(e.date)}${e.backfilled ? '<small>worked out afterward</small>' : ''}</th>${lead.map(t => `<td>${pct(e.title[t])}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  ys.forEach(([t, y]) => { o += `<text data-l="${esc(t)}" x="${W - R + 8}" y="${y + 4}" style="fill:${shade(t)}" font-weight="600">${esc(T[t].name)}</text>`; });
  o += `<text x="${L}" y="${h - 6}" style="fill:var(--soft)">${short(H[0].date)}</text>` + (H.length > 1 ? `<text x="${W - R}" y="${h - 6}" text-anchor="end" style="fill:var(--soft)">${short(end.date)}</text>` : '');
  s.innerHTML = o;
  if (!s.classList.contains('wait')) fresh = new Set();
};

const fmt = (v, f) => { if (f === '%') return (v * 100).toFixed(1) + '%'; const n = +v.toFixed(+f.slice(-1)); return (f[0] === '+' && n > 0 ? '+' : n < 0 ? '\u2212' : '') + Math.abs(n).toFixed(+f.slice(-1)); };
// My team. The choice is remembered in this browser only.
const MINE = 'nba-my-team', GOAL = {playoffs: 'make the playoffs', ten: 'reach the play-in', top: 'get the top seed', title: 'win the title'};
const myTeam = () => { try { const t = localStorage.getItem(MINE); return D.teams[t] ? t : ''; } catch { return ''; } };
const follow = t => { try { t ? localStorage.setItem(MINE, t) : localStorage.removeItem(MINE); } catch {} mine(); nights(); };
const rooting = (t, own = true) => {
  const r = D.teams[t].root;
  if (isOut(t) || D.seasonOver) return null;
  if (!r) return nearby(t);
  const games = r.games.filter(g => own || g[1] !== t);
  if (!games.length) return null;
  const row = ([id, a, b, yes, no]) => {
    const m = findGame(id), end = m && finalOf(m.g), won = end && (m.home === a ? end[0] - end[1] : end[1] - end[0]);
    const note = !m ? '\u00a0' : end ? `Final, ${won > 0 ? 'went' : "didn't go"} their way` : liveOf(m.g) ? 'On now' : when(m.g, true);
    return `<a class="row pair" href="#game-${esc(id)}"><span>${named(a)} over ${named(b)}<small>${esc(note)}</small></span><b class="up">${pct(yes)}<small>${pct(no)} if not</small></b></a>`;
  };
  return {key: 'root', label: 'Who to root for', note: `${nm(games[0][1])} over ${nm(games[0][2])}${games.length > 1 ? ` and ${games.length - 1} more` : ''}`, body: `<p class="soft">Next seven days. Their chance to ${GOAL[r.goal]} after each result.</p>${games.map(row).join('')}`};
};
const road = t => { const x = D.teams[t], steps = [['Make the playoffs', x.playoffs], ['Win round one', x.r2], ['Win the semifinals', x.cf], [`Win the ${x.conf}`, x.final], ['Win the title', x.title]];
  return steps.map(([l, v], i) => `<div class="row${i === 4 ? ' good' : ''}"><span>${l}</span><b>${pct(v)}</b><span></span><div class="track"><i style="width:${v * 100}%;--i:${i}"></i></div></div>`).join(''); };
// Nothing this week moves the team's odds: show what the teams next to it in the standings are doing instead.
const nearby = t => {
  const T = D.teams, near = Object.keys(T).filter(o => T[o].conf === T[t].conf && Math.abs(T[o].seed - T[t].seed) === 1);
  const games = allGames().filter(m => !finalOf(m.g) && !kicked(m.g) && new Date(m.g.date) - Date.now() < 7 * 24 * HOUR && near.some(o => o === m.home || o === m.away)).slice(0, 6);
  return games.length ? {key: 'root', label: 'Around them in the standings', note: `${games.length} games this week`, body: `<p class="soft">No game this week moves their playoff odds. These involve the ${esc(and(near.map(nm)))}, the teams next to them.</p>${games.map(m => `<a class="row pair" href="#game-${esc(m.g.id)}"><span>${titled(m)}<small>${esc(when(m.g, true))}</small></span><b>${esc(nm(m.g.prob >= .5 ? m.home : m.away))} ${chance(Math.max(m.g.prob, 1 - m.g.prob))}</b></a>`).join('')}`} : null;
};
const lastGame = t => { const g = P.teams[t].schedule.findLast(g => finalOf(g)), s = g && finalOf(g), [a, b] = !g ? [] : g.score || g.home ? s : [s[1], s[0]]; return g ? `<a href="#game-${esc(g.id)}">${a > b ? 'Beat' : 'Lost to'} the ${esc(nm(g.opp))} ${Math.max(a, b)}\u2013${Math.min(a, b)}</a>, ${short(usDate(g))}.` : ''; };
// What a win or a loss in the next game does. Worked out each morning, so it goes away once that game starts.
const stakes = t => {
  const p = P.teams[t], x = D.teams[t], g = p.schedule.find(g => !g.score);
  if (!p.swing || !g || kicked(g) || liveOf(g) || isOut(t)) return '';
  const open = k => x[k] > .005 && x[k] < .995, k = ['playoffs', 'ten', 'top'].find(open) || 'title', [w, l] = p.swing;
  return pct(w[k]) === pct(l[k]) ? '' : `A win puts them at ${pct(w[k])} to ${GOAL[k]}, a loss at ${pct(l[k])}.`;
};
const figures = (t, all) => { const x = D.teams[t]; return longShot(t) ? [['Make the playoffs', pct(x.playoffs)], ['Reach the play-in or better', pct(x.ten)], ['Expected wins', x.wins], ...(all ? [['Finish in the top six', pct(x.six)]] : [])] : [['Make the playoffs', pct(x.playoffs)], ...(all ? [['Get the top seed', pct(x.top)]] : []), ['Reach the Finals', pct(x.final)], ['Win the title', pct(x.title)]]; };
const mine = () => {
  const T = D.teams, t = myTeam(), names = Object.keys(T).sort((a, b) => T[a].name < T[b].name ? -1 : 1);
  const pick = `<select id="follow" aria-label="${t ? 'Change your team' : 'Pick your team'}"><option value="">${t ? 'Change team' : 'Pick your team'}</option>${t ? '<option value="-">Stop following</option>' : ''}${names.filter(n => n !== t).map(n => `<option value="${esc(n)}">${esc(T[n].name)}</option>`).join('')}</select>`;
  // A followed team comes before the day's games, an invitation to pick one after them.
  const spot = t ? $('nights') : $('nights').nextElementSibling === $('mine') ? null : $('nights').nextElementSibling;
  if (spot && spot.previousElementSibling !== $('mine')) spot.before($('mine'));
  $('tomine').hidden = !t; $('tomine').textContent = t ? `Go to the ${nm(t)}` : '';
  if (!t) $('mine').innerHTML = `<div class="ask"><div><h2>My team</h2><p class="soft">See your team's odds, next game and who to root for.</p></div>${pick}</div>`;
  else {
    const x = T[t], g = P?.teams[t].schedule.find(g => !finalOf(g)), out = isOut(t), r = P && rooting(t);
    const next = !P ? '&nbsp;' : !g ? 'No games left on the schedule.' : `<a href="#game-${esc(g.id)}">${liveOf(g) ? 'On now' : 'Next'}: ${g.where} the ${esc(nm(g.opp))}</a>, ${esc(when(g))}. ${chance(g.prob)} to win${liveOf(g) ? ' before tip-off' : ''}. ${stakes(t)}`;
    const moved = x.pday != null && !out && Math.abs(x.pday) >= .005 ? ` Their playoff odds ${x.pday > 0 ? 'rose' : 'fell'} ${(Math.abs(x.pday) * 100).toFixed(1)} points since ${short(D.prev)}.` : '';
    $('mine').innerHTML = `<div class="ask"><h2 tabindex="-1" id="minehead">My team</h2>${pick}</div><a class="fan" href="${link(t)}" style="${paint(t)}"><span>${plate(t)}<b>${esc(x.city)} ${esc(x.name)}</b><small>${esc(x.record)}, ${out ? 'out of the playoffs' : `${x.conf} #${x.seed}`}</small></span>${out ? '' : `<span class="odds">${figures(t).map(([l, v]) => `<span><span class="big">${v}</span><span>${l}</span></span>`).join('')}</span>`}</a>${P && lastGame(t) ? `<p class="next">${lastGame(t)}${moved}</p>` : ''}<p class="next">${next}</p>${r ? fold('mine-root', r.label, r.note, r.body, 3) : ''}`;
  }
  $('rows').querySelectorAll('tr').forEach(r => r.classList.toggle('me', r.dataset.t === t));
  choose($('follow'), v => { follow(v === '-' ? '' : v); $('follow').focus(); });
};
// Last night's results and tonight's closest calls. The heading says so only when the data is from the visitor's own NBA day.
const nights = () => {
  if (!P) return;
  const now = D.date.replaceAll('-', ''), before = new Date(new Date(D.date + 'T12:00Z') - 24 * HOUR).toISOString().slice(0, 10).replaceAll('-', ''), current = [nbaDay(), new Date().toLocaleDateString('en-CA', {timeZone: 'America/New_York'}).replaceAll('-', '')].includes(now), t = myTeam();
  const own = m => t === m.home || t === m.away ? 0 : 1, last = allGames().filter(m => espnDay(m.g) === before && finalOf(m.g)).sort((a, b) => own(a) - own(b)), next = allGames().filter(m => espnDay(m.g) === now);
  const close = [...next].sort((a, b) => own(a) - own(b) || Math.abs(a.g.prob - .5) - Math.abs(b.g.prob - .5)).slice(0, 3);
  $('nights').hidden = !last.length && !next.length;
  const row = m => { const [h, a] = finalOf(m.g), r = grade(m), w = h > a, name = (x, s, won) => `<span class="nb">${logo(x)}${won ? `<b>${esc(nm(x))} ${s}</b>` : `${esc(nm(x))} ${s}`}</span>`; return `<a class="row pair" href="#game-${esc(m.g.id)}"><span>${w ? name(m.home, h, 1) + ', ' + name(m.away, a) : name(m.away, a, 1) + ', ' + name(m.home, h)}</span>${r ? `<span class="soft">${r.right ? 'Called it' : 'Missed'}</span>` : ''}</a>`; };
  const right = last.map(grade).filter(Boolean), n = right.filter(r => r.right).length;
  $('totoday').hidden = $('nights').hidden; $('totoday').textContent = current ? 'Today\'s games' : 'Latest games';
  $('nights').innerHTML = `<h2 tabindex="-1" id="nighthead">${current ? 'Last night and today' : `Games as of ${short(D.date)}`}</h2>`
    + (last.length ? `<h3>${current ? 'Last night' : short(before.replace(/(....)(..)(..)/, '$1-$2-$3'))}${right.length ? `, the model went ${n}\u2013${right.length - n}` : ''}</h3><div class="two">${last.slice(0, 4).map(row).join('')}</div>${last.length > 4 ? fold('lastnight', `${last.length - 4} more results`, '', `<div class="two">${last.slice(4).map(row).join('')}</div>`, 3) : ''}` : '')
    + (next.length ? `<h3>${next.length > 3 ? `${t && !own(close[0]) ? 'Your team and the' : 'The'} closest calls${current ? ' today' : ''}` : current ? 'Today' : short(D.date)}</h3><div class="cards">${close.map(gameCard).join('')}</div>${next.length > 3 ? `<a class="more" href="#schedule">All ${next.length} games <span aria-hidden="true">\u2192</span></a>` : ''}` : '') + (D.seasonOver ? '' : `<p class="soft note">Every remaining game has a pick. <a href="#schedule">Pick a day</a> or see <a href="#projected">projected final records</a>.</p>`);
};
// The week's biggest riser and faller, with what is known about them. It lists facts and claims no cause.
const stories = () => {
  const T = D.teams, mv = Object.keys(T).filter(t => T[t].week != null).sort((a, b) => T[b].week - T[a].week);
  if (!mv.length || D.seasonOver) { $('moved').textContent = ''; return; }
  const about = (t, word) => {
    const g = P?.teams[t].schedule.filter(g => g.score && usDate(g).slice(0, 10) >= D.weekAgo) || [], w = g.filter(g => g.score[0] > g.score[1]).length, hurt = P?.teams[t].hurt.filter(r => r.out && r.worth >= .5).slice(0, 2).map(r => r.name) || [];
    return `<p><a href="${link(t)}">${esc(nm(t))}</a> ${word} the most, ${pt(T[t].week)} points to ${pct(T[t].title)}.${g.length ? ` They went ${w}\u2060\u2013\u2060${g.length - w}.` : ''}${hurt.length ? ` Currently out: ${esc(and(hurt))}.` : ''}</p>`;
  };
  const up = mv[0], dn = mv.at(-1);
  $('moved').innerHTML = T[up].week < .01 && T[dn].week > -.01 ? '' : `<div class="two"><div><h3>Since ${short(D.weekAgo)}</h3>${T[up].week >= .01 ? about(up, 'rose') : ''}${T[dn].week <= -.01 ? about(dn, 'fell') : ''}${D.history.find(e => e.date === D.weekAgo)?.backfilled ? '<p class="soft">The earlier odds were worked out afterward.</p>' : ''}</div></div>`;
};

// The starting five on half a court. Guards out front, the center near the rim.
const SPOT = [[50, 77], [87, 56], [13, 56], [74, 27], [35, 20]];
const back = r => !r.back ? 'no return date' : r.back > D.season + '-06-25' ? 'out for the season' : 'back around ' + short(r.back);
const court = five => `<div class="court"><svg viewBox="0 0 100 94" preserveAspectRatio="none" aria-hidden="true"><path d="M34 0v38h32V0M38 38a12 12 0 0 0 24 0M6 0v28C12 60 30 66 50 66S88 60 94 28V0M44 8h12" vector-effect="non-scaling-stroke"/><ellipse cx="50" cy="11" rx="3" ry="3" vector-effect="non-scaling-stroke"/></svg>${five.map((r, i) => { const cut = r.name.indexOf(' '), full = `${r.name}, ${r.pos}, ${r.pts} points a game${r.out ? ', ' + (r.status || '').toLowerCase() : ''}`; return `<div class="man${r.out ? ' hurt' : ''}" style="left:${SPOT[i][0]}%;top:${SPOT[i][1]}%;--i:${i}" title="${esc(full)}"><b aria-hidden="true">${esc(r.jersey || 'O')}</b><span aria-label="${esc(full)}">${esc(r.name.slice(0, cut))}<br>${esc(r.name.slice(cut + 1))}<small>${esc(r.pos)}, ${r.pts} pts</small></span></div>`; }).join('')}</div>`;
const people = list => `<table class="line ppl"><thead><tr><th>Player</th><th>Min</th><th>Pts</th><th>Reb</th><th>Ast</th><th>Worth</th></tr></thead><tbody>${list.map(r => `<tr${r.out ? ' class="off"' : ''}><td>${esc(r.name)}<small>${esc(r.pos)}${r.age ? `, ${r.age}` : ''}${r.jersey ? `, #${esc(r.jersey)}` : ''}${r.starter ? ', starter' : ''}${r.games ? '' : ', hasn\'t played this season'}${r.status ? `, ${esc(r.status.toLowerCase())}${r.out && r.back ? ', ' + back(r) : ''}` : ''}</small></td>${['min', 'pts', 'reb', 'ast'].map(k => `<td>${r.games ? r[k].toFixed(1) : '\u2013'}</td>`).join('')}<td><b>${r.worth < .1 ? '&lt;0.1' : r.worth.toFixed(1)}</b></td></tr>`).join('')}</tbody></table>`;

const teamView = t => {
  const T = D.teams, x = T[t], p = P.teams[t], out = isOut(t);
  const stat = ([k, label, about, f], i) => { const [v, r] = p.stats[k]; return `<div class="row${r <= 8 ? ' good' : ''}"${EXPLAIN['team-' + k] ? ` data-tip="team-${k}" tabindex="0"` : ''}><span>${esc(label)}${about ? `<small>${esc(about)}</small>` : ''}</span><b>${fmt(v, f)}</b><span class="soft">${nth(r)}</span><div class="track"><i style="width:${(31 - r) / 30 * 100}%;--i:${i}"></i></div></div>`; };
  // Rates that say good or bad. Pace, three-point rate and assist rate are style, and per-game totals depend on pace.
  const ranked = P.advanced.filter(m => !['net', 'rating', ...STYLE].includes(m[0])).map(m => [p.stats[m[0]][1], m[1].toLowerCase()]).sort((a, b) => a[0] - b[0]), hi = ranked.slice(0, 2), lo = ranked.slice(-2).reverse();
  const missing = p.hurt.filter(r => r.out), key = missing.filter(r => r.worth >= .5), gap = x.rating - x.today;
  const health = !key.length ? 'No key players are out right now.' : `${and(key.slice(0, 4).map(r => `${r.name} (${back(r)})`))} ${key.length > 1 ? 'are' : 'is'} out.${gap >= .5 ? ` The model rates them ${points(gap)} worse without ${key.length > 1 ? 'them' : 'that player'}.` : ''}`;
  const others = p.hurt.length - Math.min(key.length, 4), more = others ? ` ${others} ${key.length ? 'other ' : ''}player${others > 1 ? 's are' : ' is'} on the injury report below.` : '';
  const squad = [...p.five.map(r => ({...r, starter: true})), ...p.bench], half = Math.ceil(squad.length / 2);
  const nx = p.schedule.find(g => !g.score), sw = p.swing, r = rooting(t, !sw);
  const swing = nx && sw && !out ? `<h3>What the next game is worth</h3>${sw.map((s, i) => `<div class="row${i ? '' : ' good'}"><span>${i ? 'Lose' : 'Win'} ${nx.where === 'at' ? 'at' : 'against'} the ${esc(nm(nx.opp))}<small>${longShot(t) ? `${pct(s.ten)} to reach the play-in or better` : `${pct(s.top)} for the top seed`}</small></span><b>${pct(s.playoffs)}</b><span class="soft">playoffs</span><div class="track"><i style="width:${s.playoffs * 100}%"></i></div></div>`).join('')}` : '';
  const done = p.schedule.filter(g => g.score), left = p.schedule.filter(g => !g.score), tiles = l => `<div class="games">${l.map((g, i) => tile(t, g, i)).join('')}</div>`;
  $('team').innerHTML = `<div class="in top"><a class="back" href="#playoffs"><span aria-hidden="true">\u2190</span>Playoffs</a><button type="button" class="star" aria-pressed="${myTeam() === t}">${myTeam() === t ? 'Your team' : 'Make this my team'}</button></div>
<header class="hero" id="hero" style="${paint(t)}"><div class="in">${plate(t)}<p>${esc(x.record)}, ${out ? 'eliminated' : `${x.conf} #${x.seed}`}</p><h1 tabindex="-1" id="tname">${esc(x.city)} ${esc(x.name)}</h1>
<div class="odds">${figures(t, true).map(([l, v]) => `<div><span class="big">${v}</span><span>${l}</span></div>`).join('')}</div></div></header>
${out ? '' : `<section class="in"><h2>Team outlook</h2><p>${esc(health + more)}</p><div class="two"><div><h3>Where they stand out</h3><p>Best: ${hi.map(([n, l]) => `${l} (${nth(n)})`).join(' and ')}.<br>Worst: ${lo.map(([n, l]) => `${l} (${nth(n)})`).join(' and ')}.</p></div>${longShot(t) ? '' : `<div><h3>Expected finish</h3><p>Projected ${projected(t)}, most likely ${x.range[0]} to ${x.range[1]} wins. <a href="#projected">See every team</a>. ${pct(x.six)} to finish in the top six and skip the play-in.</p></div>`}</div>${fold(t + '-road', 'Round by round', `${pct(x.title)} to win the title`, road(t), 3)}</section>`}
${longShot(t) && p.young.length ? `<section class="in"><h2>Young players</h2><p class="soft">Everyone 23 or under who has played, per game.</p>${people(p.young)}</section>` : ''}
${`<section class="in"><h2>This week</h2>${lastGame(t) ? `<p>${lastGame(t)}</p>` : ''}${nx ? `<p>Next: <a href="#game-${esc(nx.id)}">${nx.where} the ${esc(nm(nx.opp))}</a>, ${esc(when(nx))}. ${chance(nx.prob)} to win.</p>` : ''}${swing}${r ? fold(t + '-root', r.label, r.note, r.body, 3) : ''}</section>`}
<section class="in"><h2>Roster</h2><p class="soft">${p.five.length + p.bench.length} players, with season averages per game. Worth is how many points a game the model gives the team for having that player. It comes from box scores, so it misses most defense and spacing.</p>
<p class="key"><span><b class="o">00</b> Jersey number</span><span><b class="y">Name</b> Yellow = out</span></p>${court(p.five)}<div class="rost">${people(squad.slice(0, half))}${people(squad.slice(half))}</div>
${p.hurt.length ? fold(t + '-hurt', 'Injury report', p.hurt.length + (p.hurt.length > 1 ? ' players' : ' player'), `<div class="two">${p.hurt.map(i => `<div class="row pair"><span>${esc(i.name)}<small>${esc([i.pos, i.what?.toLowerCase(), i.out && back(i)].filter(Boolean).join(', '))}</small></span><b>${esc(i.status)}</b></div>`).join('')}</div>`, 3) : ''}</section>
<section class="in">${fold(t + '-stats', 'Team stats', `${nth(p.stats.off[1])} on offense, ${nth(p.stats.def[1])} on defense`, `<p class="soft">Bars show league rank. Gold is top eight.</p><div class="two"><div><h3>Basics, per game</h3>${P.basic.map(stat).join('')}</div><div><h3>Advanced</h3>${P.advanced.map(stat).join('')}</div></div>`)}</section>
<section class="in"><h2>Schedule</h2><p class="soft">Open a game for its preview or recap.</p>${left.length ? tiles(left.slice(0, 6)) : ''}${left.length > 6 ? fold(t + '-left', 'Rest of the season', `${left.length - 6} games`, tiles(left.slice(6)), 3) : ''}${done.length ? fold(t + '-done', 'Results', x.record, tiles([...done].reverse()), 3) : ''}</section>
<section class="in soft"><p>Stats updated ${short(P.updated)}, from ESPN.</p></section>`;
};

// Game screens. Pairs are always [away, home].
const G = {};
let Q;
const vs = (label, a, b, av, bv, better, note = '') => {
  // Bars share one scale; the better side is gold.
  const top = Math.max(Math.abs(av), Math.abs(bv)) || 1, win = av === bv ? '' : (better === 'low' ? av < bv : av > bv) ? 'a' : 'b';
  return `<div class="duel ${win && 'win-' + win}"><b>${esc(a)}</b><span>${esc(label)}${note ? `<small>${esc(note)}</small>` : ''}</span><b>${esc(b)}</b><div class="track"><i style="width:${Math.abs(av) / top * 100}%"></i></div><div class="track"><i style="width:${Math.abs(bv) / top * 100}%"></i></div></div>`;
};
const chanceChart = (c, names) => {
  // Home chance to win, 0 to 1; the middle line is an even game.
  const pts = c.map((v, i) => `${(i / (c.length - 1) * 100).toFixed(2)} ${(v * 60).toFixed(2)}`).join('L');
  return `<div class="chance"><span>${esc(names[0])}</span><svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30H100" style="stroke:var(--edge)" stroke-dasharray="1.5 1.5" vector-effect="non-scaling-stroke"/><path d="M${pts}" fill="none" style="stroke:var(--gold)" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg><span>${esc(names[1])}</span></div>`;
};

const when = (g, brief) => { const d = new Date(g.date); return g.tbd ? day(g.date).toLocaleDateString('en-US', {month: 'long', day: 'numeric'}) + ', time not set' : d.toLocaleDateString('en-US', brief ? {weekday: 'short'} : {weekday: 'long', month: 'long', day: 'numeric'}) + ', ' + d.toLocaleTimeString('en-US', {hour: 'numeric', minute: '2-digit', ...(brief ? {} : {timeZoneName: 'short'})}); };
const kindName = g => g.type === 'po' ? g.name || 'Playoffs' : g.type === 'playin' ? 'Play-in' : g.cup ? 'NBA Cup final' : /Cup/.test(g.name || '') ? g.name.replace(' - ', ', ') : g.name || 'Regular season';
let index;
const findGame = id => { if (!P) return null; index ??= new Map(allGames().map(m => [m.g.id, m])); return index.get(id) || null; };
const titled = ({g, home, away}) => `<span class="nb">${named(away)}</span> ${g.neutral ? 'vs.' : 'at'} <span class="nb">${named(home)}</span>`;
const title = ({g, home, away}) => `${nm(away)} ${g.neutral ? 'vs.' : 'at'} ${nm(home)}`;
const points = v => { const n = Math.abs(v).toFixed(1).replace('.0', ''); return `${n} point${n === '1' ? '' : 's'}`; };
// What decides the pick. `why` is [team strength, players out, home court, rest] for the home team, in points.
// It names everything worth a point or more, and always says when a team played the night before.
const reason = ({g, home, away}) => {
  const w = g.by >= 0 ? home : away, l = w === home ? away : home, s = w === home ? 1 : -1, W = nm(w), L = nm(l);
  const parts = g.why.map((v, i) => ({i, v: v * s})), big = p => Math.abs(p.v) >= 1 || (p.i === 3 && p.v), size = p => { const n = Math.max(1, Math.round(Math.abs(p.v))); return ` (about ${n} point${n > 1 ? 's' : ''})`; };
  const plus = parts.filter(p => p.v > 0 && big(p)).sort((a, b) => b.v - a.v), minus = parts.filter(p => p.v < 0 && big(p)).sort((a, b) => a.v - b.v);
  const good = p => [`they're the stronger team at full health`, `the ${L} are missing more talent`, `they're at home`, `the ${L} played the night before`][p.i] + size(p);
  const bad = p => [`the ${L} are stronger at full health`, `the ${W} are missing more talent`, `the ${L} are at home`, `the ${W} played the night before`][p.i] + size(p);
  const both = g.tired?.[0] && g.tired[1] ? ' Both teams played the night before.' : '';
  if (Math.abs(g.by) < 1) return `Almost nothing separates these teams, so this pick is close to a coin flip.${plus.length ? ` For the ${W}: ${and(plus.map(good))}.` : ''}${minus.length ? ` Against them: ${and(minus.map(bad))}.` : ''}${both}`;
  return `The ${W} get the pick${plus.length ? ` because ${and(plus.map(good))}` : ', but only on several small edges'}.${minus.length ? ` Working against them: ${and(minus.map(bad))}.` : ''}${both}`;
};
const upset = ({g, home, away}) => {
  const dog = g.prob >= .5 ? away : home, p = Math.min(g.prob, 1 - g.prob), word = p >= .45 ? 'Toss-up' : p >= .35 ? 'Upset watch' : p >= .2 ? 'Upset possible' : 'Upset unlikely';
  return {word, html: `<div class="upset"><div><b>${word}</b><span>${esc(nm(dog))} win ${chance(p)} of the time</span></div>${swap2(away, home, g.prob)}</div>`};
};
const top = (away, home, g, side, sub, open, guess) => {
  const T = D.teams, club = (t, i) => `<a href="${link(t)}"${!open && side[i] > side[1 - i] ? ' class="won"' : ''} style="--team:${C[t][0]}">${plate(t)}<span>${esc(T[t].city)}</span><b>${esc(T[t].name)}</b><small>${esc(T[t].record)} this season</small><strong data-k${guess ? ' class="guess"' : ''}>${side[i]}</strong>${sub ? `<small>${sub[i]}</small>` : ''}</a>`;
  return `<header class="match" id="hero"><h1 class="hide" tabindex="-1" id="tname">${esc(title({g, home, away}))}</h1>${club(away, 0)}${club(home, 1)}</header><p class="in soft where">${esc([kindName(g), when(g), g.venue, !g.score && g.tv].filter(Boolean).join(' \u00b7 '))}</p>`;
};
const versus = (away, home, g, [as, hs]) => {
  const s = Q?.[g.id]; if (!s) return '';
  const w = s.prob >= .5 ? home : away, right = (hs > as) === (w === home);
  return `<section class="in"><h2>Predicted vs. actual</h2><p class="blurb">The model said ${esc(nm(away))} ${s.pred[1]}, ${esc(nm(home))} ${s.pred[0]}. It gave the ${esc(nm(w))} ${an(Math.max(s.prob, 1 - s.prob))} chance, and ${right ? 'got it right' : `the ${esc(nm(w === home ? away : home))} won instead`}.</p><p class="soft note">Predicted ${short(s.made)}, before tip-off. <a href="#report">See the full report card</a></p></section>`;
};
const recapView = ({g, home, away}, r) => {
  const [as, hs] = r.score, w = as > hs ? 0 : 1, l = 1 - w, names = [nm(away), nm(home)], S = r.stats, rate = v => v[1] ? v[0] / v[1] : 0;
  const rows = [['Shooting', 'fg', 1], ['Threes', 'tp', 1], ['Free throws', 'ft', 1], ['Rebounds', 'reb'], ['Offensive rebounds', 'orb'], ['Assists', 'ast'], ['Turnovers', 'tov', 0, 'low'], ['Steals', 'stl'], ['Blocks', 'blk']];
  const d = k => S[k][w] - S[k][l], edge = [];
  if (S.tp[w][0] - S.tp[l][0] >= 4) edge.push(`made ${S.tp[w][0]} threes to ${S.tp[l][0]}`);
  if (rate(S.fg[w]) - rate(S.fg[l]) >= .04) edge.push(`shot ${pct(rate(S.fg[w]))} from the field to ${pct(rate(S.fg[l]))}`);
  if (d('reb') >= 6) edge.push(`won the boards ${S.reb[w]} to ${S.reb[l]}`);
  if (d('tov') <= -4) edge.push(`had ${-d('tov')} fewer turnovers`);
  if (S.ft[w][0] - S.ft[l][0] >= 7) edge.push(`made ${S.ft[w][0] - S.ft[l][0]} more free throws`);
  const low = r.chance.length < 6 ? 1 : w ? Math.min(...r.chance.slice(0, -1)) : 1 - Math.max(...r.chance.slice(0, -1)), n = Math.max(4, ...r.lines.map(x => x.length)), q = i => i > 4 ? (i > 5 ? i - 4 : '') + 'OT' : 'Q' + i, star = r.stars[w][0];
  const story = `The ${names[w]} beat the ${names[l]} ${Math.max(as, hs)}\u2013${Math.min(as, hs)}${n > 4 ? ' in overtime' : ''}. ${edge.length ? `They ${and(edge.slice(0, 3))}. ` : ''}${star ? `${star[0]} led them with ${star[1]} points, ${star[2]} rebounds and ${star[3]} assists.` : ''}${low < .25 ? ` At one point they had only ${low < .01 ? 'a 1% or lower' : an(low)} chance to win.` : ''}`;
  const line = i => `<tr${w === i ? ' class="lead"' : ''}><td>${esc(names[i])}</td>${Array.from({length: n}, (_, k) => `<td>${r.lines[i][k] ?? ''}</td>`).join('')}<td><b>${r.score[i]}</b></td></tr>`;
  const txt = (v, share) => share ? `${v[0]} of ${v[1]}` : v;
  $('team').innerHTML = top(away, home, g, r.score)
    + `<section class="in"><h2>What happened</h2><p class="blurb">${esc(story)}</p><table class="line"><thead><tr><th>Team</th>${Array.from({length: n}, (_, i) => `<th>${q(i + 1)}</th>`).join('')}<th>Final</th></tr></thead><tbody>${line(0)}${line(1)}</tbody></table>${r.chance.length > 5 ? `<h3>Chance to win as the game went on</h3>${chanceChart(r.chance, names)}` : ''}</section>
${versus(away, home, g, r.score)}<section class="in"><h2>Top players</h2><div class="two">${r.stars.map((s, i) => `<div><h3>${esc(names[i])}</h3>${s.map(p => `<div class="row pair"><span>${esc(p[0])}<small>${[p[4] && `${p[4]} steal${p[4] > 1 ? 's' : ''}`, p[5] && `${p[5]} block${p[5] > 1 ? 's' : ''}`, `${p[6]} minutes`].filter(Boolean).join(', ')}</small></span><b>${p[1]} pts, ${p[2]} reb, ${p[3]} ast</b></div>`).join('')}</div>`).join('')}</div></section>
<section class="in">${fold(g.id + '-stats', 'Team stats', `Shooting: ${S.fg.map(v => pct(rate(v))).join(' and ')}`, `<div class="sidehead"><b>${esc(names[0])}</b><b>${esc(names[1])}</b></div>${rows.map(([label, k, share, better]) => vs(label, txt(S[k][0], share), txt(S[k][1], share), share ? rate(S[k][0]) : S[k][0], share ? rate(S[k][1]) : S[k][1], better, share ? S[k].map(v => pct(rate(v))).join(' and ') : '')).join('')}`)}</section><section class="in soft"><p>Box score from ESPN.</p></section>`;
};
// Every advanced stat for both teams, side by side: the number, with the league rank under it. The better one is gold, except where more isn't better, only different.
// Offense and defense stand side by side where there is room, so matching stats share a row and the style ones come last.
const STYLE = ['pace', 'tpr', 'astr', 'otpr', 'oastr'];
const compare = (a, b) => `<p class="soft">The small number is league rank out of 30. Gold is the better team. Hover over or tap a stat to see what it means.</p><div class="numbers">${[...new Set(P.advanced.map(m => m[4]))].map(group => `<table class="nums"><thead><tr><th scope="col">${esc(group)}</th>${[a, b].map(t => `<th scope="col">${named(t)}</th>`).join('')}</tr></thead><tbody>${P.advanced.filter(m => m[4] === group).sort((x, y) => STYLE.includes(x[0]) - STYLE.includes(y[0])).map(([k, label, about, f]) => {
  const cell = (t, other) => { const [v, r] = P.teams[t].stats[k]; return `<td${!STYLE.includes(k) && r < P.teams[other].stats[k][1] ? ' class="best"' : ''}><b>${fmt(v, f)}</b><small>${nth(r)}</small></td>`; };
  return `<tr><th scope="row"><span data-tip="team-${k}" tabindex="0">${esc(label)}</span><small>${esc(about)}</small></th>${cell(a, b)}${cell(b, a)}</tr>`;
}).join('')}</tbody></table>`).join('')}</div>`;
// Who is out or doubtful for both teams, and what the model thinks each absence costs.
const cost = r => r.worth < .1 ? 'little impact' : `worth ${points(r.worth)}`;
const absent = (a, b) => `<section class="in"><h2>Out or questionable</h2><p class="soft">From today's injury report. Points are what the team loses if he sits.</p><div class="two">${[a, b].map(t => { const l = P.teams[t].hurt; return `<div><h3>${named(t)}</h3>${l.length ? l.map(r => `<div class="row pair"><span>${esc(r.name)}<small>${esc([r.status, r.what && `${r.what.toLowerCase()} injury`, r.back && back(r).replace('back', 'expected')].filter(Boolean).join(', '))}</small></span><b>${cost(r)}</b></div>`).join('') : '<p>No one listed.</p>'}</div>`; }).join('')}</div></section>`;
// The eight players likely to play most in a playoff series, by recent minutes. Anyone not due back by then is named below, not counted.
const rotation = t => {
  const p = P.teams[t], start = D.season + '-04-17', all = [...p.five, ...p.bench, ...p.hurt.filter(r => ![...p.five, ...p.bench].some(q => q.name === r.name))].sort((a, b) => b.exp - a.exp), gone = r => r.out && (!r.back || r.back > start), top = all.slice(0, 8).filter(gone);
  return `<div><h3>${named(t)}</h3>${all.filter(r => !gone(r)).slice(0, 8).map(r => `<div class="row pair"><span>${esc(r.name)}<small>${esc(r.pos)}${r.out ? `, out now, ${esc(back(r))}` : r.status ? `, ${esc(r.status.toLowerCase())}` : ''}</small></span><b>${Math.round(r.exp)} min, ${r.pts} pts</b></div>`).join('')}${top.length ? `<p class="soft note">Not expected back: ${esc(and(top.map(r => r.name)))}.</p>` : ''}</div>`;
};
const mismatch = (a, b) => {
  const best = [[a, b], [b, a]].flatMap(([x, y]) => [['off', 'def', 'offense', 'defense'], ['def', 'off', 'defense', 'offense']].map(([k, j, mine, theirs]) => ({gap: P.teams[y].stats[j][1] - P.teams[x].stats[k][1], x, y, mine, theirs, r: P.teams[x].stats[k][1], s: P.teams[y].stats[j][1]}))).sort((p, q) => q.gap - p.gap)[0];
  return best.gap > 4 ? `The biggest mismatch is the ${nm(best.x)} ${best.mine}, ranked ${nth(best.r)}, against the ${nm(best.y)} ${best.theirs}, ranked ${nth(best.s)}.` : 'These teams are closely matched on both ends.';
};
const stars = t => { const p = P.teams[t]; return `<div><h3>${named(t)}</h3>${[...p.five, ...p.bench].sort((a, b) => b.worth - a.worth).slice(0, 3).map(r => `<div class="row pair"><span>${esc(r.name)}<small>${r.out ? `<b class="y">${esc(r.status)}</b>, ${esc(back(r))}` : r.status ? esc(r.status) : 'Available'}</small></span><b>${r.pts} pts, ${r.reb} reb, ${r.ast} ast</b></div>`).join('')}</div>`; };
const meetings = (a, b) => P.teams[a].schedule.filter(g => g.opp === b && g.score);
const season = (a, b) => { const m = meetings(a, b), n = m.filter(g => g.score[0] > g.score[1]).length; return !m.length ? 'They haven\'t met yet this season.' : `This season: ${n === m.length - n ? `split ${n}\u2013${n}` : `${nm(n > m.length - n ? a : b)} lead ${Math.max(n, m.length - n)}\u2013${Math.min(n, m.length - n)}`}.`; };
const met = (a, b) => { const m = meetings(a, b); return `<h2>Games between them</h2><p>${esc(season(a, b))}</p>${m.length ? `<div class="games">${m.map((g, i) => tile(a, g, i)).join('')}</div>` : ''}`; };

// The model's margin beside the betting line saved with it that morning. Left out when ESPN had none.
const by = (v, home, away) => Math.abs(v) < .25 ? 'even' : `${nm(v > 0 ? home : away)} by ${Math.abs(v).toFixed(1).replace('.0', '')}`;
const lineNote = ({g, home, away}) => { const s = Q?.[g.id]; return s?.line == null ? '' : `<p class="soft note">Model: ${esc(by(g.by, home, away))}. Betting line on ESPN as of ${short(s.made)}, ${new Date(s.made).toLocaleTimeString('en-US', {hour: 'numeric', minute: '2-digit'})}: ${esc(by(s.line, home, away))}.</p>`; };
const tapeView = ({g, home, away}) => {
  const two = [away, home], names = two.map(nm), w = g.prob >= .5 ? 1 : 0;
  const last5 = t => P.teams[t].schedule.filter(x => x.score).slice(-5), form = t => last5(t).map(x => { const [a, b] = x.score, l = a > b ? 'W' : 'L'; return `<a href="#game-${esc(x.id)}" class="${l}" title="${esc(`${x.where} ${nm(x.opp)}, ${a}\u2013${b}`)}">${l}</a>`; }).join('');
  const won5 = t => { const n = last5(t).filter(x => x.score[0] > x.score[1]).length; return `${n}\u2013${last5(t).length - n}`; };
  $('team').innerHTML = tapeTop({g, home, away}) + liveBox({g, home, away})
    + `<section class="in"><h2>Tale of the tape</h2><p class="blurb">${liveOf(g) ? `The predicted score was ${esc(names[w])} ${Math.max(...g.pred)}, ${esc(names[1 - w])} ${Math.min(...g.pred)}. ` : ''}${esc(reason({g, home, away}))}</p>${lineNote({g, home, away})}${upset({g, home, away}).html}</section>
${absent(away, home)}
<section class="in"><h2>Best players</h2><div class="two">${two.map(stars).join('')}</div></section>
<section class="in"><h2>Head to head</h2><p>${esc(mismatch(away, home))}</p>${compare(away, home)}</section>
<section class="in"><h2>Last five games</h2><div class="two">${two.map(t => `<div><h3>${named(t)}, ${won5(t)}</h3><div class="form">${form(t)}</div></div>`).join('')}</div></section>
<section class="in">${met(away, home)}</section>`;
};

// A best-of-seven series in the bracket: EAST-R1-1, WEST-CF-1, FINAL.
const seriesOf = key => { if (key === 'FINAL') return D.bracket.final; const [c, k, n] = key.split('-'), conf = {EAST: 'East', WEST: 'West'}[c]; return D.bracket[conf]?.[k?.toLowerCase()]?.[(n || 1) - 1] || null; };
const seriesName = key => { if (key === 'FINAL') return 'NBA Finals'; const [c, k] = key.split('-'); return `${c === 'EAST' ? 'East' : 'West'} ${ROUND[k.toLowerCase()].toLowerCase().replace('conference ', '')}`; };
const seriesWhy = m => { const w = m.pick, l = loser(m), g = m.pick === m.hi ? m.gap : -m.gap, x = Math.abs(g) < .5 ? `Little separates them on a neutral court.` : g > 0 ? `The ${nm(w)} rate ${points(g)} a game better with the players expected back by then.` : `The ${nm(l)} rate ${points(g)} a game better, but home court tips it.`; return `${x} The ${nm(m.hi)} would host games 1, 2, 5 and 7.`; };
const clash = (m, key, tag = 'a') => { const going = m.final || m.won[0] + m.won[1], club = (t, k) => `<span class="club${m.pick === t ? ' won' : ''}" style="--team:${C[t][0]}">${plate(t)}<small>#${m.seeds[k]} seed</small><b>${esc(nm(t))}${m.pick === t ? CHECK : ''}</b><strong>${m.final ? m.won[k] : chance(m.pick === t ? m.prob : 1 - m.prob)}</strong><small>${m.final ? 'games won' : `to win the series${going ? `, ${m.won[k]} won so far` : ''}`}</small></span>`; return `<${tag} class="clash"${tag === 'a' ? ` href="#series-${key.toLowerCase()}" aria-label="${esc(nm(m.hi))} against ${esc(nm(m.lo))}, see the matchup"` : ''}>${club(m.hi, 0)}${club(m.lo, 1)}</${tag}>${m.final ? '' : `<p class="called"><b>Predicted: ${esc(nm(m.pick))} in ${m.length}</b></p>`}`; };
const NOW = () => D.seasonOver ? 'Series still to be played are predictions.' : 'From today\'s seeds, assuming injured players return on their estimated dates. Matchups can change each morning.';
const roundView = (c, k) => { $('team').innerHTML = `<header class="in"><h1 tabindex="-1" id="tname">${c} ${ROUND[k].toLowerCase()}</h1><p class="soft">${NOW()}</p></header>${D.bracket[c][k].map((m, i) => { const key = `${c}-${k}-${i + 1}`; return `<section class="in">${clash(m, key)}<p class="why">${seriesText(m) ? `<b>${esc(seriesText(m))}.</b> ` : ''}${esc(seriesWhy(m))}</p><a class="more" href="#series-${key.toLowerCase()}">See the matchup <span aria-hidden="true">\u2192</span></a></section>`; }).join('')}`; };
const seriesView = key => {
  const m = seriesOf(key), {hi, lo} = m;
  $('team').innerHTML = `<header class="in"><h1 tabindex="-1" id="tname">${esc(nm(m.pick))} over the ${esc(nm(loser(m)))} in ${m.final ? m.won[0] + m.won[1] : m.length}</h1><p class="soft">${esc(seriesName(key))}. ${NOW()}</p></header>
<section class="in">${clash(m, key, 'div')}<p class="why">${seriesText(m) ? `<b>${esc(seriesText(m))}.</b> ` : ''}${esc(seriesWhy(m))}${D.seasonOver ? '' : ` These two meet in this round in ${pct(m.chance)} of simulated seasons.`}</p></section>
<section class="in"><h2>Expected rotations</h2><p class="soft">The eight likely to play most, by recent minutes. Odds assume anyone day-to-day plays.</p><div class="two">${rotation(hi)}${rotation(lo)}</div></section>
${absent(hi, lo)}
<section class="in"><h2>Head to head</h2><p>${esc(mismatch(hi, lo))}</p>${compare(hi, lo)}</section><section class="in">${met(hi, lo)}</section>`;
};

// Every scheduled game once, in tip-off order.
let slate;
const allGames = () => slate ??= Object.entries(P.teams).flatMap(([home, p]) => p.schedule.filter(g => g.home).map(g => ({g, home, away: g.opp}))).sort((a, b) => a.g.date < b.g.date ? -1 : a.g.date > b.g.date ? 1 : 0);
const kicked = g => !g.score && !g.tbd && Date.now() > new Date(g.date);
// Live scores, straight from ESPN to the viewer's browser. Finished games stay here until the morning update.
const live = {};
const liveOf = g => g.score ? null : live[g.id];
const finalOf = g => g.score || (live[g.id]?.state === 'post' ? live[g.id].score : null);
const readLive = e => {
  const c = e.competitions[0], s = e.status, side = Object.fromEntries(c.competitors.map(x => [x.homeAway, x])), sit = c.situation || {}, pair = f => [f(side.home), f(side.away)];
  const q = s.period > 4 ? (s.period > 5 ? s.period - 4 : '') + 'OT' : 'Q' + s.period;
  return {state: s.type.state, score: pair(x => Number(x.score) || 0), lines: pair(x => (x.linescores || []).map(l => l.displayValue)), clock: s.type.name === 'STATUS_IN_PROGRESS' ? `${q} ${s.displayClock}` : s.type.shortDetail,
    last: sit.lastPlay?.text, chance: sit.lastPlay?.probability?.homeWinPercentage,
    leaders: ['away', 'home'].flatMap(h => (side[h].leaders || []).filter(l => l.name === 'points').map(l => ({name: l.leaders[0].athlete.displayName, team: side[h].team.abbreviation, line: l.leaders[0].displayValue + ' points'})))};
};
const EVERY = 20000, HOUR = 36e5, API = 'https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard?dates=';
// ESPN files games under their US date.
// Games with no set time are listed at midnight Eastern of their own day.
const usDate = g => new Date(new Date(g.date) - (g.tbd ? 3 : 9) * HOUR).toISOString(), espnDay = g => usDate(g).slice(0, 10).replaceAll('-', '');
const nbaDay = () => new Date(Date.now() - 9 * HOUR).toISOString().slice(0, 10).replaceAll('-', '');
let timer, heard = 0;
// Says when live scores have stopped arriving, so an old score never passes for a current one.
const quiet = on => { const old = on && heard && Date.now() - heard > 75e3; $('livenote').textContent = old ? `Scores last updated at ${new Date(heard).toLocaleTimeString('en-US', {hour: 'numeric', minute: '2-digit'})}. Trying to reconnect.` : ''; document.body.classList.toggle('quiet', Boolean(old)); document.querySelectorAll('.lag').forEach(e => { e.textContent = old ? $('livenote').textContent : 'Updates every 20 seconds.'; }); };
const poll = async () => {
  clearTimeout(timer);
  const open = allGames().filter(m => !m.g.score && live[m.g.id]?.state !== 'post'), now = Date.now();
  const due = open.filter(m => { if (m.g.tbd) return espnDay(m.g) === nbaDay(); const d = now - new Date(m.g.date); return d > -5 * 6e4 && d < 18 * HOUR; });
  if (due.length && !document.hidden) {
    try {
      const got = await Promise.all([...new Set(due.map(m => espnDay(m.g)))].map(d => get(API + d, 10000)));
      heard = Date.now();
      const key = () => Object.keys(live).map(id => id + live[id].state).join(), was = key();
      got.flatMap(d => d.events).forEach(e => { if (e.status.type.state !== 'pre' && !/CANCELED|POSTPONED/.test(e.status.type.name)) live[e.id] = readLive(e); });
      refresh(was !== key()); quiet(true);
    } catch (e) {
      console.error(e); quiet(true);
      if (due.some(m => kicked(m.g) && now - new Date(m.g.date) < 3 * HOUR) && !Object.values(live).some(l => l.state === 'in')) { $('live').hidden = false; $('livecards').innerHTML = `<p class="soft">Live scores couldn't load. Trying again every 20 seconds.</p>`; }
    }
  }
  const next = Math.min(...open.filter(m => !m.g.tbd).map(m => new Date(m.g.date) - 5 * 6e4 - now).filter(d => d > 0));
  timer = due.length ? setTimeout(poll, EVERY) : next < Infinity ? setTimeout(poll, Math.min(next + 1000, HOUR)) : open.length ? setTimeout(poll, HOUR) : 0;
};
document.addEventListener('visibilitychange', () => { if (!document.hidden && P) poll(); });
const refresh = changed => {
  const on = allGames().filter(m => liveOf(m.g)?.state === 'in');
  $('live').hidden = $('tolive').hidden = !on.length; $('tolive').innerHTML = `${dot}${on.length} live`;
  if (changed || !$('livecards').querySelector('.card')) {
    const t = myTeam(), rank = m => t === m.home || t === m.away ? 0 : D.teams[t]?.root?.games.some(r => r[0] === m.g.id) ? 1 : 2, cards = on.sort((a, b) => rank(a) - rank(b)).map(gameCard), rest = cards.slice(3), row = c => `<div class="cards">${c.join('')}</div>`;
    $('livecards').innerHTML = row(cards.slice(0, 3)) + (rest.length ? fold('live', `${rest.length} more live game${rest.length > 1 ? 's' : ''}`, '', row(rest), 3) : '');
  }
  if (changed) { mine(); nights(); }
  if (changed && shown === 'REPORT') { reportView(); $('team').classList.add('still'); }
  document.querySelectorAll('[data-live]').forEach(el => {
    const m = findGame(el.dataset.live), box = document.createElement('template'); if (!m) return;
    box.innerHTML = {card: () => gameCard(m, 0), top: () => tapeTop(m), box: () => liveBox(m), tile: () => tile(el.dataset.team, P.teams[el.dataset.team].schedule.find(g => g.id === m.g.id), 0)}[el.dataset.view]();
    const next = box.content.firstElementChild, a = el.querySelectorAll('[data-k]'), b = next.querySelectorAll('[data-k]');
    if (el.dataset.state !== next.dataset.state || a.length !== b.length) { next.classList.add('still'); el.replaceWith(next); return; }
    a.forEach((n, i) => { if (n.innerHTML === b[i].innerHTML) return; n.innerHTML = b[i].innerHTML; if (n.matches('strong')) { n.classList.remove('bump'); void n.offsetWidth; n.classList.add('bump'); } });
  });
};
const mark = (g, view) => `data-live="${esc(g.id)}" data-view="${view}" data-state="${liveOf(g)?.state || (kicked(g) ? 'late' : 'none')}"`;
const dot = '<i class="dot" aria-hidden="true"></i>';
const saidScore = g => { const [h, a] = Q?.[g.id]?.pred || g.pred; return `${a}\u2013${h}`; };
const liveBox = ({g, home, away}) => {
  const L = liveOf(g), names = [nm(away), nm(home)];
  if (!L) return `<div ${mark(g, 'box')}>${kicked(g) ? '<section class="in"><p class="soft">This game has tipped off. The recap will be here after the next morning update.</p></section>' : ''}</div>`;
  const n = Math.max(4, ...L.lines.map(l => l.length)), cols = [...Array(n).keys()], [h, a] = L.score;
  const table = `<table class="line"><thead><tr><th>Team</th>${cols.map(q => `<th>${q > 3 ? 'OT' : 'Q' + (q + 1)}</th>`).join('')}<th>Total</th></tr></thead><tbody>${[1, 0].map((s, i) => `<tr><td>${named([away, home][i])}</td>${cols.map(q => `<td data-k>${esc(L.lines[s][q] ?? '')}</td>`).join('')}<td><b data-k>${L.score[s]}</b></td></tr>`).join('')}</tbody></table>`;
  if (L.state === 'post') { const r = grade({g}); return `<div ${mark(g, 'box')}><section class="in"><h2>Final</h2><p class="blurb">The ${esc(names[a > h ? 0 : 1])} beat the ${esc(names[a > h ? 1 : 0])} ${Math.max(a, h)}\u2013${Math.min(a, h)}.${r ? ` The model predicted ${saidScore(g)}${r.right ? ' and picked the winner' : ' and missed this one'}.` : ''}</p>${table}<p class="soft note">The full recap will be here after the next morning update.</p></section></div>`; }
  const c = L.chance, odds = c == null ? '' : `<div class="upset"><div><b data-k>${esc(names[0])} ${chance(1 - c)}</b><b data-k>${esc(names[1])} ${chance(c)}</b></div><div data-k>${swap2(away, home, c)}</div></div><p class="soft note">Live chance to win, from ESPN.</p>`;
  return `<div ${mark(g, 'box')}><section class="in"><h2>${dot}Live, <span data-k>${esc(L.clock)}</span></h2><p data-k>${L.last ? `<span class="soft">Last play:</span> ${esc(L.last)}` : ''}</p>${odds}${table}<div data-k>${L.leaders.map(l => `<div class="row pair"><span>${esc(l.name)}<small>${esc(D.teams[l.team]?.name || '')}</small></span><b>${esc(l.line)}</b></div>`).join('')}</div><p class="soft note"><span class="lag">Updates every 20 seconds.</span> The tale of the tape below is from before the game.</p></section></div>`;
};
const tapeTop = ({g, home, away}) => {
  const L = liveOf(g), p = Q?.[g.id]?.pred || g.pred;
  return `<div ${mark(g, 'top')}>${L ? top(away, home, g, [L.score[1], L.score[0]], [`predicted ${p[1]}`, `predicted ${p[0]}`], L.state === 'in') : top(away, home, g, [g.pred[1], g.pred[0]], [1 - g.prob, g.prob].map(v => 'predicted, ' + chance(v) + ' to win'), false, true)}</div>`;
};
const tile = (t, g, i) => {
  const L = liveOf(g), s = L && (g.home ? L.score : [L.score[1], L.score[0]]), done = g.score || (L?.state === 'post' && s);
  return `<a href="#game-${esc(g.id)}" ${mark(g, 'tile')} data-team="${esc(t)}" class="${done && done[0] > done[1] ? 'w' : ''}" style="--i:${Math.min(i, 24) / 3}"><span class="soft">${short(usDate(g))}</span><b>${g.where} ${logo(g.opp)}${esc(g.opp)}</b>${done ? `${done[0] > done[1] ? 'Won' : 'Lost'} ${done.join('\u2013')}` : L ? `${dot}<span data-k>${s.join('\u2013')}</span>` : `${chance(g.prob)} to win`}</a>`;
};
// How a saved prediction did. Scores are [home, away].
// Points: 100 for sure and right, 75 for a coin flip, 0 for sure and wrong.
const grade = ({g}) => { const s = Q?.[g.id], end = finalOf(g); if (!s || !end) return null; const [h, a] = end; return {s, fav: Math.max(s.prob, 1 - s.prob), right: (h > a) === (s.prob >= .5), points: 100 * (1 - ((h > a) - s.prob) ** 2), miss: (Math.abs(s.pred[0] - h) + Math.abs(s.pred[1] - a)) / 2}; };
const gameCard = (m, i) => {
  const {g, home, away} = m, end = finalOf(g), L = end ? null : liveOf(g), r = grade(m), pts = end || L?.score || g.pred, homeWon = end ? end[0] > end[1] : g.prob >= .5;
  const tag = end ? r ? r.right ? 'Got it right' : 'Missed' : 'Final' : L ? dot + 'Live' : kicked(g) ? 'Tipped off' : far(espnDay(g)) ? 'Early pick' : /Toss|watch/.test(upset(m).word) ? upset(m).word : '';
  const line = (t, k, won) => `<span class="line2${won && !L ? ' won' : ''}">${logo(t)}<b>${esc(nm(t))}</b><small data-k>${end ? '' : L ? L.chance == null ? '' : chance(k ? 1 - L.chance : L.chance) : chance(k ? 1 - g.prob : g.prob)}</small><strong data-k${end || L ? '' : ' class="guess"'}>${pts[k]}</strong></span>`;
  const time = end ? (r ? `Predicted ${r.s.pred[1]}\u2013${r.s.pred[0]}` : 'No saved prediction') : L ? esc(L.clock) : g.tbd ? 'Time not set' : esc(new Date(g.date).toLocaleTimeString('en-US', {hour: 'numeric', minute: '2-digit'}) + (g.tv ? ', ' + g.tv : ''));
  return `<a class="card" href="#game-${esc(g.id)}" ${mark(g, 'card')} style="--i:${Math.min(i, 16)}"><span class="cardtop"><small data-k>${time}</small><small class="${r ? `verdict ${r.right ? 'hit' : 'miss'}` : /Toss|watch|Live/.test(tag) ? 'hot' : ''}">${r ? r.right ? CHECK : CROSS : ''}${tag}</small></span>${line(away, 1, !homeWon)}${line(home, 0, homeWon)}${L ? `<small class="soft">Predicted ${saidScore(g)}. Live odds from ESPN.</small>` : end ? '' : !kicked(g) && shown.startsWith('SCHEDULE') && !g.tired ? '' : `<small class="soft">${kicked(g) ? 'Predicted score. The real score hasn\'t loaded.' : `${shown.startsWith('SCHEDULE') ? '' : `Predicted score${g.tired ? '. ' : ''}`}${g.tired ? `${g.tired[0] && g.tired[1] ? 'Both' : `The ${esc(nm(g.tired[0] ? home : away))}`} played the night before` : ''}`}</small>`}</a>`;
};
// The first page: what the site is and how to read it. Today's pick and games are the only things on it that change.
const TABS = [['playoffs', 'Playoffs', 'The predicted bracket, title odds and how they have moved, plus your team.'], ['schedule', 'Schedule', 'Every game of the season, with a pick, a win chance and a predicted score for each one left.'], ['standings', 'Standings', 'Today\'s standings, and the record each team is projected to finish with.'], ['stats', 'Stats', 'Advanced stats for every team and regular player. Point at a stat to see what it means, or tap it on a phone.'], ['report', 'Report card', 'How the picks have done, right and wrong. Each one is saved before tip-off.']];
const METHOD = `A player's worth comes from his box scores: how much he produces beyond a fringe player, times his usual minutes. Teams start the season partway from last year's rating. Seeding follows the NBA's tiebreakers. In a series, the better seed hosts games 1, 2, 5 and 7. The chance to win a series allows for the ratings themselves being off. On 5,701 games from 2019 to 2023, it picked 65% of winners. Its late-December favorite won 13 of 27 titles since 1996, and picking the best record won 12, so even the top pick loses about half the time. Coaching, rest days for stars and future trades aren't counted. Data comes from ESPN.`;
const introView = () => {
  const F = D.bracket.final, left = P && allGames().filter(m => !finalOf(m.g)), next = left?.filter(m => espnDay(m.g) === espnDay(left[0].g)), close = next && [...next].sort((a, b) => Math.abs(a.g.prob - .5) - Math.abs(b.g.prob - .5))[0];
  const step = (h, p) => `<li><b>${h}</b><p>${p}</p></li>`;
  $('team').innerHTML = `<header class="in intro"><h1 tabindex="-1" id="tname">The NBA season, predicted every morning</h1><p class="blurb">Sixteen Wins plays out the rest of the season ${D.runs.toLocaleString('en-US')} times each day and counts what happens. It picks every game, projects every record and predicts the champion. The name is what a title takes: four rounds, four wins in each.</p></header>
<section class="in"><h2>${F.final ? 'How it ended' : 'Today'}</h2><p class="soft">Updated ${day(D.updated).toLocaleDateString('en-US', {weekday: 'long', month: 'long', day: 'numeric'})}.</p><div class="two now"><a href="#playoffs"><small>${F.final ? 'Champion' : 'Title pick'}</small><b>${esc(nm(F.pick))} ${F.final ? 'beat' : 'over'} the ${esc(nm(loser(F)))} in ${F.final ? F.won[0] + F.won[1] : F.length}</b><span>${F.final ? 'See the final bracket' : `They win it all ${pct(D.teams[F.pick].title)} of the time. See the bracket`}</span></a>${next?.length ? `<a href="#schedule"><small>${esc(dayName(espnDay(next[0].g)))}</small><b>${next.length} game${next.length > 1 ? 's' : ''} to pick</b><span>The closest is ${esc(title(close))}. See them all</span></a>` : ''}</div></section>
<section class="in"><h2>What's here</h2>${TABS.map(([k, l, about]) => `<a class="row pair" href="#${k}"><span><b>${l}</b><small>${about}</small></span><span aria-hidden="true">\u2192</span></a>`).join('')}</section>
<section class="in"><h2>How it works</h2><ol class="steps">${step('Rate every team', 'Each team gets a rating from its point margins, adjusted for the opponent, home court, rest and who was playing. Recent games count more.')}${step('Take out injured players', 'Each player is worth a number of points, from his box scores. Injured players are left out until the date ESPN expects them back.')}${step('Play out the season', 'Every remaining game, the play-in and every best-of-seven series, thousands of times, with some luck in each game and some doubt about each rating.')}${step('Count the results', 'If a team wins the title in 3 of every 10 simulated seasons, its title odds are 30%.')}</ol></section>
<section class="in"><h2>How to read it</h2><div class="two"><div><h3>A percentage is not a promise</h3><p>A team at 70% should still lose 3 times in 10. The title favorite loses more often than not, because so much can happen first.</p><h3>Predicted and real scores</h3><p>Outlined numbers are predictions. Solid ones are real. Gold marks the pick or the winner.</p></div><div><h3>Early picks</h3><p>Games more than a week away are marked as early. Injuries and trades will change them, and only the last pick before tip-off is graded.</p><h3>When it updates</h3><p>Picks and odds change once a day, before 8 AM Central. Live scores load during games but don't change the odds until morning.</p></div></div></section>
<section class="in"><h2>How good is it?</h2><p>On 5,701 past games it picked 65% of winners. Betting lines got 67%, and always taking the team with the better record got 63%. It doesn't predict trades, coaching or stars taking a night off. <a href="#report">See the report card</a>.</p>${fold('method', 'The full method', 'Ratings, injuries, seeding and testing', `<p class="soft">${METHOD}</p>`, 3)}</section>`;
};

// The whole schedule by month, or one team's. A month's rows are only built once it's opened.
let whose = '';
const listRow = m => {
  const {g} = m, end = finalOf(g), r = grade(m), w = g.prob >= .5 ? m.home : m.away, d = short(usDate(g));
  return `<a class="row pair" href="#game-${esc(g.id)}"><span>${titled(m)}<small>${d}${end ? r ? `, ${r.right ? 'called it' : 'missed'}` : '' : `${g.tbd ? '' : ', ' + new Date(g.date).toLocaleTimeString('en-US', {hour: 'numeric', minute: '2-digit'})}${far(espnDay(g)) ? ', early pick' : ''}`}</small></span>${end ? `<b>${end[1]}\u2013${end[0]}<small>final</small></b>` : `<b>${esc(nm(w))} ${chance(Math.max(g.prob, 1 - g.prob))}<small>predicted ${g.pred[1]}\u2013${g.pred[0]}</small></b>`}</a>`;
};
const fullList = () => {
  const all = allGames().filter(m => !whose || m.home === whose || m.away === whose), month = m => espnDay(m.g).slice(0, 6), months = [...new Set(all.map(month))], box = $('fulllist');
  box.innerHTML = months.map(k => { const ms = all.filter(m => month(m) === k), left = ms.filter(m => !finalOf(m.g)).length; return fold('month-' + k, dayName(k + '01', {month: 'long', year: 'numeric'}), left === ms.length ? `${left} games to come` : left ? `${ms.length - left} played, ${left} to come` : `${ms.length} played`, '<div class="two"></div>', 3); }).join('');
  const fill = f => { const b = f.querySelector('.two'); if (f.open && !b.childElementCount) b.innerHTML = all.filter(m => 'month-' + month(m) === f.dataset.fold).map(listRow).join(''); };
  box.querySelectorAll('.fold').forEach(f => { fill(f); f.addEventListener('toggle', () => fill(f)); });
};

// Every day of the season, one at a time: picks for what's left, results and grades for what's done. Days are ESPN's US dates.
const dayName = (k, f) => new Date(`${dash(k)}T12:00`).toLocaleDateString('en-US', f || {weekday: 'long', month: 'long', day: 'numeric'});
const dash = k => `${k.slice(0, 4)}-${k.slice(4, 6)}-${k.slice(6)}`;
const gamesView = key => {
  const all = allGames(), days = [...new Set(all.map(m => espnDay(m.g)))], open = all.find(m => !m.g.score), now = open ? espnDay(open.g) : days.at(-1), at = days.includes(key) ? key : now, i = days.indexOf(at);
  const go = d => `#schedule${d === now ? '' : '-' + d}`, mineFirst = m => myTeam() === m.home || myTeam() === m.away ? 0 : 1, list = all.filter(m => espnDay(m.g) === at).sort((a, b) => mineFirst(a) - mineFirst(b));
  const left = list.filter(m => !finalOf(m.g) && !kicked(m.g)), edge = m => Math.abs(m.g.prob - .5), by = [...left].sort((a, b) => edge(a) - edge(b)), sure = by.at(-1), graded = list.map(grade).filter(Boolean), right = graded.filter(r => r.right).length;
  const away = Math.round((day(dash(at)) - day(D.date)) / (24 * HOUR)), said = left.length > 1 ? ` The closest call is ${esc(title(by[0]))}. The safest pick is the ${esc(nm(sure.g.prob >= .5 ? sure.home : sure.away))}, at ${pct(Math.max(sure.g.prob, 1 - sure.g.prob))}.` : '';
  const note = left.length ? `${far(at) ? `These are early picks, ${away} days out. They change as teams play and players get hurt or return, until the last one is saved before tip-off.` : 'Outlined scores are predictions.'}${said}` : graded.length ? `The model went ${right}\u2013${graded.length - right}.` : at < now ? `Played before the model started saving picks, on ${short(firstPick())}.` : '';
  const from = Math.max(0, Math.min(at >= now && i < days.indexOf(now) + 7 ? days.indexOf(now) : i - 3, days.length - 7)), strip = days.slice(from, from + 7), step = (d, label, arrow) => d ? `<a href="${go(d)}" aria-label="${label}, ${dayName(d)}">${arrow}</a>` : '<span></span>';
  $('team').innerHTML = `<header class="in"><h1 tabindex="-1" id="tname">${dayName(at)}</h1><p class="soft">${note}</p><nav class="weeks days" aria-label="Days">${step(days[i - 1], 'Previous day', '\u2190')}${strip.map(d => `<a href="${go(d)}"${d === at ? ' aria-current="page"' : ''}>${dayName(d, {weekday: 'short', day: 'numeric'})}</a>`).join('')}${step(days[i + 1], 'Next day', '\u2192')}</nav><div class="tools"><label for="onday">Pick a day</label><input type="date" id="onday" min="${dash(days[0])}" max="${dash(days.at(-1))}" value="${dash(at)}"><button type="button" id="goday">Go</button>${at === now ? '' : '<a href="#schedule">Back to the next games</a>'}<span class="soft" id="noday" role="status"></span></div></header><section class="in"><div class="cards">${list.map(gameCard).join('')}</div></section><section class="in"><div class="ask"><div><h2>Full schedule</h2><p class="soft">Open a month for every game in it.</p></div><select id="whose" aria-label="Show one team"><option value="">All teams</option>${Object.keys(D.teams).sort((a, b) => nm(a) < nm(b) ? -1 : 1).map(t => `<option value="${esc(t)}"${t === whose ? ' selected' : ''}>${esc(nm(t))}</option>`).join('')}</select></div><div id="fulllist"></div></section>`;
  fullList(); $('whose').addEventListener('change', e => { whose = e.target.value; fullList(); });
  const jump = () => { const v = $('onday').value.replaceAll('-', ''); if (!v || v === at) return; if (days.includes(v)) location.hash = go(v); else $('noday').textContent = 'No games that day.'; };
  $('goday').addEventListener('click', jump); $('onday').addEventListener('keydown', e => { if (e.key === 'Enter') jump(); });
};
// More than a week away.
const far = k => day(dash(k)) - day(D.date) > 7.5 * 24 * HOUR;
const firstPick = () => Object.values(Q || {}).reduce((a, s) => s.made < a ? s.made : a, D.updated);

// Where the regular season is heading: each team's projected record, from every simulated season.
const projected = t => { const x = D.teams[t]; return `${x.wins}\u2013${x.games - x.wins}`; };
const projectedView = () => {
  const T = D.teams, table = c => `<table class="stand proj"><thead><tr><th scope="col">Team</th><th scope="col">Now</th><th scope="col">Projected</th><th scope="col">Likely wins</th><th scope="col">Top seed</th><th scope="col">Top six</th><th scope="col">Make playoffs</th></tr></thead><tbody>${Object.keys(T).filter(t => T[t].conf === c).sort((a, b) => T[b].order - T[a].order).map((t, i) => { const x = T[t]; return `<tr data-t="${esc(t)}"${t === myTeam() ? ' class="me"' : ''}><th scope="row"><div><i class="rank">${i + 1}</i>${logo(t)}<span><a href="${link(t)}">${esc(x.name)}</a></span></div></th><td>${esc(x.record)}</td><td><b>${projected(t)}</b></td><td>${x.range[0] === x.range[1] ? x.range[0] : `${x.range[0]} to ${x.range[1]}`}</td><td>${pct(x.top)}</td><td>${pct(x.six)}</td><td>${pct(x.playoffs)}</td></tr>`; }).join('')}</tbody></table>`;
  $('team').innerHTML = `<header class="in"><h1 tabindex="-1" id="tname">Projected final records</h1><p class="soft">${D.seasonOver ? 'The regular season is over, so these are the final records.' : `The average finish over ${D.runs.toLocaleString('en-US')} simulated seasons. Teams land inside the likely range about 8 times in 10.`}</p>${tableNav('PROJECTED')}</header>${['East', 'West'].map(c => `<section class="in"><h2>${c}</h2>${table(c)}</section>`).join('')}`;
};

// A one-time test on past seasons, run without injury news. Its results only change if the model does.
const TESTED = h => fold('tested', 'How we tested', 'Against six other ways to pick', `<p class="soft">Share of winners picked, on the same 5,701 games from 2019 to 2023.</p>${[['Betting lines', 66.9], ['ESPN\'s own prediction', 65.5], ['Sixteen Wins', 65.0], ['Elo ratings, FiveThirtyEight\'s method', 63.9], ['Team with the better point margin', 63.8], ['Team with the better record', 63.2], ['Home team every time', 56.3]].map(([l, v]) => `<div class="row${/^Six/.test(l) ? ' good' : ''}"><span>${esc(l)}</span><b>${v.toFixed(1)}%</b><span></span><div class="track"><i style="width:${(v - 50) * 5}%"></i></div></div>`).join('')}<p class="soft note">Bars start at 50%, a coin flip. The model ran without injury news, while betting lines reflect what was known before tip-off. Some playoff settings were fitted on seasons in this test. Gaps of a point or so may be chance.</p><p class="soft note">For the title, the model's late-December favorite won 13 of the 27 seasons tested since 1996. Picking the team with the best record that day won 12, so the two are about even.</p>`, h);
// The report card's letter, from average points a pick. A coin flipper gets 75, and betting lines averaged 79.0 on the 5,701 test games.
const GRADES = [['A', 81, '81 or more'], ['B', 79, '79 to 80.9'], ['C', 77, '77 to 78.9'], ['D', 75, '75 to 76.9'], ['F', -Infinity, 'Under 75']];
const letterOf = pts => GRADES.find(([, from]) => pts >= from)[0];

const reportView = () => {
  const done = allGames().map(m => ({...m, r: grade(m)})).filter(m => m.r).reverse(), rec = ms => { const n = ms.filter(m => m.r.right).length; return `${n}\u2013${ms.length - n}`; }, avg = (ms, f) => ms.reduce((s, m) => s + f(m), 0) / ms.length;
  const told = 'Every pick is saved before tip-off and never changed after.', past = 'On 5,701 test games from 2019 to 2023, the model picked 65% of winners. Betting lines got 67%. Picking the team with the better record got 63%.';
  const pts = done.length ? Math.round(avg(done, m => m.r.points) * 10) / 10 : null, letter = pts === null ? '' : letterOf(pts);
  const head = p => `<header class="in"><div class="graded"><h1 tabindex="-1" id="tname">Model report card</h1>${letter && `<span class="grade g${letter}" role="img" aria-label="Grade: ${letter}">${letter}</span>`}</div><p class="soft">${p}</p></header>`;
  if (!done.length) { const wait = allGames().filter(m => !finalOf(m.g) && Q?.[m.g.id]), next = wait.filter(m => espnDay(m.g) === espnDay(wait[0].g)); $('team').innerHTML = head(`${told} ${past}`) + `<section class="in"><h2>No results yet</h2><p>${next.length ? 'Grades appear once these games end.' : Q ? 'Grades appear once each game ends.' : 'The saved picks couldn\'t load. Try reloading the page.'}</p><div class="cards">${next.map(gameCard).join('')}</div></section><section class="in">${TESTED()}</section>`; return; }
  const homeWon = m => { const [h, a] = finalOf(m.g); return h > a; }, lines = done.filter(m => m.r.s.line);
  const hit = done.filter(m => m.r.right).length / done.length, best = [...done].sort((a, b) => a.r.miss - b.r.miss)[0], shock = done.filter(m => !m.r.right).sort((a, b) => b.r.fav - a.r.fav)[0], final = m => { const e = finalOf(m.g); return `${nm(m.away)} ${e[1]}, ${nm(m.home)} ${e[0]}`; };
  const week = m => { const d = new Date(usDate(m.g).slice(0, 10) + 'T12:00Z'); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10); }, weeks = [...new Set(done.map(week))];
  const days = [...new Set(done.map(m => espnDay(m.g)))], block = k => { const ms = done.filter(m => espnDay(m.g) === k); return `<h3>${dayName(k)}</h3><p class="soft">${rec(ms)}, off by ${avg(ms, m => m.r.miss).toFixed(1)} points a team.</p><div class="cards">${ms.map(gameCard).join('')}</div>`; };
  const bands = [[.5, .6], [.6, .7], [.7, .8], [.8, 1.01]].map(([a, b]) => [a, b, done.filter(m => m.r.fav >= a && m.r.fav < b)]).filter(x => x[2].length);
  $('team').innerHTML = head(`${told}${done.length < 50 ? ` With only ${done.length} game${done.length > 1 ? 's' : ''} so far, this can swing a lot.` : ''}`)
    + `<section class="in"><div class="odds">${[[rec(done), 'Picks, right and wrong'], [pct(hit), 'Winners picked'], [avg(done, m => m.r.miss).toFixed(1), 'Points off per team'], [done.length, 'Games graded']].map(([v, l]) => `<div><span class="big">${v}</span><span>${l}</span></div>`).join('')}</div>${lines.length ? `<p class="soft note">On the ${lines.length} game${lines.length > 1 ? 's' : ''} saved with a betting line, the betting favorite won ${lines.filter(m => (m.r.s.line > 0) === homeWon(m)).length} and the model's pick won ${lines.filter(m => m.r.right).length}.</p>` : ''}<p class="soft note">${past}</p>${fold('grade', 'How the grade works', `${pts.toFixed(1)} points a pick`, `<ul class="scale">${GRADES.map(([l, , range]) => `<li${l === letter ? ' class="mine" aria-current="true"' : ''}><span class="grade g${l}">${l}</span><small>${range}</small></li>`).join('')}</ul><p class="soft">Each pick earns up to 100 points for being right and for how sure it was. A 70% pick earns 91 if it wins and 51 if it loses. Guessing 50% every time earns 75, so anything lower is an F. On past seasons, betting lines averaged 79, which is a B. The grade changes as each game ends.</p>`, 3)}${TESTED(3)}</section>`
    + (done.length < 5 ? '' : `<section class="in"><h2>Best and worst</h2><div class="two"><div><h3>Closest score</h3><p>${esc(final(best))}. The model said ${best.r.s.pred[1]}\u2013${best.r.s.pred[0]}. <a href="#game-${esc(best.g.id)}">See the recap</a></p></div><div><h3>Biggest upset</h3><p>${shock ? `${esc(final(shock))}. The model gave the losers ${an(shock.r.fav)} chance. <a href="#game-${esc(shock.g.id)}">See the recap</a>` : 'None yet. Every pick has been right.'}</p></div></div></section>`)
    + (done.length < 30 ? '' : `<section class="in"><h2>Do the odds hold up?</h2><p class="soft">When the model says 70%, that team should win about 7 times in 10.</p>${bands.map(([a, b, ms]) => `<div class="row pair"><span>Favorites at ${Math.round(a * 100)}% ${b > 1 ? 'or more' : `to ${Math.round(b * 100)}%`}<small>${ms.length} games</small></span><b>won ${pct(ms.filter(m => m.r.right).length / ms.length)}</b></div>`).join('')}</section>`)
    + (weeks.length < 2 ? '' : `<section class="in"><h2>Week by week</h2>${weeks.map(k => { const ms = done.filter(m => week(m) === k), n = ms.filter(m => m.r.right).length; return `<div class="row"><span>Week of ${short(k)}<small>${ms.length} game${ms.length > 1 ? 's' : ''}, off by ${avg(ms, m => m.r.miss).toFixed(1)} points a team</small></span><b>${rec(ms)}</b><span>${pct(n / ms.length)}</span><div class="track"><i style="width:${n / ms.length * 100}%"></i></div></div>`; }).join('')}</section>`)
    + `<section class="in"><h2>Day by day</h2>${days.slice(0, 2).map(block).join('')}${days.length > 2 ? fold('older', 'Earlier days', String(Math.min(days.length - 2, 12)), days.slice(2, 14).map(block).join('') + '<p class="note"><a href="#schedule">Find any other day on the games screen</a></p>', 3) : ''}</section>`;
};
const gameView = m => { if (!m.g.score) tapeView(m); else if (G[m.g.id]) recapView(m, G[m.g.id]); else $('team').innerHTML = `<section class="in"><h1 tabindex="-1" id="tname">${esc(title(m))}</h1><p class="blurb">The final score was ${m.g.score[1]}\u2013${m.g.score[0]}. The full recap couldn't load. Try reloading the page.</p></section>`; };

// Standings: one conference in the NBA's seeding order with its divisions tucked under it, or all 30 teams by record.
const DIVS = {East: ['Atlantic', 'Central', 'Southeast'], West: ['Northwest', 'Pacific', 'Southwest']}, isTable = k => ['EAST', 'WEST', 'STANDINGS', 'PROJECTED'].includes(k), tableName = k => k === 'PROJECTED' ? 'Projected final records' : k === 'STANDINGS' ? 'NBA standings' : (k === 'EAST' ? 'East' : 'West') + ' standings';
const tableNav = key => `<nav class="weeks" aria-label="Standings">${[['STANDINGS', 'All teams'], ['EAST', 'East'], ['WEST', 'West'], ['PROJECTED', 'Projected finish']].map(([k, l]) => `<a href="${link(k)}"${k === key ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav>`;
const standingsView = key => {
  const T = D.teams, whole = key === 'STANDINGS', c = key === 'EAST' ? 'East' : 'West', wl = t => T[t].record.split('-').map(Number), rate = t => { const [w, l] = wl(t); return w / (w + l || 1); };
  const list = Object.keys(T).filter(t => whole || T[t].conf === c).sort((a, b) => whole ? rate(b) - rate(a) || T[b].diff - T[a].diff : T[a].seed - T[b].seed), played = t => P.teams[t].schedule.filter(g => g.type === 'reg' && !g.cup && g.score);
  const run = t => { const all = played(t).map(({score: [a, b]}) => a > b ? 'W' : 'L').reverse(), n = all.findIndex(r => r !== all[0]); return all.length ? all[0] + (n < 0 ? all.length : n) : 'n/a'; };
  const ten = t => { const l = played(t).slice(-10), n = l.filter(g => g.score[0] > g.score[1]).length; return `${n}-${l.length - n}`; };
  // Places gained or lost since yesterday's standings, in the list being shown.
  const moved = (t, place) => { const n = T[t].was ? T[t].was[whole ? 0 : 1] - place : 0; return `<i class="moved${n ? n > 0 ? ' rose' : ' fell' : ''}">${n ? `<svg viewBox="0 0 10 10" aria-hidden="true"><path d="${n > 0 ? 'M5 1l4.5 8h-9z' : 'M5 9L.5 1h9z'}"/></svg><span class="hide">${n > 0 ? 'Up' : 'Down'} </span>${Math.abs(n)}` : ''}</i>`; };
  const table = (teams, inDiv) => { const [W, L] = wl(teams[0]), back = t => { const [w, l] = wl(t), n = (W - w + l - L) / 2; return n > 0 ? n : n < 0 ? '+' + -n : '\u2013'; }; return `<table class="stand"><thead><tr><th scope="col">Team</th><th scope="col">Record</th><th scope="col">Games back</th><th scope="col">Point diff.</th><th scope="col">Last 10</th><th scope="col">Streak</th><th scope="col">Make playoffs</th></tr></thead><tbody>${teams.map((t, i) => { const x = T[t];
    return `${!inDiv && !whole && (i === 6 || i === 10) ? `<tr class="cut"><td colspan="7">${i === 6 ? 'Play-in' : 'Outside the play-in'}</td></tr>` : ''}<tr data-t="${esc(t)}"${t === myTeam() ? ' class="me"' : ''}><td><div><span class="spot"><i class="rank">${whole ? i + 1 : x.seed}</i>${moved(t, whole ? i + 1 : x.seed)}</span>${logo(t)}<span><a href="${link(t)}">${esc(x.name)}</a><small>${inDiv ? `#${x.seed} in the ${c}` : `${whole ? `${x.conf} #${x.seed}` : x.div}${isOut(t) ? ', eliminated' : ''}`}</small></span></div></td><td>${esc(x.record)}</td><td>${back(t)}</td><td>${fmt(x.diff, '+1')}</td><td>${ten(t)}</td><td>${run(t)}</td><td>${pct(x.playoffs)}</td></tr>`; }).join('')}</tbody></table>`; };
  $('team').innerHTML = `<header class="in"><h1 tabindex="-1" id="tname">${tableName(key)}</h1><p class="soft">${whole ? 'All 30 teams by record, then point difference per game.' : 'In playoff order. The top six get in, and seeds 7 to 10 go to the play-in.'} Updated each morning. Arrows show places gained or lost since the day before.</p>${tableNav(key)}</header><section class="in">${table(list)}</section>${whole ? '' : `<section class="in">${fold(c + '-divisions', 'By division', DIVS[c].join(', '), DIVS[c].map(d => `<h3>${d}</h3>${table(list.filter(t => T[t].div === d), true)}`).join(''))}</section>`}`;
};

// Advanced stats: every team, or every regular player. Any column sorts. Filters stay as they were when you come back.
let R;
// What each advanced stat means, in plain words. Shown on hover, on keyboard focus and on a tap.
const EXPLAIN = {
  'team-net': 'How many more points a team scores than it gives up per 100 possessions. The best single number for how a team has played. Above +5 is usually a contender.',
  'team-rating': 'The model\'s own view of a team at full health: how many points better than an average team it is, after adjusting for opponents, home court, rest and who played.',
  'team-pace': 'How many times a game each team gets the ball. A high number means fast games. It says nothing about good or bad.',
  'team-off': 'Points scored per 100 possessions. Better than points per game, because a fast team gets more chances to score.',
  'team-def': 'Points allowed per 100 possessions. Lower is better.',
  'team-efg': 'Shooting percentage with a made three counted as one and a half baskets, because it is worth more than a two.',
  'team-oefg': 'The same shooting measure for the teams they play against. Lower means better defense.',
  'team-tp': 'The share of three-point shots that go in.',
  'team-otp': 'The share of opponents\' threes that go in. Lower is better, though luck plays a big part.',
  'team-tpr': 'How much of a team\'s shooting comes from three. A style choice, not good or bad.',
  'team-ftr': 'Free throws made for every 100 shots taken. High means a team gets to the line and makes them count.',
  'team-oftr': 'Free throws opponents make for every 100 shots they take. Lower means a team defends without fouling.',
  'team-tovr': 'The share of possessions that end by losing the ball before a shot. Lower is better.',
  'team-otovr': 'How often opponents lose the ball before a shot. Higher means a more disruptive defense.',
  'team-orb': 'The share of a team\'s own missed shots that it gets back. Each one is another chance to score.',
  'team-drb': 'The share of opponents\' misses a team collects. Higher means fewer second chances for them.',
  'team-otpr': 'How much of opponents\' shooting comes from three. It shows which shots a defense gives up, not how good it is.',
  'team-oastr': 'The share of opponents\' baskets that came straight from a pass. Low means a defense makes them score on their own.',
  'team-astr': 'The share of made baskets that came straight from a pass. High means a team that moves the ball.',
  'player-worth': 'How many points a game the model thinks a team loses without him. It comes from box scores and minutes, so it misses most defense and spacing.',
  'player-pm': 'How much his team outscores opponents by for every 36 minutes he plays. His teammates affect it a lot.',
  'player-min': 'Minutes played per game. A game is 48 minutes.',
  'player-pts': 'Points scored per game.',
  'player-ts': 'How efficiently he scores, with twos, threes and free throws all counted. Around 58% is typical, and 65% is excellent.',
  'player-usg': 'The share of his team\'s plays that end with him while he is on the floor, by a shot, free throws or a turnover. An even split would be 20%.',
  'player-tp': 'The share of his threes that go in. Blank if he has tried fewer than 30.',
  'player-tpr': 'How many of his shots are threes. A style, not good or bad.',
  'player-ftr': 'Free throws tried for every 100 shots. High means he draws a lot of fouls.',
  'player-astr': 'The share of his teammates\' baskets he set up with a pass while on the floor.',
  'player-ast36': 'Assists for every 36 minutes, about a starter\'s night, so starters and bench players compare fairly.',
  'player-tovr': 'The share of his plays that end in a turnover. Lower is better.',
  'player-rebr': 'The share of all missed shots, by both teams, that he grabs while on the floor. An even split would be 10%.',
  'player-reb36': 'Rebounds for every 36 minutes, about a starter\'s night.',
  'player-stocks': 'Steals plus blocks for every 36 minutes. A rough sign of an active defender.'
};
// The one tooltip on the page. Call it with nothing to put it away.
let tipped = 0;
const tip = el => {
  const box = $('tip'), key = el?.dataset.tip, k = key?.split('-')[1]; document.querySelectorAll('[aria-describedby=tip]').forEach(e => e.removeAttribute('aria-describedby'));
  if (!EXPLAIN[key]) { box.hidden = true; return; }
  const team = key.startsWith('team'), col = (team ? P.advanced : R.cols).find(c => c[0] === k), v = (team ? Object.keys(D.teams).map(t => P.teams[t].stats[k][0]) : R.rows.map(r => r[k])).filter(x => x != null), mean = v.reduce((a, b) => a + b, 0) / v.length;
  box.innerHTML = `<b>${esc(col[1])}</b><p>${esc(EXPLAIN[key])}</p>${/net|rating/.test(k) ? '' : `<p class="soft">${team ? 'League average' : 'Average here'}: ${fmt(mean, col[3])}</p>`}`;
  box.hidden = false; tipped = Date.now(); el.setAttribute('aria-describedby', 'tip');
  const r = el.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight, below = r.bottom + 8 + h < innerHeight;
  box.style.left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, innerWidth - w - 8)) + 'px'; box.style.top = Math.max(8, below ? r.bottom + 8 : r.top - h - 8) + 'px';
};
// A cell in the big table explains its column.
const tipFor = e => { const el = e.target.closest?.('[data-tip]'); if (el) return el; const td = e.target.closest?.('.adv tbody td'); return td ? td.closest('table').querySelectorAll('[data-col]')[td.cellIndex - 1] : null; };
let held = null;
$('team').addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const el = tipFor(e); if (el !== held) { held = el; tip(el); } });
$('team').addEventListener('pointerleave', () => { held = null; tip(); });
$('team').addEventListener('focusin', e => tip(e.target.closest('[data-tip]')));
$('team').addEventListener('focusout', () => tip());
document.addEventListener('click', e => { const el = e.target.closest('[data-tip]'); if (el && el.isConnected) tip(el); else if (!e.target.closest('[data-col]')) tip(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') tip(); });
addEventListener('scroll', () => { if (!$('tip').hidden && Date.now() - tipped > 250) tip(); }, {passive: true, capture: true});
const sorts = {teams: ['net', -1], players: ['worth', -1]}, sift = {q: '', team: '', pos: '', age: ''}, POS = {G: 'Guards', F: 'Forwards', C: 'Centers'};
const plainName = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const statsView = who => {
  const T = D.teams, team = who !== 'players', [key, dir] = sorts[who], me = myTeam();
  const cols = team ? P.advanced.map(c => [...c.slice(0, 5), c[5] ? -1 : 1]) : (R?.cols || []).map(c => [...c, c[0] === 'tovr' ? 1 : -1]);
  const val = (r, k) => team ? P.teams[r].stats[k][0] : r[k], all = team ? Object.keys(T) : R?.rows || [], open = opened.has('all-players'), some = !team && Object.values(sift).some(Boolean);
  let list = all.filter(r => team || ((!sift.team || r.team === sift.team) && (!sift.pos || r.pos.includes(sift.pos)) && (!sift.age || r.age <= +sift.age) && plainName(r.name).includes(plainName(sift.q)))).sort((a, b) => { const x = val(a, key), y = val(b, key); return x == null || y == null ? (x == null) - (y == null) : (x - y) * dir; }); const total = list.length;
  if (!team && !some && !open) list = list.slice(0, 50);
  const about = cols.find(c => c[0] === key), groups = cols.reduce((g, c) => { g.at(-1)?.[0] === c[4] ? g.at(-1)[1]++ : g.push([c[4], 1]); return g; }, []), starts = new Set(cols.filter((c, i) => i && c[4] !== cols[i - 1][4]).map(c => c[0])), cell = c => [c[0] === key && 'on', starts.has(c[0]) && 'first'].filter(Boolean).join(' ');
  const pickOne = (id, name, any, opts) => `<select data-sift="${id}" id="sift-${id}" aria-label="${name}"><option value="">${any}</option>${opts.map(([v, l]) => `<option value="${esc(v)}"${sift[id] === v ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  const initial = n => { const cut = n.indexOf(' '); return cut < 0 ? n : `${n[0]}. ${n.slice(cut + 1)}`; };
  $('team').innerHTML = `<header class="in"><h1 tabindex="-1" id="tname">Advanced stats</h1><p class="soft">${team ? 'Every team, per 100 possessions where it matters, so fast and slow teams compare fairly.' : 'Players who average 15 minutes and have played at least 30% of their team\'s games.'} Worked out from box scores each morning.</p><nav class="weeks" aria-label="Advanced stats">${[['stats', 'Teams', team], ['stats-players', 'Players', !team]].map(([h, l, on]) => `<a href="#${h}"${on ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav></header>
<section class="in">${!team && !R ? '<p>Player stats couldn\'t load. Try reloading the page.</p>' : `${team ? '' : `<div class="tools"><input type="search" id="sift-q" placeholder="Find a player" aria-label="Find a player" value="${esc(sift.q)}">${pickOne('team', 'Team', 'All teams', Object.keys(T).sort((a, b) => nm(a) < nm(b) ? -1 : 1).map(t => [t, nm(t)]))}${pickOne('pos', 'Position', 'All positions', Object.entries(POS))}${pickOne('age', 'Age', 'All ages', [['21', '21 and under'], ['23', '23 and under'], ['25', '25 and under']])}</div>`}<p class="soft note" id="about">${team ? '' : `${total} player${total === 1 ? '' : 's'}. `}Sorted by ${esc(about[1].toLowerCase())}${about[2] ? `: ${esc(about[2].charAt(0).toLowerCase() + about[2].slice(1))}` : ''}.</p>
<div class="wide tall" tabindex="0" role="region" aria-label="Advanced stats table"><table class="stand adv"><thead><tr class="groups"><td></td>${groups.map(([g, n], i) => `<th scope="colgroup" colspan="${n}"${i ? ' class="first"' : ''}>${esc(g)}</th>`).join('')}</tr><tr><th scope="col">${team ? 'Team' : 'Player'}</th>${cols.map(c => `<th scope="col"${starts.has(c[0]) ? ' class="first"' : ''}${c[0] === key ? ` aria-sort="${dir > 0 ? 'ascending' : 'descending'}"` : ''}><button type="button" data-col="${c[0]}" data-dir="${c[5]}" data-tip="${team ? 'team' : 'player'}-${c[0]}">${esc(c[1])}${SORT_ICON}</button></th>`).join('')}</tr></thead><tbody>${list.map((r, i) => { const t = team ? r : r.team; return `<tr data-t="${esc(t)}"${t === me ? ' class="me"' : ''}><th scope="row"><div>${logo(t)}<span><a href="${link(t)}"${team ? '' : ` aria-label="${esc(r.name)}, ${esc(nm(t))}"`}>${esc(team ? nm(t) : initial(r.name))}</a><small>${team ? `#${i + 1}, ${esc(T[t].record)}` : `${esc(r.pos)}${r.age ? `, ${r.age}` : ''}, ${r.games} games`}</small></span></div></th>${cols.map(c => { const v = val(r, c[0]); return `<td class="${cell(c)}">${v == null ? '\u2013' : fmt(v, c[3])}${team ? `<small>${nth(P.teams[r].stats[c[0]][1])}</small>` : ''}</td>`; }).join('')}</tr>`; }).join('')}</tbody></table></div>${!list.length ? '<p>No players match. Try clearing a filter.</p>' : ''}${list.length < total ? `<button type="button" class="plain" id="allplayers">Show all ${total} players</button>` : ''}`}</section>`;
  const again = sel => { const w = $('team').querySelector('.wide'), x = w?.scrollLeft || 0; statsView(who); $('team').classList.add('still'); const n = $('team').querySelector('.wide'); if (n) n.scrollLeft = x; const f = $('team').querySelector(sel); f?.focus({preventScroll: true}); return f; };
  $('team').querySelectorAll('[data-col]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.col; sorts[who] = [k, k === key ? -dir : +b.dataset.dir]; again(`[data-col="${k}"]`); $('say').textContent = $('about').textContent; }));
  $('team').querySelectorAll('[data-sift]').forEach(s => s.addEventListener('change', () => { sift[s.dataset.sift] = s.value; again('#' + s.id); $('say').textContent = $('about').textContent.split('. ')[0]; }));
  $('sift-q')?.addEventListener('input', e => { const at = e.target.selectionStart; sift.q = e.target.value; again('#sift-q')?.setSelectionRange(at, at); $('say').textContent = $('about').textContent.split('. ')[0]; });
  $('allplayers')?.addEventListener('click', () => { opened.add('all-players'); again('#tname'); });
};
const SORT_ICON = '<svg class="sort" viewBox="0 0 10 16" aria-hidden="true"><path d="M5 0l4.5 6h-9z"/><path d="M5 16l4.5-6h-9z"/></svg>';

// Goes back to the team or round this screen was opened from.
const addBack = from => isTab(shown) || $('team').insertAdjacentHTML('afterbegin', `<div class="in top"><a class="back" href="${from ? '#' + from.toLowerCase() : '#playoffs'}"><span aria-hidden="true">\u2190</span>${from ? esc(find(from).name) : 'Playoffs'}</a></div>`);
const find = h => {
  if (h === 'HOME') return {name: 'Home', view: introView};
  if (h === 'PLAYOFFS') return {name: 'Playoffs'};
  if (!P) return null;
  if (h === 'SCHEDULE' || h.startsWith('SCHEDULE-')) return {name: 'Schedule', view: () => gamesView(h.slice(9))};
  if (isTable(h)) return {name: tableName(h), view: () => h === 'PROJECTED' ? projectedView() : standingsView(h)};
  if (h === 'STATS' || h === 'STATS-PLAYERS') return {name: 'Advanced stats', view: () => statsView(h === 'STATS' ? 'teams' : 'players')};
  if (h === 'REPORT') return {name: 'Report card', view: reportView};
  if (h.startsWith('GAME-')) { const game = findGame(h.slice(5)); return game && {game}; }
  if (h.startsWith('ROUND-')) { const [, c, k] = h.split('-'), conf = c === 'EAST' ? 'East' : 'West', r = k?.toLowerCase(); return ROUND[r] ? {name: `${conf} ${ROUND[r].toLowerCase()}`, view: () => roundView(conf, r)} : null; }
  if (h.startsWith('SERIES-')) { const k = h.slice(7), m = seriesOf(k); return m && {name: `${nm(m.hi)} against ${nm(m.lo)}`, view: () => seriesView(k)}; }
  return D.teams[h] && P.teams[h] ? {team: h, name: nm(h), view: () => teamView(h)} : null;
};
const scrolls = {}, isTab = k => /^(HOME|PLAYOFFS|SCHEDULE|STATS|REPORT)/.test(k) || isTable(k), depth = k => !k || k === 'HOME' ? 0 : isTab(k) || k.startsWith('ROUND') ? .5 : k.startsWith('GAME-') ? 2 : 1;
const NAME = 'Sixteen Wins';
let from = '';
const show = async () => {
  const h = (location.hash.slice(1) || 'home').toUpperCase().replace(/^BRACKET$/, 'PLAYOFFS').replace(/^GAMES/, 'SCHEDULE'), at = find(h) || find('HOME'), match = at.game, t = at.name === 'Home' ? 'HOME' : h, main = t === 'PLAYOFFS';
  if (t === shown) return;
  const was = shown; scrolls[was] = scrollY;
  if (was === 'PLAYOFFS') opener = document.activeElement?.closest('#home a, #home select');
  shown = t;
  if (match?.g.score) { if (!G[match.g.id]) Object.assign(G, await get(`games/${espnDay(match.g)}.json`).catch(e => console.error(e))); if (t !== shown) return; }
  if (t === 'STATS-PLAYERS') { R = await (R || get('players.json').catch(e => console.error(e))); if (t !== shown) return; }
  const el = document.querySelector('[data-go="1"]'), up = depth(t) < depth(was);
  if (depth(t) > depth(was)) from = was; else if (depth(t) < 1 || (from && depth(from) >= depth(t))) from = '';
  const swap = () => {
    if (el) el.style.viewTransitionName = '';
    if (t !== shown) return;
    $('team').classList.remove('still');
    if (match) gameView(match); else if (!main) at.view();
    if (!main && !at.team) addBack(from); else if (at.team && from) { const b = $('team').querySelector('.back'); b.href = '#' + from.toLowerCase(); b.lastChild.data = find(from).name; }
    $('team').dataset.t = t; $('team').hidden = main; $('home').hidden = !main;
    $('links').querySelectorAll('a').forEach(a => t.toLowerCase().startsWith(a.hash.slice(1)) || (a.hash === '#standings' && isTable(t)) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    document.title = t === 'HOME' ? `${NAME}: the NBA season, predicted daily` : `${match ? title(match) : at.name}, ${NAME}`; tip();
    scrollTo(0, up ? scrolls[t] || 0 : 0);
    if (main) { nights(); reveal($('home')); if (depth(was) <= .5) $('pick').focus({preventScroll: true}); else opener?.focus({preventScroll: true}); }
    else { if ($('hero')) $('hero').style.viewTransitionName = el ? 'team' : ''; $('tname')?.focus({preventScroll: true}); }
    if (el) delete el.dataset.go;
    if (!main) reveal($('team'));
  };
  if (!document.startViewTransition || calm.matches) return swap();
  if (el) el.style.viewTransitionName = 'team';
  const v = document.startViewTransition(swap); [v.ready, v.finished].forEach(p => p.catch(() => {}));
};
// Sort the odds table. A column starts with its biggest numbers (names start at A); clicking again flips it.
const sortBy = th => {
  const key = th.firstElementChild.dataset.sort, now = th.getAttribute('aria-sort'), up = now ? now === 'descending' : key === 'name';
  document.querySelectorAll('#odds [aria-sort]').forEach(e => e.removeAttribute('aria-sort'));
  th.setAttribute('aria-sort', up ? 'ascending' : 'descending');
  const rows = [...$('rows').children], seen = r => r.offsetParent, from = new Map(rows.filter(seen).map(r => [r, r.getBoundingClientRect().top])), val = r => D.teams[r.dataset.t][key];
  rows.sort((r, s) => {
    const a = val(r), b = val(s);
    if (a == null || b == null) return (a == null) - (b == null); // no number goes last either way
    return (a < b ? -1 : a > b ? 1 : 0) * (up ? 1 : -1) || D.teams[s.dataset.t].title - D.teams[r.dataset.t].title;
  });
  $('rows').append(...rows);
  if (!calm.matches) rows.filter(seen).forEach(r => { const d = from.get(r) - r.getBoundingClientRect().top; if (d) r.animate([{transform: `translateY(${d}px)`}, {transform: 'none'}], {duration: 400, easing: 'cubic-bezier(.2,.8,.2,1)'}); });
};

const wire = () => {
  $('odds').tHead.addEventListener('click', e => { const th = e.target.closest('button')?.parentElement; if (th) sortBy(th); });
  const b = $('bracket'), focus = t => { b.classList.toggle('focus', Boolean(t)); b.querySelectorAll('.tile').forEach(e => e.classList.toggle('me', e.dataset.t === t)); };
  b.addEventListener('pointerover', e => e.pointerType === 'mouse' && focus(e.target.closest('.tile')?.dataset.t));
  b.addEventListener('pointerleave', () => focus());
  b.addEventListener('focusin', e => focus(e.target.matches(':focus-visible') && e.target.closest('.tile')?.dataset.t));
  b.addEventListener('focusout', () => focus());
  b.addEventListener('click', e => { const a = e.target.closest('.tile'); if (a) a.dataset.go = 1; });
  $('team').addEventListener('click', e => {
    const s = e.target.closest('.star'), a = e.target.closest('.games a'), r = e.target.closest('.stand tr[data-t]');
    if (s) { const on = s.getAttribute('aria-pressed') !== 'true'; follow(on ? shown : ''); s.setAttribute('aria-pressed', on); s.textContent = on ? 'Your team' : 'Make this my team'; }
    if (a) a.dataset.go = 1;
    if (r && !e.target.closest('a')) location.hash = link(r.dataset.t);
  });
  $('rows').addEventListener('click', e => { const r = e.target.closest('tr'); if (r && !e.target.closest('a')) location.hash = link(r.dataset.t); });
  choose($('jump'), t => { location.hash = link(t); $('jump').value = ''; });
  const play = e => { const c = e.currentTarget; c.classList.remove('go'); void c.offsetWidth; c.classList.add('go'); };
  $('cup').addEventListener('click', play); $('cup').addEventListener('pointerenter', e => e.pointerType === 'mouse' && play(e));
  $('tomine').addEventListener('click', () => { $('mine').scrollIntoView({behavior: calm.matches ? 'auto' : 'smooth'}); $('minehead')?.focus({preventScroll: true}); });
  $('totoday').addEventListener('click', () => { $('nights').scrollIntoView({behavior: calm.matches ? 'auto' : 'smooth'}); $('nighthead')?.focus({preventScroll: true}); });
  $('tolive').addEventListener('click', async () => {
    if (shown !== 'PLAYOFFS') { location.hash = 'playoffs'; await new Promise(r => setTimeout(r, 400)); }
    $('live').scrollIntoView({behavior: calm.matches ? 'auto' : 'smooth'}); $('livehead').focus({preventScroll: true}); });
  addEventListener('hashchange', show);
};
// Dark or light. Dark is the default, and the choice is remembered in this browser. The page's head applies it before anything shows.
const page = document.documentElement, mode = $('mode');
const label = () => { mode.title = `Switch to ${page.classList.contains('light') ? 'dark' : 'light'} mode`; mode.setAttribute('aria-label', mode.title); };
mode.addEventListener('click', () => {
  const flip = () => { const on = page.classList.toggle('light'); label(); try { on ? localStorage.setItem('nba-mode', 'light') : localStorage.removeItem('nba-mode'); } catch {} };
  if (!document.startViewTransition || calm.matches) return flip();
  const v = document.startViewTransition(flip);
  [v.ready, v.finished].forEach(p => p.catch(() => {}));
});
label();

// Always checks for a newer file, so the page never mixes yesterday's odds with today's.
const get = (f, wait = 30000) => fetch(f, {cache: 'no-cache', signal: AbortSignal.timeout?.(wait)}).then(r => { if (!r.ok) throw Error(f + ' ' + r.status); return r.json(); });
// A tab left open: when someone comes back to it, look for a newer prediction and offer it.
const aged = () => { const old = !D.bracket.final.final && Date.now() - new Date(D.updated) > 30 * HOUR; $('stale').hidden = !old; if (old) $('stale').firstChild.textContent = `This was last updated ${short(D.updated)}, so newer results may be missing.`; };
let looked = Date.now();
const renew = async () => {
  if (document.hidden || !D || !$('fresh').hidden || Date.now() - looked < 15 * 6e4) return;
  looked = Date.now(); aged();
  try { if ((await get('data.json')).updated !== D.updated) $('fresh').hidden = false; } catch (e) { console.error(e); }
};
document.addEventListener('visibilitychange', renew);
setInterval(renew, HOUR);
$('fresh').addEventListener('click', () => location.reload());
// publish.sh stamps the page with a version. When the site itself has changed, reload into the new one, once per version so it can't loop.
const VERSION = document.querySelector('script[src^="app.js?v="]')?.getAttribute('src');
const upgrade = async () => {
  if (document.hidden || !VERSION) return;
  try {
    const now = (await (await fetch('./', {cache: 'no-cache'})).text()).match(/app\.js\?v=\w+/)?.[0];
    if (now && now !== VERSION && sessionStorage.getItem('nba-version') !== now) { sessionStorage.setItem('nba-version', now); location.reload(); }
  } catch (e) { console.error(e); }
};
document.addEventListener('visibilitychange', upgrade);
upgrade();

const saved = get('predictions.json').catch(e => console.error(e)), pages = get('teams.json');
pages.catch(() => {}); // reported below
get('data.json').then(async d => {
  D = d; $('rest').hidden = false; home(); mine(); wire(); if (/^#?(home|playoffs|bracket)?$/i.test(location.hash)) show();
  try { P = await pages; mine(); stories(); } catch (e) { console.error(e); $('bnote').textContent = 'Team screens could not load. Try reloading the page.'; }
  Q = await saved; nights();
  if (shown === 'HOME' && P) { introView(); $('team').classList.add('still'); }
  show();
  if (P) poll();
}).catch(e => { console.error(e); if (!D) $('team').innerHTML = '<p class="in" style="padding-top:28px">Today\'s prediction couldn\'t load. Try reloading the page.</p>'; });
}
