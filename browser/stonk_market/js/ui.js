const $ = id => document.getElementById(id);
const SAVE_KEY = 'stonk-market-save-300';
let G = null;
const view = { sector: null, sort: 'cap', dir: -1, search: '', mineOnly: false, open: null, side: 'buy' };

// ---------- words and numbers
const money = (v, d = 2) => (v < 0 ? '−$' : '$') + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const signed = v => (v < 0 ? '−' : '+') + money(Math.abs(v), 0);
const pct = (v, d = 1) => Math.abs(v * 100).toFixed(d) + '%';
const growthText = g => { const n = Math.round(g * 100); return `${n < 0 ? '−' : n ? '+' : ''}${Math.abs(n)}%`; };
const dir = v => Math.abs(v) < .0005 ? '' : v > 0 ? 'up' : 'down';
const move = (v, d = 1) => `<span class="${dir(v)}">${{ up: '▲ ', down: '▼ ' }[dir(v)] || ''}${pct(v, d)}</span>`;
const dayName = d => DAY_NAMES[(d - 1) % 5];
const dayTitle = d => d === 0 ? 'Opening eve' : `Week ${Math.ceil(d / 5)}, ${dayName(d)}`;
const dueText = d => { const n = d - G.m.day; return n === 1 ? 'Tomorrow' : `${dayName(d)}, in ${n} days`; };
const moodWord = v => v < 25 ? 'Gloomy' : v < 42 ? 'Worried' : v < 60 ? 'Okay' : v < 78 ? 'Cheerful' : 'Giddy';
const FUND = { id: FUND_ID, ticker: 'S300', name: 'Stonk 300 Index Fund', emoji: '🧺', about: 'A little slice of all 300 companies at once. Bigger companies take up a bigger share.' };
const stock = id => id === FUND_ID ? FUND : G.world.companies[id];
const peOf = id => id === FUND_ID || G.m.eps[id] <= 0 ? null : G.m.price[id] / G.m.eps[id];
const sectorPE = s => { const a = G.world.companies.filter(c => c.sector === s).map(c => peOf(c.id)).filter(Boolean).sort((x, y) => x - y); return a.length % 2 ? a[a.length >> 1] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2; };
const over = () => G.m.day >= G.world.days;

// ---------- game state. The save is just the seed and your orders; everything else is replayed.
function newGame(seed, days) {
  const world = makeWorld(seed, days), m = makeMarket(world, seed ^ 0x5bd1e995), you = makeWallet(), dart = makeWallet();
  world.darts.forEach((id, k) => applyOrder(dart, m.price, { id, side: 'buy', frac: 1 / (10 - k) }));
  G = { seed, world, m, you, dart, orders: [], news: [], reasons: [], week: null,
    prices: world.companies.map((c, i) => [...world.past[i], c.price0]).concat([[...world.pastIndex.map(v => v / 10), 100]]),
    lines: { you: [START_CASH], dart: [START_CASH], fund: [START_CASH] } };
}
function advance() {
  const { m } = G;
  let { news, reasons } = stepMarket(m, true);
  const split = creditDay(G.you, m); creditDay(G.dart, m);
  if (!G.week || m.day % 5 === 1) G.week = { market: 0, brain: 0, dice: 0, total: 0 };
  for (const k in G.week) G.week[k] += split[k];
  // Several companies report every day. Show yours and the three biggest jumps.
  const loud = news.filter(n => n.tag === 'earnings').sort((a, b) => size(b) - size(a)).slice(0, 3);
  news = news.filter(n => n.tag !== 'earnings' || G.you.shares[n.company] || loud.includes(n));
  news.sort((a, b) => weight(b) - weight(a));
  if (m.day % 5 === 0 && G.you.shares.some(Boolean)) news.unshift({ tag: 'week', split: { ...G.week }, day: m.day });
  G.news.unshift({ day: m.day, items: news, index: m.indexRet });
  G.reasons = reasons;
  m.price.forEach((p, i) => G.prices[i].push(p));
  G.lines.you.push(walletValue(G.you, m.price)); G.lines.dart.push(walletValue(G.dart, m.price)); G.lines.fund.push(m.index * START_CASH / 1000);
}
const size = n => Math.abs(n.move ?? Math.max(...n.hits.map(h => Math.abs(h.move))));
const weight = n => (n.company != null && G.you.shares[n.company] ? 10 : 0) + ({ disaster: 5, market: 4 }[n.tag] || 0) + (n.clue?.kind === 'market' ? 4 : 0) + size(n);
function order(o) { applyOrder(G.you, G.m.price, o); G.orders.push(o); save(); }
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, seed: G.seed, days: G.world.days, day: G.m.day, orders: G.orders })); } catch { /* private mode: play without saving */ } }
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s?.v !== 1) return false;
    newGame(s.seed, s.days);
    const place = () => s.orders.filter(o => o.day === G.m.day).forEach(o => { applyOrder(G.you, G.m.price, o); G.orders.push(o); });
    place();
    while (G.m.day < s.day) { advance(); place(); }
    return true;
  } catch { G = null; return false; }
}

