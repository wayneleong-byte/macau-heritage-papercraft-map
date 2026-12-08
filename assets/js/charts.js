/* 分析圖表：全部以資料計算，SVG 手繪，紙語言。 */
window.Charts = (function () {
  const D = window.MACAO, MV = window.MapView;
  const INK = '#23201C', RULE = '#C9B995';
  const FUSION = {
    cn: ['ama', 'natcha', 'samkai'],
    mix: ['mandarin', 'loukau', 'paul', 'guia'],
  };
  const fusionOf = id => FUSION.cn.includes(id) ? 'cn' : FUSION.mix.includes(id) ? 'mix' : 'west';
  const FUSION_META = {
    cn: { zh: '中式傳統', c: '#B8402C', pat: 'pDots' },
    west: { zh: '西式', c: '#2F6F92', pat: 'pDiag' },
    mix: { zh: '中西合璧', c: '#D9A441', pat: 'pCross' }
  };
  let tip = null;
  function TIP() {
    if (!tip) { tip = document.createElement('div'); tip.className = 'chart-tip'; document.body.appendChild(tip); }
    return tip;
  }
  function bind(el, html) {
    el.style.cursor = 'pointer';
    el.addEventListener('pointerenter', () => { const t = TIP(); t.innerHTML = html; t.classList.add('show'); });
    el.addEventListener('pointermove', e => { const t = TIP(); t.style.left = Math.min(window.innerWidth - 250, e.clientX + 14) + 'px'; t.style.top = (e.clientY - 12) + 'px'; });
    el.addEventListener('pointerleave', () => TIP().classList.remove('show'));
  }
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function svg(w, h, inner, defs) {
    return `<svg viewBox="0 0 ${w} ${h}" width="100%" style="height:auto;overflow:visible" role="img">
      <defs>${defs || ''}
        <pattern id="pDiag" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V7" stroke="#F7F1E1" stroke-width="2" opacity=".45"/></pattern>
        <pattern id="pDots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1.5" fill="#F7F1E1" opacity=".5"/></pattern>
        <pattern id="pCross" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V8M0 0H8" stroke="#F7F1E1" stroke-width="1.4" opacity=".45"/></pattern>
      </defs>${inner}</svg>`;
  }
  const PAT = { temple: 'pDots', church: 'pDiag', military: 'pCross', civic: 'pDiag', residence: 'pDots', other: 'pCross', square: 'pDots' };

  /* 1 · 類別構成 */
  function cats(el) {
    const keys = Object.keys(D.CATS);
    const rows = keys.map(k => ({ k, n: D.S.filter(s => s.cat === k).length, ...D.CATS[k] })).sort((a, b) => b.n - a.n);
    const W = 460, rh = 34, H = rows.length * rh + 26, x0 = 92, maxN = Math.max(...rows.map(r => r.n));
    let s = '';
    rows.forEach((r, i) => {
      const y = i * rh + 8, w = (r.n / maxN) * (W - x0 - 58);
      s += `<text x="${x0 - 10}" y="${y + 16}" text-anchor="end" font-family="HeiTC,sans-serif" font-size="13" fill="${INK}">${r.zh}</text>`;
      s += `<g class="bar"><rect x="${x0}" y="${y}" width="${w}" height="21" fill="${r.color}" stroke="${INK}" stroke-width="1.5"/>
            <rect x="${x0}" y="${y}" width="${w}" height="21" fill="url(#${PAT[r.k]})"/>
            <rect x="${x0 + 2.5}" y="${y + 3.5}" width="${Math.max(0, w - 5)}" height="21" fill="#A8763C" opacity=".22" transform="translate(2.5,3)"/>
            <text x="${x0 + w + 9}" y="${y + 16}" font-family="Anton,sans-serif" font-size="17" fill="${r.ink}">${r.n}</text></g>`;
    });
    s += `<path d="M${x0} 4V${rows.length * rh + 4}" stroke="${INK}" stroke-width="1.5"/>`;
    el.innerHTML = svg(W, H, s);
    el.querySelectorAll('.bar').forEach((g, i) => bind(g, `<b>${rows[i].zh}</b> · ${rows[i].n} 項<br>${(rows[i].n / 30 * 100).toFixed(1)}% 的遺產點`));
  }

  /* 2 · 年代分佈 */
  function era(el) {
    const W = 700, H = 250, x0 = 46, x1 = W - 18, y0 = 190;
    const t0 = 1470, t1 = 1910;
    const X = y => x0 + (y - t0) / (t1 - t0) * (x1 - x0);
    const bands = [[1470, 1644, '明'], [1644, 1796, '清前期'], [1796, 1850, '清中期'], [1850, 1910, '晚清']];
    let s = '';
    bands.forEach((b, i) => {
      s += `<rect x="${X(b[0])}" y="26" width="${X(b[1]) - X(b[0])}" height="${y0 - 26}" fill="${i % 2 ? '#EDE4D0' : '#F4EDDB'}" stroke="${RULE}" stroke-width="1"/>
            <text x="${(X(b[0]) + X(b[1])) / 2}" y="20" text-anchor="middle" font-family="MingTC,serif" font-size="12" fill="#7A6E5F">${b[2]}</text>`;
    });
    [1500, 1600, 1700, 1800, 1900].forEach(t => {
      s += `<path d="M${X(t)} 26V${y0 + 6}" stroke="${INK}" stroke-width=".9" stroke-dasharray="2 5" opacity=".45"/>
            <text x="${X(t)}" y="${y0 + 22}" text-anchor="middle" font-family="Elite,monospace" font-size="11" fill="#4A4239">${t}</text>`;
    });
    const items = D.S.filter(x => x.cat !== 'square').slice().sort((a, b) => a.year - b.year);
    const lane = {};
    items.forEach((it, i) => {
      const x = X(it.year);
      let L = 0; while (lane[L] != null && x - lane[L] < 13) L++;
      lane[L] = x;
      const y = y0 - 12 - L * 15;
      const c = D.CATS[it.cat].color;
      s += `<g class="lol"><path d="M${x} ${y0}V${y}" stroke="${c}" stroke-width="1.6"/>
        <circle cx="${x}" cy="${y}" r="5.4" fill="${c}" stroke="${INK}" stroke-width="1.4"/></g>`;
      it._x = x; it._y = y;
    });
    s += `<path d="M${x0} ${y0}H${x1}" stroke="${INK}" stroke-width="1.8"/>`;
    s += `<text x="${x0}" y="${H - 6}" font-family="HeiTC,sans-serif" font-size="11" fill="#7A6E5F">22 座建築的創建／落成年份（廣場前地不計）</text>`;
    el.innerHTML = svg(W, H, s);
    el.querySelectorAll('.lol').forEach((g, i) => bind(g, `<b>${esc(items[i].zh)}</b><br>${items[i].year} · ${items[i].yl}<br>${D.CATS[items[i].cat].zh}`));
  }

  /* 3 · 中西合璧 */
  function fusion(el) {
    const keys = ['cn', 'west', 'mix'];
    const n = keys.map(k => D.S.filter(s => s.cat !== 'square' && fusionOf(s.id) === k).length);
    const tot = n.reduce((a, b) => a + b, 0);
    const W = 380, H = 210, cx = 108, cy = 105, r = 78, ir = 44;
    let a0 = -Math.PI / 2, s = '';
    keys.forEach((k, i) => {
      const a1 = a0 + n[i] / tot * Math.PI * 2;
      const big = a1 - a0 > Math.PI ? 1 : 0;
      const p = (a, rr) => [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
      const A = p(a0, r), B = p(a1, r), C = p(a1, ir), E = p(a0, ir);
      s += `<g class="arc"><path d="M${A} A${r} ${r} 0 ${big} 1 ${B} L${C} A${ir} ${ir} 0 ${big} 0 ${E} Z" fill="${FUSION_META[k].c}" stroke="${INK}" stroke-width="1.6"/>
        <path d="M${A} A${r} ${r} 0 ${big} 1 ${B} L${C} A${ir} ${ir} 0 ${big} 0 ${E} Z" fill="url(#${FUSION_META[k].pat})"/></g>`;
      const mid = (a0 + a1) / 2, lx = cx + Math.cos(mid) * (r + 16), ly = cy + Math.sin(mid) * (r + 16);
      s += `<text x="${lx}" y="${ly}" text-anchor="${Math.cos(mid) < -.2 ? 'end' : 'start'}" font-family="HeiTC,sans-serif" font-size="12" fill="${INK}">${FUSION_META[k].zh} ${n[i]}</text>`;
      a0 = a1;
    });
    s += `<text x="${cx}" y="${cy - 2}" text-anchor="middle" font-family="Anton,sans-serif" font-size="30" fill="#B8402C">${tot}</text>
          <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-family="HeiTC,sans-serif" font-size="11" fill="#7A6E5F">座建築</text>`;
    const mx = 232;
    keys.forEach((k, i) => {
      const y = 62 + i * 40;
      s += `<rect x="${mx}" y="${y}" width="13" height="13" fill="${FUSION_META[k].c}" stroke="${INK}" stroke-width="1.3"/>
            <text x="${mx + 20}" y="${y + 11}" font-family="HeiTC,sans-serif" font-size="12.5" fill="${INK}">${FUSION_META[k].zh}</text>
            <text x="${mx + 20}" y="${y + 27}" font-family="Elite,monospace" font-size="11" fill="#7A6E5F">${(n[i] / tot * 100).toFixed(0)}% · ${n[i]} 座</text>`;
    });
    el.innerHTML = svg(W, H, s);
    el.querySelectorAll('.arc').forEach((g, i) => bind(g, `<b>${FUSION_META[keys[i]].zh}</b> · ${n[i]} 座<br>${(n[i] / tot * 100).toFixed(1)}%`));
  }

  /* 4 · 步行可達 */
  function reach(el) {
    const S = D.S, n = S.length;
    const ds = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) ds.push({ a: S[i], b: S[j], d: MV.metres(S[i], S[j]) });
    ds.sort((x, y) => x.d - y.d);
    const max = ds[ds.length - 1];
    const bins = [0, 100, 200, 400, 700, 1000, 1600, 3000];
    const counts = bins.slice(0, -1).map((b, i) => ds.filter(x => x.d >= b && x.d < bins[i + 1]).length);
    const W = 460, H = 210, x0 = 40, y0 = 156, maxC = Math.max(...counts);
    let s = '';
    const hues = ['#B8402C', '#C0492F', '#D9A441', '#C98A3C', '#4E7A6B', '#2F6F92', '#8A6BA8'];
    counts.forEach((c, i) => {
      const w = (W - x0 - 20) / counts.length - 8, x = x0 + i * ((W - x0 - 20) / counts.length);
      const h = c / maxC * 112;
      s += `<g class="hb"><rect x="${x}" y="${y0 - h}" width="${w}" height="${h}" fill="${hues[i]}" stroke="${INK}" stroke-width="1.4"/>
        <rect x="${x}" y="${y0 - h}" width="${w}" height="${h}" fill="url(#${i % 2 ? 'pDiag' : 'pDots'})"/>
        <text x="${x + w / 2}" y="${y0 - h - 6}" text-anchor="middle" font-family="Anton,sans-serif" font-size="14" fill="${INK}">${c}</text>
        <text x="${x + w / 2}" y="${y0 + 16}" text-anchor="middle" font-family="Elite,monospace" font-size="9.5" fill="#4A4239">${bins[i]}–${bins[i + 1]}</text></g>`;
    });
    s += `<path d="M${x0} ${y0}H${W - 16}" stroke="${INK}" stroke-width="1.6"/>
      <text x="${x0}" y="${H - 8}" font-family="HeiTC,sans-serif" font-size="11" fill="#7A6E5F">任兩遺產點之間的直線距離（米），共 ${ds.length} 對</text>`;
    el.innerHTML = svg(W, H, s);
    el.querySelectorAll('.hb').forEach((g, i) => bind(g, `<b>${bins[i]}–${bins[i + 1]} 米</b><br>${counts[i]} 對 · ${(counts[i] / ds.length * 100).toFixed(1)}%`));
    return { ds, max, near: ds[0], within400: ds.filter(x => x.d < 400).length, total: ds.length };
  }

  /* 5 · 填海與城區 */
  function land(el) {
    const L = D.LAND, W = 460, H = 220, x0 = 42, x1 = W - 16, y0 = 168, y1 = 26;
    const X = y => x0 + (y - 1900) / (2026 - 1900) * (x1 - x0);
    const Y = a => y0 - (a / 36) * (y0 - y1);
    let s = '';
    [0, 10, 20, 30].forEach(a => {
      s += `<path d="M${x0} ${Y(a)}H${x1}" stroke="${RULE}" stroke-width="1"/>
            <text x="${x0 - 8}" y="${Y(a) + 4}" text-anchor="end" font-family="Elite,monospace" font-size="10" fill="#7A6E5F">${a}</text>`;
    });
    const line = L.map(p => `${X(p.y).toFixed(1)} ${Y(p.a).toFixed(1)}`).join('L');
    s += `<path d="M${X(L[0].y)} ${y0}L${line}L${X(L[L.length - 1].y)} ${y0}Z" fill="#2F6F92" opacity=".18"/>`;
    s += `<path d="M${line}" fill="none" stroke="#2F6F92" stroke-width="2.6" stroke-linejoin="round"/>`;
    s += `<rect x="${x0}" y="${Y(0.16)}" width="${x1 - x0}" height="${Math.max(2, y0 - Y(0.16))}" fill="#EDBD2E" opacity=".55"/>`;
    s += `<text x="${x1 - 4}" y="${y0 - 8}" text-anchor="end" font-family="HeiTC,sans-serif" font-size="10.5" fill="#8A6420">世遺核心區 0.16 km²</text>`;
    L.forEach(p => {
      s += `<g class="lp"><circle cx="${X(p.y)}" cy="${Y(p.a)}" r="4.6" fill="#F7F1E1" stroke="${INK}" stroke-width="1.5"/>
        <text x="${X(p.y)}" y="${y0 + 16}" text-anchor="middle" font-family="Elite,monospace" font-size="9.5" fill="#4A4239">${p.y}</text></g>`;
    });
    s += `<path d="M${x0} ${y0}H${x1}" stroke="${INK}" stroke-width="1.6"/>
      <text x="${x0}" y="${H - 6}" font-family="HeiTC,sans-serif" font-size="11" fill="#7A6E5F">澳門陸地面積（km²）· 1912–2024</text>`;
    el.innerHTML = svg(W, H, s);
    el.querySelectorAll('.lp').forEach((g, i) => bind(g, `<b>${L[i].y} 年</b><br>${L[i].a} km²`));
  }

  /* 6 · 面積嵌套 */
  function nest(el) {
    const items = [
      { zh: '全澳', v: 33.3, c: '#2F6F92' },
      { zh: '澳門半島', v: 9.3, c: '#4E7A6B' },
      { zh: '世遺緩衝範圍', v: 1.23, c: '#D9A441' },
      { zh: '世遺核心區', v: 0.16, c: '#B8402C' }
    ];
    const W = 380, H = 250, maxS = 210;
    let s = '';
    items.forEach((it, i) => {
      const side = Math.sqrt(it.v / items[0].v) * maxS;
      const x = 24, y = 232 - side;
      s += `<g class="ns"><rect x="${x}" y="${y}" width="${side}" height="${side}" fill="${it.c}" opacity="${.24 + i * .2}" stroke="${INK}" stroke-width="1.6"/>
        <rect x="${x}" y="${y}" width="${side}" height="${side}" fill="url(#${i % 2 ? 'pDiag' : 'pDots'})"/></g>`;
      const ly = 40 + i * 26;
      s += `<path d="M${x + side} ${y + side / 2}H${252}" stroke="${RULE}" stroke-width="1" stroke-dasharray="3 3"/>
            <rect x="252" y="${ly - 11}" width="12" height="12" fill="${it.c}" stroke="${INK}" stroke-width="1.2"/>
            <text x="270" y="${ly}" font-family="HeiTC,sans-serif" font-size="12" fill="${INK}">${it.zh}</text>
            <text x="270" y="${ly + 14}" font-family="Elite,monospace" font-size="10.5" fill="#7A6E5F">${it.v} km²</text>`;
    });
    el.innerHTML = svg(W, H, s);
    el.querySelectorAll('.ns').forEach((g, i) => bind(g, `<b>${items[i].zh}</b><br>${items[i].v} km²<br>佔全澳 ${(items[i].v / 33.3 * 100).toFixed(2)}%`));
  }

  /* 7 · 高度 */
  function hills(el) {
    const items = [{ zh: '東望洋山（松山）', v: 90, n: '澳門半島最高點 · 燈塔 1865' },
                   { zh: '大炮台山', v: 52, n: '1626 年棱堡 · 澳門博物館' },
                   { zh: '媽閣山', v: 40, n: '媽閣廟依山而建', approx: true }];
    const W = 380, H = 170, x0 = 130, y0 = 132;
    let s = '';
    items.forEach((it, i) => {
      const w = it.v / 90 * (W - x0 - 46), y = 22 + i * 38;
      s += `<text x="${x0 - 10}" y="${y + 15}" text-anchor="end" font-family="HeiTC,sans-serif" font-size="12" fill="${INK}">${it.zh}</text>
        <g class="hl2"><rect x="${x0}" y="${y}" width="${w}" height="20" fill="${i ? '#4E7A6B' : '#B8402C'}" stroke="${INK}" stroke-width="1.5"/>
        <rect x="${x0}" y="${y}" width="${w}" height="20" fill="url(#pDiag)"/>
        <text x="${x0 + w + 8}" y="${y + 16}" font-family="Anton,sans-serif" font-size="16" fill="${INK}">${it.v}${it.approx ? '≈' : ''}m</text></g>`;
    });
    s += `<path d="M${x0} 16V${y0 - 12}" stroke="${INK}" stroke-width="1.5"/>
      <text x="${x0}" y="${H - 8}" font-family="HeiTC,sans-serif" font-size="10.5" fill="#7A6E5F">炮台與燈塔為何在山上：射界與導航</text>`;
    el.innerHTML = svg(W, H, s);
    el.querySelectorAll('.hl2').forEach((g, i) => bind(g, `<b>${items[i].zh}</b><br>${items[i].n}`));
  }

  return { cats, era, fusion, reach, land, nest, hills, fusionOf };
})();