/* Infinite-blogi: etusivu, kirjoitukset ja soitin. Projektit ovat tiedostossa data/projektit.json, päivien työt tiedostossa data/paivat.json (uusin ensin). */
{
  const $ = (s, r = document) => r.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const CATS = { pelit: 'Pelit', tyokalut: 'Työkalut', oppiminen: 'Oppiminen', yhteiso: 'Yhteisö', hyvinvointi: 'Hyvinvointi', data: 'Data' };
  const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 2l18 10L4 22z"/></svg>', STOP = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 3h6v18H4zM14 3h6v18h-6z"/></svg>';
  const mmss = t => Math.floor(t / 60) + '.' + String(Math.floor(t % 60)).padStart(2, '0');
  let F = [], D = [], tale, cat = '', homeY = 0;
  const lens = f => [1, 2, 5].filter(m => f.scenes.some(s => s.v === m));
  const dur = f => { const L = lens(f).map(m => mmss(Filmi.timeline(f, m).total)); return L.length > 1 ? L.slice(0, -1).join(', ') + ' ja ' + L.at(-1) : L[0]; };
  const first = f => f.post.match(/<p>(.*?)<\/p>/s)[1].split(/(?<=[.?!])\s/).reduce((a, s) => a.length < 70 ? (a + ' ' + s).trim() : a, '');

  /* ---------- Etusivu ---------- */
  function newest() {
    const d = D[0], s = $('.day'); if (!d) return; $('#uusin').href = '#' + d.id; $('#uusin').hidden = s.hidden = false; s.style.setProperty('--v', d.vari);
    s.innerHTML = `<div class="w"><div><h2>${esc(d.name)}</h2><p>${esc(d.ote)}</p><a class="go" href="#${d.id}">Lue päivän työt</a></div><img src="${d.kuva}" alt="${esc(d.kuvateksti)}" width="640" height="400"></div>`;
  }
  function home() {
    $('.chips').innerHTML = ['', ...Object.keys(CATS)].map(c => `<button data-c="${c}" aria-pressed="${c === cat}">${CATS[c] || 'Kaikki'}</button>`).join('');
    const L = F.filter(f => !cat || f.cats.includes(cat));
    $('.grid').innerHTML = L.map((f, i) => `<a class="card${i === 0 && L.length > 4 ? ' big' : ''}" href="#${f.id}"><img src="img/k-${f.id}.jpg" alt="${esc(f.name)}: ${esc(f.tag)}" width="960" height="540" ${i > 5 ? 'loading="lazy"' : ''}>${i === 0 && L.length > 4 ? f.post.split('\n').slice(0, 2).join('') : `<p>${first(f)}</p>`}<small>${f.name}, video ${dur(f)} min</small></a>`).join('');
  }
  $('.chips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { cat = b.dataset.c; home(); $(`.chips [data-c="${cat}"]`).focus(); } });

  /* ---------- Soitin ---------- */
  const cv = $('.screen canvas'), g = cv.getContext('2d'), P = { t: 0, on: false, min: 1, cc: true }; let ctx, raf = 0;
  const bufs = new Map(), load = u => { if (!bufs.has(u)) bufs.set(u, fetch(u).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b)).catch(e => { bufs.delete(u); throw e; })); return bufs.get(u); };
  const msg = s => { $('.msg').textContent = s; };
  const now = () => P.on ? Math.min(P.T.total, P.from + Math.max(0, ctx.currentTime - P.at)) : P.t;
  function paint() {
    if (!P.T) return; const t = now(), w = Math.min(1920, Math.max(960, Math.round(cv.clientWidth * devicePixelRatio / 160) * 160)); if (cv.width !== w) { cv.width = w; cv.height = w * 9 / 16; }
    Filmi.draw(g, P.T, P.on || P.moved ? t : 2.6, { images: P.im, still: !P.on });
    if (!P.drag) $('#kelaus').value = t / P.T.total * 1000; $('.ctl .t').textContent = mmss(t) + ' / ' + mmss(P.T.total);
    const l = P.cc && (P.on || P.moved) && Filmi.lineAt(P.T, t), s = l ? l.text : ''; if (P.sub !== s) { P.sub = s; $('.subs').innerHTML = s ? `<span>${esc(s)}</span>` : ''; }
  }
  const loop = () => { paint(); if (!P.on) return; if (now() >= P.T.total) { stop(); P.t = 0; P.moved = false; ui(); paint(); return; } raf = requestAnimationFrame(loop); };
  function stop() { if (P.on) P.t = now(); P.on = false; cancelAnimationFrame(raf); P.nodes?.forEach(n => { try { n.stop(); } catch {} }); P.nodes = null; }
  function ui() { const b = $('.pp'); b.innerHTML = P.on ? STOP : PLAY; b.setAttribute('aria-label', P.on ? 'Tauko' : 'Toista'); $('.start').hidden = P.on || P.moved; $('.cc').setAttribute('aria-pressed', P.cc); }
  async function play() {
    if (P.on || P.busy) return; const f = P.f; P.busy = true; ctx ||= new AudioContext(); ctx.resume(); if (!bufs.has(`aani/${f.id}.mp3`)) msg('Ladataan ääntä…');
    try { const [v, m, im] = await Promise.all([load(`aani/${f.id}.mp3`), load(`aani/${f.mood}.mp3`), P.imP]); if (P.f !== f) return; P.im = im; msg(''); if (P.t >= P.T.total - .1) P.t = 0; P.from = P.t; P.at = ctx.currentTime + .08; P.nodes = Filmi.mix(ctx, ctx.destination, P.T, v, m, P.from, P.at); P.on = true; P.moved = true; ui(); loop(); }
    catch (e) { console.error(e); msg('Ääntä ei saatu ladattua. Tarkista yhteys ja yritä uudelleen.'); } finally { P.busy = false; }
  }
  const pause = () => { stop(); ui(); paint(); }, toggle = () => P.on ? pause() : play();
  function seek(t) { const on = P.on; stop(); P.t = Math.max(0, Math.min(P.T.total - .05, t)); P.moved = true; ui(); paint(); if (on) play(); }
  function length(m) { const on = P.on; stop(); P.min = m; P.T = Filmi.timeline(P.f, m); P.t = 0; P.moved = false; segs(); said(); ui(); paint(); if (on) play(); }
  function segs() { const L = lens(P.f); $('.seg').hidden = L.length < 2; $('.seg').innerHTML = L.length < 2 ? '' : L.map(m => `<button data-m="${m}" aria-pressed="${m === P.min}">${mmss(Filmi.timeline(P.f, m).total)}</button>`).join(''); }
  function said() { $('.said').innerHTML = P.T.scenes.map(s => `<button data-t="${s.a}">${s.lines.map(l => esc(l.text)).join(' ')}</button>`).join(''); }
  $('.start').onclick = cv.onclick = $('.pp').onclick = toggle;
  $('.seg').onclick = e => { const b = e.target.closest('button'); if (b) length(+b.dataset.m); };
  $('.said').onclick = e => { const b = e.target.closest('button'); if (b) { seek(+b.dataset.t + .02); play(); $('.stage').scrollIntoView(); } };
  $('.cc').onclick = () => { P.cc = !P.cc; ui(); paint(); };
  $('#kelaus').oninput = e => { P.drag = true; if (P.on) { stop(); P.was = true; } P.t = e.target.value / 1000 * P.T.total; P.moved = true; ui(); paint(); };
  $('#kelaus').onchange = () => { P.drag = false; if (P.was) { P.was = false; play(); } };
  $('.fs').onclick = async () => { try { document.fullscreenElement ? await document.exitFullscreen() : await $('.screen').requestFullscreen(); } catch { msg('Tämä selain ei avaa videota koko ruudulle.'); } };
  addEventListener('keydown', e => { if ($('#post').hidden || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('button,input,a,summary') && e.key === ' ' || e.target.matches('input')) return; if (e.key === ' ' || e.key === 'k') { e.preventDefault(); toggle(); } if (e.key === 'ArrowLeft') seek(now() - 5); if (e.key === 'ArrowRight') seek(now() + 5); });
  addEventListener('resize', () => { if (!$('#post').hidden && !P.on) paint(); });

  /* ---------- Tallennus ---------- */
  let saver = null; const canEncode = 'VideoEncoder' in self && 'AudioEncoder' in self;
  const anchor = { save: async ({ filename, data }) => { const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); } };
  if (canEncode) (async () => { saver = anchor; $('.dl').hidden = !saver; })();
  const script = u => new Promise((r, x) => { const s = document.createElement('script'); s.src = u; s.onload = r; s.onerror = () => x(Error('kirjasto')); document.head.append(s); });
  $('.dl').onclick = async () => {
    if (P.job) { P.job.abort(); return; } pause(); const f = P.f, T = P.T, job = P.job = new AbortController(), b = $('.dl'); b.textContent = 'Peruuta'; ctx ||= new AudioContext();
    try {
      if (!P.file || P.file.k !== f.id + P.min) { msg('Valmistellaan videota…'); if (!self.Mp4Muxer) await script('https://cdn.jsdelivr.net/npm/mp4-muxer@5.2.2/build/mp4-muxer.js'); const [v, m, im] = await Promise.all([load(`aani/${f.id}.mp3`), load(`aani/${f.mood}.mp3`), P.imP]); const blob = await Filmi.encode(T, im, v, m, { width: innerWidth < 800 ? 1280 : 1920, signal: job.signal, tick: p => msg(`Tehdään videota, ${Math.round(p * 100)} %. Pidä sivu auki.`) }); P.file = { k: f.id + P.min, blob }; }
      const n = lens(f).length > 1 ? `-${P.min}-min` : ''; await saver.save({ filename: `${f.id}${n}.mp4`, data: P.file.blob }); msg('Video on tallennettu.');
    } catch (e) { msg(e.message === 'peruttu' ? 'Tallennus peruttiin.' : e.code === 'declined' ? 'Tallennusta ei hyväksytty. Video on valmiina, jos haluat yrittää uudelleen.' : e.message === 'selain' ? 'Tämä selain ei osaa tehdä videota. Kokeile Chromea tai Edgeä.' : 'Tallennus ei onnistunut. Yritä uudelleen.'); console.warn(e); }
    P.job = null; b.textContent = 'Tallenna MP4';
  };

  /* ---------- Kirjoitus ---------- */
  function post(f) {
    P.f = f; P.min = 1; P.T = Filmi.timeline(f, 1); P.t = 0; P.moved = false; P.im = null; P.sub = null; P.imP = Filmi.images(f); P.imP.then(m => { if (P.f === f) { P.im = m; paint(); } }); const st = $('.stage'); ['b', 'f', 'a'].forEach((k, i) => st.style.setProperty('--' + k, f.col[i])); msg(''); segs(); said(); ui(); paint();
    cv.setAttribute('aria-label', `Video: ${f.name}. ${f.tag}`); $('#post h1').textContent = f.name; $('.lead').textContent = f.tag; $('#post .txt').innerHTML = f.post; $('details').open = false;
    const link = (u, s) => `<a href="${esc(u)}">${esc(s)}</a>`; $('aside dl').innerHTML = [['Alkoi', f.alku], f.commits > 1 && ['Muutoksia koodiin', f.commits.toLocaleString('fi')], ['Aihe', f.cats.map(c => CATS[c]).join(', ')], f.url && ['Kokeile', link(f.url, f.url.replace(/^https:\/\/|\/$/g, ''))], f.repo && ['Koodi', link('https://github.com/SamppaFIN/' + f.repo, 'GitHub: ' + f.repo)]].filter(Boolean).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    const i = F.indexOf(f); $('.next').innerHTML = [F[(i + 1) % F.length], F[(i + 2) % F.length]].map(n => `<a href="#${n.id}"><img src="img/k-${n.id}.jpg" alt="" width="960" height="540"><span>${esc(n.name)}: ${esc(n.tag)}</span></a>`).join('');
  }
  function day(d) {
    const more = D.filter(x => x !== d); $('#day .txt').innerHTML = `<h1>${esc(d.name)}</h1><p class="pvm">${d.paiva}</p>${d.post}${more.length ? `<h2>Muut päivät</h2><ul>${more.map(x => `<li><a href="#${x.id}">${esc(x.name)}</a></li>`).join('')}</ul>` : ''}`;
    for (const r of document.querySelectorAll('#day .robotti')) Robotti.mount(r);
  }
  const VIEWS = ['home', 'post', 'tale', 'day'];
  function route() {
    const h = decodeURIComponent(location.hash.slice(1)), f = F.find(x => x.id === h), d = D.find(x => x.id === h), v = f ? 'post' : d ? 'day' : h === 'tarina' ? 'tale' : 'home', was = VIEWS.find(k => !$('#' + k).hidden);
    if (was === 'home') homeY = scrollY; P.job?.abort(); stop(); for (const k of VIEWS) $('#' + k).hidden = k !== v;
    if (f) post(f); if (d) day(d); else $('#day .txt').replaceChildren(); if (v === 'tale') $('#tale .txt').innerHTML = `<h1>${esc(tale.name)}</h1>${tale.post}`; document.title = f || d ? `${(f || d).name} – Infinite-blogi` : v === 'tale' ? `${tale.name} – Infinite-blogi` : 'Infinite-blogi'; scrollTo({ top: v === 'home' && was && was !== 'home' ? homeY : 0, behavior: 'instant' });
  }
  Promise.all(['data/projektit.json', 'data/tarina.json', 'data/paivat.json'].map(u => fetch(u).then(r => r.json()))).then(async ([a, b, c]) => { F = a; tale = b; D = c; newest(); home(); route(); addEventListener('hashchange', route); await Filmi.fonts(); if (!$('#post').hidden && !P.on) paint(); });
}