// ---------- drawing
function draw(from) {
  const { m, world } = G, worth = walletValue(G.you, m.price);
  $('dayName').textContent = dayTitle(m.day);
  $('dayCount').textContent = m.day ? `Day ${m.day} of ${world.days}` : `${world.days} days to play`;
  $('dayBar').style.width = m.day / world.days * 100 + '%';
  countUp($('worth'), from ?? worth, worth);
  $('next').textContent = over() ? 'See results' : m.day ? 'Next day' : 'Open market';
  $('week').hidden = over();
  $('week').textContent = m.day % 5 === 0 ? 'Skip a week' : 'Skip to Friday';
  $('indexNow').innerHTML = `${m.index.toFixed(0)} ${m.day ? move(m.indexRet) : ''}`;
  $('moodWord').textContent = moodWord(m.mood);
  $('moodDot').style.left = m.mood + '%';
  drawTabs(); drawClues(); drawNews(); drawSectors(); drawTable(); drawMine();
}
function countUp(el, a, b) {
  cancelAnimationFrame(el.raf);
  clearTimeout(el.done);
  if (Math.abs(a - b) < .005 || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = money(b); return; }
  const t0 = performance.now();
  const tick = t => { const k = Math.min(1, Math.max(0, t - t0) / 600); el.textContent = money(a + (b - a) * (1 - (1 - k) ** 3)); if (k < 1) el.raf = requestAnimationFrame(tick); };
  tick(t0);
  el.done = setTimeout(() => { cancelAnimationFrame(el.raf); el.textContent = money(b); }, 700);
}
function drawTabs() { document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-current', b.dataset.tab === document.body.dataset.tab)); }

const linkCo = id => { const c = stock(id); return `<button class="link" data-stock="${id}">${c.emoji} ${c.ticker}</button>`; };
const linkSec = (s, mv) => `<button class="link" data-sector="${s}">${SECTORS[s].emoji} ${SECTORS[s].name}${mv != null ? ' ' + move(mv) : ''}</button>`;
const targetLink = c => c.kind === 'sector' ? linkSec(c.sector) : c.kind === 'company' ? linkCo(c.company) : '';
const ownsAny = c => c.kind === 'company' ? G.you.shares[c.company] > 0 : c.kind === 'sector' && G.world.companies.some(x => x.sector === c.sector && G.you.shares[x.id]);

function drawClues() {
  const { m, world } = G;
  const open = world.clues.filter(c => c.day <= m.day && c.due > m.day).sort((a, b) => a.due - b.due);
  const reports = world.companies.filter(c => G.you.shares[c.id] && c.reportDay > m.day && c.reportDay <= Math.min(world.days, m.day + 5)).sort((a, b) => a.reportDay - b.reportDay);
  $('clues').innerHTML = open.map(c => `<article class="item ${ownsAny(c) ? 'owned' : ''}">
      <div class="tag"><span>${c.rumor ? '🤫 Rumor' : '🔎 Clue'}</span><span>${dueText(c.due)}</span></div>
      <h3>${c.text}</h3>
      <p>From ${c.source}. ${SOURCES[c.q].label}.</p>
      ${c.kind !== 'market' ? `<div class="links">${targetLink(c)}</div>` : ''}</article>`).join('') +
    reports.map(c => `<article class="item owned"><div class="tag"><span>📅 Earnings report</span><span>${dueText(c.reportDay)}</span></div>
      <h3>${c.name} tells everyone how much it earned</h3><p>You own this one. The price can jump either way.</p><div class="links">${linkCo(c.id)}</div></article>`).join('')
    || `<p class="quiet">${over() ? 'The game is over.' : 'No clues right now.'}</p>`;
}

const TAGS = { good: '🎉 Surprise', bad: '💥 Surprise', scandal: '🚨 Scandal', hype: '🔥 Hype', disaster: '🌪️ Disaster', market: '🌍 Whole market', earnings: '📅 Earnings' };
const NOTES = {
  scandal: 'Nobody outside the company could have seen this coming.',
  hype: 'The business itself has hardly changed. Hype tends to fade.',
};
function resultNote(n) {
  const kind = n.clue.rumor ? 'rumor' : 'clue', src = SOURCES[n.clue.q];
  if (n.right) return n.clue.rumor ? 'The rumor was true this time. Most are not.' : 'The clue was right.';
  return `The ${kind} was wrong. ${src.label.replace('Right about', 'This source is right about')}.`;
}
function newsItem(n) {
  if (n.tag === 'week') return `<article class="item report"><div class="tag"><span>Your week</span></div>
    <h3>${n.split.total >= 0 ? 'You made' : 'You lost'} ${money(Math.abs(n.split.total), 0)}</h3>
    <p>Whole market ${signed(n.split.market)}. Clues and prices ${signed(n.split.brain)}. Dice ${signed(n.split.dice)}.</p></article>`;
  const mine = n.company != null && G.you.shares[n.company];
  const tag = n.tag === 'result' ? (n.clue.rumor ? '🤫 Rumor settled' : n.right ? '🔎 Clue came true' : '🔎 Clue was wrong') : TAGS[n.tag];
  const note = n.tag === 'result' ? resultNote(n) : n.body || NOTES[n.tag] || '';
  const links = n.hits ? n.hits.map(h => linkSec(h.sector, h.move)).join('') : n.company != null ? linkCo(n.company) : n.sector != null ? linkSec(n.sector) : '';
  return `<article class="item ${mine ? 'owned' : ''}"><div class="tag"><span>${tag}</span>${n.move != null ? move(n.move) : ''}</div>
    <h3>${n.head}</h3>${note ? `<p>${note}</p>` : ''}${links ? `<div class="links">${links}</div>` : ''}</article>`;
}
function drawNews() {
  $('news').innerHTML = G.news.slice(0, 6).map(d => `<div class="day-label">${dayTitle(d.day)}</div>` +
    (d.items.map(newsItem).join('') || '<p class="quiet">A quiet day. Prices still wiggled.</p>')).join('')
    || '<p class="quiet">Nothing yet. Buy something, then open the market.</p>';
}

function drawSectors() {
  const { m, world } = G;
  $('sectors').innerHTML = `<button aria-pressed="${view.sector === null}" data-sector="all">All 300</button>` + SECTORS.map((s, i) => {
    let now = 0, was = 0;
    for (const c of world.companies) if (c.sector === i) { const v = c.shares * m.price[c.id]; now += v; was += v / (1 + m.ret[c.id]); }
    return `<button aria-pressed="${view.sector === i}" data-sector="${i}">${s.emoji} ${s.name} ${m.day ? move(now / was - 1) : ''}</button>`;
  }).join('');
}

const PE_HELP = '<button type="button" class="info" data-explain aria-label="What is a P/E ratio?" aria-describedby="explain">?</button>';
const COLS = [
  ['name', 'Company', c => c.name], ['price', 'Price', c => G.m.price[c.id]], ['day', 'Today', c => G.m.ret[c.id]],
  ['pe', 'P/E', c => peOf(c.id) ?? Infinity], ['growth', 'Growth', c => G.m.growth[c.id], 'growth'], ['risk', 'Risk', c => c.risk, 'risk-col'], ['cap', 'Size', c => c.shares * G.m.price[c.id], 'size'],
];
const riskBars = r => `<span class="risk" role="img" aria-label="${r} out of 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= r ? 'on' : ''}"></i>`).join('')}</span>`;
const bigMoney = v => v >= 1e9 ? '$' + (v / 1e9).toFixed(v < 1e10 ? 1 : 0) + 'B' : '$' + (v / 1e6).toFixed(0) + 'M';
function drawTable() {
  const { m, world, you } = G, avg = SECTORS.map((_, i) => sectorPE(i));
  $('heads').innerHTML = COLS.map(([k, label, , cls = '']) => `<th class="${cls}" ${view.sort === k ? `aria-sort="${view.dir > 0 ? 'ascending' : 'descending'}"` : ''}><button data-sort="${k}">${label}${view.sort === k ? (view.dir > 0 ? ' ↑' : ' ↓') : ''}</button>${k === 'pe' ? PE_HELP : ''}</th>`).join('') + '<th class="trend">Trend</th>';
  const q = view.search.trim().toLowerCase(), key = COLS.find(c => c[0] === view.sort)[2];
  const list = world.companies.filter(c => (view.sector === null || c.sector === view.sector) && (!view.mineOnly || you.shares[c.id]) &&
    (!q || `${c.name} ${c.ticker} ${c.about}`.toLowerCase().includes(q)))
    .sort((a, b) => { const x = key(a), y = key(b); return (x === y ? 0 : x < y ? -1 : 1) * view.dir || a.id - b.id; });
  const own = id => you.shares[id] ? ` · you own ${money(you.shares[id] * m.price[id], 0)}` : '';
  const name = (c, sub) => `<td><button class="co" data-stock="${c.id}"><span class="logo">${c.emoji}</span><span><b>${c.name}</b><small>${sub}${own(c.id)}</small></span></button></td>`;
  const showFund = view.sector === null && !q && (!view.mineOnly || you.shares[FUND_ID]);
  const fund = !showFund ? '' : `<tr class="fund" data-stock="${FUND_ID}">${name(FUND, 'S300 · all 300 in one')}
    <td>${money(m.price[FUND_ID])}</td><td>${move(m.ret[FUND_ID])}</td><td>–</td><td class="growth">–</td><td class="risk-col">${riskBars(1)}</td><td class="size">–</td><td class="trend">${sparkline(G.prices[FUND_ID].slice(-30))}</td></tr>`;
  $('rows').innerHTML = fund + list.map(c => {
    const pe = peOf(c.id);
    return `<tr data-stock="${c.id}">${name(c, `${c.ticker} · ${SECTORS[c.sector].name}`)}
      <td>${money(m.price[c.id])}</td><td>${move(m.ret[c.id])}</td>
      <td>${pe ? pe.toFixed(0) : 'None'}<small>${pe ? `usual ${avg[c.sector].toFixed(0)}` : 'no profit'}</small></td>
      <td class="growth">${growthText(m.growth[c.id])}</td><td class="risk-col">${riskBars(c.risk)}</td>
      <td class="size">${bigMoney(c.shares * m.price[c.id])}</td><td class="trend">${sparkline(G.prices[c.id].slice(-30))}</td></tr>`;
  }).join('');
  $('empty').hidden = list.length > 0 || showFund;
}

function drawRace(box) {
  const L = G.lines;
  lineChart(box, { series: [{ name: 'Dart Hamster', color: 'var(--dart)', data: L.dart }, { name: 'Index fund', color: 'var(--fund)', data: L.fund }, { name: 'You', color: 'var(--you)', data: L.you }],
    span: G.world.days + 1, fmt: (v, axis) => axis ? '$' + (v / 1000).toFixed(1) + 'k' : money(v, 0), xName: dayTitle, label: 'Line chart comparing you, the index fund and the Dart Hamster. The current values are listed below it.' });
}
function drawMine() {
  const { m, you, lines } = G, worth = walletValue(you, m.price);
  if ($('race').clientWidth) drawRace($('race'));
  $('raceKey').innerHTML = [['You', 'you'], ['Index fund', 'fund'], ['Dart Hamster 🐹', 'dart']]
    .map(([n, k]) => [n, k, k === 'you' ? worth : lines[k].at(-1)]).sort((a, b) => b[2] - a[2])
    .map(([n, k, v]) => `<div><i style="background:var(--${k})"></i>${n}<strong>${money(v, 0)}</strong></div>`).join('') +
    `<p class="fine" style="margin:4px 0 0">The Dart Hamster threw 10 darts at the stock list on day one and has not looked since. Can you beat it?</p>`;
  const ids = [...you.shares.keys()].filter(i => you.shares[i]).sort((a, b) => you.shares[b] * m.price[b] - you.shares[a] * m.price[a]);
  $('holdings').innerHTML = `<div class="hold"><span class="logo">💵</span><span><b>Cash</b><small>Safe, never grows</small></span><span><b>${money(you.cash)}</b><small>${pct(you.cash / worth, 0)} of your money</small></span></div>` +
    ids.map(i => { const c = stock(i), v = you.shares[i] * m.price[i], g = v - you.cost[i];
      return `<button class="hold" data-stock="${i}"><span class="logo">${c.emoji}</span><span><b>${c.name}</b><small>${pct(v / worth, 0)} of your money</small></span><span><b>${money(v)}</b><small class="${dir(g / you.cost[i])}">${signed(g)} so far</small></span></button>`; }).join('');
}

// ---------- company page
function compare(v, avg, more, less, same, tol) { return v > avg + tol ? more : v < avg - tol ? less : same; }
function facts(c) {
  const { m, world } = G, s = SECTORS[c.sector], pe = peOf(c.id), avg = sectorPE(c.sector);
  const peers = world.companies.filter(x => x.sector === c.sector && !x.loss), mean = f => peers.reduce((t, x) => t + f(x), 0) / peers.length;
  const g = m.growth[c.id], gAvg = mean(x => m.growth[x.id]), mg = c.margin, mAvg = mean(x => x.margin);
  const rows = [];
  if (pe) {
    const cheap = pe < avg * .92, dear = pe > avg * 1.08, weak = g < gAvg - .03 || c.debt === 3, strong = g > gAvg + .03;
    rows.push(['P/E ratio', `${pe.toFixed(1)} <span class="quiet">(${s.name} usual: ${avg.toFixed(1)})</span>`,
      `You pay ${money(pe)} for each $1 the company earns in a year. ` + (cheap ? (weak ? 'Cheaper than its neighbors. Is it a bargain, or cheap for a reason? Check growth and debt.' : 'Cheaper than its neighbors.') : dear ? (strong ? 'Pricier than its neighbors, but it is growing faster too.' : 'Pricier than its neighbors. Is it worth the extra?') : 'About the same as its neighbors.')]);
  } else rows.push(['P/E ratio', 'None', 'There is no P/E because the company loses money. Buyers are betting on its future.']);
  rows.push(['Growth', `${growthText(g)} a year`, compare(g, gAvg, 'Sales are growing faster than most in its industry.', g < -.005 ? 'Sales are shrinking.' : 'Sales are growing slower than most in its industry.', 'Normal for its industry.', .025)]);
  rows.push(['Profit margin', `${mg < 0 ? '−' : ''}${pct(mg, 0)}`, mg < 0 ? `It loses ${Math.round(-mg * 100)}¢ on every $1 it sells.` : `It keeps ${Math.round(mg * 100)}¢ of every $1 it sells. ` + compare(mg, mAvg, 'Better than most neighbors.', 'Less than most neighbors.', 'Normal for its industry.', .02)]);
  rows.push(['Debt', ['None', 'Low', 'Medium', 'High'][c.debt], ['Nothing to pay back.', 'Easy to pay back.', 'Fine in good times.', 'Loan payments eat into profits, which hurts in bad times.'][c.debt]]);
  rows.push(['Risk', riskBars(c.risk), ['', 'Usually moves in small steps.', 'Fairly calm.', 'Some bumps.', 'Big swings, both ways.', 'Wild. Can double or crash.'][c.risk]]);
  const wait = c.reportDay - m.day;
  if (wait > 0 && c.reportDay <= world.days) rows.push(['Next earnings', dueText(c.reportDay), 'The company tells everyone how much it earned. Expect a jump, up or down.']);
  return rows;
}
function openStock(id, side) {
  view.open = id;
  view.side = side || 'buy';
  drawStock();
  if (!$('stock').open) $('stock').showModal();
  $('stock').scrollTop = 0;
  drawPrice();
}
function drawStock(note = '') {
  const id = view.open, c = stock(id), { m, you, world } = G, own = you.shares[id] * m.price[id], isFund = id === FUND_ID;
  const clues = isFund ? [] : world.clues.filter(k => k.day <= m.day && k.due > m.day && (k.company === id || k.sector === c.sector));
  if (view.side === 'sell' && !own) view.side = 'buy';
  const buying = view.side === 'buy';
  const rows = isFund ? [['What it is', 'A basket of all 300 companies', 'One company\'s bad day hardly matters. You will not beat the market, because you own the market.'],
    ['Risk', riskBars(1), 'Lower than most single stocks, but it still falls when the whole market falls.']] : facts(c);
  $('stock').innerHTML = `<div class="pad">
    <div class="stock-head"><span class="logo">${c.emoji}</span><div><h1>${c.name}</h1><p>${c.ticker}${isFund ? '' : ` · ${SECTORS[c.sector].name} · worth ${bigMoney(c.shares * m.price[id])}`}</p><p>${c.about}</p></div>
      <button class="x" data-close aria-label="Close">×</button></div>
    <div class="stock-grid"><div class="stack">
      <div><span class="big">${money(m.price[id])}</span> ${m.day ? move(m.ret[id]) + ' today' : ''}</div>
      <p class="why quiet">${m.day ? `Why? ${G.reasons[id].text}.` : 'The market has not opened yet.'}</p>
      <div id="priceChart"></div>
      ${clues.length ? `<div class="more" style="margin-top:14px">${clues.map(k => `<article class="item" style="background:var(--wash)"><div class="tag"><span>${k.rumor ? '🤫 Rumor' : '🔎 Clue'}</span><span>${dueText(k.due)}</span></div><h3>${k.text}</h3><p>From ${k.source}. ${SOURCES[k.q].label}.</p></article>`).join('')}</div>` : ''}
      <dl class="facts more" style="margin-top:14px">${rows.map(([t, v, d]) => `<div><dt>${t}${t === 'P/E ratio' ? ' ' + PE_HELP : ''}</dt><dd>${v}<small>${d}</small></dd></div>`).join('')}</dl>
    </div>
    <form class="trade" novalidate>
      ${over() ? '<p style="margin:0">The game is over, so trading is closed.</p>' : `
      <div class="seg"><button type="button" data-side="buy" aria-pressed="${buying}">Buy</button><button type="button" data-side="sell" aria-pressed="${!buying}" ${own ? '' : 'disabled'}>Sell</button></div>
      <label for="amt">How much?</label>
      <div class="amount">$<input id="amt" inputmode="decimal" autocomplete="off" placeholder="0" aria-describedby="preview"></div>
      <div class="quick">${[.1, .25, .5, 1].map(f => `<button type="button" data-frac="${f}">${f === 1 ? 'All' : f * 100 + '%'}</button>`).join('')}</div>
      <button class="primary" type="submit">${buying ? 'Buy' : 'Sell'}</button>
      <p id="preview" role="status"></p>`}
      <p>Cash: ${money(you.cash)}<br>You own: ${money(own)}</p>
      ${note ? `<p class="note" role="status">${note}</p>` : ''}
    </form></div></div>`;
}
function drawPrice() {
  const id = view.open;
  lineChart($('priceChart'), { series: [{ name: stock(id).ticker, color: 'var(--you)', data: G.prices[id] }], mark: PAST_DAYS, height: 180,
    fmt: v => money(v, v < 100 ? 2 : 0), xName: i => i < PAST_DAYS ? `${PAST_DAYS - i} days before you started` : dayTitle(i - PAST_DAYS), label: `Price history of ${stock(id).name}` });
}
const limit = () => view.side === 'buy' ? G.you.cash : G.you.shares[view.open] * G.m.price[view.open];
function readAmount() {
  const raw = $('amt').value.replace(/[$,\s]/g, ''), v = Number(raw), max = limit();
  if (!raw) return { error: 'Type an amount first.' };
  if (!(v > 0) || !isFinite(v)) return { error: 'That needs to be a number above zero.' };
  if (v < 1 && max >= 1) return { error: 'The smallest trade is $1.' };
  if (v > max + .006) return { error: view.side === 'buy' ? `You only have ${money(max)} in cash.` : `You only own ${money(max)} of this.` };
  return { v, frac: v >= max - .01 ? 1 : v / max };
}
function preview(showErrors) {
  const a = readAmount(), p = $('preview');
  p.textContent = a.error ? (showErrors || $('amt').value ? a.error : '') : `That is ${(a.v / G.m.price[view.open]).toFixed(2)} shares, or ${pct(a.v / walletValue(G.you, G.m.price), 0)} of your money.`;
  return a;
}
function trade() {
  const a = preview(true);
  if (a.error) { $('amt').focus(); return; }
  const id = view.open, c = stock(id), side = view.side, profit = side === 'sell' ? limit() * a.frac - G.you.cost[id] * a.frac : 0;
  order({ day: G.m.day, id, side, frac: a.frac });
  const share = G.you.shares[id] * G.m.price[id] / walletValue(G.you, G.m.price);
  let note = side === 'buy' ? `Bought ${money(a.v)} of ${c.name}.` : `Sold ${money(a.v)}. ${Math.abs(profit) < .5 ? 'You broke even.' : `That's a ${profit > 0 ? 'profit' : 'loss'} of ${money(Math.abs(profit), 0)}.`}`;
  if (side === 'buy' && share > .35 && id !== FUND_ID) note += ` Careful: ${pct(share, 0)} of your money is now in one company. One bad headline could hurt.`;
  drawStock(note); drawPrice(); draw();
  ($('stock').querySelector('[data-close]')).focus({ preventScroll: true });
}

// ---------- welcome, help, results
function show(html) { $('modal').innerHTML = html; if (!$('modal').open) $('modal').showModal(); $('modal').scrollTop = 0; }
const startButtons = `<div class="actions"><button class="primary" data-start="20">Play 4 weeks</button><button class="plain" data-start="60">Play 12 weeks</button></div>`;
function welcome() {
  show(`<div class="hero"><h1>You have $10,000 and 300 silly companies.</h1><p>Pick some to invest in. Each business day the news comes out and prices move. Finish with more than the index fund and the Dart Hamster.</p></div>
    <div class="pad"><div class="lessons">
      <div><h3>🧠 Use your brain</h3><p>Compare P/E ratios, growth and debt. Follow clues, and check how often each source is right.</p></div>
      <div><h3>🎲 Respect the dice</h3><p>Scandals, storms and random wiggles hit good picks too. Nobody can see them coming.</p></div></div>
      <p>At the end, you will find out how much was you and how much was luck.</p>${startButtons}
      <p class="fine" style="margin-top:16px">All pretend. No real money, and every company is made up.</p></div>`);
}
function help() {
  const card = (h, p) => `<section style="margin-bottom:18px"><h3>${h}</h3><p>${p}</p></section>`;
  show(`<div class="pad"><div class="stock-head" style="margin-bottom:18px"><h1>How to play</h1><button class="x" data-close aria-label="Close">×</button></div>
    ${card('The basics', 'Tap a company to read about it, then buy as many dollars of it as you like. Press Next day to see what happens. You buy and sell at the prices you see now, before the next day\'s news.')}
    ${card('P/E ratio', 'The price of a share divided by the yearly profit behind it. At a P/E of 20, you pay $20 for each $1 of yearly profit. Lower is cheaper, but only compare companies in the same industry. A company can also be cheap because it is in trouble.')}
    ${card('Clues and rumors', 'Clues tell you what might happen, and when. A good source is right about 3 times in 4, so it is still wrong sometimes. When everyone expects good news and it does not come, the price drops hard.')}
    ${card('Do not put all your eggs in one basket', 'With ten companies, one scandal is a bruise. With one company, it is a disaster. The index fund spreads your money over all 300.')}
    ${card('Shopper mood', 'When people feel cheerful they spend on fashion, trips and games. When they feel gloomy they still buy food and medicine.')}
    ${card('Is the real stock market like this?', 'Partly. Real prices also follow profits, news, mood and luck. But this game is easier: in real life millions of people read the same news, so bargains and clues get used up fast. Even most professionals fail to beat a simple index fund over many years. Real investors also think in years, not weeks.')}
    <div class="actions"><button class="primary" data-close>Back to the game</button>${G ? '<button class="plain" data-again>Start a new game</button>' : ''}</div></div>`);
}
function results() {
  const { you, orders, world, m, lines } = G, end = walletValue(you, m.price), gain = end / START_CASH - 1;
  const traded = orders.length > 0, L = { fund: lines.fund.at(-1), dart: lines.dart.at(-1) };
  const beat = [end > L.fund && 'the index fund', end > L.dart && 'the Dart Hamster'].filter(Boolean);
  const race = beat.length ? `You beat ${beat.join(' and ')}.` : 'The index fund and the Dart Hamster both beat you.';
  let title, story = '', dice = '';
  if (!traded) {
    title = 'You kept it all in cash';
    story = '<section><p>No risk, no reward. Your money was safe, but it never had a chance to grow. Try again and put some of it to work.</p></section>';
  } else {
    const R = replayUniverses(world, orders, 400), avg = a => a.reduce((x, y) => x + y, 0) / a.length;
    const edge = avg(R.you) - avg(R.index), rank = R.you.filter(v => v < gain).length / R.you.length;
    const bar = world.days === 20 ? .005 : .01, onlyFund = orders.every(o => o.id === FUND_ID);
    const skill = onlyFund || Math.abs(edge) < bar ? 0 : edge > 0 ? 1 : -1, luck = rank > .6 ? 1 : rank < .4 ? -1 : 0;
    title = { '1,1': 'Smart and lucky', '1,0': 'Smart picks', '1,-1': 'Smart, but unlucky', '0,1': 'The dice liked you', '0,0': 'Right down the middle', '0,-1': 'The dice were mean', '-1,1': 'You got lucky', '-1,0': 'Room to improve', '-1,-1': 'A tough game' }[`${skill},${luck}`];
    const same = luck === 1 ? `This game went better than ${Math.round(rank * 100)}% of the replays, so luck was on your side.` : luck === -1 ? `${Math.round((1 - rank) * 100)}% of the replays went better than this, so luck was against you.` : 'This game landed near the middle of the replays, so your luck was about average.';
    const choice = onlyFund ? 'You bought the whole market, which is what many real investors do.' : skill > 0 ? `On average your choices beat the index fund by ${pct(edge)}, so they were good ones even if a single game can go wrong.` : skill < 0 ? `On average your choices did ${pct(edge)} worse than the index fund. ${luck > 0 ? 'Winning does not always mean you chose well.' : you.cash > end * .15 ? 'Part of that is the cash you left sitting out.' : 'Compare P/E and growth, and be picky about rumors.'}` : 'On average your choices did about as well as the index fund.';
    dice = `<section><h3>What if the dice rolled differently?</h3><p>We replayed your exact trades 400 times, with the same companies and clues but different luck. You made money in ${Math.round(R.you.filter(v => v > 0).length / 4)}% of them.</p>
      <div id="histo"></div><p style="margin-top:12px">${same} ${choice}</p></section>`;
    const S = you.split, top = Math.max(...Object.values(S).map(Math.abs), 1);
    const row = (name, sub, v) => `<div>${name}<small>${sub}</small></div><div class="track"><i style="${v < 0 ? 'right' : 'left'}:50%;width:${Math.abs(v) / top * 50}%;border-radius:${v < 0 ? '4px 0 0 4px' : '0 4px 4px 0'}"></i></div><b>${signed(v)}</b>`;
    story = `<section><h3>Where your ${gain >= 0 ? 'gain' : 'loss'} came from</h3><div class="split">
      ${row('🌍 The market', 'Everyone rose or fell', S.market)}${row('🧠 Brain', 'Fair prices, good clues', S.brain)}${row('🎲 Dice', 'Surprises and wiggles', S.dice)}</div>
      <p class="fine">Brain counts what a careful reader could expect from prices and clues. It goes negative if you overpay or chase hype.</p></section>`;
    requestAnimationFrame(() => histogram($('histo'), { values: R.you, actual: gain, label: `Bar chart of 400 replayed results. This game: ${pct(gain)} ${gain < 0 ? 'loss' : 'gain'}.` }));
  }
  show(`<div class="hero"><h1>${title}</h1><p>You finished with <strong>${money(end, 0)}</strong>, ${gain < 0 ? 'down' : 'up'} ${pct(gain)}. ${race}</p></div>
    <div class="pad">${dice}${story}
    <section><h3>Final standings</h3><div class="key">${[['You', 'you', end], ['Index fund', 'fund', L.fund], ['Dart Hamster 🐹', 'dart', L.dart]].sort((a, b) => b[2] - a[2]).map(([n, k, v]) => `<div><i style="background:var(--${k})"></i>${n}<strong>${money(v, 0)}</strong></div>`).join('')}</div></section>
    <h3>Play again?</h3>${startButtons}<div class="actions" style="margin-top:8px"><button class="plain" data-close>Look around first</button></div></div>`);
}

// ---------- controls
function play(n) {
  if (over()) return results();
  const before = walletValue(G.you, G.m.price);
  for (let i = 0; i < n && !over(); i++) advance();
  save(); draw(before);
  if (over()) results();
}
$('next').onclick = () => play(1);
$('week').onclick = () => play(5 - G.m.day % 5);
$('help').onclick = help;
$('search').oninput = e => { view.search = e.target.value; drawTable(); };
$('mineOnly').onchange = e => { view.mineOnly = e.target.checked; drawTable(); };
const setTab = t => { document.body.dataset.tab = t; drawTabs(); drawMine(); };

document.addEventListener('click', e => {
  const t = e.target.closest('[data-close],[data-start],[data-again],[data-side],[data-frac],[data-sort],[data-sector],[data-stock],.tabs [data-tab]');
  if (!t) return;
  const d = t.dataset;
  if ('close' in d) t.closest('dialog').close();
  else if (d.start) { newGame((Math.random() * 2 ** 32) >>> 0, +d.start); Object.assign(view, { sector: null, search: '', mineOnly: false }); $('search').value = ''; $('mineOnly').checked = false; save(); $('modal').close(); setTab('market'); draw(); scrollTo(0, 0); }
  else if ('again' in d) welcome();
  else if (d.side) { view.side = d.side; drawStock(); drawPrice(); $('amt').focus(); }
  else if (d.frac) { $('amt').value = (Math.floor(limit() * d.frac * 100) / 100).toFixed(2); preview(true); }
  else if (d.sort) { if (view.sort === d.sort) view.dir *= -1; else { view.sort = d.sort; view.dir = ['name', 'pe'].includes(d.sort) ? 1 : -1; } drawTable(); document.querySelector(`[data-sort=${d.sort}]`).focus(); }
  else if (d.sector) { view.sector = d.sector === 'all' || (+d.sector === view.sector && t.closest('.chips')) ? null : +d.sector; drawSectors(); drawTable(); if (!t.closest('.chips')) setTab('market'); document.querySelector(`.chips [data-sector="${view.sector ?? 'all'}"]`).focus(); }
  else if (d.stock) openStock(+d.stock);
  else if (d.tab) { setTab(d.tab); scrollTo(0, 0); }
});
$('stock').addEventListener('input', e => { if (e.target.id === 'amt') preview(); });
$('stock').addEventListener('submit', e => { e.preventDefault(); if (!over()) trade(); });
document.querySelectorAll('dialog').forEach(el => el.addEventListener('click', e => { if (e.target === el && (el.id === 'stock' || G)) el.close(); }));
$('modal').addEventListener('cancel', e => { if (!G) e.preventDefault(); });
$('modal').addEventListener('close', () => { if (!G) welcome(); });
// P/E explainer: hover or focus with a mouse or keyboard, tap on a phone
const explain = $('explain');
const hideExplain = () => { if (explain.matches(':popover-open')) explain.hidePopover(); };
function showExplain(btn) {
  hideExplain(); explain.showPopover(); // re-showing keeps it above an open dialog
  const b = btn.getBoundingClientRect(), w = explain.offsetWidth, h = explain.offsetHeight;
  explain.style.left = clamp(b.left + b.width / 2 - w / 2, 12, Math.max(12, innerWidth - w - 12)) + 'px';
  explain.style.top = ((btn.closest('dialog') || b.bottom + 8 + h > innerHeight) && b.top - 8 - h > 0 ? b.top - 8 - h : b.bottom + 8) + 'px';
}
document.addEventListener('pointerover', e => {
  if (e.pointerType === 'touch') return;
  const b = e.target.closest('[data-explain]');
  if (b) showExplain(b); else if (!e.target.closest('#explain')) hideExplain();
});
document.addEventListener('focusin', e => { if (e.target.matches('[data-explain]:focus-visible')) showExplain(e.target); else hideExplain(); });
document.addEventListener('click', e => { const b = e.target.closest('[data-explain]'); if (b) showExplain(b); else hideExplain(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && explain.matches(':popover-open')) { e.preventDefault(); hideExplain(); } });
document.addEventListener('scroll', hideExplain, true);

let resizing; addEventListener('resize', () => { clearTimeout(resizing); resizing = setTimeout(() => { if (G) drawMine(); if ($('stock').open) drawPrice(); }, 120); });

if (load()) draw(); else welcome();
