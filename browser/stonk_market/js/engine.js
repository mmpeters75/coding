// Market engine. No DOM in here, so it can be tested on its own.
//
// log(price) = value + gap + hype
//   value: what the business is worth. Wanders randomly and jumps on real news.
//   gap:   how over- or under-priced the stock is. Closes slowly. A player can
//          estimate it from P/E, growth, margin and debt. This is the "brain" part.
//   hype:  excitement or panic with nothing behind it. Fades fast.
//
// Two random streams: the world seed fixes the companies and which clues get
// published; the dice seed decides how things turn out. Keeping the world and
// changing the dice lets us replay a player's trades with different luck.

const START_CASH = 10000;
const GAP_CLOSE = .008, HYPE_FADE = .12;
const RISK_VOL = [0, .006, .009, .013, .019, .028];
// Expected good news is partly in the price already, so a wrong clue hurts more than a right one helps.
const WRONG = { solid: 1.6, okay: 1.2 };
const PAST_DAYS = 40;
const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

function makeRng(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.normal = () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next());
  next.int = n => Math.floor(next() * n);
  next.pick = list => list[next.int(list.length)];
  next.range = (lo, hi) => lo + next() * (hi - lo);
  next.shuffle = list => {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = next.int(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  return next;
}

const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const fill = (text, company) => text.replace('{c}', company ? company.name : '');

function fairPE(sector, growth, margin, debt) {
  return sector.pe * Math.exp(1.6 * (growth - sector.growth) + 1.0 * (margin - sector.margin) - .07 * (debt - 1));
}

function makeWorld(seed, days) {
  const rng = makeRng(seed);
  const styles = {
    s: { growth: -.01, margin: .03, debt: [0, 1, 1], risk: [1, 2] },
    n: { growth: 0, margin: 0, debt: [0, 1, 2], risk: [2, 3] },
    g: { growth: .10, margin: 0, debt: [0, 1, 2], risk: [3, 4] },
    v: { growth: -.09, margin: -.05, debt: [2, 3, 3], risk: [3, 4] },
    r: { growth: .22, margin: -.35, debt: [1, 2, 3], risk: [5] },
  };
  const companies = COMPANIES.map(c => {
    const sector = SECTORS[c.sector], st = styles[c.style];
    const growth = sector.growth + st.growth + rng.normal() * .035;
    const margin = c.style === 'r' ? st.margin + rng.normal() * .08 : Math.max(.015, sector.margin + st.margin + rng.normal() * .025);
    const debt = rng.pick(st.debt), risk = rng.pick(st.risk);
    const loss = c.style === 'r';
    const gap = loss ? 0 : clamp(rng.normal() * .085, -.2, .2);
    const price = Math.exp(rng.range(Math.log(loss ? 4 : 15), Math.log(loss ? 40 : 320)));
    const eps = loss ? -price * rng.range(.03, .12) : price / (fairPE(sector, growth, margin, debt) * Math.exp(gap));
    const cap = [0, 2, 11, 45][c.size] * Math.exp(rng.normal() * .35) * 1e9;
    return { ...c, growth, margin, debt, risk, loss, gap, price0: price, eps0: eps, shares: cap / price,
      beta: sector.beta * rng.range(.85, 1.15), vol: RISK_VOL[risk] * sector.vol };
  });

  rng.shuffle(companies).forEach((c, k) => { c.reportDay = 1 + Math.floor(k * 60 / companies.length); });

  // Clue schedule for the whole game
  const clues = [];
  const deck = list => { let d = []; return () => { if (!d.length) d = rng.shuffle(list); return d.pop(); }; };
  const drawSector = deck(SECTOR_CLUES), drawCompany = deck(COMPANY_CLUES), drawRumor = deck(RUMORS), drawMarket = deck(MARKET_CLUES);
  const busy = new Map(); // sector -> last resolve day, so clues never contradict each other
  const add = (day, clue) => {
    const due = day + 2 + rng.int(4);
    if (due > days) return;
    clues.push({ id: clues.length, day, due, ...clue });
  };
  const addSector = day => {
    const [sid, q, source, text, lean, yes, no] = drawSector();
    const sector = SECTORS.findIndex(s => s.id === sid);
    if ((busy.get(sector) ?? -1) >= day) return;
    busy.set(sector, day + 5);
    add(day, { kind: 'sector', sector, q, source, text, yes, no, up: lean / 100, down: -lean / 100 * WRONG[q] });
  };
  const addCompany = day => {
    const c = rng.pick(companies), [q, source, text, lean, yes, no] = drawCompany();
    add(day, { kind: 'company', company: c.id, q, source, text: fill(text, c), yes: fill(yes, c), no: fill(no, c), up: lean / 100, down: -lean / 100 * WRONG[q] });
  };
  const addRumor = day => {
    const c = rng.pick(companies.filter(c => c.risk >= 3)), [source, text, yes, no] = drawRumor();
    add(day, { kind: 'company', rumor: true, company: c.id, q: 'shaky', source, text: fill(text, c), yes: fill(yes, c), no: fill(no, c), up: .18, down: -.075 });
  };
  addSector(0); addSector(0); addCompany(0); addRumor(0);
  for (let d = 1; d < days; d++) {
    if (rng() < .5) addSector(d);
    if (rng() < .5) addCompany(d);
    if (rng() < .18) addRumor(d);
    if (d % 10 === 5) {
      const [q, source, text, lean, yes, no] = drawMarket();
      add(d, { kind: 'market', q, source, text, yes, no, up: lean / 100, down: -lean / 100 * WRONG[q] });
    }
  }

  // Made-up past prices, so charts have something to show on day one
  const past = companies.map(() => new Float64Array(PAST_DAYS));
  const market = new Float64Array(PAST_DAYS);
  for (let t = PAST_DAYS - 1, m = 0; t >= 0; t--) { m -= .0004 + rng.normal() * .007; market[t] = m; }
  companies.forEach((c, i) => {
    let x = 0;
    for (let t = PAST_DAYS - 1; t >= 0; t--) { x -= rng.normal() * c.vol * 1.1; past[i][t] = c.price0 * Math.exp(x + c.beta * market[t]); }
  });
  const base = companies.reduce((s, c) => s + c.price0 * c.shares, 0);
  const pastIndex = Array.from({ length: PAST_DAYS }, (_, t) => 1000 * companies.reduce((s, c, i) => s + past[i][t] * c.shares, 0) / base);

  const darts = rng.shuffle(companies.map(c => c.id)).slice(0, 10);
  return { seed, days, companies, clues, past, pastIndex, base, darts };
}

function makeMarket(world, diceSeed) {
  const n = world.companies.length;
  const m = {
    world, rng: makeRng(diceSeed), day: 0, mood: 55, index: 1000,
    value: new Float64Array(n), gap: new Float64Array(n), hype: new Float64Array(n),
    eps: new Float64Array(n), growth: new Float64Array(n),
    price: new Float64Array(n + 1), ret: new Float64Array(n + 1),
    partMarket: new Float64Array(n + 1), partBrain: new Float64Array(n + 1),
  };
  world.companies.forEach((c, i) => {
    m.gap[i] = c.gap; m.value[i] = Math.log(c.price0) - c.gap;
    m.eps[i] = c.eps0; m.growth[i] = c.growth; m.price[i] = c.price0;
  });
  m.price[n] = 100;
  return m;
}

// Play one business day. With `story`, also returns the news and per-stock reasons.
function stepMarket(m, story) {
  const { world, rng } = m, cs = world.companies, n = cs.length, day = ++m.day;
  const news = [], reasons = story ? new Array(n + 1).fill(null) : null;
  const jump = new Float64Array(n), dHype = new Float64Array(n), known = new Float64Array(n);
  const secMove = SECTORS.map(() => rng.normal() * .0045);
  const secStory = SECTORS.map(() => null);
  let marketMove = .0011 + rng.normal() * .0070, moodPush = 0, marketStory = null;

  const blame = (i, text, size) => {
    if (reasons && (!reasons[i] || Math.abs(size) > Math.abs(reasons[i].size))) reasons[i] = { text, size };
  };
  const report = item => { if (story) news.push({ day, ...item }); };

  // Clues whose day has come
  for (const clue of world.clues) {
    if (clue.due !== day) continue;
    const p = SOURCES[clue.q].right, right = rng() < p;
    const size = rng.range(.8, 1.2);
    const move = (right ? clue.up : clue.down) * size, expected = p * clue.up + (1 - p) * clue.down;
    const head = right ? clue.yes : clue.no;
    if (clue.kind === 'market') { marketMove += move; marketStory = head; moodPush += move * 250; }
    else if (clue.kind === 'sector') {
      cs.forEach((c, i) => { if (c.sector === clue.sector) { jump[i] += move; known[i] += expected; } });
      secStory[clue.sector] = { head, move };
    } else { jump[clue.company] += move; known[clue.company] += expected; blame(clue.company, head, move); }
    report({ tag: 'result', head, right, clue, move, company: clue.company, sector: clue.sector });
  }
  // Fresh rumors give their target a little fake excitement
  for (const clue of world.clues) if (clue.day === day && clue.rumor) { dHype[clue.company] += .03; blame(clue.company, 'An online rumor got people excited', .03); }

  // Earnings reports
  cs.forEach((c, i) => {
    if ((day - 1) % 60 + 1 !== c.reportDay) return;
    const s = clamp(rng.normal() * (.03 + .011 * c.risk), -.2, .2);
    jump[i] += s;
    if (!c.loss) m.eps[i] *= Math.exp(s);
    m.growth[i] += s * .15;
    const head = Math.abs(s) < .015 ? `${c.name} earnings land right where expected` : s > 0 ? `${c.name} earned more than expected` : `${c.name} earned less than expected`;
    blame(i, head, s);
    report({ tag: 'earnings', head, move: s, company: i });
  });

  // Surprises
  const shock = (c, tag, head, now, lasting) => {
    jump[c.id] += lasting; dHype[c.id] += now - lasting;
    blame(c.id, head, now);
    report({ tag, head, move: now, company: c.id });
  };
  for (let k = 0; k < 3; k++) {
    if (rng() > .5) continue;
    const c = rng.pick(cs), good = rng() < .5, sid = SECTORS[c.sector].id;
    const size = rng.range(.04, .1) * (good ? 1 : -1);
    shock(c, good ? 'good' : 'bad', fill(rng.pick((good ? SHOCKS_GOOD : SHOCKS_BAD)[sid]), c), size, size * .8);
  }
  if (rng() < .18) { const c = rng.pick(cs), s = -rng.range(.12, .28); shock(c, 'scandal', fill(rng.pick(SCANDALS), c), s, s * .8); }
  if (rng() < .18) { const c = rng.pick(cs.filter(c => c.risk >= 3)), s = rng.range(.12, .3); shock(c, 'hype', fill(rng.pick(HYPE), c), s, s * .1); }
  if (rng() < .06) { const c = rng.pick(cs.filter(c => c.loss)), s = -rng.range(.35, .6); shock(c, 'bad', fill(rng.pick(CASH_CRUNCH), c), s, s); }
  if (rng() < .06) {
    const [head, body, hits] = rng.pick(DISASTERS), size = rng.range(.8, 1.3);
    SECTORS.forEach((s, si) => {
      if (!hits[s.id]) return;
      const mv = hits[s.id] / 100 * size;
      if (!secStory[si] || Math.abs(mv) > Math.abs(secStory[si].move)) secStory[si] = { head, move: mv };
      cs.forEach((c, i) => { if (c.sector === si) { jump[i] += mv * .7; dHype[i] += mv * .3; } });
    });
    report({ tag: 'disaster', head, body, hits: Object.entries(hits).map(([id, v]) => ({ sector: SECTORS.findIndex(s => s.id === id), move: v / 100 * size })) });
  }
  if (rng() < .1) {
    const [head, body, pct, mood] = rng.pick(MACRO), mv = pct / 100 * rng.range(.8, 1.25);
    marketMove += mv; moodPush += mood; marketStory = head;
    report({ tag: 'market', head, body, move: mv });
  }

  // Shopper mood drifts back toward the middle and tugs on some industries
  const mood0 = m.mood;
  m.mood = clamp(mood0 + .06 * (52 - mood0) + rng.normal() * 3 + moodPush, 3, 97);
  const dMood = m.mood - mood0;

  let cap = 0;
  for (let i = 0; i < n; i++) {
    const c = cs[i], sec = SECTORS[c.sector];
    const noise = c.vol, wiggleValue = rng.normal() * noise * .75, wiggleGap = rng.normal() * noise * .66;
    const mkt = c.beta * marketMove;
    const industry = secMove[c.sector] + sec.mood * dMood * .0006;
    const fade = c.loss ? 0 : -GAP_CLOSE * m.gap[i], calm = -HYPE_FADE * m.hype[i];
    m.value[i] += mkt + industry + wiggleValue + jump[i] - (c.risk === 5 ? noise * noise * .5 : 0);
    if (c.loss) m.value[i] += wiggleGap; else m.gap[i] += fade + wiggleGap;
    m.hype[i] += calm + dHype[i];
    const p = Math.exp(m.value[i] + m.gap[i] + m.hype[i]);
    m.ret[i] = p / m.price[i] - 1; m.price[i] = p;
    m.partMarket[i] = Math.exp(mkt) - 1;
    m.partBrain[i] = Math.exp(fade + calm + known[i]) - 1;
    cap += p * c.shares;
    if (reasons) {
      const own = reasons[i], ind = secStory[c.sector];
      if (!(own && Math.abs(own.size) > .025)) {
        const big = Math.max(Math.abs(mkt), Math.abs(industry), Math.abs(wiggleValue + wiggleGap));
        if (ind) reasons[i] = { text: ind.head, size: ind.move };
        else if (own) { /* keep the small company story */ }
        else if (big === Math.abs(mkt)) reasons[i] = { text: marketStory || 'The whole market moved', size: mkt };
        else if (big === Math.abs(industry)) reasons[i] = { text: `${sec.name} stocks moved together`, size: industry };
        else reasons[i] = { text: 'No news. Just a random wiggle', size: wiggleValue + wiggleGap };
      }
    }
  }
  const index = 1000 * cap / world.base;
  m.indexRet = index / m.index - 1; m.index = index;
  m.ret[n] = m.partMarket[n] = m.indexRet; m.partBrain[n] = 0; m.price[n] = index / 10;
  if (reasons) reasons[n] = { text: marketStory || `The average of all ${COMPANIES.length} companies`, size: m.indexRet };
  return { news, reasons, marketStory };
}

// ---- Portfolios. Orders are stored as fractions so they can be replayed at other prices.
const makeWallet = () => ({ cash: START_CASH, shares: new Float64Array(COMPANIES.length + 1), cost: new Float64Array(COMPANIES.length + 1), split: { market: 0, brain: 0, dice: 0 } });

function applyOrder(w, prices, { id, side, frac }) {
  if (side === 'buy') {
    const spend = w.cash * frac;
    w.cash = frac === 1 ? 0 : w.cash - spend;
    w.shares[id] += spend / prices[id]; w.cost[id] += spend;
  } else {
    const sold = w.shares[id] * frac;
    w.cash += sold * prices[id];
    w.cost[id] *= 1 - frac;
    w.shares[id] = frac === 1 ? 0 : w.shares[id] - sold;
  }
}
function walletValue(w, prices) {
  let v = w.cash;
  for (let i = 0; i < prices.length; i++) if (w.shares[i]) v += w.shares[i] * prices[i];
  return v;
}
// Call right after stepMarket: split today's gain into market, brain and dice dollars
function creditDay(w, m) {
  const day = { market: 0, brain: 0, dice: 0, total: 0 };
  for (let i = 0; i < m.price.length; i++) {
    if (!w.shares[i]) continue;
    const before = w.shares[i] * m.price[i] / (1 + m.ret[i]), gain = before * m.ret[i];
    const mk = before * m.partMarket[i], br = before * m.partBrain[i];
    day.market += mk; day.brain += br; day.dice += gain - mk - br; day.total += gain;
  }
  for (const k of ['market', 'brain', 'dice']) w.split[k] += day[k];
  return day;
}

// The same orders on the same days, with the dice rolled again.
function replayUniverses(world, orders, count) {
  const byDay = {};
  for (const o of orders) (byDay[o.day] ??= []).push(o);
  const you = [], index = [];
  for (let u = 0; u < count; u++) {
    const m = makeMarket(world, (world.seed * 31 + 7919 * (u + 1)) >>> 0), w = makeWallet();
    for (let d = 0; d < world.days; d++) {
      for (const o of byDay[d] || []) applyOrder(w, m.price, o);
      stepMarket(m, false);
    }
    you.push(walletValue(w, m.price) / START_CASH - 1);
    index.push(m.index / 1000 - 1);
  }
  return { you, index };
}
