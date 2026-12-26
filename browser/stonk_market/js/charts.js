// Two small SVG charts: lines over time, and a histogram.
const SVGNS = 'http://www.w3.org/2000/svg';
function svgEl(parent, tag, attrs, text) {
  const e = document.createElementNS(SVGNS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (text != null) e.textContent = text;
  parent.append(e);
  return e;
}
function plotBase(box, height, label) {
  box.replaceChildren();
  box.className = 'plot';
  const w = box.clientWidth || 300;
  const svg = svgEl(box, 'svg', { viewBox: `0 0 ${w} ${height}`, height, role: 'img', 'aria-label': label, tabindex: 0 });
  const tip = document.createElement('div');
  tip.className = 'tip'; tip.hidden = true;
  box.append(tip);
  const showTip = (x, lines) => {
    tip.replaceChildren(...lines.map(([text, color]) => {
      const row = document.createElement('div');
      if (color) { const k = document.createElement('i'); k.style.background = color; row.append(k); }
      row.append(text);
      return row;
    }));
    tip.hidden = false;
    tip.style.left = Math.max(0, Math.min(x + 12, w - tip.offsetWidth)) + 'px';
    if (x + 12 + tip.offsetWidth > w) tip.style.left = Math.max(0, x - 12 - tip.offsetWidth) + 'px';
  };
  return { w, svg, tip, showTip };
}
// Shared pointer + arrow-key behavior: snap to the nearest of n positions
function hover(svg, n, w, toIndex, show, hide) {
  let at = n - 1;
  svg.addEventListener('pointermove', e => { const r = svg.getBoundingClientRect(); show(at = clamp(toIndex((e.clientX - r.left) * w / r.width), 0, n - 1)); });
  svg.addEventListener('pointerleave', hide);
  svg.addEventListener('focus', () => { if (svg.matches(':focus-visible')) show(at); });
  svg.addEventListener('blur', hide);
  svg.addEventListener('keydown', e => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (d) { e.preventDefault(); show(at = clamp(at + d, 0, n - 1)); }
  });
}

