/* Projektivideot: yksi käsikirjoitus, kolme pituutta. Piirto, ajoitus, soitto ja tallennus.
   Ajoituksen idea on YouTube-tiivistimestä: kuva seuraa selostajan virkkeitä. */
const Filmi = (() => {
  const W = 1280, H = 720, LEAD = .7, GAP = .2, PAUSE = .5, TAIL = 1.8, PI = Math.PI;
  const cl = x => Math.max(0, Math.min(1, x)), out = x => 1 - (1 - cl(x)) ** 3, io = x => { x = cl(x); return x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2; }, back = x => { x = cl(x) - 1; return 1 + 2.4 * x ** 3 + 1.4 * x * x; };
  const rgba = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
  const lum = h => { const n = parseInt(h.slice(1), 16); return (.299 * (n >> 16) + .587 * (n >> 8 & 255) + .114 * (n & 255)) / 255; };
  const F = '"Archivo", "Arial Black", Arial, sans-serif';
  const font = (g, px, w = 800, st = 'normal') => { g.font = `${w} ${px}px ${F}`; try { g.fontStretch = st; } catch {} };
  const wrap = (g, s, w) => { const o = []; let l = ''; for (const x of String(s).split(/\s+/)) { const n = l ? l + ' ' + x : x; if (l && g.measureText(n).width > w) { o.push(l); l = x; } else l = n; } if (l) o.push(l); return o; };
  const fit = (g, s, w, h, max, min = 24, wt = 800, st = 'normal', lh = 1.06) => { for (let px = max; ; px -= 2) { font(g, px, wt, st); const l = wrap(g, s, w); if (px <= min || (l.length * px * lh <= h && l.every(x => g.measureText(x).width <= w))) { if (l.length > 1) for (let q = w * .97; q > w * .45; q *= .97) { const m = wrap(g, s, q); if (m.length > l.length || m.some(x => g.measureText(x).width > q)) break; l.splice(0, l.length, ...m); } return { px, l, h: l.length * px * lh, wt, st, lh }; } } };
  const put = (g, f, x, y, c) => { font(g, f.px, f.wt, f.st); g.fillStyle = c; f.l.forEach((l, i) => g.fillText(l, x, y + (i + .8) * f.px * f.lh)); };
  /* rivit nousevat maskin takaa yksi kerrallaan */
  const rise = (g, f, x, y, c, u, d = .09) => { font(g, f.px, f.wt, f.st); f.l.forEach((l, i) => { const a = out((u - i * d) / .55); if (a <= 0) return; const yy = y + i * f.px * f.lh; g.save(); g.beginPath(); g.rect(x - 20, yy - f.px * .12, W, f.px * 1.24); g.clip(); g.fillStyle = c; g.fillText(l, x, yy + f.px * .8 * f.lh + (1 - a) * f.px * 1.15); g.restore(); }); };

  /* ---------- Ajoitus ---------- */
  function timeline(film, min) {
    let t = LEAD; const S = film.scenes.filter(s => s.v <= min), scenes = S.map((s, i) => { const a = i ? t : 0, lines = s.lines.map(l => { const r = { ...l, a: t, z: t + l.d }; t = r.z + GAP; return r; }); t += PAUSE; return { ...s, a, z: t, lines }; });
    const total = t + TAIL; scenes.at(-1).z = total; return { ...film, scenes, total, min };
  }

  /* ---------- Taustakuviot ---------- */
  const M = {
    hex(g, t, c) { const r = 58, w = r * Math.sqrt(3); g.lineWidth = 1.5; for (let j = -1; j < 9; j++) for (let i = -1; i < 14; i++) { const x = i * w + (j & 1) * w / 2 - t * 5 % w, y = j * r * 1.5, k = .5 + .5 * Math.sin(i * 1.7 + j * 2.3 + t * .8); g.beginPath(); for (let q = 0; q < 6; q++) { const a = q * PI / 3 + PI / 6; g[q ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r * .96, y + Math.sin(a) * r * .96); } g.closePath(); g.strokeStyle = rgba(c.acc, .06 + .16 * k * k); g.stroke(); if (k > .97) { g.fillStyle = rgba(c.acc, .10); g.fill(); } } },
    wave(g, t, c) { g.lineWidth = 2; for (let j = 0; j < 13; j++) { g.beginPath(); for (let x = 0; x <= W; x += 16) { const y = 40 + j * 54 + Math.sin(x * .006 + t * .7 + j * .6) * 26 * Math.sin(x * .0025 + j + t * .2); g[x ? 'lineTo' : 'moveTo'](x, y); } g.strokeStyle = rgba(j % 4 ? c.acc : c.acc2, .13); g.stroke(); } },
    dots(g, t, c) { for (let j = 0; j < 15; j++) for (let i = 0; i < 27; i++) { const x = 16 + i * 48, y = 16 + j * 48, k = .5 + .5 * Math.sin((x + y) * .008 - t * 1.4); g.fillStyle = rgba(k > .8 ? c.acc2 : c.acc, .07 + .2 * k ** 3); g.beginPath(); g.arc(x, y, 2 + 5 * k ** 3, 0, 7); g.fill(); } },
    topo(g, t, c) { g.lineWidth = 1.6; for (let j = 0; j < 12; j++) { g.beginPath(); for (let a = 0; a <= 64; a++) { const q = a / 64 * PI * 2, r = 60 + j * 62 + 26 * Math.sin(q * 3 + j * .4 + t * .2) + 14 * Math.sin(q * 5 - t * .3); g[a ? 'lineTo' : 'moveTo'](930 + Math.cos(q) * r * 1.25, 380 + Math.sin(q) * r); } g.strokeStyle = rgba(c.acc, .17 - j * .007); g.stroke(); } },
    rays(g, t, c) { g.save(); g.translate(W * .72, H * 1.12); for (let i = 0; i < 26; i++) { const a = -PI + i / 26 * PI + Math.sin(t * .12) * .1; g.fillStyle = rgba(i % 2 ? c.acc : c.acc2, i % 2 ? .10 : .035); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 1500, a, a + PI / 26); g.fill(); } g.restore(); },
    grid(g, t, c) { g.lineWidth = 1.4; const y0 = 330; for (let i = -14; i <= 14; i++) { g.beginPath(); g.moveTo(W / 2 + i * 46, y0); g.lineTo(W / 2 + i * 260, H); g.strokeStyle = rgba(c.acc, .14); g.stroke(); } for (let k = 0; k < 12; k++) { const p = ((k + t * .5 % 1) / 12) ** 2.4; g.beginPath(); g.moveTo(0, y0 + p * (H - y0)); g.lineTo(W, y0 + p * (H - y0)); g.strokeStyle = rgba(c.acc, .05 + p * .22); g.stroke(); } },
    loop(g, t, c) { g.lineWidth = 3; for (let j = 0; j < 7; j++) { g.beginPath(); for (let a = 0; a <= 120; a++) { const q = a / 120 * PI * 2, s = (300 + j * 70) / (1 + Math.sin(q) ** 2); g[a ? 'lineTo' : 'moveTo'](W * .62 + Math.cos(q) * s * 1.25, H / 2 + Math.sin(q) * Math.cos(q) * s * 1.35); } g.strokeStyle = rgba(j % 2 ? c.acc2 : c.acc, .10); g.stroke(); } for (let k = 0; k < 9; k++) { const q = t * .5 + k * .7, s = 510 / (1 + Math.sin(q) ** 2); g.fillStyle = rgba(c.acc, .5); g.beginPath(); g.arc(W * .62 + Math.cos(q) * s * 1.25, H / 2 + Math.sin(q) * Math.cos(q) * s * 1.35, 5, 0, 7); g.fill(); } },
  };
  function ground(g, c, t, m, flip) { g.fillStyle = flip ? c.acc : c.bg; g.fillRect(0, 0, W, H); M[m]?.(g, t, flip ? { ...c, acc: c.bg, acc2: c.bg } : c); }

  /* ---------- Kuvat ---------- */
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
  const shadow = (g, x, y, w, h, r, a = .34) => { g.save(); for (let i = 5; i > 0; i--) { g.fillStyle = `rgba(0,0,0,${a / 9})`; rr(g, x - i * 5, y - i * 3 + 22, w + i * 10, h + i * 7, r + i * 5); g.fill(); } g.restore(); };
  const cover = (g, im, x, y, w, h, z = 1, fx = .5, fy = .5) => { const s = Math.max(w / im.width, h / im.height) * z, iw = w / s, ih = h / s; g.drawImage(im, (im.width - iw) * fx, (im.height - ih) * fy, iw, ih, x, y, w, h); };
  /* kallistettu ruutu: kuva piirretään kapeina pystysiivuina, joiden korkeus muuttuu */
  function tilt(g, im, x, y, w, h, k, z, fx, fy) {
    if (Math.abs(k) < .01) { shadow(g, x, y, w, h, 14); g.save(); rr(g, x, y, w, h, 14); g.clip(); cover(g, im, x, y, w, h, z, fx, fy); g.restore(); return; }
    const N = 72, s = Math.max(w / im.width, h / im.height) * z, iw = w / s, ih = h / s, sx = (im.width - iw) * fx, sy = (im.height - ih) * fy; shadow(g, x + 10, y + 14, w - 20, h - 10, 10);
    for (let i = 0; i < N; i++) { const a = i / N, sc = 1 + k * (a - .5), hh = h * sc; g.drawImage(im, sx + a * iw, sy, iw / N + .6, ih, x + a * w, y + (h - hh) / 2, w / N + 1, hh); }
  }
  function phone(g, im, x, y, h, rot = 0, fy = 0) { const w = h * .485; g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(rot); g.translate(-w / 2, -h / 2); shadow(g, 0, 0, w, h, 34); g.fillStyle = '#0a0c12'; rr(g, 0, 0, w, h, h * .062); g.fill(); g.save(); rr(g, 9, 9, w - 18, h - 18, h * .05); g.clip(); const vw = w - 18, vh = h - 18, ih = vw * im.height / im.width; if (ih < vh - 1) { g.drawImage(im, 0, im.height - 3, im.width, 2, 9, 9 + ih - 2, vw, vh - ih + 4); g.drawImage(im, 9, 9, vw, ih); } else cover(g, im, 9, 9, vw, vh, 1, .5, fy); g.restore(); g.strokeStyle = 'rgba(255,255,255,.34)'; g.lineWidth = 2; rr(g, 1, 1, w - 2, h - 2, h * .061); g.stroke(); g.restore(); }

  /* vino värikenttä kuvan taakse; side -1 = vasen reuna */
  const panel = (g, c, x, u, fill = c.mid, edge = c.acc, side = 1) => { const a = out((u + .1) / .7), y = H * (1 - a) * side, far = side > 0 ? W + 10 : -10, th = 12 * side; g.fillStyle = fill; g.beginPath(); g.moveTo(x + 150, y); g.lineTo(far, y); g.lineTo(far, H + y); g.lineTo(x, H + y); g.fill(); g.fillStyle = edge; g.beginPath(); g.moveTo(x + 150, y); g.lineTo(x + 150 + th, y); g.lineTo(x + th, H + y); g.lineTo(x, H + y); g.fill(); };
  /* ---------- Kohtaukset ---------- */
  function list(g, s, t, x, y, w, c, px = 32) { const L = s.lines.filter(l => l.show); if (!L.length) return y; for (const l of L) { const a = out((t - l.a + .1) / .5); const f = fit(g, l.show, w - 40, 1e3, px, px, 600, 'normal', 1.16); if (a > 0) { g.save(); g.globalAlpha = a; g.translate((1 - a) * -26, 0); g.fillStyle = c.acc; g.save(); g.translate(x + 9, y + f.px * .58); g.rotate(PI / 4 + (1 - a) * 2); g.fillRect(-8, -8, 16, 16); g.restore(); put(g, f, x + 38, y, c.fg); g.restore(); } y += f.h + 16; } return y; }
  const K = {
    open(g, f, s, u, t, c, im) {
      ground(g, c, t, f.motif, f.inv); const i = im(s.imgs?.[0]), ink = f.inv ? (lum(c.acc) > .45 ? '#0b0f16' : '#fff') : c.fg;
      if (i) { const a = back((u - .1) / .9); panel(g, c, i.height > i.width ? 770 : 820, u, f.inv ? c.bg : c.acc, c.fg); if (i.height > i.width) phone(g, i, 878, 66 + (1 - a) * 700, 620, .05 - .02 * u / 8, 0); else tilt(g, i, 690 + (1 - a) * 640, 150 - u * 1.2, 660, 420, -.20 + .02 * u, 1.04 + u * .004, .3, .1); }
      const w = i ? (i.height > i.width ? 730 : 590) : 1080, st = u < .35 ? 'normal' : 'ultra-expanded', T = fit(g, f.name, w, 260, 124, 44, 900, 'ultra-expanded', .98), sub = fit(g, f.tag, w - 20, 150, 38, 26, 600, 'normal', 1.18), y = 330 - (T.h + sub.h + 30) / 2;
      const b = out((u - .1) / .5); g.fillStyle = f.inv ? ink : c.acc; g.fillRect(80, y - 34, 120 * b, 10); rise(g, { ...T, st: 'ultra-expanded' }, 76, y, ink, u - .15); g.save(); g.globalAlpha *= out((u - .75) / .5); put(g, sub, 80, y + T.h + 28, f.inv ? ink : c.dim); g.restore();
    },
    shot(g, f, s, u, t, c, im) {
      ground(g, c, t, f.motif); const i = im(s.imgs[0]), a = out(u / .8), r = s.flip ? -1 : 1, d = s.z - s.a, z = 1.03 + .10 * io(u / d), X = s.flip ? -40 : 560; panel(g, c, s.flip ? 330 : 800, u, c.mid, c.acc, r);
      if (i) tilt(g, i, X + (1 - a) * 420 * r, 112, 760, 480, (-.17 + .05 * u / d) * r, z, s.fx ?? .5, s.fy ?? .2);
      const x = s.flip ? 770 : 80, w = 440, T = fit(g, s.head, w, 250, 60, 34, 800, 'expanded', 1.04), n = s.lines.filter(l => l.show).length, y = n ? 150 : 350 - T.h / 2; rise(g, T, x, y, c.fg, u - .15); list(g, s, t, x, y + T.h + 34, w, c, 29);
    },
    phone(g, f, s, u, t, c, im) {
      ground(g, c, t, f.motif); const I = s.imgs.map(im).filter(Boolean), n = I.length, h = n > 2 ? 560 : 600, w = h * .485, sp = n > 2 ? 205 : 265, x0 = (n > 1 ? 1240 : 1170) - w - sp * (n - 1); panel(g, c, x0 - 40, u);
      I.forEach((i, k) => { const a = back((u - .1 - k * .16) / .8); phone(g, i, x0 + k * sp, 60 + (n > 1 ? Math.abs(k - (n - 1) / 2) * 22 : 0) + (1 - a) * 720 + Math.sin(t * .8 + k) * 5, h, (k - (n - 1) / 2) * .045, io((u - 1.5) / Math.max(4, s.z - s.a - 2)) * (s.scroll ?? 0)); });
      const W0 = Math.max(380, x0 - 130), T = fit(g, s.head, W0, 260, 62, 32, 800, 'expanded', 1.04), m = s.lines.filter(l => l.show).length, y = m ? 140 : 350 - T.h / 2; rise(g, T, 80, y, c.fg, u - .1); list(g, s, t, 80, y + T.h + 32, W0, c, 29);
    },
    full(g, f, s, u, t, c, im) {
      const i = im(s.imgs[0]), d = s.z - s.a; if (i) cover(g, i, 0, 0, W, H, 1.04 + .10 * u / d, .5 + .12 * Math.sin(u * .1), s.fy ?? .3); else ground(g, c, t, f.motif);
      const q = g.createLinearGradient(0, 250, 0, H); q.addColorStop(0, rgba(c.bg, 0)); q.addColorStop(.62, rgba(c.bg, .88)); q.addColorStop(1, rgba(c.bg, .97)); g.fillStyle = q; g.fillRect(0, 0, W, H);
      const T = fit(g, s.head, 1080, 190, 78, 40, 900, 'expanded', 1), y = 606 - T.h; g.fillStyle = c.acc; g.fillRect(80, y - 28, 110 * out((u - .1) / .5), 9); rise(g, T, 80, y, c.fg, u - .15);
    },
    number(g, f, s, u, t, c) {
      ground(g, c, t, f.motif, true); const ink = lum(c.acc) > .5 ? '#0b0f16' : '#ffffff', m = !/\d\.\d/.test(s.value) && s.value.match(/^([^\d]*)([\d\s]+)([.,]\d+)?(.*)$/), a = out((u - .15) / 1.3); let v = s.value; if (m && a < 1) { const dec = (m[3] || '').length - 1, n = parseFloat(m[2].replace(/\s/g, '') + (m[3] || '').replace(',', '.')) * a; v = m[1] + (dec > 0 ? n.toFixed(dec).replace('.', ',') : Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, ' ')) + m[4]; }
      const T = { px: s.value.length < 3 ? 440 : 330 }; for (; T.px > 90; T.px -= 4) { font(g, T.px, 900, 'ultra-expanded'); if (g.measureText(s.value).width <= 1120) break; } T.h = T.px * .9; if (/[,pgyjqQ]/.test(s.value)) T.h += T.px * .13; const un = fit(g, s.head, 1000, 150, 50, 30, 700, 'expanded', 1.12), y = 340 - (T.h + un.h + 24) / 2; font(g, T.px, 900, 'ultra-expanded'); g.fillStyle = ink; g.fillText(v, 72, y + T.px * .8); rise(g, un, 80, y + T.h + 24, ink, u - .5);
      const L = s.lines.filter(l => l.show); if (L.length) { const l = L.at(-1), k = out((t - l.a) / .5); g.save(); g.globalAlpha = k * .9; const q = fit(g, l.show, 1000, 60, 30, 24, 600); put(g, q, 80, y + T.h + un.h + 48, ink); g.restore(); }
    },
    bars(g, f, s, u, t, c) {
      ground(g, c, t, f.motif); const T = fit(g, s.head, 1100, 130, 58, 34, 800, 'expanded', 1.04); rise(g, T, 80, 70, c.fg, u - .1); const y0 = 70 + T.h + 48, n = s.bars.length, row = Math.min(n < 3 ? 190 : 120, (630 - y0) / n), mx = Math.max(...s.bars.map(b => b[1])), np = n < 3 ? 56 : 38; font(g, np, 900, 'expanded'); const LM = 780 - Math.max(...s.bars.map(b => g.measureText(b[2] || b[1]).width));
      s.bars.forEach(([lb, v, tx], k) => { const a = out((u - .5 - k * .22) / .9), y = y0 + k * row, hh = row * .56, L = LM * v / mx * a; const q = fit(g, lb, 300, row, n < 3 ? 38 : 30, 20, 600, 'normal', 1.08); put(g, q, 80, y + hh / 2 - q.h / 2, c.fg); g.fillStyle = v === mx ? c.acc : c.mid; g.beginPath(); g.moveTo(410, y); g.lineTo(410 + L, y); g.lineTo(410 + L - Math.min(16, L), y + hh); g.lineTo(410, y + hh); g.fill(); g.save(); g.globalAlpha = a; font(g, np, 900, 'expanded'); g.fillStyle = c.fg; g.fillText(tx || String(v), 410 + L + 16, y + hh / 2 + np * .35); g.restore(); });
    },
    steps(g, f, s, u, t, c) {
      ground(g, c, t, f.motif); const T = fit(g, s.head, 1110, 190, 84, 40, 900, 'expanded', 1.02); rise(g, T, 80, 78, c.fg, u - .1); const L = s.lines.filter(l => l.show).slice(0, 4), n = L.length, gp = 20, w = (1120 - gp * (n - 1)) / n, y = Math.max(280, 78 + T.h + 44), h = 636 - y, px = Math.min(...L.map(l => fit(g, l.show, w - 70, h * .42, 44, 24, 700, 'normal', 1.1).px));
      L.forEach((l, k) => { const a = back((t - l.a + .15) / .6), x = 80 + k * (w + gp), hot = k === n - 1; if (a <= 0) return; g.save(); g.globalAlpha = cl(a * 2); g.translate(0, (1 - a) * 90); g.fillStyle = hot ? c.acc : c.mid; g.beginPath(); g.moveTo(x + 22, y); g.lineTo(x + w, y); g.lineTo(x + w - 22, y + h); g.lineTo(x, y + h); g.fill(); const ink = lum(hot ? c.acc : c.mid) > .5 ? '#0b0f16' : '#fff'; font(g, 104, 900, 'ultra-expanded'); g.fillStyle = hot ? ink : c.acc; g.fillText(k + 1, x + 36, y + 112); const q = fit(g, l.show, w - 70, h, px, px, 700, 'normal', 1.1); put(g, q, x + 34, y + h - q.h - 30, ink); g.restore(); });
    },
    mosaic(g, f, s, u, t, c, im) {
      g.fillStyle = c.bg; g.fillRect(0, 0, W, H); const I = s.imgs.map(im).filter(Boolean), cw = 268, ch = 201, off = u * 26; g.save(); g.translate(W / 2, H / 2); g.rotate(-.13); g.translate(-W / 2, -H / 2);
      if (I.length) for (let j = -1; j < 5; j++) for (let i = -2; i < 8; i++) { const k = ((i * 5 + j * 3) % I.length + I.length * 9) % I.length, a = back((u - (i + j + 3) * .05) / .6), x = i * (cw + 14) + (j & 1 ? -off : off) % (cw * 2), y = j * (ch + 14); if (a <= 0) continue; g.save(); g.translate(x + cw / 2, y + ch / 2); g.scale(a, a); rr(g, -cw / 2, -ch / 2, cw, ch, 12); g.clip(); cover(g, I[k], -cw / 2, -ch / 2, cw, ch, 1, .5, .3); g.restore(); } g.restore();
      const T = fit(g, s.head, 900, 210, 86, 40, 900, 'ultra-expanded', .98), a = out((u - .4) / .6), y = 700 - T.h - 74, w = Math.min(W, 160 + Math.max(...T.l.map(l => (font(g, T.px, 900, 'ultra-expanded'), g.measureText(l).width)))); g.fillStyle = c.bg; g.beginPath(); g.moveTo(0, y - 30); g.lineTo((w + 46) * a, y - 30); g.lineTo(w * a, H); g.lineTo(0, H); g.fill(); g.fillStyle = c.acc; g.fillRect(0, y - 30, w * a, 8); rise(g, T, 76, y, c.fg, u - .6);
    },
    say(g, f, s, u, t, c) {
      ground(g, c, t, f.motif); const text = s.head, T = fit(g, text, 1110, 430, 104, 46, 900, 'expanded', 1.04), words = text.split(/\s+/), l0 = s.lines[0], dur = Math.max(1, (s.lines.at(-1).z - l0.a) * .72); let n = 0; const y = 340 - T.h / 2; font(g, T.px, 900, 'expanded'); const sp = g.measureText(' ').width;
      T.l.forEach((l, i) => { let x = 80; for (const w of l.split(' ')) { const a = back((t - l0.a - n / words.length * dur + .1) / .45), hot = s.hot && w.toLowerCase().replace(/[^\wåäö]/g, '').startsWith(s.hot); if (a > 0) { g.save(); g.globalAlpha = cl(a * 1.6); g.fillStyle = hot ? c.acc : c.fg; g.fillText(w, x, y + i * T.px * T.lh + T.px * .8 + (1 - a) * 44); g.restore(); } x += g.measureText(w).width + sp; n++; } });
    },
    end(g, f, s, u, t, c, im) {
      ground(g, c, t, f.motif); const i = im(s.imgs?.[0]); if (i) { g.save(); i.height > i.width ? (panel(g, c, 840, u, c.acc, c.fg), phone(g, i, 930, 90 + Math.sin(t) * 5, 540, .06)) : (panel(g, c, 860, u, c.acc, c.fg), tilt(g, i, 740, 170, 560, 360, -.2, 1.05, .5, .2)); g.restore(); } const w = i ? 640 : 1100, T = fit(g, s.head, w, 270, i ? 78 : 108, 36, 900, 'expanded', 1.02), n = s.lines.filter(l => l.show).length, y = n ? 130 : 250 - T.h / 2; rise(g, T, 80, y, c.fg, u - .1); const e = list(g, s, t, 80, y + T.h + 34, w, c, i ? 32 : 40), a = out((u - 1.2) / .6);
      if (f.url) { g.save(); g.globalAlpha = a; font(g, 30, 700, 'normal'); const tx = f.url.replace(/^https:\/\//, '').replace(/\/$/, ''), q = Math.min(w - 48, g.measureText(tx).width), yy = Math.max(e + 26, 540); g.fillStyle = c.acc; g.beginPath(); g.moveTo(92, yy); g.lineTo(80 + q + 62, yy); g.lineTo(80 + q + 50, yy + 62); g.lineTo(80, yy + 62); g.fill(); g.fillStyle = lum(c.acc) > .5 ? '#0b0f16' : '#fff'; g.fillText(tx, 108, yy + 41, w - 48); g.restore(); }
    },
  };
  const colors = f => { const [bg, fg, acc, acc2, mid] = f.col; return { bg, fg, acc, acc2, mid: mid || acc2, dim: rgba(fg, .84) }; };
  function draw(g, T, t, o = {}) {
    const n = T.scenes.length; let i = T.scenes.findIndex(s => t < s.z); if (i < 0) i = n - 1; const s = T.scenes[i], c = colors(T), im = k => k && o.images?.get(k), u = t - s.a, sc = g.canvas.width / W; g.save(); g.scale(sc, sc); g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    const one = (s, t) => { g.save(); K[s.kind](g, T, s, t - s.a, t, c, im); g.restore(); };
    if (i && u < .55) { const p = io(u / .55); one(T.scenes[i - 1], s.a - .001); const x = (W + 420) * (1 - p) - 210; g.fillStyle = c.acc; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 130, 0); g.lineTo(x - 10, H); g.lineTo(x - 140, H); g.fill(); g.save(); g.beginPath(); g.moveTo(x + 126, 0); g.lineTo(W + 400, 0); g.lineTo(W + 400, H); g.lineTo(x - 14, H); g.clip(); one(s, t); g.restore(); } else one(s, t);
    if (o.subs) subs(g, T, t);
    g.fillStyle = rgba(c.fg, .16); g.fillRect(0, H - 6, W, 6); g.fillStyle = c.acc; g.fillRect(0, H - 6, W * t / T.total, 6);
    const fade = Math.max(1 - t / .35, (t - T.total + .5) / .5); if (fade > 0 && !o.still) { g.fillStyle = `rgba(0,0,0,${cl(fade)})`; g.fillRect(0, 0, W, H); } g.restore();
  }
  function subs(g, T, t) { const l = T.scenes.flatMap(s => s.lines).findLast(l => t >= l.a - .1); if (!l || t > l.z + .35) return; font(g, 27, 600); const all = wrap(g, l.text, 980), pg = []; for (let i = 0; i < all.length; i += 2) pg.push(all.slice(i, i + 2)); const n = pg.map(p => p.join(' ').length), k = (t - l.a) / (l.z - l.a) * n.reduce((a, b) => a + b, 0); let i = 0, q = n[0]; while (i < pg.length - 1 && k > q) q += n[++i]; const w = Math.max(...pg[i].map(x => g.measureText(x).width)) + 36, h = pg[i].length * 35 + 16, y = H - 24 - h; g.fillStyle = 'rgba(6,9,14,.86)'; rr(g, (W - w) / 2, y, w, h, 8); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; pg[i].forEach((x, k) => g.fillText(x, W / 2, y + 34 + k * 35)); g.textAlign = 'left'; }

  /* ---------- Ääni: sama verkko soittoon ja tallennukseen ---------- */
  function mix(ctx, dest, T, voice, music, from, when) {
    const nodes = []; for (const s of T.scenes) for (const l of s.lines) { if (l.z <= from) continue; const n = ctx.createBufferSource(), skip = Math.max(0, from - l.a); n.buffer = voice; n.connect(dest); n.start(when + Math.max(0, l.a - from), l.o + skip, l.d - skip); nodes.push(n); }
    if (music) { const n = ctx.createBufferSource(), v = ctx.createGain(); n.buffer = music; n.loop = true; v.gain.setValueAtTime(from < .1 ? .0001 : .16, when); if (from < .1) v.gain.exponentialRampToValueAtTime(.30, when + .8); v.gain.setTargetAtTime(.15, when + Math.max(.8, .9 - from), .4); const e = when + T.total - from; v.gain.setTargetAtTime(.34, e - TAIL, .3); v.gain.setTargetAtTime(.0001, e - .8, .25); n.connect(v).connect(dest); n.start(when, from % music.duration); n.stop(e); nodes.push(n); } return nodes;
  }
  async function images(film, base = '') { const m = new Map(), ks = [...new Set(film.scenes.flatMap(s => s.imgs || []))]; await Promise.all(ks.map(k => new Promise(r => { const i = new Image(); i.onload = () => { m.set(k, i); r(); }; i.onerror = r; i.src = `${base}img/${k}.jpg`; }))); return m; }
  const fonts = () => Promise.all(['600 30px Archivo', '700 30px Archivo', '800 30px Archivo', '900 30px Archivo'].map(f => document.fonts.load(f, 'Åäö'))).catch(() => {});

  /* ---------- Tallennus MP4-tiedostoksi ---------- */
  async function encode(T, images, voice, music, { width = 1920, fps = 30, tick, signal } = {}) {
    if (!self.VideoEncoder || !self.AudioEncoder) throw Error('selain'); const height = width * 9 / 16, bit = width > 1300 ? 4.2e6 : 2.2e6, ok = async (E, c) => { try { return (await E.isConfigSupported(c)).supported; } catch { return false; } }; let vc, ac;
    for (const [m, codec] of [['avc', 'avc1.640028'], ['avc', 'avc1.4d0028'], ['avc', 'avc1.42002a'], ['vp9', 'vp09.00.40.08']]) if (await ok(VideoEncoder, { codec, width, height, bitrate: bit, framerate: fps })) { vc = { m, c: { codec, width, height, bitrate: bit, framerate: fps } }; break; }
    for (const [m, codec] of [['aac', 'mp4a.40.2'], ['opus', 'opus']]) if (await ok(AudioEncoder, { codec, sampleRate: 48000, numberOfChannels: 2, bitrate: 160000 })) { ac = { m, c: { codec, sampleRate: 48000, numberOfChannels: 2, bitrate: 160000 } }; break; } if (!vc || !ac) throw Error('selain');
    const X = self.Mp4Muxer, target = new X.ArrayBufferTarget(), mux = new X.Muxer({ target, fastStart: 'in-memory', video: { codec: vc.m, width, height }, audio: { codec: ac.m, numberOfChannels: 2, sampleRate: 48000 } }); let bad; const ve = new VideoEncoder({ output: (c, m) => mux.addVideoChunk(c, m), error: e => { bad = e; } }), ae = new AudioEncoder({ output: (c, m) => mux.addAudioChunk(c, m), error: e => { bad = e; } }); ve.configure(vc.c); ae.configure(ac.c);
    const off = new OfflineAudioContext(2, Math.ceil(T.total * 48000), 48000); mix(off, off.destination, T, voice, music, 0, 0); const pcm = await off.startRendering(), L = pcm.getChannelData(0), R = pcm.getChannelData(1);
    for (let i = 0; i < L.length; i += 4800) { const n = Math.min(4800, L.length - i), d = new Float32Array(n * 2); d.set(L.subarray(i, i + n)); d.set(R.subarray(i, i + n), n); const a = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(i / 48e3 * 1e6), data: d }); ae.encode(a); a.close(); }
    const c = document.createElement('canvas'); c.width = width; c.height = height; const g = c.getContext('2d', { alpha: false }), N = Math.floor(T.total * fps);
    try { for (let i = 0; i < N; i++) { if (signal?.aborted) throw Error('peruttu'); if (bad) throw bad; draw(g, T, i / fps, { images, subs: true }); const f = new VideoFrame(c, { timestamp: Math.round(i / fps * 1e6), duration: Math.round(1e6 / fps) }); ve.encode(f, { keyFrame: i % (fps * 4) === 0 }); f.close(); while (ve.encodeQueueSize > 8) await new Promise(r => setTimeout(r, 3)); if (i % 15 === 0) { tick?.(i / N); await new Promise(r => setTimeout(r)); } } await ve.flush(); await ae.flush(); mux.finalize(); } finally { for (const e of [ve, ae]) if (e.state !== 'closed') e.close(); } return new Blob([target.buffer], { type: 'video/mp4' });
  }
  const lineAt = (T, t) => { const l = T.scenes.flatMap(s => s.lines).findLast(l => t >= l.a - .1); return l && t <= l.z + .6 ? l : null; };
  return { W, H, timeline, lineAt, draw, mix, images, fonts, encode, colors };
})();
if (typeof module !== 'undefined') module.exports = Filmi;
