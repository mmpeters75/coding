// Plays many games with simple strategies to check that thinking helps but never guarantees a win.
// Run from the project folder:
// /System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc tests/balance.js
load('js/companies.js'); load('js/events.js'); load('js/engine.js');
const assert = (ok, msg) => { if (!ok) throw new Error('FAIL: ' + msg); };

assert(COMPANIES.length === 300, '300 companies');
assert(new Set(COMPANIES.map(c => c.ticker)).size === 300, 'unique tickers');
assert(new Set(COMPANIES.map(c => c.name)).size === 300, 'unique names');
assert(SECTORS.length === 15 && SECTORS.every((_, i) => COMPANIES.filter(c => c.sector === i).length === 20), '20 per industry');
assert(SECTORS.every(s => SHOCKS_GOOD[s.id] && SHOCKS_BAD[s.id] && SECTOR_CLUES.filter(c => c[0] === s.id).length === 2), 'news for every industry');
assert(DISASTERS.every(d => Object.keys(d[2]).every(k => SECTORS.some(s => s.id === k))), 'disaster industries exist');
assert(COMPANIES.every(c => 'sngvr'.includes(c.style) && c.about && c.size), 'complete rows');

const buyEach = (m, w, ids) => ids.forEach((id, k) => applyOrder(w, m.price, { id, side: 'buy', frac: k === ids.length - 1 ? 1 : 1 / (ids.length - k) }));
const sellAll = (m, w) => m.price.forEach((_, id) => { if (w.shares[id]) applyOrder(w, m.price, { id, side: 'sell', frac: 1 }); });
// "Smart": only uses numbers visible in the game. Cheap for its industry, growing at least normally, modest debt.
const smartPicks = m => {
  const cs = m.world.companies.filter(c => m.eps[c.id] > 0);
  const med = SECTORS.map((_, s) => { const a = cs.filter(c => c.sector === s).map(c => m.price[c.id] / m.eps[c.id]).sort((x, y) => x - y); return a[a.length >> 1]; });
  return cs.filter(c => c.debt <= 2 && m.growth[c.id] >= SECTORS[c.sector].growth - .03)
    .sort((a, b) => m.price[a.id] / m.eps[a.id] / med[a.sector] - m.price[b.id] / m.eps[b.id] / med[b.sector]).slice(0, 10).map(c => c.id);
};
const strategies = {
  'index fund':        (m, w) => { if (m.day === 0) buyEach(m, w, [FUND_ID]); },
  '10 random darts':   (m, w) => { if (m.day === 0) buyEach(m, w, m.world.darts); },
  '1 random stock':    (m, w) => { if (m.day === 0) buyEach(m, w, [m.world.darts[0]]); },
  '10 smart picks':    (m, w) => { if (m.day === 0) buyEach(m, w, smartPicks(m)); },
  'smart, weekly':     (m, w) => { if (m.day % 5 === 0) { sellAll(m, w); buyEach(m, w, smartPicks(m)); } },
  'solid clues only':  (m, w) => { sellAll(m, w); const c = m.world.clues.filter(c => c.day <= m.day && c.due > m.day && c.q === 'solid' && c.up > 0 && c.kind !== 'market')
      .flatMap(c => c.kind === 'company' ? [c.company] : m.world.companies.filter(x => x.sector === c.sector).map(x => x.id)); buyEach(m, w, c.length ? [...new Set(c)] : [FUND_ID]); },
  'chases rumors':     (m, w) => { sellAll(m, w); const c = m.world.clues.filter(c => c.day <= m.day && c.due > m.day && c.rumor).map(c => c.company); buyEach(m, w, c.length ? [...new Set(c)] : [FUND_ID]); },
};
for (const days of (globalThis.arguments?.length ? [+arguments[0]] : [20, 60])) {
  print(`\n${days} days          avg    worst10%  best10%  lost money  beat index | brain  dice(sd)`);
  for (const [name, play] of Object.entries(strategies)) {
    const out = [], N = 300; let beat = 0, brain = 0, dice2 = 0;
    for (let g = 0; g < N; g++) {
      const world = makeWorld(1000 + g, days), m = makeMarket(world, 5000 + g), w = makeWallet();
      while (m.day < days) { play(m, w); stepMarket(m, false); creditDay(w, m); }
      const v = walletValue(w, m.price), r = v / START_CASH - 1;
      assert(isFinite(v) && v > 0, 'finite value');
      assert(Math.abs(w.split.market + w.split.brain + w.split.dice - (v - START_CASH)) < .01, 'split adds up to the gain');
      out.push(r); if (r > m.index / 1000 - 1) beat++; brain += w.split.brain / 100 / N; dice2 += (w.split.dice / 100) ** 2 / N;
    }
    out.sort((a, b) => a - b); const pc = x => (x * 100).toFixed(1).padStart(7) + '%';
    print(name.padEnd(17), pc(out.reduce((a, b) => a + b) / N), pc(out[N * .1 | 0]), pc(out[N * .9 | 0]), pc(out.filter(x => x < 0).length / N), '   ', pc(beat / N), ' | ', brain.toFixed(1), Math.sqrt(dice2).toFixed(1));
  }
}
// How often do clues come true?
const hit = {}; let items = 0, d2 = 0;
for (let g = 0; g < 200; g++) { const m = makeMarket(makeWorld(g, 60), g + 9); while (m.day < 60) { const s = stepMarket(m, true); items += s.news.length; d2++; for (const n of s.news) if (n.tag === 'result') { const h = hit[n.clue.q] ??= [0, 0]; h[0] += n.right; h[1]++; } } }
print('\nclue hit rates', JSON.stringify(Object.fromEntries(Object.entries(hit).map(([k, [a, b]]) => [k, (a / b).toFixed(2)]))), ' news per day', (items / d2).toFixed(1));
const t = Date.now(); replayUniverses(makeWorld(1, 60), [{ day: 0, id: 3, side: 'buy', frac: 1 }], 200); print('200 replays:', Date.now() - t, 'ms');
print('ALL CHECKS PASSED');
