/* Small chart kit: horizontal bars, paired bars, a 100% stack and salary ranges. Plain HTML, so labels stay text,
   RTL works through logical properties, and every chart can show a table. Bars grow from 0 after they mount. */
(function () {
  'use strict';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pct = x => Math.round(x * 100) + '%';

  function table(head, rows) {
    return `<table><thead><tr>${head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i ? ' class="n"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  // rows: [{label, value (0..1 share or count), text, key, tip, focus, dim}]
  function bars(rows, o = {}) {
    const max = o.max || Math.max(...rows.map(r => r.value), 0.0001);
    const body = rows.map(r => `<div class="bar-row${o.act ? ' clickable' : ''}${r.focus ? ' focus' : ''}${r.dim ? ' dim' : ''}"${o.act ? ` role="button" tabindex="0" data-act="${o.act}" data-key="${esc(r.key)}"` : ''} data-tip="${esc(r.tip || `${r.label}: ${r.text}`)}">
        <span class="lbl">${esc(r.label)}</span><span class="bar-track"><span class="bar-fill${r.alt ? ' alt' : ''}" style="--s:0" data-s="${(r.value / max).toFixed(4)}"></span></span><span class="bar-val">${esc(r.text)}</span></div>`).join('');
    return `<div class="chart bars" role="group" aria-label="${esc(o.label || '')}">${body}</div>` +
      (o.table ? `<details class="table"><summary>${esc(o.table.summary)}</summary>${table(o.table.head, rows.map(r => [r.label, r.text]))}</details>` : '');
  }
  // pairs: [{label, a, b, ta, tb}] with legend names
  function pairs(rows, names, o = {}) {
    const max = Math.max(...rows.flatMap(r => [r.a, r.b]), 0.0001);
    const body = rows.map(r => `<div class="bar-row pair" data-tip="${esc(`${r.label}: ${names[0]} ${r.ta} · ${names[1]} ${r.tb}`)}"><span class="lbl">${esc(r.label)}</span>
        <span><span class="bar-track"><span class="bar-fill" style="--s:0" data-s="${(r.a / max).toFixed(4)}"></span></span><span class="bar-track"><span class="bar-fill alt" style="--s:0" data-s="${(r.b / max).toFixed(4)}"></span></span></span>
        <span class="bar-val small">${esc(r.ta)}<br><span class="muted">${esc(r.tb)}</span></span></div>`).join('');
    return `<p class="legend"><span><i></i>${esc(names[0])}</span><span><i class="alt"></i>${esc(names[1])}</span></p><div class="chart bars" role="group" aria-label="${esc(o.label || '')}">${body}</div>` +
      (o.table ? `<details class="table"><summary>${esc(o.table.summary)}</summary>${table([o.table.head[0], names[0], names[1]], rows.map(r => [r.label, r.ta, r.tb]))}</details>` : '');
  }
  // parts: [{label, n}] -> one 100% bar
  function stack(parts, o = {}) {
    const total = parts.reduce((s, p) => s + p.n, 0) || 1;
    return `<div class="stack" role="img" aria-label="${esc(parts.map(p => `${p.label} ${pct(p.n / total)}`).join(', '))}">${parts.map(p =>
      `<span style="flex-grow:0" data-g="${p.n}" data-tip="${esc(`${p.label}: ${p.n} (${pct(p.n / total)})`)}">${p.n / total > .12 ? esc(`${p.label} ${pct(p.n / total)}`) : ''}</span>`).join('')}</div>` +
      `<p class="legend" style="margin-top:10px">${parts.map(p => `<span>${esc(p.label)}: ${p.n}</span>`).join('')}</p>`;
  }
  // ranges: [{label, lo, mid, hi, n, ok}] on a shared scale [min, max]
  function ranges(rows, o) {
    const ok = rows.filter(r => r.ok), min = Math.min(...ok.map(r => r.lo), Infinity), max = Math.max(...ok.map(r => r.hi), -Infinity);
    const sc = v => ((v - min) / ((max - min) || 1) * 92 + 4).toFixed(2);
    return `<div class="range" role="group" aria-label="${esc(o.label || '')}">${rows.map(r => r.ok ? `<div class="range-row" data-tip="${esc(`${r.label}: ${o.fmt(r.lo)} – ${o.fmt(r.hi)} · ${o.medianL} ${o.fmt(r.mid)} · n=${r.n}`)}">
        <span>${esc(r.label)}</span><span class="range-track"><span class="range-band" style="inset-inline-start:${sc(r.lo)}%;inset-inline-end:${(100 - sc(r.hi)).toFixed(2)}%"></span><span class="range-mid" style="inset-inline-start:${sc(r.mid)}%"></span></span>
        <span class="num small"><bdi dir="ltr">${esc(o.fmt(r.lo))} – ${esc(o.fmt(r.hi))}</bdi><br><span class="muted">${esc(o.medianL)} ${esc(o.fmt(r.mid))} · n=${r.n}</span></span></div>`
      : `<div class="range-row"><span>${esc(r.label)}</span><span class="muted small">${esc(o.tooFew)} (n=${r.n})</span><span></span></div>`).join('')}</div>`;
  }

  // grow bars and stacks after mount
  function animate(root) {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const go = () => { root.querySelectorAll('.bar-fill[data-s]').forEach(b => b.style.setProperty('--s', b.dataset.s));
      root.querySelectorAll('.stack span[data-g]').forEach(s => { s.style.flexGrow = s.dataset.g; }); };
    if (reduce) go(); else requestAnimationFrame(() => requestAnimationFrame(go));
  }
  // one shared tooltip for every [data-tip]
  const tip = document.createElement('div'); tip.className = 'tip'; tip.setAttribute('role', 'presentation');
  document.addEventListener('DOMContentLoaded', () => document.body.appendChild(tip));
  document.addEventListener('pointermove', e => {
    const el = e.target.closest && e.target.closest('[data-tip]');
    if (!el) { tip.classList.remove('on'); return; }
    tip.textContent = el.dataset.tip; tip.classList.add('on');
    const w = tip.offsetWidth, x = Math.min(innerWidth - w - 10, Math.max(10, e.clientX - w / 2));
    tip.style.left = x + 'px'; tip.style.top = (e.clientY - tip.offsetHeight - 14) + 'px';
  });
  document.addEventListener('scroll', () => tip.classList.remove('on'), true);
  function countUp(root) {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    root.querySelectorAll('[data-count]').forEach(el => {
      const to = +el.dataset.count, fmt = v => Math.round(v).toLocaleString('en-US');
      if (reduce) { el.textContent = fmt(to); return; }
      const t0 = performance.now(), d = 900; const step = now => { const k = Math.min(1, (now - t0) / d), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(to * e); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }
  window.BayyinaCharts = { bars, pairs, stack, ranges, animate, countUp, esc, pct };
})();
