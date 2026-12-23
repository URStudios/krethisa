/* Two birthdays, 76 days apart: two threads of light that become one, 76 little lights, and a shared flame. */
(function () {
  'use strict';
  const K = window.KLove, M = window.KMoments, root = document.getElementById('ours'); if (!K || !M || !root) return;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [].slice.call((r || document).querySelectorAll(s));
  const { NOW, START, DAY, fmt, store, reduced, buzz, midnight } = K;
  const HER = new Date(2002, 9, 16), HIS = new Date(2002, 11, 31);
  const between = (a, b) => Math.round((midnight(b) - midnight(a)) / DAY);
  const ageAt = (born, d) => { let a = d.getFullYear() - born.getFullYear(); if (d.getMonth() < born.getMonth() || (d.getMonth() === born.getMonth() && d.getDate() < born.getDate())) a--; return a; };
  const count = n => n.toLocaleString('en-MY'), plural = n => n + (n === 1 ? ' day' : ' days'), nth = n => ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'][n] || n + 'th';
  const GAP = between(HER, HIS); // 76
  const today = midnight(NOW()), hers = y => new Date(y, 9, 16), his = y => new Date(y, 11, 31);
  // the current round of birthdays: hers in October, then mine in December
  const Y = today >= hers(today.getFullYear()) ? today.getFullYear() : today.getFullYear() - 1, round = Y - 2025, age = Y - 2002;
  const left = Math.max(0, between(today, his(Y))), isHers = between(hers(Y), today) === 0, isMine = left === 0 && between(his(Y), today) === 0, done = today > his(Y);

  /* ------------------------------------------------------------------ words and numbers */
  (function words() {
    $('#tw-c3').textContent = count(between(HER, START)) + ' days of yours, ' + count(between(HIS, START)) + ' of mine, and every one of them was leading somewhere.';
    $('#tw-c5').textContent = K.daysTogether() + ' days, one thread.';
    $('#bd-title').innerHTML = isHers ? 'Today is yours. <em>Mine is next.</em>' : isMine ? 'And today, <em>it’s my turn.</em>' : done ? 'Both of them, <em>together.</em>' : 'One down, <em>one to go.</em>';
    const a = ageAt(HER, NOW()), b = ageAt(HIS, NOW());
    $('#bd-ages').textContent = a > b
      ? 'Right now you’re ' + a + ' and I’m still ' + b + '. For ' + GAP + ' days every year you are officially older than me. I catch up in ' + plural(left) + '.'
      : 'Right now we’re both ' + a + '. On 16 October you go ahead of me again, for exactly ' + GAP + ' days.';
    $('#bd-her-date').textContent = '16 October ' + Y; $('#bd-his-date').textContent = '31 December ' + Y;
    $('#bd-her-title').textContent = 'Your ' + nth(round) + ' birthday with me'; $('#bd-his-title').textContent = 'My ' + nth(round) + ' birthday with you';
    $('#bd-her-text').textContent = isHers ? 'You turn ' + age + ' today, and I get to be here for it. Happy birthday, my love.' : 'You turned ' + age + ', and I got to be there. Flowers, city lights, and that smile of yours.';
    $('#bd-his-text').textContent = isMine ? 'I turn ' + age + ' today. The year ends tonight, and the best thing in it is you.' : done ? 'I turned ' + age + ' on the last day of the year, with you in my life. I didn’t need anything else.' : 'I turn ' + age + ' on the last day of the year. Everyone else will be counting down to midnight. I’m counting down to you.';
    $('#bd-her-stamp').hidden = isHers; $('#bd-his-stamp').hidden = !done;
    const mineHalf = new Date(START), hersHalf = new Date(START); mineHalf.setDate(mineHalf.getDate() + between(HIS, START)); hersHalf.setDate(hersHalf.getDate() + between(HER, START));
    $('#bd-half').textContent = 'On ' + fmt(mineHalf) + ', I’ll have spent exactly half my life with you. You get there on ' + fmt(hersHalf, { day: 'numeric', month: 'long' }) + ', ' + between(mineHalf, hersHalf) + ' days later. For once, I’m first.';
  })();

  /* ------------------------------------------------------------------ 76 little lights between her birthday and mine */
  (function beads() {
    const ns = 'http://www.w3.org/2000/svg', svg = $('#bd-beads'), lit = done || isMine ? GAP : between(hers(Y), today);
    for (let i = 0; i < GAP; i++) {
      const a = (i + .5) / GAP * Math.PI * 2 - Math.PI / 2, c = document.createElementNS(ns, 'circle');
      c.setAttribute('cx', (100 + 88 * Math.cos(a)).toFixed(2)); c.setAttribute('cy', (100 + 88 * Math.sin(a)).toFixed(2)); c.setAttribute('r', i < lit ? 2.7 : 1.9);
      c.style.transitionDelay = i * 16 + 'ms'; if (i < lit) c.setAttribute('class', i === lit - 1 && !done && !isMine ? 'lit now' : 'lit'); svg.appendChild(c);
    }
    $('#bd-lit').textContent = left && !done ? lit + ' of ' + GAP + ' lights are on, one for every day between your birthday and mine.' : 'All ' + GAP + ' lights are on, one for every day between your birthday and mine.';
    const big = $('#bd-left'), unit = $('#bd-unit'), clock = $('#bd-clock');
    function tick() {
      const ms = his(Y) - NOW();
      if (ms <= 0 && !done && !isMine) { // the page is open at midnight, exactly as my birthday begins
        clearInterval(timer); big.textContent = age; unit.textContent = 'today'; clock.hidden = true; $('#bd-title').innerHTML = 'And today, <em>it’s my turn.</em>'; $('#bd-lit').textContent = 'All ' + GAP + ' lights are on, one for every day between your birthday and mine.'; $('#bd-ages').textContent = 'It’s midnight. I’m ' + age + ' now too. I finally caught up with you.';
        $$('circle', svg).forEach(b => b.setAttribute('class', 'lit')); K.fireworks(8); K.confetti(160, { hearts: true }); buzz([80, 60, 160]); K.toast('It’s midnight, and it’s my birthday. You were here for it 🕯️', 8000); return;
      }
      if (done || ms <= 0) { big.textContent = age; unit.textContent = isMine ? 'today' : 'and counting'; clock.hidden = true; return; }
      const d = Math.floor(ms / DAY), p = n => String(n).padStart(2, '0'); big.textContent = left; unit.textContent = left === 1 ? 'day to go' : 'days to go';
      clock.textContent = d + 'd ' + p(Math.floor(ms % DAY / 3600000)) + 'h ' + p(Math.floor(ms % 3600000 / 60000)) + 'm ' + p(Math.floor(ms % 60000 / 1000)) + 's';
    }
    let timer = 0; if (!done && !isMine) timer = setInterval(() => { if (!document.hidden) tick(); }, 1000); tick();
    new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); $('#bd-mine').classList.add('on'); } }, { threshold: .35 }).observe($('#bd-mine'));
  })();

  /* ------------------------------------------------------------------ she lights my candle with hers */
  (function flame() {
    const box = $('#cl'), scene = $('#cl-scene'), f = $('#cl-flame'), mine = $('#cl-mine'), yours = $('#cl-yours'), say = $('#cl-say'), share = $('#cl-share'), wish = $('#cl-wish');
    let lit = store.get('kFlame', 0) === Y, drag = null, busy = false, dropped = 0;
    const lines = {
      lit: isMine ? 'Right on time. I already have my wish. It’s you.' : done ? 'Lit, and it’s staying lit. Thank you for my ' + nth(round) + ' birthday with you.' : 'Lit, ' + plural(left) + ' early. I’ll keep it burning until the 31st.',
      again: isMine ? 'You lit this for me. Happy birthday to me, honestly.' : 'You lit this for me. It’s still burning.'
    };
    const wick = c => { const r = $('.cl-wick', c).getBoundingClientRect(), s = scene.getBoundingClientRect(); return [r.left + r.width / 2 - s.left, r.top - s.top]; };
    const at = (x, y) => { f.style.setProperty('--x', x + 'px'); f.style.setProperty('--y', y + 'px'); };
    function home() { const w = wick(yours); at(w[0], w[1]); }
    function near(x, y) { const w = wick(mine), d = Math.hypot(x - w[0], y - w[1]); scene.style.setProperty('--near', Math.max(0, 1 - d / 150).toFixed(3)); return d; }
    function show(first) {
      lit = true; box.classList.add('lit'); say.textContent = first ? lines.lit : lines.again; $('#cl-text').textContent = 'See? Yours didn’t get any smaller. A flame loses nothing when you share it. That’s what loving you feels like.';
      share.hidden = true; wish.hidden = false; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true');
    }
    function light() {
      if (lit) return; store.set('kFlame', Y); const r = mine.getBoundingClientRect(), hadFocus = document.activeElement === share || document.activeElement === f; show(true); buzz([20, 60, 40]);
      K.confetti(70, { x: r.left + r.width / 2, y: r.top, burst: true, hearts: true }); if (isMine) K.fireworks(5); if (hadFocus) wish.focus({ preventScroll: true });
    }
    function fly() { // a tap carries the flame across in a soft arc
      if (lit || busy) return; busy = true; const a = wick(yours), b = wick(mine), t0 = performance.now(), T = reduced ? 1 : 1150; f.classList.add('go');
      (function go(now) { const p = Math.min(1, Math.max(0, now - t0) / T), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2, x = a[0] + (b[0] - a[0]) * e, y = a[1] + (b[1] - a[1]) * e - Math.sin(e * Math.PI) * 58; at(x, y); near(x, y); if (p < 1) requestAnimationFrame(go); else { busy = false; f.classList.remove('go'); light(); } })(t0);
    }
    f.addEventListener('pointerdown', e => { if (lit || busy) return; e.preventDefault(); const w = wick(yours); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, ox: w[0], oy: w[1], far: 0 }; f.classList.add('drag'); try { f.setPointerCapture(e.pointerId); } catch (x) {} });
    f.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y, x = drag.ox + dx, y = drag.oy + dy; drag.far = Math.max(drag.far, Math.hypot(dx, dy)); at(x, y); if (near(x, y) < 34) { drag = null; f.classList.remove('drag'); light(); } });
    const drop = e => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; f.classList.remove('drag'); if (e.type === 'pointerup' && d.far < 8) { fly(); return; } dropped = performance.now(); scene.style.setProperty('--near', 0); home(); say.textContent = 'So close. Bring it all the way to my candle.'; };
    f.addEventListener('pointerup', drop); f.addEventListener('pointercancel', drop); f.addEventListener('contextmenu', e => e.preventDefault());
    f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fly(); } });
    f.addEventListener('click', () => { if (performance.now() - dropped > 500) fly(); }); // VoiceOver taps arrive as a plain click
    share.addEventListener('click', fly);
    // the message is ready before the tap, because iPhones only open the share sheet straight from a touch
    const text = isMine ? 'Happy birthday, Naveesen 🎂 I lit your candle with mine. My wish for you: ' : done ? 'I lit your candle with mine 🕯️ My wish for you this year: ' : 'I lit your birthday candle ' + plural(left) + ' early 🕯️ My wish for you: ';
    const chat = () => { const w = window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank'); if (w) w.opener = null; };
    wish.addEventListener('click', () => { if (navigator.share && matchMedia('(pointer:coarse)').matches) navigator.share({ text }).catch(e => { if (!e || e.name !== 'AbortError') chat(); }); else chat(); });
    if (lit) show(false); else say.textContent = '';
    home(); addEventListener('resize', () => { if (!drag && !busy) home(); }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!drag && !busy) home(); });
  })();

  /* ------------------------------------------------------------------ the sky: two lives as two threads */
  const tw = $('#tw'), pin = $('#tw-pin'), cv = $('#tw-sky'), c = cv.getContext('2d'); if (!c) return;
  const wide = matchMedia('(min-width:861px),(min-width:600px) and (max-height:520px)');
  if (!reduced) root.classList.add('live');
  // the real shapes of Libra and Capricorn, in degrees of sky, with each star's brightness
  const LIBRA = { pts: [[3.9, 4.7, 3.25], [6.9, -4.5, 2.75], [.8, -11.2, 2.61], [-3.5, -5.8, 3.91], [-3.9, 7.6, 3.6], [-4.2, 9.2, 3.66]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [1, 3]], from: 5 };
  const CAPRI = { pts: [[10.2, -6.1, 4.3], [9.4, -3.9, 3.05], [7.6, -.8, 4.77], [3.5, 6.6, 4.13], [2.1, 8.3, 4.12], [-6.1, 3.8, 3.77], [-11, -2.5, 2.85], [-9.3, -2, 3.69], [-5.1, -1.8, 4.28], [-1.2, -1.4, 4.08]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 0]], from: 4 };
  [LIBRA, CAPRI].forEach(q => { // how far each star is from the first one, so the lines grow outwards from it
    const d = q.pts.map(() => Infinity); d[q.from] = 0;
    for (let k = 0; k < q.pts.length; k++) q.lines.forEach(l => { const w = Math.hypot(q.pts[l[0]][0] - q.pts[l[1]][0], q.pts[l[0]][1] - q.pts[l[1]][1]); d[l[0]] = Math.min(d[l[0]], d[l[1]] + w); d[l[1]] = Math.min(d[l[1]], d[l[0]] + w); });
    const m = Math.max.apply(null, d) || 1; q.d = d.map(v => v / m * .82);
  });
  const PINK = '255,145,183', GOLD = '246,202,130', WHITE = '255,255,255';
  function sprite(rgb) { const s = document.createElement('canvas'); s.width = s.height = 64; const g = s.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(' + rgb + ',1)'); r.addColorStop(.25, 'rgba(' + rgb + ',.42)'); r.addColorStop(1, 'rgba(' + rgb + ',0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return s; }
  const sp = { pink: sprite(PINK), gold: sprite(GOLD), white: sprite(WHITE) };
  const evening = d => { const e = new Date(d); e.setHours(21); return e; };
  const moon = d => { const m = document.createElement('canvas'); m.width = m.height = 200; M.drawMoon(m, M.moonAt(evening(d))); return m; };
  const moonHer = moon(HER), moonHis = moon(HIS);
  const photo = new Image(); photo.decoding = 'async'; let photoOk = false; photo.onload = () => { photoOk = true; if (reduced) still(); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const keys = (list, p) => { for (let i = 1; i < list.length; i++) if (p <= list[i][0]) { const a = list[i - 1], b = list[i]; return mix(a[1], b[1], smooth((p - a[0]) / (b[0] - a[0] || 1))); } return list[list.length - 1][1]; };
  let W = 0, H = 0, U = 0, cx = 0, S = 1, dpr = 1, paths = null, field = null, twk = [], heartY = 0, qEnd = 4, drop = 0, clear = 110;
  const Y_HER = .43, Y_HIS = 1.02, Y_KNOT = 3.3, Y_HEART = 4.12;
  function layout() {
    const box = reduced ? cv : pin, w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; dpr = Math.min(2, devicePixelRatio || 1);
    W = w; H = h; room = Math.max(1, tw.offsetHeight - h); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); const side = wide.matches;
    U = Math.min(w * .43, h * (side ? .36 : .25)); cx = side ? w * .67 : w / 2; S = Math.min(U * .96, h * (side ? (h < 520 ? .22 : .28) : .19)) / 16; drop = side ? h * (h < 520 ? .03 : .1) : 0;
    const hd = $('.tw-hud', pin); clear = side ? 78 : hd.offsetTop + hd.offsetHeight + 2;
    heartY = Y_HEART * H;
    const qn = (heartY - 5 * S) / H; qEnd = qn + .62;
    const bx = y => smooth((Y_KNOT - y) / .55), wob = (y, a, b) => .46 + .15 * Math.sin(y * 2.3 + a) + .1 * Math.sin(y * 5.1 + b);
    const build = (sign, y0, x0, a, b, ph) => {
      const pts = [];
      for (let y = y0; y < Y_KNOT; y += .01) pts.push([cx + sign * U * mix(x0, wob(y, a, b), smooth((y - y0) / .4)) * bx(y), y * H, y]);
      const n = 4, len = qn - Y_KNOT; // the braid
      for (let i = 0; i < 90; i++) { const t = i / 90; pts.push([cx + sign * Math.sin(t * Math.PI * n) * U * .075 * Math.sin(Math.PI * Math.min(1, t * 1.0)) ** .5, (Y_KNOT + len * t) * H, Y_KNOT + len * t]); }
      for (let i = 0; i <= 80; i++) { const t = i / 80 * Math.PI; pts.push([cx + sign * 16 * Math.pow(Math.sin(t), 3) * S, heartY - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * S, qn + .62 * i / 80]); }
      return pts;
    };
    paths = { his: build(-1, Y_HIS, .4, 1.1, .3), her: build(1, Y_HER, .42, 2.2, 1.6) };
    field = [.34, .62].map((par, k) => { const f = document.createElement('canvas'); f.width = Math.round(w * Math.min(dpr, 1.5)); f.height = Math.round(h * Math.min(dpr, 1.5)); const g = f.getContext('2d'), z = Math.min(dpr, 1.5); g.scale(z, z); const n = Math.round(w * h / (k ? 5200 : 2600)); for (let i = 0; i < n; i++) { g.globalAlpha = .12 + Math.random() * (k ? .75 : .4); g.fillStyle = Math.random() < .16 ? '#ffc9dc' : Math.random() < .12 ? '#ffe3b0' : '#fff'; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, .4 + Math.random() * (k ? 1.05 : .6), 0, 7); g.fill(); } return { par, img: f }; });
    twk = Array.from({ length: 22 }, () => ({ x: Math.random() * w, y: Math.random() * h, s: .6 + Math.random() * 1.2, o: Math.random() * 6 }));
  }
  const glow = (s, x, y, r, a) => { if (a <= .003) return; c.globalAlpha = Math.min(1, a); c.drawImage(s, x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; };
  const headKeys = () => [[0, Y_HER], [.07, Y_HER], [.24, Y_HIS], [.33, Y_HIS + .07], [.63, Y_KNOT], [.74, Y_KNOT + .16], [.95, qEnd], [1, qEnd]];
  const camKeys = [[0, 0], [.07, 0], [.24, .57], [.33, .64], [.63, 2.88], [.74, 3], [.9, Y_HEART - .4], [1, Y_HEART - .4]];
  const T_HER = HER.getTime(), T_HIS = HIS.getTime(), T_US = START.getTime();
  function dateAt(p) { if (p < .07) return T_HER; if (p < .24) return mix(T_HER, T_HIS, smooth((p - .07) / .17)); if (p < .33) return T_HIS; if (p < .63) return mix(T_HIS, T_US, smooth((p - .33) / .3)); if (p < .74) return T_US; return mix(T_US, midnight(NOW()).getTime(), clamp((p - .74) / .19, 0, 1)); }

  // things that finish on their own once the scroll has reached them
  const ease = { lib: 0, cap: 0, pic: 0 }; let burst = 9, armed = true, sparks = [], P = 0, clockT = 0;
  function star(x, y, mag, a, tint, t) { const r = .9 + (5 - mag) * .62; glow(sp[tint], x, y, r * 7.5, .5 * a * (.85 + .15 * Math.sin(t / 700 + x))); glow(sp.white, x, y, r * 2.6, a); c.globalAlpha = a; c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r * .62, 0, 7); c.fill(); c.globalAlpha = 1; }
  function constellation(q, x, y, k, prog, tint, rgb, name, t) {
    if (prog <= 0) return; const o = q.pts[q.from], at = i => [x + (q.pts[i][0] - o[0]) * k, y + (q.pts[i][1] - o[1]) * k]; c.lineWidth = 1; c.lineCap = 'round';
    q.lines.forEach(l => { let a = l[0], b = l[1]; if (q.d[a] > q.d[b]) { const s = a; a = b; b = s; } const f = clamp((prog - q.d[a]) / (Math.max(.03, q.d[b] - q.d[a]) + .04), 0, 1); if (!f) return; const A = at(a), B = at(b); c.strokeStyle = 'rgba(' + rgb + ',.5)'; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(mix(A[0], B[0], f), mix(A[1], B[1], f)); c.stroke(); });
    q.pts.forEach((s, i) => { const a = clamp((prog - q.d[i]) / .14, 0, 1); if (a) { const p = at(i); star(p[0], p[1], i === q.from ? 1.6 : s[2], a, tint, t); } });
    const a = clamp((prog - .8) / .2, 0, 1); if (a) { let top = 1e9, mx = 0; q.pts.forEach((s, i) => { const p = at(i); top = Math.min(top, p[1]); mx += p[0]; }); c.globalAlpha = a * .85; c.fillStyle = 'rgb(' + rgb + ')'; c.font = '600 19px "Dancing Script",cursive'; c.textAlign = 'center'; c.fillText(name, mx / q.pts.length, top - 14); c.globalAlpha = 1; }
  }
  function strand(pts, q, cam, rgb, light, tint, t) {
    if (q <= pts[0][2]) return; let i = 0; while (i < pts.length - 2 && pts[i + 1][1] < cam - 30 && pts[i][2] < Y_KNOT) i++;
    c.beginPath(); c.moveTo(pts[i][0], pts[i][1] - cam); let hx = pts[i][0], hy = pts[i][1];
    for (i++; i < pts.length; i++) { const b = pts[i]; if (b[2] <= q) { hx = b[0]; hy = b[1]; c.lineTo(hx, hy - cam); } else { const a = pts[i - 1], f = (q - a[2]) / (b[2] - a[2] || 1); hx = mix(a[0], b[0], f); hy = mix(a[1], b[1], f); c.lineTo(hx, hy - cam); break; } }
    c.lineJoin = c.lineCap = 'round';
    c.strokeStyle = 'rgba(' + rgb + ',.07)'; c.lineWidth = 15; c.stroke(); c.strokeStyle = 'rgba(' + rgb + ',.2)'; c.lineWidth = 6; c.stroke(); c.strokeStyle = light; c.lineWidth = 2.1; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.38)'; c.lineWidth = .8; c.stroke();
    // little pulses of light running along it, like a heartbeat
    for (let k = 0; k < 3; k++) { const z = q - 1.1 + ((t / 2600 + k / 3) % 1) * 1.1; if (z < pts[0][2] || z > q) continue; const j = pts.findIndex(e => e[2] >= z); if (j > 0) glow(sp.white, pts[j][0], pts[j][1] - cam, 7, .75); }
    if (q < qEnd - .004) { glow(sp[tint], hx, hy - cam, 34, .85); glow(sp.white, hx, hy - cam, 11, 1); }
    return [hx, hy];
  }
  function heartPath(k, cam) { c.beginPath(); for (let i = 0; i <= 80; i++) { const t = i / 80 * Math.PI * 2, x = cx + 16 * Math.pow(Math.sin(t), 3) * S * k, y = heartY - cam - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * S * k; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); }
  function draw(p, t) {
    if (!W) return; const cam = keys(camKeys, p) * H - drop, q = keys(headKeys(), p);
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    field.forEach(f => { const y = -((cam * f.par) % H); c.drawImage(f.img, 0, y, W, H); c.drawImage(f.img, 0, y + H, W, H); });
    twk.forEach(s => glow(sp.white, s.x, ((s.y - cam * .5) % H + H) % H, 5 * s.s, .25 + .55 * Math.max(0, Math.sin(t / 900 + s.o))));
    const k = Math.min(U / 25, H * (drop ? .0125 : .0098));
    // the moon on each of those nights
    const mr = Math.min(U * .5, 88);
    c.globalAlpha = smooth(ease.lib * 1.4) * .95; c.drawImage(moonHer, cx - U * .5 - mr / 2, Y_HER * H - cam * .9 - H * .16 - mr / 2, mr, mr);
    c.globalAlpha = smooth(ease.cap * 1.4) * .95; c.drawImage(moonHis, cx + U * .02 - mr * .36, (Y_HIS - .2) * H - cam - mr * .36, mr * .72, mr * .72); c.globalAlpha = 1;
    c.globalCompositeOperation = 'lighter';
    if (p > .3 && p < .8) { // the years go by between the two threads
      c.textAlign = 'center'; c.font = '400 13px "Playfair Display",Georgia,serif'; c.fillStyle = '#fff';
      for (let y = 2003; y < 2026; y++) { const w = mix(Y_HIS, Y_KNOT, (new Date(y, 6, 1) - T_HIS) / (T_US - T_HIS)), d = q - w; if (d < -.01 || d > 1) continue; const env = smooth((Y_KNOT - w) / .3); c.globalAlpha = (.2 + .7 * Math.exp(-d * 9)) * clamp(1 - d, 0, 1) * env; c.fillText(y, cx, w * H - cam); }
      c.globalAlpha = 1;
    }
    const grow = smooth((p - .9) / .08), beat = reduced ? 1 : 1 + .02 * Math.max(0, Math.sin(t / 420)) * grow;
    if (q > qEnd - .5) glow(sp.pink, cx, heartY - cam, 34 * S, .34 * smooth((q - qEnd + .5) / .5) * beat);
    if (ease.pic > 0 && photoOk) { // the photo appears inside the heart the two threads have drawn
      c.globalCompositeOperation = 'source-over'; c.save(); heartPath(1, cam); c.clip(); c.globalAlpha = smooth(ease.pic); const w = 33.5 * S * (1.12 - .12 * smooth(ease.pic)), h = w * photo.naturalHeight / photo.naturalWidth; c.drawImage(photo, cx - w * .47, heartY - cam - h * .492, w, h);
      const g = c.createLinearGradient(0, heartY - cam - 12 * S, 0, heartY - cam + 17 * S); g.addColorStop(0, 'rgba(20,9,24,.18)'); g.addColorStop(.6, 'rgba(20,9,24,0)'); g.addColorStop(1, 'rgba(233,81,132,.42)'); c.fillStyle = g; c.fillRect(cx - 17 * S, heartY - cam - 13 * S, 34 * S, 31 * S); c.restore(); c.globalCompositeOperation = 'lighter';
    }
    constellation(LIBRA, paths.her[0][0], Y_HER * H - cam, k, ease.lib, 'pink', PINK, 'Libra, you', t);
    constellation(CAPRI, paths.his[0][0], Y_HIS * H - cam, k, ease.cap, 'gold', GOLD, 'Capricorn, me', t);
    strand(paths.his, q, cam, GOLD, '#ffd08a', 'gold', t); strand(paths.her, q, cam, PINK, '#ff9ec1', 'pink', t + 700);
    // the moment they touch
    const ky = Y_KNOT * H - cam; if (q >= Y_KNOT) { glow(sp.white, cx, ky, 20 + 3 * Math.sin(t / 300), .9); glow(sp.pink, cx, ky, 60, .55); }
    if (burst < 1.6) { const e = 1 - Math.pow(1 - Math.min(1, burst / 1.6), 3); for (let i = 0; i < 3; i++) { const r = e * U * (1.5 - i * .35); c.globalAlpha = (1 - e) * .6; c.strokeStyle = i % 2 ? 'rgb(' + GOLD + ')' : 'rgb(' + PINK + ')'; c.lineWidth = 1.6; c.beginPath(); c.arc(cx, ky, r, 0, 7); c.stroke(); } c.globalAlpha = 1; glow(sp.white, cx, ky, 150 * (1 - e) + 10, 1 - e); }
    sparks.forEach(s => glow(sp[s.c], s.x, s.y - cam, s.r * (1 + s.l), s.l));
    c.globalCompositeOperation = 'destination-out'; const veil = smooth((p - .08) / .06); // nothing crosses the names at the top, and the sky melts away at the bottom
    if (veil) { const e = clear + H * .1, f = c.createLinearGradient(0, 0, 0, e); f.addColorStop(0, 'rgba(0,0,0,' + veil + ')'); f.addColorStop(clear / e, 'rgba(0,0,0,' + veil + ')'); f.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = f; c.fillRect(0, 0, W, e); }
    const g2 = c.createLinearGradient(0, H * .8, 0, H); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,1)'); c.fillStyle = g2; c.fillRect(0, H * .8, W, H * .2); c.globalCompositeOperation = 'source-over';
  }

  /* captions and the little ages at the top */
  const caps = $$('.tw-caps li', root), span = [[-1, .17], [.2, .34], [.365, .595], [.628, .8], [.835, 2]];
  const hud = { his: $('#tw-his'), her: $('#tw-her'), date: $('#tw-date') }, put = (el, v) => { if (el.textContent !== v) el.textContent = v; };
  const df = new Intl.DateTimeFormat('en-MY', { day: 'numeric', month: 'short', year: 'numeric' }), long = d => df.format(d); let shownDay = -1, shownCap = -1;
  function talk(p) {
    const cap = span.findIndex(s => p >= s[0] && p < s[1]); if (cap !== shownCap) { shownCap = cap; caps.forEach((li, i) => li.classList.toggle('on', i === cap)); }
    const at = dateAt(p), day = Math.floor(at / DAY) * 2 + (p > .345 && p < .615 ? 1 : 0); if (day === shownDay) return; shownDay = day; const d = new Date(at), b = ageAt(HIS, d);
    put(hud.date, p > .345 && p < .615 ? String(d.getFullYear()) : long(d)); put(hud.her, String(Math.max(0, ageAt(HER, d)))); put(hud.his, d < HIS ? 'soon' : String(b));
  }
  let room = 1, top = 0; const progress = () => { top = tw.getBoundingClientRect().top; return clamp(-top / room, 0, 1); }; // one read per frame
  let raf = 0, vis = false, lastT = 0;
  function frame(now) {
    if (!vis) { raf = 0; return; } raf = requestAnimationFrame(frame); const dt = clamp(now - lastT, 0, 250); lastT = now; clockT += dt;
    const to = progress(); P += (to - P) * (1 - Math.exp(-dt / 105)); if (Math.abs(to - P) < .0003) P = to;
    const near = top < H * .45, move = (k, on, ms) => { ease[k] = clamp(ease[k] + (on ? dt : -dt * 1.6) / ms, 0, 1); };
    move('lib', near, 2300); move('cap', P > .225, 2300); move('pic', P > .935, 1500);
    if (P >= .628 && armed) { armed = false; burst = 0; buzz([18, 70, 32]); for (let i = 0; i < 46; i++) { const a = Math.random() * 6.283, v = 40 + Math.random() * 190; sparks.push({ x: cx, y: Y_KNOT * H, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, r: 3 + Math.random() * 6, c: ['pink', 'gold', 'white'][i % 3] }); } }
    if (P < .56) armed = true; burst += dt / 1000;
    sparks = sparks.filter(s => { s.x += s.vx * dt / 1000; s.y += s.vy * dt / 1000; s.vx *= .975; s.vy = s.vy * .975 + .5; s.l -= dt / 1500; return s.l > 0; });
    draw(P, clockT); talk(P);
  }
  function still() { layout(); ease.lib = ease.cap = 1; ease.pic = photoOk ? 1 : 0; draw(1, 0); }
  new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); photo.src = 'assets/photos/03-sunlit-us.webp'; } }, { rootMargin: '1500px 0px' }).observe(tw);
  if (reduced) { still(); addEventListener('resize', still); return; }
  layout(); P = progress(); talk(P);
  new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis && !raf) { if (pin.clientHeight !== H || pin.clientWidth !== W || Math.abs(tw.offsetHeight - H - room) > 1) layout(); lastT = performance.now(); raf = requestAnimationFrame(frame); } }, { rootMargin: '80px 0px' }).observe(tw);
  addEventListener('resize', () => { if (pin.clientWidth !== W || pin.clientHeight !== H) layout(); });
  // touching the sky leaves a sparkle, and touching the finished heart sends one back
  pin.addEventListener('click', e => {
    const r = pin.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, cam = keys(camKeys, P) * H - drop;
    if (P > .9 && Math.hypot(x - cx, y - (heartY - cam)) < 18 * S) { K.bigHeart(e.clientX, e.clientY); return; }
    for (let i = 0; i < 12; i++) { const a = Math.random() * 6.283, v = 20 + Math.random() * 90; sparks.push({ x, y: y + cam, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: .9, r: 2 + Math.random() * 5, c: ['pink', 'gold', 'white'][i % 3] }); }
  });
})();
