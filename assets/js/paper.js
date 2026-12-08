/* 紙雕構件工廠：每個遺產點都是一張「印好、剪下、立起」的卡。
   規則：平張有厚度、啞光、單一側光、暖色投影、切邊（暗線＋向光側淡唇）、
   每個印刷面都是 3–5 層剪紙拼貼（3 個以上明度階 + 一個對比裝飾）。 */
window.PAPER = (function () {
  const INK = '#23201C';
  const SH = '#A8763C';
  const LIT = 'url(#PC_LIT)';

  const TONES = {
    cream:     { base: '#F2E7CE', mid: '#E2D2AE', dark: '#C9B489', trim: '#FBF6E7' },
    butter:    { base: '#EFD9A0', mid: '#DFC079', dark: '#C2A055', trim: '#FBF3DC' },
    stone:     { base: '#CFC7B4', mid: '#B4AA95', dark: '#948A76', trim: '#E7E0CF' },
    grey:      { base: '#B9B3A6', mid: '#9C9689', dark: '#7C7669', trim: '#D6D0C2' },
    sage:      { base: '#A8BEA6', mid: '#8CA68C', dark: '#6C866E', trim: '#DCE7D8' },
    ochre:     { base: '#E0B678', mid: '#C99A57', dark: '#A87C3E', trim: '#F5E3C0' },
    vermilion: { base: '#C4523A', mid: '#A8402C', dark: '#832E1F', trim: '#F0D9A8' },
    pink:      { base: '#E8C3B4', mid: '#D3A392', dark: '#B2806E', trim: '#F8E7DC' }
  };
  const ROOF = { base: '#C0492F', mid: '#A23B25', dark: '#7E2C1A', trim: '#E08A63' };
  const GOLD = { base: '#D9A441', mid: '#B9862C', dark: '#8E6519' };
  const MOSS = { base: '#5C8A6A', mid: '#456B52', dark: '#2F4C3B' };

  function cut(d, fill, o) {
    o = o || {};
    const sw = o.sw == null ? 1.5 : o.sw;
    let s = '';
    if (o.shadow !== false) s += `<path d="${d}" fill="${SH}" opacity="${o.so == null ? .30 : o.so}" transform="translate(${o.sx == null ? 2.2 : o.sx},${o.sy == null ? 3 : o.sy})"/>`;
    s += `<path d="${d}" fill="${fill}"/>`;
    if (o.lip !== false) s += `<path d="${d}" fill="none" stroke="${LIT}" stroke-width="${o.lw == null ? 2.6 : o.lw}" stroke-linejoin="round"/>`;
    if (sw > 0) s += `<path d="${d}" fill="none" stroke="${o.edge || INK}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
    return s;
  }
  const R = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`;
  const rr = (x, y, w, h, f, o) => cut(R(x, y, w, h), f, o);
  const pg = (pts, f, o) => cut('M' + pts.map(p => p.join(' ')).join('L') + 'Z', f, o);
  const ci = (cx, cy, r, f, o) => cut(`M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, f, o);
  function arch(x, y, w, h, f, o) {
    const r = w / 2;
    return cut(`M${x} ${y + h}V${y + r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h}Z`, f, o);
  }
  function pointArch(x, y, w, h, f, o) {
    const r = w / 2;
    return cut(`M${x} ${y + h}V${y + r * 1.1}Q${x} ${y} ${x + r} ${y}Q${x + w} ${y} ${x + w} ${y + r * 1.1}V${y + h}Z`, f, o);
  }
  const noS = { shadow: false, sw: 1, lw: 1.6 };

  /* 中式燕尾脊：兩端起翹的屋頂 */
  function swoopRoof(x, y, w, h, up) {
    const u = up == null ? h * .55 : up;
    return `M${x - w * .07} ${y + h}Q${x + w * .04} ${y + h - u} ${x + w * .16} ${y + h - u * .5}`
      + `L${x + w * .5} ${y}L${x + w * .84} ${y + h - u * .5}`
      + `Q${x + w * .96} ${y + h - u} ${x + w * 1.07} ${y + h}`
      + `Q${x + w * .5} ${y + h * .55} ${x - w * .07} ${y + h}Z`;
  }
  function tileRows(x, y, w, h, n, f) {
    let s = '';
    for (let i = 1; i < n; i++) {
      const yy = y + h * i / n;
      s += `<path d="M${x + 2} ${yy}Q${x + w / 2} ${yy + 2.4} ${x + w - 2} ${yy}" fill="none" stroke="${f}" stroke-width="1.1" opacity=".75"/>`;
    }
    return s;
  }
  function cross(x, y, s, f) {
    return rr(x - s * .12, y - s, s * .24, s * 1.5, f, noS) + rr(x - s * .45, y - s * .62, s * .9, s * .22, f, noS);
  }
  function steps(x, y, w, n, t) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const ww = w + i * 9, xx = x - i * 4.5, yy = y + i * 4.2;
      s += rr(xx, yy, ww, 4.4, i % 2 ? t.mid : t.base, { sw: 1.2, sx: 1.4, sy: 2 });
    }
    return s;
  }
  function quoins(x, y, w, h, n, f) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const yy = y + (h - 6) * i / (n - 1 || 1);
      s += rr(x, yy, 6, 4.4, f, noS) + rr(x + w - 6, yy, 6, 4.4, f, noS);
    }
    return s;
  }
  function shell(cx, cy, r, f) {
    let s = ci(cx, cy, r, f, noS);
    for (let i = -2; i <= 2; i++) s += `<path d="M${cx} ${cy + r * .8}L${cx + i * r * .38} ${cy - r * .78}" stroke="${INK}" stroke-width=".9" opacity=".55" fill="none"/>`;
    return s;
  }

  /* ---------------- 建築原型 ---------------- */
  const A = {};

  A.church = function (v) {
    const t = TONES[v.tone || 'cream'], W = 116, H = 138;
    let s = '';
    const twoT = v.towers === 2, oneT = v.towers === 1;
    if (v.dome) {
      s += cut(`M40 62Q40 26 58 22Q76 26 76 62Z`, t.mid, { sx: 2, sy: 3 });
      s += rr(52, 12, 12, 12, t.trim, { sw: 1.2 }) + ci(58, 10, 3.4, GOLD.base, noS);
      s += `<path d="M46 60Q46 32 58 27" fill="none" stroke="${t.trim}" stroke-width="2.4" opacity=".8"/>`;
    }
    if (twoT) {
      [10, 86].forEach(x => {
        s += rr(x, 34, 20, 78, t.base, {}) + quoins(x, 40, 20, 66, 4, t.trim);
        s += pg([[x - 3, 34], [x + 10, 14], [x + 23, 34]], ROOF.base, {});
        s += arch(x + 5, 44, 10, 16, t.dark, noS) + cross(x + 10, 12, 7, GOLD.base);
        s += rr(x - 2, 32, 24, 4, t.trim, { sw: 1.1 });
      });
    } else if (oneT) {
      s += rr(80, 26, 22, 86, t.base, {}) + quoins(80, 34, 22, 72, 4, t.trim);
      s += pg([[77, 26], [91, 8], [105, 26]], ROOF.base, {});
      s += arch(85, 38, 12, 18, t.dark, noS) + cross(91, 6, 7, GOLD.base);
      s += rr(78, 24, 26, 4, t.trim, { sw: 1.1 });
    }
    s += rr(24, 58, 68, 56, t.base, {});
    s += rr(24, 58, 68, 7, ROOF.base, { sw: 1.2 });
    s += tileRows(24, 58, 68, 7, 3, ROOF.dark);
    [30, 46, 66, 82].forEach(x => { s += rr(x, 66, 5, 46, t.trim, { sw: 1, shadow: false }); });
    s += quoins(24, 68, 68, 44, 3, t.mid);
    const ped = v.pediment === 'scroll'
      ? `M22 58Q30 40 44 40Q58 30 72 40Q86 40 94 58Z`
      : `M22 58L58 32L94 58Z`;
    s += cut(ped, t.mid, {});
    s += shell(58, 50, 7, t.trim);
    s += arch(48, 84, 20, 30, '#3A2E24', { sw: 1.3 });
    s += `<path d="M58 86V113" stroke="${t.dark}" stroke-width="1.2"/>`;
    s += ci(58, 74, 6.4, v.tone === 'stone' ? t.dark : '#6E8FA8', noS) + ci(58, 74, 3, t.trim, noS);
    if (v.tiers === 3) { s += rr(30, 46, 56, 5, t.trim, { sw: 1 }) + rr(36, 38, 44, 5, t.trim, { sw: 1 }); }
    s += steps(30, 114, 56, 3, TONES.stone);
    s += rr(14, 126, 88, 5, TONES.stone.mid, { sw: 1.2 });
    return { w: W, h: H, s };
  };

  A.ruins = function () {
    const t = TONES.stone, W = 128, H = 168;
    let s = '';
    const tiers = [
      { x: 4, w: 120, y: 128, h: 34 },
      { x: 12, w: 104, y: 96, h: 32 },
      { x: 24, w: 80, y: 68, h: 28 },
      { x: 38, w: 52, y: 44, h: 24 },
      { x: 48, w: 32, y: 24, h: 20 }
    ];
    tiers.forEach((T, i) => {
      s += rr(T.x, T.y, T.w, T.h, i % 2 ? t.base : t.mid, {});
      s += rr(T.x - 2, T.y - 4, T.w + 4, 5, t.trim, { sw: 1.2 });
      const n = [4, 4, 3, 2, 0][i];
      for (let k = 0; k < n; k++) {
        const cx = T.x + T.w * (k + .5) / n;
        s += rr(cx - 3, T.y + 4, 6, T.h - 8, t.trim, { sw: 1, shadow: false });
        s += rr(cx - 4.4, T.y + 3, 8.8, 3, t.dark, noS);
      }
      if (i === 0) {
        s += arch(50, 136, 28, 26, '#3A2E24', { sw: 1.3 });
        s += arch(16, 140, 16, 22, '#4A3B2E', { sw: 1.2 }) + arch(96, 140, 16, 22, '#4A3B2E', { sw: 1.2 });
      }
      if (i === 1) { [30, 64, 98].forEach(cx => { s += arch(cx - 7, 104, 14, 18, t.dark, noS); }); }
      if (i === 2) { s += ci(64, 82, 8, t.trim, noS) + shell(64, 82, 6, t.mid); }
      if (i === 3) { s += ci(64, 56, 5.4, GOLD.base, noS); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; s += `<path d="M${64 + Math.cos(a) * 7} ${56 + Math.sin(a) * 7}L${64 + Math.cos(a) * 11} ${56 + Math.sin(a) * 11}" stroke="${GOLD.mid}" stroke-width="1.3"/>`; } }
    });
    s += pg([[48, 24], [64, 8], [80, 24]], t.mid, {}) + cross(64, 6, 8, GOLD.base);
    [[24, 96, 1], [104, 96, -1], [38, 68, 1], [90, 68, -1]].forEach(([x, y, d]) => {
      s += cut(`M${x} ${y}q${d * 12} -2 ${d * 12} -12q0 -8 ${-d * 7} -8q${-d * 6} 0 ${-d * 5} 7q${d * 1} 5 ${d * 6} 3`, t.trim, { sw: 1.2 });
    });
    s += `<path d="M8 132h112M16 100h96M28 72h72" stroke="${t.dark}" stroke-width="1" opacity=".5" fill="none"/>`;
    s += steps(34, 162, 60, 2, TONES.stone);
    return { w: W, h: H, s };
  };

  A.temple = function (v) {
    const t = TONES[v.tone === 'grey' ? 'grey' : 'vermilion'];
    const small = v.small, halls = v.halls || 1;
    const W = small ? 78 : 118, H = small ? 74 : 112;
    let s = '';
    s += rr(small ? 6 : 10, H - 14, W - (small ? 12 : 20), 8, TONES.stone.mid, { sw: 1.2 });
    for (let i = 0; i < halls; i++) {
      const f = 1 - i * .17;
      const w = (W - 26) * f, x = (W - w) / 2;
      const bodyH = small ? 24 : 26, y = H - 18 - (i + 1) * (bodyH + 8) + 8;
      s += rr(x + 4, y + 8, w - 8, bodyH, t.base, {});
      s += rr(x + 4, y + 8, w - 8, 4, t.dark, noS);
      const dw = (w - 8) * .3;
      s += arch(x + w / 2 - dw / 2, y + 16, dw, bodyH - 8, '#3A2A22', { sw: 1.2 });
      if (!small) { s += rr(x + 8, y + 16, 8, 10, GOLD.mid, noS) + rr(x + w - 16, y + 16, 8, 10, GOLD.mid, noS); }
      const rh = v.roof === 'flat' ? 10 : 16;
      s += cut(swoopRoof(x, y - rh + 10, w, rh, v.roof === 'flat' ? 2 : 9), i % 2 ? ROOF.mid : ROOF.base, {});
      s += tileRows(x + 4, y - rh + 12, w - 8, rh - 4, 3, ROOF.dark);
      s += rr(x + w * .3, y - rh + 6, w * .4, 3.4, GOLD.base, { sw: 1 });
      if (v.roof !== 'flat') {
        s += ci(x + w * .5, y - rh + 4, 3.2, GOLD.base, noS);
        s += pg([[x - 2, y - rh + 10], [x + 6, y - rh + 2], [x + 8, y - rh + 10]], GOLD.mid, { sw: 1 });
        s += pg([[x + w - 8, y - rh + 10], [x + w - 6, y - rh + 2], [x + w + 2, y - rh + 10]], GOLD.mid, { sw: 1 });
      }
    }
    if (!small) {
      s += `<circle cx="${W / 2 - 22}" cy="${H - 34}" r="6" fill="none" stroke="${GOLD.dark}" stroke-width="2"/>`;
      s += `<circle cx="${W / 2 - 22}" cy="${H - 34}" r="3" fill="none" stroke="${GOLD.dark}" stroke-width="1.4"/>`;
      s += ci(W / 2 + 24, H - 30, 4, TONES.stone.trim, noS);
    }
    return { w: W, h: H, s };
  };

  A.fort = function (v) {
    const t = TONES.stone, W = 146, H = 96;
    let s = '';
    s += pg([[6, 90], [16, 52], [40, 42], [106, 42], [130, 52], [140, 90]], t.mid, {});
    s += pg([[16, 52], [40, 42], [106, 42], [130, 52], [124, 58], [22, 58]], t.base, { sw: 1.2 });
    for (let i = 0; i < 11; i++) { const x = 22 + i * 9.4; s += rr(x, 34, 6, 9, t.base, { sw: 1.1 }); }
    s += `<path d="M12 74h122M18 62h110" stroke="${t.dark}" stroke-width="1.1" opacity=".55" fill="none"/>`;
    s += quoins(16, 60, 114, 26, 3, t.trim);
    const n = v.cannons || 5;
    for (let i = 0; i < n; i++) {
      const x = 26 + i * (94 / (n - 1));
      s += rr(x - 5, 28, 12, 5, '#4A4038', { sw: 1 }) + rr(x + 4, 26, 12, 3.4, '#3A322B', { sw: 1 });
      s += ci(x - 4, 34, 2.6, '#5A4E42', noS);
    }
    s += rr(112, 6, 2.4, 30, '#5A4E42', { sw: 1 });
    s += pg([[114, 8], [136, 13], [114, 20]], '#B8402C', { sw: 1.2 });
    s += arch(62, 66, 20, 24, '#3A2E24', { sw: 1.3 });
    s += steps(52, 90, 40, 2, TONES.stone);
    return { w: W, h: H, s };
  };

  A.guia = function () {
    const t = TONES.cream, W = 132, H = 142;
    let s = '';
    [[16, 96, 16], [104, 100, 14], [92, 92, 12]].forEach(([x, y, r]) => {
      s += pg([[x - r, y], [x, y - r * 2.1], [x + r, y]], MOSS.mid, {});
      s += pg([[x - r * .7, y - r * .7], [x, y - r * 2.5], [x + r * .7, y - r * .7]], MOSS.base, { sw: 1.1 });
      s += rr(x - 2, y - 2, 4, 8, '#6B5236', noS);
    });
    s += pg([[8, 132], [16, 104], [116, 104], [124, 132]], TONES.stone.mid, {});
    for (let i = 0; i < 10; i++) s += rr(18 + i * 10, 98, 6, 8, TONES.stone.base, { sw: 1 });
    s += rr(28, 78, 40, 28, t.base, {}) + pg([[24, 78], [48, 62], [72, 78]], ROOF.base, {});
    s += rr(44, 52, 8, 12, t.trim, { sw: 1.1 }) + arch(45.5, 55, 5, 7, '#4A3B2E', noS);
    s += cross(48, 50, 6, GOLD.base);
    s += arch(42, 88, 12, 18, '#3A2E24', { sw: 1.2 });
    s += rr(82, 34, 20, 72, t.base, {});
    s += `<path d="M84 104V38" stroke="${t.trim}" stroke-width="3" opacity=".85" fill="none"/>`;
    s += rr(78, 30, 28, 6, t.mid, { sw: 1.2 });
    s += rr(84, 14, 16, 16, '#F6E9C8', { sw: 1.3 }) + rr(84, 14, 16, 4, '#6E8FA8', noS);
    s += pg([[80, 14], [92, 2], [104, 14]], '#B8402C', {});
    s += ci(92, 0, 2.6, GOLD.base, noS);
    s += rr(80, 100, 24, 6, TONES.stone.base, { sw: 1.2 });
    s += `<path d="M10 118h112" stroke="${TONES.stone.dark}" stroke-width="1.1" opacity=".5" fill="none"/>`;
    return { w: W, h: H, s };
  };

  A.barracks = function (v) {
    const t = TONES.ochre, W = 158, H = 92;
    let s = '';
    s += rr(8, 40, 142, 44, t.base, {});
    s += rr(8, 36, 142, 6, t.trim, { sw: 1.2 });
    for (let i = 0; i < 15; i++) s += pg([[10 + i * 9.4, 36], [14.7 + i * 9.4, 28], [19.4 + i * 9.4, 36]], t.mid, { sw: 1 });
    const n = v.arches || 7;
    for (let i = 0; i < n; i++) {
      const x = 14 + i * (130 / n);
      s += pointArch(x, 48, 130 / n - 6, 30, '#4A3A2A', { sw: 1.2 });
      s += pointArch(x + 2, 50, 130 / n - 10, 26, '#6B563C', { shadow: false, sw: .9 });
    }
    s += rr(6, 78, 146, 6, t.mid, { sw: 1.2 });
    s += rr(66, 12, 26, 26, t.base, {}) + pg([[62, 12], [79, 0], [96, 12]], ROOF.base, {});
    s += pointArch(73, 18, 12, 16, '#4A3A2A', noS);
    s += `<path d="M12 62h134" stroke="${t.dark}" stroke-width="1" opacity=".45" fill="none"/>`;
    s += steps(58, 84, 42, 2, TONES.stone);
    return { w: W, h: H, s };
  };

  A.theatre = function (v) {
    const t = TONES.sage, W = 122, H = 104;
    let s = '';
    s += rr(14, 44, 94, 48, t.base, {});
    s += pg([[10, 44], [61, 20], [112, 44]], t.mid, {});
    s += pg([[26, 40], [61, 26], [96, 40]], t.trim, { sw: 1.1 });
    s += ci(61, 35, 4.6, GOLD.base, noS);
    s += rr(10, 42, 102, 5, t.trim, { sw: 1.2 });
    const n = v.bays || 5;
    for (let i = 0; i < n; i++) {
      const x = 20 + i * (82 / n);
      s += arch(x, 54, 82 / n - 6, 26, '#F3EAD2', { sw: 1.2 });
      s += `<path d="M${x + (82 / n - 6) / 2} 56V78" stroke="${t.dark}" stroke-width="1"/>`;
      s += rr(x - 2, 50, 82 / n - 2, 3, t.trim, noS);
    }
    [16, 104].forEach(x => s += rr(x, 48, 5, 44, t.trim, { sw: 1 }));
    s += rr(12, 88, 98, 5, t.dark, { sw: 1.1 });
    s += steps(38, 92, 46, 3, TONES.stone);
    return { w: W, h: H, s };
  };

  A.civic = function (v) {
    const t = TONES[v.tone || 'cream'], W = 124, H = 108;
    let s = '';
    s += rr(12, 40, 100, 54, t.base, {});
    s += rr(10, 36, 104, 6, t.trim, { sw: 1.2 });
    s += pg([[40, 36], [62, 20], [84, 36]], t.mid, {}) + ci(62, 30, 4, GOLD.base, noS);
    if (v.arcade) {
      for (let i = 0; i < 4; i++) s += arch(18 + i * 24, 66, 18, 28, '#4A3B2E', { sw: 1.2 });
      for (let i = 0; i < 4; i++) s += arch(18 + i * 24, 44, 18, 16, '#6E8FA8', { sw: 1.1 });
    } else {
      for (let i = 0; i < 5; i++) s += rr(18 + i * 19, 46, 12, 18, '#6E8FA8', { sw: 1.1 }) + rr(16 + i * 19, 44, 16, 3, t.trim, noS);
      if (v.portico) {
        s += rr(46, 62, 32, 32, t.mid, { sw: 1.2 });
        [48, 58, 68].forEach(x => s += rr(x, 66, 4, 28, t.trim, { sw: 1 }));
        s += pg([[42, 62], [62, 50], [82, 62]], t.trim, { sw: 1.2 });
      } else {
        s += arch(52, 70, 20, 24, '#3A2E24', { sw: 1.2 });
      }
    }
    s += quoins(12, 46, 100, 46, 3, t.mid);
    s += rr(10, 90, 104, 5, t.dark, { sw: 1.1 });
    s += steps(40, 94, 44, 3, TONES.stone);
    return { w: W, h: H, s };
  };

  A.library = function (v) {
    const t = TONES[v.tone || 'butter'], W = 116, H = 104;
    let s = '';
    s += rr(16, 42, 84, 52, t.base, {});
    s += pg([[10, 42], [30, 24], [86, 24], [106, 42]], ROOF.base, {});
    s += tileRows(14, 26, 88, 14, 3, ROOF.dark);
    s += rr(14, 40, 88, 5, t.trim, { sw: 1.2 });
    for (let i = 0; i < 4; i++) {
      const x = 22 + i * 20;
      s += arch(x, 48, 14, 18, '#6E8FA8', { sw: 1.1 }) + rr(x - 2, 46, 18, 3, t.trim, noS);
      s += arch(x, 72, 14, 20, '#4A3B2E', { sw: 1.1 });
    }
    s += rr(14, 66, 88, 4, t.mid, { sw: 1.1 });
    [16, 96].forEach(x => s += rr(x, 46, 4, 46, t.trim, { sw: 1 }));
    s += steps(38, 94, 40, 3, TONES.stone);
    s += pg([[100, 94], [108, 70], [116, 94]], MOSS.mid, { sw: 1.1 });
    s += rr(106, 90, 4, 8, '#6B5236', noS);
    return { w: W, h: H, s };
  };

  A.villa = function (v) {
    const t = TONES[v.tone || 'cream'], W = 124, H = 106;
    let s = '';
    s += rr(20, 44, 80, 50, t.base, {});
    s += pg([[14, 44], [34, 26], [86, 26], [106, 44]], ROOF.base, {});
    s += tileRows(18, 28, 84, 14, 3, ROOF.dark);
    s += rr(18, 42, 84, 5, t.trim, { sw: 1.2 });
    for (let i = 0; i < 3; i++) { const x = 28 + i * 24; s += arch(x, 50, 16, 18, '#6E8FA8', { sw: 1.1 }); s += rr(x - 2, 48, 20, 3, t.trim, noS); }
    s += rr(24, 72, 72, 4, t.mid, { sw: 1.1 });
    for (let i = 0; i < 4; i++) s += arch(26 + i * 18, 78, 13, 16, '#4A3B2E', { sw: 1.1 });
    s += steps(44, 94, 36, 3, TONES.stone);
    [[8, 96, 13], [112, 98, 12]].forEach(([x, y, r]) => {
      s += pg([[x - r, y], [x, y - r * 2.2], [x + r, y]], MOSS.mid, {});
      s += pg([[x - r * .7, y - r * .8], [x, y - r * 2.6], [x + r * .7, y - r * .8]], MOSS.base, { sw: 1.1 });
    });
    return { w: W, h: H, s };
  };

  A.mansion = function (v) {
    const t = TONES.grey, W = 138, H = 100;
    let s = '';
    const courts = v.courts || 2;
    s += rr(6, 74, 126, 18, t.mid, {});
    for (let i = 0; i < courts; i++) {
      const w = 118 - i * 26, x = (W - w) / 2, y = 70 - i * 22;
      s += rr(x, y - 16, w, 22, t.base, {});
      s += cut(swoopRoof(x - 4, y - 30, w + 8, 16, 5), i % 2 ? '#6E6A60' : '#7C7669', {});
      s += tileRows(x, y - 28, w, 12, 3, '#5A564E');
      s += `<path d="M${x - 6} ${y - 24}q-6 -12 4 -16q6 -2 6 6" fill="none" stroke="${INK}" stroke-width="1.4"/>`;
      s += `<path d="M${x + w + 6} ${y - 24}q6 -12 -4 -16q-6 -2 -6 6" fill="none" stroke="${INK}" stroke-width="1.4"/>`;
      const dw = 14;
      s += rr(x + w / 2 - dw / 2, y - 8, dw, 14, '#8E3A26', { sw: 1.2 });
      s += rr(x + w / 2 - dw / 2 - 3, y - 10, dw + 6, 3, GOLD.mid, noS);
      if (i === 0) { [x + 12, x + w - 22].forEach(xx => s += rr(xx, y - 8, 10, 10, '#B9B3A6', { sw: 1 }) + `<path d="M${xx + 5} ${y - 8}v10M${xx} ${y - 3}h10" stroke="${INK}" stroke-width=".9"/>`); }
    }
    s += rr(6, 88, 126, 5, t.dark, { sw: 1.1 });
    s += `<path d="M10 80h118" stroke="${t.dark}" stroke-width="1" opacity=".5" fill="none"/>`;
    return { w: W, h: H, s };
  };

  A.cemetery = function () {
    const t = TONES.cream, W = 126, H = 92;
    let s = '';
    s += rr(8, 62, 110, 22, t.mid, {});
    for (let i = 0; i < 9; i++) {
      const x = 14 + i * 12;
      s += cut(`M${x} 62V50q0 -7 5 -7q5 0 5 7v12Z`, i % 2 ? t.base : t.trim, { sw: 1.1, sx: 1.4, sy: 2 });
      s += `<path d="M${x + 5} 48v8M${x + 2} 51h6" stroke="${INK}" stroke-width=".9" opacity=".7"/>`;
    }
    s += rr(50, 26, 26, 36, t.base, {}) + pg([[46, 26], [63, 12], [80, 26]], ROOF.base, {});
    s += arch(58, 40, 10, 22, '#3A2E24', { sw: 1.2 }) + cross(63, 10, 6, GOLD.base);
    [[16, 62, 11], [104, 62, 12], [92, 60, 9]].forEach(([x, y, r]) => {
      s += pg([[x - r * .55, y], [x, y - r * 3], [x + r * .55, y]], MOSS.dark, {});
      s += pg([[x - r * .4, y - r], [x, y - r * 3.3], [x + r * .4, y - r]], MOSS.mid, { sw: 1 });
    });
    s += rr(4, 82, 118, 6, TONES.stone.mid, { sw: 1.2 });
    s += rr(56, 62, 14, 22, '#4A3B2E', { sw: 1.2 });
    return { w: W, h: H, s };
  };

  A.wall = function () {
    const W = 140, H = 74;
    const bands = ['#C9B48C', '#B79E74', '#A88C63', '#C2A87E', '#9C8259'];
    let s = '';
    s += pg([[6, 66], [12, 22], [128, 18], [134, 66]], '#B79E74', {});
    bands.forEach((f, i) => {
      const y = 24 + i * 8.6;
      s += cut(`M${10 + i * .5} ${y}L${130 - i * .4} ${y - 1.4}L${131 - i * .4} ${y + 7}L${9 + i * .5} ${y + 8.4}Z`, f, { sw: .9, sx: 1, sy: 1.4, so: .22 });
    });
    s += `<path d="M20 30q6 4 12 0M60 44q7 4 14 0M96 34q6 4 12 0" stroke="#8A7048" stroke-width="1.2" fill="none" opacity=".7"/>`;
    [[26, 20], [58, 17], [96, 19], [118, 21]].forEach(([x, y]) => {
      s += pg([[x - 7, y + 3], [x - 2, y - 8], [x + 2, y - 4], [x + 7, y + 3]], MOSS.mid, { sw: 1 });
    });
    s += rr(4, 64, 132, 6, TONES.stone.mid, { sw: 1.2 });
    return { w: W, h: H, s };
  };

  /* 廣場：印在地面上的葡式碎石鋪裝（不立起） */
  A.square = function (v) {
    const W = 120, H = 78;
    let s = '';
    const dark = '#6B6459', light = '#F2EAD6';
    s += `<path d="M6 40Q30 12 60 12Q90 12 114 40Q90 66 60 66Q30 66 6 40Z" fill="${light}" stroke="#8A7F6C" stroke-width="1.4"/>`;
    if (v.pattern === 'radial') {
      for (let i = 0; i < 14; i++) {
        const a = i * Math.PI * 2 / 14;
        s += `<path d="M60 40L${60 + Math.cos(a) * 52} ${40 + Math.sin(a) * 26}" stroke="${dark}" stroke-width="1.7" opacity=".5"/>`;
      }
      s += `<ellipse cx="60" cy="40" rx="16" ry="8" fill="${light}" stroke="${dark}" stroke-width="1.4" opacity=".8"/>`;
    } else {
      for (let i = -2; i < 8; i++) {
        const y = 16 + i * 7;
        s += `<path d="M8 ${y}Q34 ${y - 6} 60 ${y}Q86 ${y + 6} 112 ${y}" fill="none" stroke="${dark}" stroke-width="2.2" opacity=".5"/>`;
      }
      s += `<path d="M6 40Q30 12 60 12Q90 12 114 40Q90 66 60 66Q30 66 6 40Z" fill="none" stroke="#8A7F6C" stroke-width="1.4"/>`;
    }
    if (v.fountain) {
      s += `<ellipse cx="60" cy="40" rx="11" ry="5.6" fill="#8FA8B4" stroke="#4A4239" stroke-width="1.2"/>`;
      s += `<path d="M60 40V30M56 32q4 -6 8 0" fill="none" stroke="#4A4239" stroke-width="1.2"/>`;
    }
    return { w: W, h: H, s };
  };

  function build(site) {
    const fn = A[site.piece] || A.civic;
    return fn(site.pv || {});
  }

  /* 立起的紙件：含接地陰影與鉸鏈底座 */
  function standing(site, opts) {
    opts = opts || {};
    const p = build(site);
    const pad = 16;
    const w = p.w + pad * 2, h = p.h + pad + 10;
    const scale = opts.scale || 1;
    const contact = `<ellipse cx="${w / 2 + 5}" cy="${h - 6}" rx="${p.w * .46}" ry="${p.w * .12}" fill="url(#PC_CONTACT)"/>`;
    const base = `<path d="M${pad - 4} ${h - 9}h${p.w + 8}" stroke="${INK}" stroke-width="1.2" opacity=".35" fill="none"/>`;
    return {
      w, h, px: w * scale, py: h * scale,
      svg: `<svg class="pc" viewBox="0 0 ${w} ${h}" width="${w * scale}" height="${h * scale}" aria-hidden="true">${contact}<g transform="translate(${pad},${pad})">${p.s}</g>${base}</svg>`
    };
  }

  function flat(site, scale) {
    const p = A.square(site.pv || {});
    return `<svg viewBox="0 0 ${p.w} ${p.h}" width="${p.w * scale}" height="${p.h * scale}" aria-hidden="true">${p.s}</svg>`;
  }

  /* 全域 defs：向光側淡唇漸層 + 接地陰影 */
  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <linearGradient id="PC_LIT" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFFAE8" stop-opacity=".92"/>
      <stop offset=".42" stop-color="#FFFAE8" stop-opacity=".22"/>
      <stop offset=".72" stop-color="#FFFAE8" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="PC_CONTACT"><stop offset="0" stop-color="#8A5F28" stop-opacity=".42"/><stop offset="65%" stop-color="#8A5F28" stop-opacity=".18"/><stop offset="100%" stop-color="#8A5F28" stop-opacity="0"/></radialGradient>
    <radialGradient id="PC_GLOW"><stop offset="0" stop-color="#EDBD2E" stop-opacity=".55"/><stop offset="100%" stop-color="#EDBD2E" stop-opacity="0"/></radialGradient>
  </defs></svg>`;

  return { build, standing, flat, DEFS, TONES, cut, rr, pg, ci, arch, INK };
})();