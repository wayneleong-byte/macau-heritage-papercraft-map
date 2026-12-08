/* 頁面組裝：敘事長卷、探索器控制台、路線、分析、導覽與聲音。 */
(function () {
  const D = window.MACAO, MV = window.MapView, P = window.PAPER, A = window.PaperAudio, C = window.Charts;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const byId = {}; D.S.forEach(s => byId[s.id] = s);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = t => t * t * (3 - 2 * t);
  const fmtM = m => m < 950 ? Math.round(m / 10) * 10 + ' 米' : (m / 1000).toFixed(2) + ' 公里';

  document.getElementById('pcdefs').innerHTML = P.DEFS;

  /* ---------- 聲音掣 ---------- */
  const sb = $('#soundBtn');
  function syncSound() {
    sb.classList.toggle('off', !A.on);
    sb.setAttribute('aria-pressed', String(A.on));
    sb.querySelector('.t').textContent = A.on ? '聲音 ON' : '聲音 OFF';
  }
  sb.addEventListener('click', () => { A.setOn(!A.on); syncSound(); if (A.on) A.play('flap'); });
  syncSound();

  /* ---------- 導覽 ---------- */
  const burger = $('#burger'), navlinks = $('#navlinks');
  burger.addEventListener('click', () => {
    const o = navlinks.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(o)); burger.textContent = o ? '✕' : '☰';
  });
  navlinks.addEventListener('click', e => { if (e.target.tagName === 'A') { navlinks.classList.remove('open'); burger.textContent = '☰'; } });
  const secs = ['story', 'map', 'routes', 'analysis', 'visit'].map(id => document.getElementById(id));
  function spy() {
    const y = window.scrollY + window.innerHeight * .34;
    let cur = secs[0].id;
    secs.forEach(s => { if (s.offsetTop <= y) cur = s.id; });
    $$('#navlinks a').forEach(a => a.classList.toggle('on', a.dataset.sec === cur));
  }

  /* ---------- 敘事 ---------- */
  const stepsEl = $('#storySteps');
  stepsEl.innerHTML = D.STORY.map((s, i) => {
    if (i === 0) return `<div class="step" data-i="0"><div class="hero-title">
      <span class="tag fig">${s.fig}</span>
      <div class="kicker">Historic Centre of Macao · UNESCO 2005</div>
      <h1>澳門歷史城區<br>三十件遺產的紙雕地圖</h1>
      <div class="pt">22 MONUMENTS &nbsp;+&nbsp; 8 SQUARES</div>
      <p class="lede">${s.lead}</p>
      <div class="hero-stats">
        <div class="st"><b>30</b><span>遺產點</span></div>
        <div class="st"><b>0.16</b><span>核心區 km²</span></div>
        <div class="st"><b>1488</b><span>最古老的一年</span></div>
        <div class="st"><b>2005</b><span>列入世遺</span></div>
      </div></div></div>`;
    return `<div class="step" data-i="${i}"><div class="step-card">
      <span class="tag fig">${s.fig}</span>
      <h2>${s.title}</h2><p>${s.lead}</p>
      <div class="note"><span class="big">${s.year}</span><span class="marker-note">${s.note}</span></div>
    </div></div>`;
  }).join('');

  const storyMap = MV.create($('#storyStage'), {
    interactive: false, lon: D.STORY[0].cam.lon, lat: D.STORY[0].cam.lat, z: D.STORY[0].cam.z, tilt: D.STORY[0].cam.tilt,
    sound: () => { }, onPick: id => { explorer.select(id); renderDetail(id); document.getElementById('map').scrollIntoView({ behavior: 'smooth' }); }
  });
  let storyIdx = -1, storyTags = [];
  function chapter(i) {
    if (i === storyIdx) return;
    storyIdx = i;
    const s = D.STORY[i];
    storyTags.forEach(t => t.remove()); storyTags = [];
    storyMap.setMarks(s.marks);
    storyMap.paintHull(i === 0 || i === D.STORY.length - 1);
    (s.marks || []).forEach((id, k) => {
      const t = byId[id]; if (!t) return;
      setTimeout(() => {
        storyTags.push(storyMap.tag(`${t.zh} · ${t.year}`, t.lon, t.lat + 0.00042));
        A.play('tick');
      }, 220 + k * 130);
    });
    if (s.note) setTimeout(() => storyTags.push(storyMap.tag(s.note, s.cam.lon + 0.0022, s.cam.lat - 0.0016, 'note')), 520);
    let ids = null;
    if (s.reveal === 'all') ids = D.S.filter(x => x.cat !== 'square').map(x => x.id);
    else if (s.reveal === 'churches') ids = D.S.filter(x => x.cat === 'church').map(x => x.id);
    else if (s.reveal === 'civic') ids = D.S.filter(x => ['civic', 'residence', 'temple', 'square'].includes(x.cat)).map(x => x.id);
    else if (Array.isArray(s.reveal)) ids = s.reveal.filter(x => byId[x] && byId[x].cat !== 'square');
    if (ids) storyMap.rise(ids, 70);
    A.play('flap');
  }
  function storyScroll() {
    const wrap = document.getElementById('story');
    const vh = window.innerHeight;
    const t = clamp((window.scrollY - wrap.offsetTop) / vh, 0, D.STORY.length - 1);
    const i = Math.floor(t), f = smooth(t - i);
    const a = D.STORY[i].cam, b = D.STORY[Math.min(i + 1, D.STORY.length - 1)].cam;
    const cardLeft = Math.round(t) % 2 === 0;
    const w = $('#storyStage').clientWidth || window.innerWidth;
    const off = (cardLeft ? 1 : -1) * w * (w < 860 ? 0 : 0.17);
    storyMap.setCamera({
      lon: a.lon + (b.lon - a.lon) * f, lat: a.lat + (b.lat - a.lat) * f,
      z: a.z + (b.z - a.z) * f, tilt: a.tilt + (b.tilt - a.tilt) * f, tx: off, ty: w < 860 ? -window.innerHeight * .12 : 0
    }, 0);
    chapter(Math.round(t));
    $('#scrollCue').style.opacity = t > .25 ? 0 : 1;
  }

  /* ---------- 探索器 ---------- */
  const explorer = MV.create($('#mapStage'), {
    interactive: true, lon: 113.5402, lat: 22.1936, z: 2.5, tilt: 54,
    sound: n => A.play(n),
    onPick: id => { renderDetail(id); markList(id); },
    onCamera: (st, mpp) => {
      $('#vZoom').textContent = st.z.toFixed(2) + '×';
      const c = $('#cZoom'); if (document.activeElement !== c) c.value = st.z.toFixed(2);
      const target = 80 * mpp;
      const nice = [10, 20, 50, 100, 200, 500, 1000, 2000].reduce((p, x) => Math.abs(x - target) < Math.abs(p - target) ? x : p, 10);
      $('#scaleTxt').textContent = nice >= 1000 ? (nice / 1000) + ' 公里' : nice + ' 米';
      $('#scaleBar').style.width = (nice / mpp) + 'px';
    }
  });

  /* 類別 chips */
  const catState = new Set(Object.keys(D.CATS));
  $('#catChips').innerHTML = Object.entries(D.CATS).map(([k, v]) =>
    `<button class="chip" data-cat="${k}" aria-pressed="true"><i style="background:${v.color}"></i>${v.zh}</button>`).join('');
  $('#catChips').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    const k = b.dataset.cat;
    if (catState.has(k)) catState.delete(k); else catState.add(k);
    b.setAttribute('aria-pressed', String(catState.has(k)));
    A.play('tick'); applyFilter();
  });
  $('#layerChips').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    const on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(on));
    explorer.setLayers({ [b.dataset.layer]: on }); A.play('flap');
  });

  /* 清單 */
  const listEl = $('#siteList');
  listEl.innerHTML = D.S.map(s => `<button class="sitem" data-id="${s.id}">
      <span class="no">${String(s.n).padStart(2, '0')}</span>
      <span class="nm">${s.zh}<em>${s.pt}</em></span>
      <span class="yr">${s.cat === 'square' ? '廣場' : s.year}</span></button>`).join('');
  listEl.addEventListener('click', e => {
    const b = e.target.closest('.sitem'); if (!b) return;
    const s = byId[b.dataset.id];
    explorer.select(s.id); renderDetail(s.id); markList(s.id);
    explorer.setCamera({ lon: s.lon, lat: s.lat, z: Math.max(explorer.st.z, 3.0) }, 760);
    A.play('flap');
  });
  function markList(id) { $$('.sitem').forEach(b => b.classList.toggle('on', b.dataset.id === id)); }

  let searchQ = '';
  function applyFilter() {
    explorer.setFilter(catState, +$('#cEra').value);
    let n = 0;
    $$('.sitem').forEach(b => {
      const s = byId[b.dataset.id];
      const okCat = catState.has(s.cat);
      const okEra = s.cat === 'square' ? true : s.year <= +$('#cEra').value;
      const q = searchQ.trim().toLowerCase();
      const okQ = !q || (s.zh + s.pt + s.en + s.year + s.yl).toLowerCase().includes(q);
      const show = okCat && okEra && okQ;
      b.classList.toggle('hide', !show); if (show) n++;
    });
    $('#listCount').textContent = `${n} / 30`;
  }
  $('#cSearch').addEventListener('input', e => { searchQ = e.target.value; applyFilter(); });

  /* 詳情 */
  function renderDetail(id) {
    const s = byId[id]; if (!s) return;
    $('#detailNo').textContent = 'NO. ' + String(s.n).padStart(2, '0');
    const art = s.cat === 'square'
      ? `<div style="padding:22px 0 14px">${P.flat(s, 1.5)}</div>`
      : P.standing(s, { scale: 1.02 }).svg;
    const cat = D.CATS[s.cat];
    $('#detailBody').innerHTML = `
      <div class="hero-art">${art}</div>
      <div class="dbody">
        <span class="tag" style="background:${cat.color};color:#F7F1E1">${cat.zh}</span>
        <h4>${s.zh}</h4><div class="pt">${s.pt}</div>
        <div class="meta">
          <span class="tag plain">${s.cat === 'square' ? '廣場前地' : s.year + ' · ' + s.yl}</span>
          <span class="tag plain">${s.lat.toFixed(5)}°N ${s.lon.toFixed(5)}°E</span>
        </div>
        <p class="d">${s.d}</p>
        <ul class="hi">${s.hi.map(h => `<li>${h}</li>`).join('')}</ul>
        <div class="factbox"><span>${s.fact.k}</span><b>${s.fact.v}</b><em>${s.fact.note}</em></div>
        <div class="btnrow" style="margin-top:12px">
          <button class="btn" id="dZoom">在地圖上放大</button>
          <button class="btn" id="dNear">找最近的鄰居</button>
        </div>
        <div id="dNearOut" style="margin-top:9px;font-family:var(--f-hei);font-size:12.5px;color:var(--ink-3)"></div>
      </div>`;
    $('#dZoom').addEventListener('click', () => { explorer.setCamera({ lon: s.lon, lat: s.lat, z: 4.1 }, 800); A.play('whoosh'); });
    $('#dNear').addEventListener('click', () => {
      const near = D.S.filter(x => x.id !== s.id).map(x => ({ x, d: MV.metres(s, x) })).sort((a, b) => a.d - b.d).slice(0, 3);
      $('#dNearOut').innerHTML = near.map(n => `<div>→ <b style="color:var(--terracotta)">${n.x.zh}</b> · ${fmtM(n.d)}</div>`).join('');
      A.play('tick');
    });
  }

  /* 控制台 */
  function bindRange(id, out, fn, fmt) {
    const el = $(id);
    el.addEventListener('input', () => { const v = +el.value; $(out).textContent = fmt(v); fn(v); });
  }
  bindRange('#cZoom', '#vZoom', v => explorer.setCamera({ z: v }, 0), v => v.toFixed(2) + '×');
  bindRange('#cTilt', '#vTilt', v => explorer.setCamera({ tilt: v }, 0), v => v + '°');
  bindRange('#cRot', '#vRot', v => explorer.setCamera({ rot: v }, 0), v => v + '°');
  bindRange('#cPop', '#vPop', v => explorer.setLook({ pop: v }), v => v.toFixed(2) + '×');
  bindRange('#cBlur', '#vBlur', v => explorer.setLook({ blur: v }), v => v.toFixed(2));
  bindRange('#cEra', '#vEra', v => { applyFilter(); }, v => v >= 2005 ? '全部' : '≤ ' + v);
  $('#cLabel').addEventListener('change', e => { explorer.setLook({ labels: e.target.value }); A.play('tick'); });

  /* 光照方位：改變紙件投影方向與舞台光 */
  const MOODS = {
    day: { tint: '176,130,70', amb: '#F3EBD9', edge: '#B08246', op: .30 },
    dusk: { tint: '150,80,40', amb: '#F0DCC0', edge: '#9C5A2C', op: .38 },
    night: { tint: '70,80,130', amb: '#DDE0E6', edge: '#4A5580', op: .34 }
  };
  function applyLight() {
    const az = +$('#cLight').value, mood = MOODS[$('#cMood').value];
    const rad = (az - 90) * Math.PI / 180;
    const dx = Math.cos(rad) * 7, dy = Math.sin(rad) * 7;
    document.documentElement.style.setProperty('--shadow-warm', mood.tint);
    $$('.map-shell, .story-stage').forEach(el => {
      el.style.background = `radial-gradient(120% 90% at ${50 - Math.cos(rad) * 26}% ${42 - Math.sin(rad) * 22}%, ${mood.amb} 0%, var(--board) 55%, var(--board-deep) 100%)`;
    });
    $$('#mapStage .piece, #storyStage .piece').forEach(p => {
      p.style.setProperty('--sx', dx.toFixed(2) + 'px');
      p.querySelector('.pc').style.filter = '';
      p.style.filter = p.style.filter;
    });
    const sh = document.getElementById('lightStyle') || (() => { const s = document.createElement('style'); s.id = 'lightStyle'; document.head.appendChild(s); return s; })();
    sh.textContent = `#mapStage .piece .pc, #storyStage .piece .pc{filter:drop-shadow(${dx.toFixed(2)}px ${dy.toFixed(2)}px 0 rgba(${mood.tint},${mood.op}));}
      #mapStage .piece, #storyStage .piece{--shadow-tint:rgba(${mood.tint},${mood.op});}`;
    $('#vLight').textContent = az + '°';
  }
  $('#cLight').addEventListener('input', applyLight);
  $('#cMood').addEventListener('change', () => { applyLight(); A.play('flap'); });

  $('#zIn').addEventListener('click', () => explorer.setCamera({ z: clamp(explorer.st.z * 1.3, .6, 5.5) }, 380));
  $('#zOut').addEventListener('click', () => explorer.setCamera({ z: clamp(explorer.st.z / 1.3, .6, 5.5) }, 380));
  $('#zFit').addEventListener('click', () => explorer.setCamera({ lon: 113.5402, lat: 22.1936, z: 2.5, tilt: 54, rot: 0 }, 700));
  $('#bReset').addEventListener('click', () => {
    $('#cZoom').value = 2.5; $('#cTilt').value = 54; $('#cPop').value = 1; $('#cBlur').value = 1;
    $('#cLight').value = 135; $('#cRot').value = 0; $('#cEra').value = 2005; $('#cLabel').value = 'auto'; $('#cMood').value = 'day';
    $('#vTilt').textContent = '54°'; $('#vPop').textContent = '1.00×'; $('#vBlur').textContent = '1.00';
    $('#vRot').textContent = '0°'; $('#vEra').textContent = '全部'; $('#cSearch').value = ''; searchQ = '';
    Object.keys(D.CATS).forEach(k => catState.add(k));
    $$('#catChips .chip').forEach(b => b.setAttribute('aria-pressed', 'true'));
    explorer.setLook({ pop: 1, blur: 1, labels: 'auto' });
    explorer.setLayers({ grat: true, parish: false, hull: false, squares: true, city: true });
    $$('#layerChips .chip').forEach(b => b.setAttribute('aria-pressed', String(['grat', 'squares', 'city'].includes(b.dataset.layer))));
    explorer.setRoute(null); activeRoute = null; paintRoutes();
    explorer.setCamera({ lon: 113.5402, lat: 22.1936, z: 2.5, tilt: 54, rot: 0 }, 620);
    applyLight(); applyFilter(); A.play('slap');
  });
  $('#bRandom').addEventListener('click', () => {
    const pool = D.S.filter(s => catState.has(s.cat));
    const s = pool[Math.floor(Math.random() * pool.length)];
    explorer.select(s.id); renderDetail(s.id); markList(s.id);
    explorer.setCamera({ lon: s.lon, lat: s.lat, z: 3.4, rot: Math.round((Math.random() * 2 - 1) * 18) }, 900);
    A.play('whoosh');
  });
  $('#bExport').addEventListener('click', () => {
    const svg = $('#mapStage svg.basemap').cloneNode(true);
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const defs = svg.querySelector('defs');
    defs.insertAdjacentHTML('beforeend', `<radialGradient id="PC_GLOW"><stop offset="0" stop-color="#EDBD2E" stop-opacity=".55"/><stop offset="100%" stop-color="#EDBD2E" stop-opacity="0"/></radialGradient>`);
    svg.insertAdjacentHTML('afterbegin', `<rect width="${MV.WM}" height="${MV.HM}" fill="#EFE6D3"/>`);
    const blob = new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n' + svg.outerHTML], { type: 'image/svg+xml' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'macao-heritage-map.svg'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    A.play('slap');
  });

  /* ---------- 路線 ---------- */
  let activeRoute = null;
  const routeCards = $('#routeCards');
  routeCards.innerHTML = D.ROUTES.map(r => {
    const m = MV.routeLen(r.stops), walk = m * 1.25;
    return `<button class="route" data-r="${r.id}">
      <div class="rn"><i style="background:${r.color}"></i>${r.name}</div>
      <div class="rs">${r.sub}</div><p>${r.desc}</p>
      <div class="rm"><span>步程 <b>${fmtM(walk)}</b></span><span>約 <b>${Math.round(walk / 75)} 分鐘</b></span><span><b>${r.stops.length}</b> 站</span></div>
    </button>`;
  }).join('');
  function paintRoutes() { $$('.route').forEach(b => b.classList.toggle('on', b.dataset.r === activeRoute)); }
  routeCards.addEventListener('click', e => {
    const b = e.target.closest('.route'); if (!b) return;
    const id = b.dataset.r;
    activeRoute = activeRoute === id ? null : id;
    paintRoutes();
    explorer.setRoute(activeRoute);
    const r = D.ROUTES.find(x => x.id === id);
    if (activeRoute) {
      $('#routeName').textContent = r.name;
      let html = '<div style="display:grid;gap:6px">';
      r.stops.forEach((k, i) => {
        const s = byId[k];
        const seg = i ? MV.metres(byId[r.stops[i - 1]], s) * 1.25 : 0;
        html += `<div style="display:grid;grid-template-columns:26px 1fr auto;gap:9px;align-items:center;border-bottom:1px dashed var(--rule);padding:5px 2px">
          <span style="font-family:var(--f-elite);color:${r.color}">${String(i + 1).padStart(2, '0')}</span>
          <span><b style="color:var(--ink)">${s.zh}</b> <span style="color:var(--ink-3);font-size:12px">${s.pt}</span></span>
          <span style="font-family:var(--f-elite);font-size:12px;color:var(--ink-3)">${i ? '+' + fmtM(seg) : '起點'}</span></div>`;
      });
      html += '</div>';
      $('#routeSteps').innerHTML = html;
      const lons = r.stops.map(k => byId[k].lon), lats = r.stops.map(k => byId[k].lat);
      explorer.setCamera({ lon: (Math.min(...lons) + Math.max(...lons)) / 2, lat: (Math.min(...lats) + Math.max(...lats)) / 2, z: 2.2 }, 900);
      document.getElementById('map').scrollIntoView({ behavior: 'smooth' });
      A.play('whoosh');
    } else {
      $('#routeName').textContent = '尚未選擇';
      $('#routeSteps').innerHTML = '選一條路線，這裏會列出每一段的方向與距離。';
    }
  });

  /* ---------- 分析 ---------- */
  const reach = C.reach($('#chReach'));
  C.cats($('#chCats')); C.era($('#chEra')); C.fusion($('#chFusion'));
  C.land($('#chLand')); C.nest($('#chNest')); C.hills($('#chHills'));

  const span = 2025 - 1488;
  const density = Math.round(30 / 0.16);
  const kpis = [
    { v: '30', u: '個遺產點', s: '22 建築 + 8 廣場' },
    { v: '0.16', u: 'km² 核心區', s: '緩衝範圍 1.23 km²' },
    { v: String(span), u: '年跨度', s: '1488 → 2025' },
    { v: fmtM(reach.max.d), u: '最遠兩點直線', s: reach.max.a.zh + ' ↔ ' + reach.max.b.zh },
    { v: String(density), u: '點 / km²', s: '核心區內的遺產密度' },
    { v: '3,493萬', u: '2024 入境旅客', s: '澳門統計暨普查局' }
  ];
  $('#kpis').innerHTML = kpis.map(k => `<div class="kpi"><b>${k.v}</b><span class="u">${k.u}</span><span class="s">${k.s}</span></div>`).join('');

  const nChurch = D.S.filter(s => s.cat === 'church').length;
  const nSq = D.S.filter(s => s.cat === 'square').length;
  $('#findCats').innerHTML = `教堂 <b>${nChurch}</b> 座、廣場 <b>${nSq}</b> 個，兩者合計佔 <b>${((nChurch + nSq) / 30 * 100).toFixed(0)}%</b>。這說明城區的骨架是「宗教建築 + 公共空間」，而不是紀念碑的集合。`;
  const early = D.S.filter(s => s.cat !== 'square' && s.year < 1650).length;
  const late = D.S.filter(s => s.cat !== 'square' && s.year >= 1800).length;
  $('#findEra').innerHTML = `1650 年前建成的有 <b>${early}</b> 座，1800 年後的有 <b>${late}</b> 座。兩個高峰：十六世紀末的傳教期，與十九世紀的市政與商業期——中間的十七世紀主要是軍事工程。`;
  const nMix = D.S.filter(s => s.cat !== 'square' && C.fusionOf(s.id) === 'mix').length;
  $('#findFusion').innerHTML = `明確的中西合璧只有 <b>${nMix}</b> 座（鄭家大屋、盧家大屋、大三巴、雪地殿），但它們正是這處世遺的論證核心：共存不是並排，而是同一棟建築裏的互相滲透。`;
  $('#findReach').innerHTML = `<b>${(reach.within400 / reach.total * 100).toFixed(0)}%</b> 的點對相距不到 400 米；最遠一對是 ${reach.max.a.zh} 與 ${reach.max.b.zh}，僅 <b>${fmtM(reach.max.d)}</b>。整個城區可以用一次散步讀完。`;
  $('#findNest').innerHTML = `核心區只佔全澳面積 <b>${(0.16 / 33.3 * 100).toFixed(2)}%</b>，卻承載了澳門幾乎全部四百年的城市記憶。`;
  $('#findLand').innerHTML = `1912 年澳門只有 <b>11.6 km²</b>，2024 年已是 <b>33.3 km²</b>——增長 <b>${(33.3 / 11.6).toFixed(1)} 倍</b>。同期核心區的 0.16 km² 幾乎沒有變動：填海長出的是新城，不是舊城。`;
  $('#findMain').innerHTML = `
    <p style="margin:0 0 12px">把三十個點放在同一張地圖上，會看到三件在其他世界遺產城區少見的事。</p>
    <p style="margin:0 0 12px"><b>一、密度。</b>核心區 0.16 km² 裏有 30 個遺產點，平均每平方公里 <b>${density}</b> 個；任兩點之間 ${(reach.within400 / reach.total * 100).toFixed(0)}% 不到 400 米。它不是「一組景點」，而是一整片可以步行的城市肌理——這正是 UNESCO 把它列為「城區」而非單體紀念碑的原因。</p>
    <p style="margin:0 0 12px"><b>二、並置的尺度。</b>三街會館與市政署大樓相距不足一百米；哪吒廟與大三巴牌坊只隔約二十米；天主教的主教座堂與新教的基督教墳場同在半島北端。兩種議事、兩種信仰、兩種喪葬，被壓縮在幾個街廓之內，而且沒有互相取代。</p>
    <p style="margin:0 0 12px"><b>三、時間的斷面。</b>1835 年的大火把聖保祿教堂燒成一面牆，1888 年的哪吒廟就在它旁邊立起來；1622 年的夯土城牆今天只剩 18.5 米，卻與 1865 年的現代燈塔同屬一份名錄。災難沒有清空城市，而是讓不同年代的東西留在同一個斷面上。</p>
    <p style="margin:0">所以這頁的地圖刻意把廣場印在地面、把建築立成紙雕：<b>廣場是連接組織，建築是節點</b>。讀澳門歷史城區，要讀的是那些波浪鋪地怎樣把三十個節點縫成一片城。</p>`;

  /* ---------- 來源 ---------- */
  $('#srcList').innerHTML = D.SOURCES.map(s => `<li><a href="${s.u}" target="_blank" rel="noopener">${s.t}</a></li>`).join('');

  /* ---------- 入場與滾動 ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  $$('.reveal').forEach(el => io.observe(el));

  let ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => { ticking = false; storyScroll(); spy(); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  /* ---------- 啟動 ---------- */
  applyLight(); applyFilter(); storyScroll(); spy();
  setTimeout(() => storyMap.rise(null, 42), 260);
  setTimeout(() => { explorer.rise(null, 26); }, 500);
  setTimeout(() => { renderDetail('paul'); markList('paul'); explorer.select('paul'); }, 900);
})();