// series: [{ name, color, data }], span: total x positions (leaves room for days to come)
function lineChart(box, { series, span, height = 170, fmt, xName, mark, label }) {
  const { w, svg, tip, showTip } = plotBase(box, height, label);
  const n = series[0].data.length, all = series.flatMap(s => s.data);
  let lo = Math.min(...all), hi = Math.max(...all);
  const pad = Math.max((hi - lo) * .1, hi * .01); lo -= pad; hi += pad;
  const right = 52, top = 8, bottom = height - 22;
  const X = i => 4 + i * (w - right - 8) / Math.max(1, (span || n) - 1), Y = v => bottom - (v - lo) / (hi - lo) * (bottom - top);
  for (const f of [.1, .5, .9]) {
    const v = lo + (hi - lo) * f;
    svgEl(svg, 'line', { x1: 0, x2: w - right, y1: Y(v), y2: Y(v), stroke: '#d5ddf2' });
    svgEl(svg, 'text', { x: w, y: Y(v) + 4, 'text-anchor': 'end' }, fmt(v, true));
  }
  if (mark != null) {
    svgEl(svg, 'line', { x1: X(mark), x2: X(mark), y1: top, y2: bottom, stroke: '#8792ba' });
    const late = X(mark) > w * .55;
    svgEl(svg, 'text', { x: X(mark) + (late ? -4 : 4), y: height - 6, 'text-anchor': late ? 'end' : 'start' }, 'You started here');
  } else svgEl(svg, 'text', { x: 4, y: height - 6 }, 'Start');
  for (const s of series) {
    if (n > 1) svgEl(svg, 'path', { d: 'M' + s.data.map((v, i) => `${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('L'), fill: 'none', stroke: s.color, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
    svgEl(svg, 'circle', { cx: X(n - 1), cy: Y(s.data[n - 1]), r: 4, fill: s.color, stroke: '#fff', 'stroke-width': 2 });
  }
  const cross = svgEl(svg, 'line', { y1: top, y2: bottom, stroke: '#131b3a', visibility: 'hidden' });
  hover(svg, n, w, x => Math.round((x - 4) / Math.max(1, X(1) - X(0))), i => {
    cross.setAttribute('x1', X(i)); cross.setAttribute('x2', X(i)); cross.setAttribute('visibility', 'visible');
    showTip(X(i), [[xName(i)], ...series.map(s => [`${fmt(s.data[i])}${series.length > 1 ? ' ' + s.name : ''}`, series.length > 1 && s.color])]);
  }, () => { tip.hidden = true; cross.setAttribute('visibility', 'hidden'); });
}

// How often each result came up across replays, with this game's result marked
function histogram(box, { values, actual, label }) {
  const height = 190, { w, svg, tip, showTip } = plotBase(box, height, label);
  const sorted = values.slice().sort((a, b) => a - b), q = p => sorted[Math.floor(p * (sorted.length - 1))];
  const lo0 = Math.min(q(.01), actual, 0), hi0 = Math.max(q(.99), actual, 0);
  const step = [.005, .01, .02, .05, .1, .2, .5, 1, 2, 5].find(s => (hi0 - lo0) / s <= 22) || 10;
  const lo = Math.floor(lo0 / step + 1e-9) * step, n = Math.floor((hi0 - lo) / step + 1e-9) + 1;
  const bin = v => clamp(Math.floor((v - lo) / step + 1e-9), 0, n - 1);
  const counts = new Array(n).fill(0);
  for (const v of values) counts[bin(v)]++;
  const top = 30, bottom = height - 24, max = Math.max(...counts), bw = w / n, me = bin(actual);
  const pct = v => `${Math.round(v * 1000) / 10}%`;
  const bars = counts.map((c, i) => {
    const h = c / max * (bottom - top), x = i * bw + 1, r = Math.min(4, h, (bw - 2) / 2);
    return svgEl(svg, 'path', { d: h ? `M${x} ${bottom}V${bottom - h + r}q0 ${-r} ${r} ${-r}H${x + bw - 2 - r}q${r} 0 ${r} ${r}V${bottom}Z` : '', fill: i === me ? '#f47230' : '#257de0' });
  });
  svgEl(svg, 'line', { x1: 0, x2: w, y1: bottom, y2: bottom, stroke: '#8792ba' });
  const zx = (0 - lo) / step * bw;
  svgEl(svg, 'line', { x1: zx, x2: zx, y1: top - 4, y2: bottom + 5, stroke: '#131b3a', 'stroke-dasharray': '3 3' });
  svgEl(svg, 'text', { x: clamp(zx, 34, w - 34), y: height - 5, 'text-anchor': 'middle' }, 'Broke even');
  if (zx > 110) svgEl(svg, 'text', { x: 0, y: height - 5 }, 'Lost money');
  if (w - zx > 120) svgEl(svg, 'text', { x: w, y: height - 5, 'text-anchor': 'end' }, 'Made money');
  const mx = (me + .5) * bw, my = bottom - counts[me] / max * (bottom - top);
  svgEl(svg, 'line', { x1: mx, x2: mx, y1: 18, y2: Math.max(18, my - 3), stroke: '#f47230', 'stroke-width': 2 });
  svgEl(svg, 'text', { x: clamp(mx, 48, w - 48), y: 12, 'text-anchor': 'middle', style: 'fill:#131b3a;font-weight:600' }, 'You got this one');
  hover(svg, n, w, x => Math.floor(x / bw), i => {
    bars.forEach((b, k) => b.setAttribute('opacity', k === i ? 1 : .55));
    showTip((i + .5) * bw, [[`${counts[i]} of ${values.length} replays`], [`${pct(lo + i * step)} to ${pct(lo + (i + 1) * step)}`]]);
  }, () => { tip.hidden = true; bars.forEach(b => b.setAttribute('opacity', 1)); });
}

function sparkline(data, w = 74, h = 26) {
  const lo = Math.min(...data), hi = Math.max(...data), k = (hi - lo) || 1;
  const pts = data.map((v, i) => `${(i * (w - 2) / (data.length - 1) + 1).toFixed(1)},${(h - 2 - (v - lo) / k * (h - 4)).toFixed(1)}`).join(' ');
  return `<svg width="${w}" height="${h}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="#257de0" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
}
