/* 雕刻紙地圖 + 紙雕立件 + 相機
   地圖層：board / ink / 單一黃（map-story-collage）
   立件層：澳門主題色（papercraft） */
window.MapView = (function () {
  const G = window.MACAO_GEO, D = window.MACAO, P = window.PAPER;
  const K = 20000, LON0 = 113.5165, LAT0 = 22.2265, COS = Math.cos(22.2 * Math.PI / 180);
  const WM = Math.round((113.6035 - LON0) * K * COS), HM = Math.round((LAT0 - 22.0985) * K);
  const px = lon => (lon - LON0) * K * COS;
  const py = lat => (LAT0 - lat) * K;
  const unlon = x => x / (K * COS) + LON0;
  const unlat = y => LAT0 - y / K;

  const path = rings => rings.map(r => 'M' + r.map(p => px(p[0]).toFixed(1) + ' ' + py(p[1]).toFixed(1)).join('L') + 'Z').join('');
  const LAND_D = path(G.mainland) + path(G.islands);
  const OFFSET_D = G.offsets.map(path);
  const HULL_D = path(G.hull);

  const INK = '#23201C', SEA = '#E2E7DE', LANDF = '#F4EDDB', YEL = '#EDBD2E';

  let BASE_CACHE = null;
  function baseSVG() {
    if (BASE_CACHE) return BASE_CACHE;
    const grat = [];
    for (let lo = 113.52; lo <= 113.60; lo += 0.01) {
      const x = px(lo).toFixed(1);
      grat.push(`<path d="M${x} 0V${HM}" stroke="${INK}" stroke-width=".8" stroke-dasharray="1 7" opacity=".3"/>`);
      grat.push(`<text x="${x}" y="16" class="grat">${lo.toFixed(2)}°E</text>`);
    }
    for (let la = 22.10; la <= 22.225; la += 0.01) {
      const y = py(la).toFixed(1);
      grat.push(`<path d="M0 ${y}H${WM}" stroke="${INK}" stroke-width=".8" stroke-dasharray="1 7" opacity=".3"/>`);
      grat.push(`<text x="8" y="${y}" class="grat">${la.toFixed(2)}°N</text>`);
    }
    const parish = Object.values(G.parishes || {}).map(path).join('');
    const border = G.borderLine ? 'M' + G.borderLine.map(p => px(p[0]).toFixed(1) + ' ' + py(p[1]).toFixed(1)).join('L') : '';

    const places = [
      { lon: 113.5255, lat: 22.1960, zh: '珠海 · 灣仔', la: 'ZHUHAI', rot: -90, cls: 'land-lbl' },
      { lon: 113.5285, lat: 22.1900, zh: '內港', la: 'PORTO INTERIOR', rot: -78, cls: 'sea-lbl' },
      { lon: 113.5585, lat: 22.1930, zh: '外港', la: 'PORTO EXTERIOR', rot: -70, cls: 'sea-lbl' },
      { lon: 113.5455, lat: 22.1790, zh: '南灣', la: 'PRAIA GRANDE', rot: -12, cls: 'sea-lbl' },
      { lon: 113.5820, lat: 22.1480, zh: '十字門', la: 'CANAL DE CRUZ', rot: -64, cls: 'sea-lbl' },
      { lon: 113.5470, lat: 22.2110, zh: '澳門半島', la: 'PENÍNSULA DE MACAU', rot: 0, cls: 'land-lbl big' },
      { lon: 113.5560, lat: 22.1560, zh: '氹仔', la: 'TAIPA', rot: 0, cls: 'land-lbl big' },
      { lon: 113.5680, lat: 22.1230, zh: '路環', la: 'COLOANE', rot: 0, cls: 'land-lbl big' },
      { lon: 113.5640, lat: 22.1430, zh: '路氹城', la: 'COTAI', rot: 0, cls: 'land-lbl' },
      { lon: 113.5497, lat: 22.1962, zh: '東望洋山', la: 'GUIA', rot: 0, cls: 'land-lbl' }
    ].map(p => {
      const x = px(p.lon).toFixed(1), y = py(p.lat).toFixed(1);
      return `<g transform="translate(${x},${y}) rotate(${p.rot})" class="${p.cls}">
        <text class="zh" text-anchor="middle" y="0">${p.zh}</text>
        <text class="la" text-anchor="middle" y="15">${p.la}</text></g>`;
    }).join('');

    const ctx = G.ctx || {};
    const ctxLbl = [
      ['cerco', '關閘', 'PORTAS DO CERCO'], ['tower', '旅遊塔', 'TORRE'], ['ferry', '外港碼頭', 'TERMINAL']
    ].filter(c => ctx[c[0]]).map(([k, zh, la]) => {
      const x = px(ctx[k].lon).toFixed(1), y = py(ctx[k].lat).toFixed(1);
      return `<g transform="translate(${x},${y})"><circle r="3.4" fill="${INK}"/>
        <text class="ctx-zh" x="7" y="1">${zh}</text><text class="ctx-la" x="7" y="11">${la}</text></g>`;
    }).join('');

    BASE_CACHE = `
<svg class="basemap" width="${WM}" height="${HM}" viewBox="0 0 ${WM} ${HM}" xmlns="http://www.w3.org/2000/svg">
<defs>
  <pattern id="mvWave" width="120" height="22" patternUnits="userSpaceOnUse">
    <path d="M0 11Q30 3 60 11Q90 19 120 11" fill="none" stroke="#8FA096" stroke-width="1.1" opacity=".55"/>
  </pattern>
  <pattern id="mvHatch" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <path d="M0 0V22" stroke="#C4B48D" stroke-width="1.1" opacity=".7"/>
  </pattern>
  <pattern id="mvCross" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <path d="M0 0V13M0 0H13" stroke="#B08A3A" stroke-width=".9" opacity=".55"/>
  </pattern>
  <mask id="mvSea"><rect width="${WM}" height="${HM}" fill="#fff"/><path d="${LAND_D}" fill="#000"/></mask>
  <clipPath id="mvLand"><path d="${LAND_D}"/></clipPath>
  <clipPath id="mvHull"><path d="${HULL_D}"/></clipPath>
</defs>
<style>
  .grat{font-family:'Elite',monospace;font-size:9px;fill:#7A6E5F;letter-spacing:.08em}
  .sea-lbl .zh{font-family:'MingTC',serif;font-size:15px;fill:#5F7168;letter-spacing:.3em}
  .sea-lbl .la{font-family:'Caslon',serif;font-style:italic;font-size:11px;fill:#7E9089;letter-spacing:.28em}
  .land-lbl .zh{font-family:'MingTC',serif;font-size:16px;fill:#6B6152;letter-spacing:.34em}
  .land-lbl .la{font-family:'Caslon',serif;font-size:11px;fill:#8A7F6C;letter-spacing:.3em}
  .land-lbl.big .zh{font-size:21px;fill:#5A5145}
  .land-lbl.big .la{font-size:12.5px}
  .ctx-zh{font-family:'HeiTC',sans-serif;font-size:10px;fill:#4A4239}
  .ctx-la{font-family:'Caslon',serif;font-size:8px;fill:#8A7F6C;letter-spacing:.16em}
</style>
<rect width="${WM}" height="${HM}" fill="${SEA}"/>
<g mask="url(#mvSea)">
  <rect width="${WM}" height="${HM}" fill="url(#mvWave)"/>
  ${OFFSET_D.map((d, i) => `<path d="${d}" fill="none" stroke="#7E9089" stroke-width="${1.6 - i * .18}" opacity="${.85 - i * .13}"/>`).join('')}
</g>
<path d="${LAND_D}" fill="#A8763C" opacity=".26" transform="translate(5,7)"/>
<path d="${LAND_D}" fill="${LANDF}"/>
<g clip-path="url(#mvLand)"><rect width="${WM}" height="${HM}" fill="url(#mvHatch)"/></g>
<g class="mv-hull" clip-path="url(#mvHull)" opacity="0"><rect width="${WM}" height="${HM}" fill="url(#mvCross)"/><rect width="${WM}" height="${HM}" fill="${YEL}" opacity=".26"/></g>
<path d="${HULL_D}" fill="none" stroke="${YEL}" stroke-width="2.4" stroke-dasharray="9 6" class="mv-hull-line" opacity="0"/>
<path d="${LAND_D}" fill="none" stroke="url(#PC_LIT)" stroke-width="6" stroke-linejoin="round"/>
<path d="${LAND_D}" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
<g class="mv-parish" opacity="0"><path d="${parish}" fill="none" stroke="#8A7F6C" stroke-width="1.3" stroke-dasharray="7 5"/></g>
<path d="${border}" fill="none" stroke="#B8402C" stroke-width="2.2" stroke-dasharray="10 5" opacity=".85"/>
<g class="mv-grat">${grat.join('')}</g>
${places}${ctxLbl}
<g class="mv-squares"></g>
<g class="mv-city"></g>
<g class="mv-bridges"></g>
<g class="mv-clouds"></g>
<g class="mv-routes"></g>
<g class="mv-marks"></g>
</svg>`;
    return BASE_CACHE;
  }

  /* ---------- 城市肌理：非遺產的紙屋、樹、橋、雲影 ---------- */
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function inLand(lon, lat) {
    const rings = G.mainland.concat(G.islands);
    let inside = false;
    for (const r of rings) {
      for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
        const xi = r[i][0], yi = r[i][1], xj = r[j][0], yj = r[j][1];
        if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) inside = !inside;
      }
    }
    return inside;
  }
  function house(rnd) {
    const w = 20 + rnd() * 12, h = 14 + rnd() * 10;
    const walls = ['#E4DAC4', '#D8CDB6', '#CFC4AE', '#E8DFC9'][Math.floor(rnd() * 4)];
    const roof = rnd() < .55 ? '#B0603F' : '#8C8577';
    let s = P.cut(`M0 ${h}V6L${w / 2} 0L${w} 6V${h}Z`, walls, { sw: 1, sx: 1.4, sy: 2, so: .26 });
    s += P.cut(`M-1.5 6.5L${w / 2} -0.5L${w + 1.5} 6.5L${w} 8L${w / 2} 2L0 8Z`, roof, { sw: .9, shadow: false });
    s += `<rect x="${w * .22}" y="${h * .45}" width="${w * .18}" height="${h * .3}" fill="#6B6459" opacity=".8"/>`;
    s += `<rect x="${w * .6}" y="${h * .45}" width="${w * .18}" height="${h * .3}" fill="#6B6459" opacity=".8"/>`;
    return { s, w, h };
  }
  function tree(rnd) {
    const r = 6 + rnd() * 5;
    const g = ['#5C8A6A', '#4E7A5E', '#6B9678'][Math.floor(rnd() * 3)];
    let s = P.cut(`M${-r} 0L0 ${-r * 2.2}L${r} 0Z`, g, { sw: .9, sx: 1.2, sy: 1.6, so: .25 });
    s += `<rect x="-1.2" y="-1" width="2.4" height="4" fill="#6B5236"/>`;
    return s;
  }
  function buildCity(svg) {
    const rnd = mulberry(20050715);
    const city = svg.querySelector('.mv-city');
    let out = '';
    const heritage = D.S.map(s => [s.lon, s.lat]);
    const nearHeritage = (lon, lat) => heritage.some(h => Math.hypot((h[0] - lon) * 92.6, h[1] - lat) * 111 < 0.085);
    let placed = 0;
    for (let i = 0; i < 900 && placed < 150; i++) {
      const lon = 113.529 + rnd() * 0.036, lat = 22.174 + rnd() * 0.043;
      if (!inLand(lon, lat) || nearHeritage(lon, lat)) continue;
      const h = house(rnd);
      const sc = .5 + rnd() * .35;
      out += `<g transform="translate(${px(lon).toFixed(1)},${py(lat).toFixed(1)}) scale(${sc.toFixed(2)}) translate(${-h.w / 2},${-h.h})">${h.s}</g>`;
      placed++;
    }
    let tg = 0;
    for (let i = 0; i < 260 && tg < 46; i++) {
      const lon = 113.5455 + rnd() * 0.009, lat = 22.1920 + rnd() * 0.009;
      if (!inLand(lon, lat) || nearHeritage(lon, lat)) continue;
      out += `<g transform="translate(${px(lon).toFixed(1)},${py(lat).toFixed(1)}) scale(${(.4 + rnd() * .35).toFixed(2)})">${tree(rnd)}</g>`;
      tg++;
    }
    let tc = 0;
    for (let i = 0; i < 120 && tc < 22; i++) {
      const lon = 113.5372 + rnd() * 0.0045, lat = 22.1982 + rnd() * 0.0045;
      if (!inLand(lon, lat) || nearHeritage(lon, lat)) continue;
      out += `<g transform="translate(${px(lon).toFixed(1)},${py(lat).toFixed(1)}) scale(${(.4 + rnd() * .35).toFixed(2)})">${tree(rnd)}</g>`;
      tc++;
    }
    for (let i = 0; i < 160; i++) {
      const lon = 113.552 + rnd() * 0.030, lat = 22.112 + rnd() * 0.052;
      if (!inLand(lon, lat) || nearHeritage(lon, lat)) continue;
      if (rnd() < .5) { const h = house(rnd); out += `<g transform="translate(${px(lon).toFixed(1)},${py(lat).toFixed(1)}) scale(${(.45 + rnd() * .3).toFixed(2)}) translate(${-h.w / 2},${-h.h})">${h.s}</g>`; }
      else out += `<g transform="translate(${px(lon).toFixed(1)},${py(lat).toFixed(1)}) scale(${(.5 + rnd() * .5).toFixed(2)})">${tree(rnd)}</g>`;
    }
    city.innerHTML = out;

    const bridges = [
      [[113.5452, 22.1838], [113.5500, 22.1760], [113.5548, 22.1668]],
      [[113.5562, 22.1932], [113.5600, 22.1820], [113.5622, 22.1702]],
      [[113.5392, 22.1792], [113.5440, 22.1710], [113.5502, 22.1642]]
    ];
    svg.querySelector('.mv-bridges').innerHTML = bridges.map(b => {
      const d = 'M' + b.map(p => px(p[0]).toFixed(1) + ' ' + py(p[1]).toFixed(1)).join('L');
      const pyl = b.map(p => `<rect x="${(px(p[0]) - 2).toFixed(1)}" y="${(py(p[1]) - 7).toFixed(1)}" width="4" height="10" fill="#8C8577" stroke="${INK}" stroke-width="1"/>`).join('');
      return `<path d="${d}" fill="none" stroke="#F4EDDB" stroke-width="7"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="2.4"/>${pyl}`;
    }).join('');

    svg.querySelector('.mv-clouds').innerHTML = [0, 1, 2].map(i =>
      `<ellipse class="cld c${i}" cx="${300 + i * 420}" cy="${500 + i * 620}" rx="${240 + i * 60}" ry="${130 + i * 30}" fill="#8A6F42" opacity=".07"/>`).join('');
  }

  /* ---------- 距離 ---------- */
  function metres(a, b) {
    const la1 = a.lat * Math.PI / 180, la2 = b.lat * Math.PI / 180;
    const dla = la2 - la1, dlo = (b.lon - a.lon) * Math.PI / 180;
    const h = Math.sin(dla / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dlo / 2) ** 2;
    return 2 * 6371000 * Math.asin(Math.sqrt(h));
  }
  function routeLen(stops) {
    const by = {}; D.S.forEach(s => by[s.id] = s);
    let m = 0; for (let i = 1; i < stops.length; i++) m += metres(by[stops[i - 1]], by[stops[i]]);
    return m;
  }

  /* ---------- 相機 ---------- */
  function create(stage, opt) {
    opt = opt || {};
    const st = {
      lon: opt.lon || 113.5405, lat: opt.lat || 22.1935, z: opt.z || 1.9,
      tilt: opt.tilt == null ? 54 : opt.tilt, rot: opt.rot || 0, tx: 0, ty: 0
    };
    const look = { pop: 1, blur: 1, light: 135, mood: 'day', labels: 'auto', grain: 1 };
    let target = Object.assign({}, st), anim = null, raf = 0, dead = false;
    const layers = { grat: true, parish: false, hull: false, squares: true, routes: true, city: true };
    let filterCats = null, eraMax = 2030, selected = null, activeRoute = null;

    const uid = 'm' + (++create.n);
    stage.innerHTML =
      `<div class="world"><div class="piece-layer"></div></div>
       <div class="tilt-band top"></div><div class="tilt-band bot"></div>
       <div class="vignette"></div><div class="stage-tags"></div>`;
    const world = stage.querySelector('.world');
    world.insertAdjacentHTML('afterbegin', baseSVG().replace(/id="mv/g, 'id="' + uid + 'mv').replace(/url\(#mv/g, 'url(#' + uid + 'mv'));
    const svg = world.querySelector('svg.basemap');
    svg.setAttribute('width', WM); svg.setAttribute('height', HM);
    const layer = stage.querySelector('.piece-layer');
    layer.style.width = WM + 'px'; layer.style.height = HM + 'px';
    world.style.width = WM + 'px'; world.style.height = HM + 'px';
    world.style.transformOrigin = '0 0';
    const tagsEl = stage.querySelector('.stage-tags');
    buildCity(svg);

    /* 海鳥：紙剪影，緩慢橫過 */
    const gulls = document.createElement('div');
    gulls.className = 'gulls'; gulls.setAttribute('aria-hidden', 'true');
    gulls.innerHTML = [0, 1, 2].map(i =>
      `<svg class="gull g${i}" viewBox="0 0 40 16" width="${26 + i * 6}"><path d="M2 10Q10 2 20 9Q30 2 38 10Q30 6 20 12Q10 6 2 10Z" fill="#4A4239" opacity=".72"/></svg>`).join('');
    stage.appendChild(gulls);

    /* 廣場：印在地面 */
    const sqG = svg.querySelector('.mv-squares');
    D.S.filter(s => s.cat === 'square').forEach(s => {
      const sc = .40, p = P.build(s);
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('transform', `translate(${px(s.lon) - p.w * sc / 2},${py(s.lat) - p.h * sc / 2}) scale(${sc})`);
      g.setAttribute('data-sq', s.id);
      g.innerHTML = p.s;
      g.style.cursor = 'pointer';
      g.addEventListener('click', e => { e.stopPropagation(); pick(s.id); });
      sqG.appendChild(g);
    });

    /* 立件 */
    const pieces = {};
    D.S.filter(s => s.cat !== 'square').forEach(s => {
      const a = P.standing(s, { scale: 1 });
      const el = document.createElement('div');
      el.className = 'piece'; el.dataset.id = s.id;
      el.style.left = px(s.lon) + 'px'; el.style.top = py(s.lat) + 'px';
      el.style.width = a.w + 'px'; el.style.height = a.h + 'px';
      el.innerHTML = a.svg + `<div class="pin"></div><div class="lbl">${s.zh}</div><div class="hit" role="button" tabindex="0" aria-label="${s.zh}"></div>`;
      const hit = el.querySelector('.hit');
      hit.addEventListener('click', e => { e.stopPropagation(); pick(s.id); });
      hit.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(s.id); } });
      hit.addEventListener('pointerenter', () => { el.classList.add('hot'); });
      hit.addEventListener('pointerleave', () => { el.classList.remove('hot'); });
      layer.appendChild(el);
      pieces[s.id] = { el, s, w: a.w, h: a.h, rise: 0 };
    });

    /* 旅遊塔：非遺產的城市地標，立起但不入清單 */
    if (G.ctx && G.ctx.tower) {
      const tw = document.createElement('div');
      tw.className = 'piece ctx';
      tw.style.left = px(G.ctx.tower.lon) + 'px'; tw.style.top = py(G.ctx.tower.lat) + 'px';
      tw.style.width = '40px'; tw.style.height = '120px';
      tw.innerHTML = `<svg class="pc" viewBox="0 0 40 120" width="40" height="120" aria-hidden="true">
        <ellipse cx="24" cy="116" rx="16" ry="4" fill="url(#PC_CONTACT)"/>
        ${P.cut('M17 116L18.5 40L21.5 40L23 116Z', '#CFC7B4', { sw: 1.1 })}
        ${P.cut('M10 40Q20 30 30 40L28 48Q20 44 12 48Z', '#B4AA95', { sw: 1.1 })}
        ${P.cut('M12 34Q20 26 28 34L28 40Q20 36 12 40Z', '#8FA8B4', { sw: 1 })}
        ${P.cut('M19 26L20 6L21 26Z', '#9A9384', { sw: .9 })}
      </svg>`;
      layer.appendChild(tw);
      pieces.__tower = { el: tw, s: { id: '__tower', lon: G.ctx.tower.lon, lat: G.ctx.tower.lat, cat: 'ctx', year: 0 }, w: 40, h: 120 };
    }

    function pick(id) {
      selected = id;
      Object.values(pieces).forEach(p => p.el.classList.toggle('sel', p.s.id === id));
      sqG.querySelectorAll('g').forEach(g => g.style.opacity = (g.dataset.sq === id ? 1 : ''));
      if (opt.onPick) opt.onPick(id);
      if (opt.sound) opt.sound('flap');
    }

    /* ---------- 套用 ---------- */
    function apply() {
      const c = st;
      const cx = px(c.lon), cy = py(c.lat);
      world.style.transform =
        `translate3d(${c.tx}px,${c.ty}px,0) scale(${c.z}) rotateX(${c.tilt}deg) rotateZ(${c.rot}deg) translate(${-cx}px,${-cy}px)`;
      const rect = stage.getBoundingClientRect();
      const W = rect.width, H = rect.height;
      const focusY = H * .48, band = H * .30;
      const cr = Math.cos(c.rot * Math.PI / 180), sr = Math.sin(c.rot * Math.PI / 180);
      const ct = Math.cos(c.tilt * Math.PI / 180);
      const s = .30 * look.pop * Math.pow(c.z, -.55);
      const maxBlur = 11 * look.blur;
      for (const id in pieces) {
        const p = pieces[id];
        const dx = (px(p.s.lon) - cx) * c.z, dy = (py(p.s.lat) - cy) * c.z;
        const xr = dx * cr - dy * sr, yr = dx * sr + dy * cr;
        const sy = H / 2 + c.ty + yr * ct;
        const off = Math.abs(sy - focusY) / band;
        const bl = Math.max(0, Math.min(1, off - .55)) * maxBlur;
        p.el.style.transform = `translate(-50%,-100%) rotateZ(${-c.rot}deg) rotateX(${-c.tilt}deg) scale(${s})`;
        p.el.style.filter = bl > .35 ? `blur(${bl.toFixed(2)}px)` : '';
        p.el.style.zIndex = String(1000 + Math.round(sy));
        const show = visible(p.s);
        p.el.classList.toggle('dim', !show);
        p.el.style.pointerEvents = show ? '' : 'none';
        const lbl = p.el.querySelector('.lbl');
        const want = look.labels === 'all' || (look.labels === 'auto' && (c.z > 2.35 || selected === id));
        if (lbl) lbl.style.display = want && show && p.s.cat !== 'ctx' ? '' : 'none';
      }
      sqG.style.opacity = layers.squares ? 1 : 0;
      svg.querySelector('.mv-city').style.opacity = layers.city ? 1 : 0;
      svg.querySelector('.mv-bridges').style.opacity = layers.city ? 1 : 0;
      svg.querySelector('.mv-grat').style.opacity = layers.grat ? 1 : 0;
      svg.querySelector('.mv-parish').style.opacity = layers.parish ? 1 : 0;
      svg.querySelector('.mv-hull').style.opacity = layers.hull ? 1 : 0;
      svg.querySelector('.mv-hull-line').style.opacity = layers.hull ? .9 : 0;
      D.S.filter(x => x.cat === 'square').forEach(x => {
        const g = sqG.querySelector(`[data-sq="${x.id}"]`);
        if (g) g.style.display = visible(x) && layers.squares ? '' : 'none';
      });
      if (opt.onCamera) opt.onCamera(st, metresPerPixel());
    }
    function visible(s) {
      if (s.cat === 'ctx') return true;
      if (filterCats && !filterCats.has(s.cat)) return false;
      if (s.year > eraMax) return false;
      return true;
    }
    function metresPerPixel() { return 111320 / (K * st.z); }

    function tick() {
      raf = 0; if (dead) return;
      if (anim) {
        const t = Math.min(1, (performance.now() - anim.t0) / anim.dur);
        const e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        for (const k of ['lon', 'lat', 'z', 'tilt', 'rot', 'tx', 'ty']) st[k] = anim.from[k] + (anim.to[k] - anim.from[k]) * e;
        if (t >= 1) { anim = null; if (opt.onSettle) opt.onSettle(); }
        apply();
        if (anim) raf = requestAnimationFrame(tick);
      } else apply();
    }
    function schedule() { if (!raf) raf = requestAnimationFrame(tick); }

    function setCamera(to, dur) {
      const t = Object.assign({}, st, to);
      if ((to.lon != null || to.lat != null) && to.tx == null) { t.tx = 0; t.ty = 0; }
      target = t;
      if (!dur) { Object.assign(st, t); anim = null; schedule(); return; }
      anim = { from: Object.assign({}, st), to: t, t0: performance.now(), dur };
      schedule();
    }

    /* ---------- 互動 ---------- */
    let drag = null, pinch = null;
    const pts = new Map();
    function down(e) {
      if (!opt.interactive) return;
      if (e.target.closest('.hit')) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 1) { drag = { x: e.clientX, y: e.clientY, tx: st.tx, ty: st.ty }; stage.classList.add('dragging'); anim = null; }
      if (pts.size === 2) { const a = [...pts.values()]; pinch = { d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y), z: st.z }; drag = null; }
      stage.setPointerCapture(e.pointerId);
    }
    function move(e) {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pts.size === 2) {
        const a = [...pts.values()]; const d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y);
        st.z = Math.max(.55, Math.min(6, pinch.z * d / pinch.d)); target.z = st.z; schedule(); return;
      }
      if (drag) {
        st.tx = drag.tx + (e.clientX - drag.x); st.ty = drag.ty + (e.clientY - drag.y);
        target.tx = st.tx; target.ty = st.ty; schedule();
      }
    }
    function up(e) {
      pts.delete(e.pointerId);
      if (pts.size < 2) pinch = null;
      if (pts.size === 0) { drag = null; stage.classList.remove('dragging'); }
    }
    function wheel(e) {
      if (!opt.interactive) return;
      e.preventDefault();
      const r = stage.getBoundingClientRect();
      const mx = e.clientX - r.left - r.width / 2, my = e.clientY - r.top - r.height / 2;
      const f = Math.exp(-e.deltaY * .0016);
      const nz = Math.max(.55, Math.min(6, st.z * f));
      const k = nz / st.z;
      st.tx = mx - (mx - st.tx) * k; st.ty = my - (my - st.ty) * k;
      st.z = nz; target = Object.assign({}, st); anim = null; schedule();
    }
    stage.addEventListener('pointerdown', down);
    stage.addEventListener('pointermove', move);
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', up);
    stage.addEventListener('wheel', wheel, { passive: false });
    stage.addEventListener('keydown', e => {
      const step = 46;
      if (e.key === 'ArrowLeft') { st.tx += step; } else if (e.key === 'ArrowRight') { st.tx -= step; }
      else if (e.key === 'ArrowUp') { st.ty += step; } else if (e.key === 'ArrowDown') { st.ty -= step; }
      else if (e.key === '+' || e.key === '=') { st.z = Math.min(6, st.z * 1.18); }
      else if (e.key === '-') { st.z = Math.max(.55, st.z / 1.18); }
      else return;
      e.preventDefault(); target = Object.assign({}, st); schedule();
    });

    /* ---------- 路線 ---------- */
    const routeG = svg.querySelector('.mv-routes');
    function setRoute(id) {
      activeRoute = id; routeG.innerHTML = '';
      if (!id) return;
      const r = D.ROUTES.find(x => x.id === id); if (!r) return;
      const by = {}; D.S.forEach(s => by[s.id] = s);
      const pts2 = r.stops.map(k => [px(by[k].lon), py(by[k].lat)]);
      let d = 'M' + pts2[0].join(' ');
      for (let i = 1; i < pts2.length; i++) {
        const a = pts2[i - 1], b = pts2[i];
        const mx = (a[0] + b[0]) / 2 + (b[1] - a[1]) * .12, my = (a[1] + b[1]) / 2 - (b[0] - a[0]) * .12;
        d += `Q${mx.toFixed(1)} ${my.toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
      }
      const halo = `<path d="${d}" fill="none" stroke="#F7F1E1" stroke-width="7" stroke-linecap="round" opacity=".85"/>`;
      const line = `<path class="rt" d="${d}" fill="none" stroke="${r.color}" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="10 7"/>`;
      routeG.innerHTML = halo + line;
      const el = routeG.querySelector('.rt');
      const L = el.getTotalLength();
      el.style.strokeDasharray = L; el.style.strokeDashoffset = L;
      el.getBoundingClientRect();
      el.style.transition = 'stroke-dashoffset 1.5s cubic-bezier(.3,.9,.3,1)';
      el.style.strokeDashoffset = '0';
      setTimeout(() => { el.style.strokeDasharray = '10 7'; el.style.transition = ''; }, 1600);
      r.stops.forEach((k, i) => {
        const s = by[k];
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('transform', `translate(${px(s.lon)},${py(s.lat)})`);
        g.innerHTML = `<circle r="9" fill="${r.color}" stroke="${INK}" stroke-width="1.6"/><text y="3.4" text-anchor="middle" font-family="Elite,monospace" font-size="10" fill="#F7F1E1">${i + 1}</text>`;
        routeG.appendChild(g);
      });
    }

    /* ---------- 標記（敘事用） ---------- */
    const markG = svg.querySelector('.mv-marks');
    function setMarks(ids) {
      markG.innerHTML = '';
      (ids || []).forEach(id => {
        const s = D.S.find(x => x.id === id); if (!s) return;
        const x = px(s.lon), y = py(s.lat);
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.innerHTML = `<circle cx="${x}" cy="${y}" r="26" fill="url(#PC_GLOW)"/>
          <path d="M${x - 20} ${y - 20}L${x + 20} ${y + 20}M${x + 20} ${y - 20}L${x - 20} ${y + 20}" stroke="${INK}" stroke-width="3.4" stroke-linecap="round" opacity=".8"/>`;
        markG.appendChild(g);
      });
    }
    function tag(text, lon, lat, cls) {
      const el = document.createElement('div');
      el.className = 'stag' + (cls ? ' ' + cls : ''); el.textContent = text;
      tagsEl.appendChild(el);
      const place = () => {
        const r = stage.getBoundingClientRect();
        const dx = (px(lon) - px(st.lon)) * st.z, dy = (py(lat) - py(st.lat)) * st.z;
        const cr = Math.cos(st.rot * Math.PI / 180), sr = Math.sin(st.rot * Math.PI / 180);
        const xr = dx * cr - dy * sr, yr = dx * sr + dy * cr;
        el.style.left = (r.width / 2 + st.tx + xr) + 'px';
        el.style.top = (r.height / 2 + st.ty + yr * Math.cos(st.tilt * Math.PI / 180)) + 'px';
      };
      place();
      requestAnimationFrame(() => el.classList.add('show'));
      return { el, place, remove() { el.classList.remove('show'); setTimeout(() => el.remove(), 320); } };
    }
    function clearTags() { [...tagsEl.children].forEach(c => c.remove()); }

    /* ---------- 外觀 ---------- */
    function setLook(o) { Object.assign(look, o); schedule(); }
    function setLayers(o) { Object.assign(layers, o); schedule(); }
    function setFilter(cats, era) { filterCats = cats; if (era != null) eraMax = era; schedule(); }
    function paintHull(on) { svg.querySelector('.mv-hull').style.transition = 'opacity .9s ease'; svg.querySelector('.mv-hull').style.opacity = on ? 1 : 0; svg.querySelector('.mv-hull-line').style.opacity = on ? .9 : 0; }

    /* 紙件依序立起 */
    function rise(order, stagger) {
      const ids = order || Object.keys(pieces);
      ids.forEach((id, i) => {
        const p = pieces[id]; if (!p) return;
        p.el.style.transition = 'none';
        p.el.style.setProperty('--rise', '0');
        setTimeout(() => {
          p.el.animate(
            [{ transform: p.el.style.transform + ' scaleY(0.02)' },
             { transform: p.el.style.transform + ' scaleY(1.12)', offset: .62 },
             { transform: p.el.style.transform + ' scaleY(0.97)', offset: .82 },
             { transform: p.el.style.transform + ' scaleY(1)' }],
            { duration: 760, easing: 'cubic-bezier(.2,.9,.3,1)' });
        }, i * (stagger == null ? 55 : stagger));
      });
    }

    apply();
    const ro = new ResizeObserver(() => schedule());
    ro.observe(stage);

    return {
      st, look, setCamera, setRoute, setMarks, setLook, setLayers, setFilter, paintHull,
      select: pick, tag, clearTags, rise, apply, metresPerPixel,
      get selected() { return selected; },
      destroy() { dead = true; ro.disconnect(); cancelAnimationFrame(raf); stage.innerHTML = ''; }
    };
  }

  create.n = 0;

  return { create, metres, routeLen, px, py, unlon, unlat, WM, HM, K };
})();