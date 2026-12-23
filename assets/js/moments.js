/* Phone-first moments: stories, swipeable photo decks, letter sheet, scratch foil and the two moons. */
(function () {
  'use strict';
  const K = window.KLove; if (!K) return;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [].slice.call((r || document).querySelectorAll(s));
  const { NOW, START, DAY, fmt, store, reduced, buzz } = K;
  const phone = matchMedia('(max-width:860px)');
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  const days = K.daysTogether(), years = K.yearsDone();
  const toAnniv = Math.round((K.anniversary(years + 1) - K.midnight(NOW())) / DAY);
  const count = n => n.toLocaleString('en-MY');

  /* ------------------------------------------------------------------ the moon, worked out for real */
  const rad = d => d * Math.PI / 180, jd = d => d.getTime() / 86400000 + 2440587.5;
  function moonAt(date) { // Meeus, main terms: lit fraction, and whether it is growing
    const T = (jd(date) - 2451545) / 36525, D = 297.8501921 + 445267.1114034 * T, M = 357.5291092 + 35999.0502909 * T, P = 134.9633964 + 477198.8675055 * T;
    const i = 180 - (((D % 360) + 360) % 360) - 6.289 * Math.sin(rad(P)) + 2.1 * Math.sin(rad(M)) - 1.274 * Math.sin(rad(2 * D - P)) - .658 * Math.sin(rad(2 * D)) - .214 * Math.sin(rad(2 * P)) - .11 * Math.sin(rad(D));
    return { lit: (1 + Math.cos(rad(i))) / 2, waxing: i > 0 };
  }
  function fullMoonJd(n) {
    const k = n + .5, T = k / 1236.85, E = 1 - .002516 * T, M = rad(2.5534 + 29.1053567 * k), P = rad(201.5643 + 385.81693528 * k), F = rad(160.7108 + 390.67050284 * k);
    return 2451550.09766 + 29.530588861 * k + .00015437 * T * T - .40614 * Math.sin(P) + .17302 * E * Math.sin(M) + .01614 * Math.sin(2 * P) + .01043 * Math.sin(2 * F) + .00734 * E * Math.sin(P - M) - .00515 * E * Math.sin(P + M) + .00209 * E * E * Math.sin(2 * M) - .0008;
  }
  function fullMoonsBetween(a, b) { let c = 0; const from = Math.floor((jd(a) - 2451550) / 29.5306) - 1; for (let n = from; n < from + 4000; n++) { const t = fullMoonJd(n); if (t > jd(b)) break; if (t > jd(a)) c++; } return c; }
  function moonName(m) { return m.lit > .985 ? 'full' : m.lit < .015 ? 'new and hiding' : m.lit > .93 && m.waxing ? 'almost full' : m.lit > .56 ? (m.waxing ? 'growing' : 'just past full') : m.lit > .44 ? 'half lit' : m.waxing ? 'a young crescent' : 'a thin crescent'; }
  function drawMoon(cv, m) {
    const c = cv.getContext('2d'), S = cv.width, r = S * .37, o = S / 2; c.clearRect(0, 0, S, S);
    const halo = c.createRadialGradient(o, o, r * .8, o, o, S / 2); halo.addColorStop(0, 'rgba(255,233,200,' + (.12 + .4 * m.lit) + ')'); halo.addColorStop(1, 'rgba(255,233,200,0)'); c.fillStyle = halo; c.fillRect(0, 0, S, S);
    // the dark side, faintly visible
    c.fillStyle = '#2b2035'; c.beginPath(); c.arc(o, o, r, 0, 7); c.fill();
    // the lit side: half a disc plus (or minus) the curve of the terminator
    c.save(); c.beginPath(); const side = m.waxing ? 1 : -1, k = (1 - 2 * m.lit) * side;
    for (let a = -90; a <= 90; a += 2) { const x = o + side * r * Math.cos(rad(a)), y = o + r * Math.sin(rad(a)); a === -90 ? c.moveTo(x, y) : c.lineTo(x, y); }
    for (let a = 90; a >= -90; a -= 2) c.lineTo(o + k * r * Math.cos(rad(a)), o + r * Math.sin(rad(a)));
    c.closePath(); c.clip();
    const g = c.createRadialGradient(o - r * .3, o - r * .35, r * .1, o, o, r); g.addColorStop(0, '#fffdf4'); g.addColorStop(.7, '#f4e6cc'); g.addColorStop(1, '#d9c3a4'); c.fillStyle = g; c.fillRect(0, 0, S, S);
    [[-.34, -.3, .3], [-.05, -.42, .17], [.22, -.25, .2], [.38, -.02, .15], [-.42, .08, .24], [-.12, .1, .14], [.12, .5, .1], [.42, .34, .1], [-.2, .5, .08]].forEach(q => { const x = o + q[0] * r, y = o + q[1] * r, R = q[2] * r, s = c.createRadialGradient(x, y, 0, x, y, R); s.addColorStop(0, 'rgba(150,128,112,.42)'); s.addColorStop(1, 'rgba(150,128,112,0)'); c.fillStyle = s; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); });
    c.restore();
  }
  const firstNight = new Date(START); firstNight.setHours(21);
  const tonight = (() => { const d = new Date(NOW()); if (d.getHours() >= 5) d.setHours(21, 0, 0, 0); return d; })();
  const moonThen = moonAt(firstNight), moonNow = moonAt(tonight), fullMoons = fullMoonsBetween(START, NOW());
  if ($('#moons')) {
    drawMoon($('#moon-then'), moonThen); drawMoon($('#moon-now'), moonNow);
    $('#moon-then-cap').textContent = fmt(START, { day: 'numeric', month: 'short', year: 'numeric' }) + ', ' + Math.round(moonThen.lit * 100) + '% lit';
    $('#moon-now-cap').textContent = fmt(tonight, { day: 'numeric', month: 'short', year: 'numeric' }) + ', ' + Math.round(moonNow.lit * 100) + '% lit';
    $('#moons-text').textContent = 'It was ' + moonName(moonThen) + ' on the night we began, and tonight it is ' + moonName(moonNow) + '. It has been full ' + fullMoons + (fullMoons === 1 ? ' time' : ' times') + ' since then. Wherever you are, this is the one above both of us.';
  }

  /* ------------------------------------------------------------------ stories */
  const P = n => 'assets/photos/' + n + '.webp', G = n => 'assets/graduation/' + n + '.webp', F = n => 'assets/frames/' + n + '.webp?v=3';
  const go = hash => () => { closeStories(); setTimeout(() => { const t = $(hash); if (t) t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); }, 260); };
  const sky = () => { K.fireworks(4); K.confetti(120, { hearts: true }); buzz([40, 40, 80]); };
  const finale = years >= 1
    ? { kind: 'end', k: 'Naveesen × Krethisa', t: years === 1 ? 'One whole year. We made it.' : K.words(years) + ' whole years of us.', s: 'I would choose you again on day one, and on every day after it.', cta: ['Light up the sky 🎆', sky], more: ['Read my letter', go('#letter')] }
    : { kind: 'end', k: 'And next', t: toAnniv + (toAnniv === 1 ? ' day' : ' days') + ' until one whole year.', s: 'I would choose you again on day one, and on every day after it.', cta: ['Light up the sky 🎆', sky], more: ['Read my letter', go('#letter')] };
  const toMine = Math.round((new Date(2026, 11, 31) - K.midnight(NOW())) / DAY); // my first birthday with her
  const hisDay = toMine > 0
    ? { kind: 'num', n: toMine, k: '31 December', t: toMine === 1 ? 'day until mine' : 'days until mine', s: 'My first birthday with you. I have never looked forward to one this much.' }
    : { img: P('03-sunlit-us'), k: '31 December', t: toMine === 0 ? 'And today, it’s my turn.' : 'And then it was my turn.', s: 'My first birthday with you.' };
  const sets = {
    year: { name: 'Our year', av: '14-hill-road-us', slides: [
      { img: P('14-hill-road-us'), k: 'For Krethisa', t: 'Our year, one tap at a time.', s: 'Tap to move. Hold to stay in a moment.' },
      { kind: 'num', n: days, k: 'So far, that is', t: 'days of us', s: 'Or ' + count(Math.floor((NOW() - START) / 3600000)) + ' hours of you being my favourite thought.' },
      { kind: 'moon', k: '14 January 2026', t: 'This was the moon on our first night.', s: 'It has been full ' + fullMoons + (fullMoons === 1 ? ' time' : ' times') + ' since. I am still not done looking up.' },
      { img: P('04-her-flowers'), k: 'Somewhere in between', t: 'Flowers, for the girl who makes everything bloom.' },
      { img: F('frame-laugh'), k: '17 May', t: 'City lights, car talks, and that laugh.' },
      { kind: 'duo', imgs: [P('14-hill-road-us'), P('15-cafe-us')], k: '3 October', t: 'A hill road, then a café, on the same afternoon.' },
      { img: P('16-matching-red'), k: '12 October', t: 'Matching red.', s: 'Totally an accident. (It was not.)' },
      { img: P('18-birthday-her'), k: '16 October', t: 'The day the world got you.' },
      { kind: 'num', n: 300, k: '10 November', t: 'days, and one reel', s: 'I could not pick a favourite moment, so I kept all of them.' },
      { img: G('grad-cap'), k: '19 November', t: 'You did it, graduate.', s: 'I have never been prouder of anyone.' },
      { img: P('22-pink-dress'), k: '12 December', t: 'You wore pink, and I forgot how to talk.' },
      finale ] },
    birthday: { name: 'Our birthdays', av: '18-birthday-her', slides: [
      { kind: 'moon', moon: moonAt(new Date(2002, 9, 16, 21)), k: '16 October 2002', t: 'The moon on the day you were born.', s: 'Getting brighter every single night. It knew.' },
      { img: P('17-birthday-eve'), k: '15 October', t: 'The night before your day.' },
      { img: P('18-birthday-her'), k: '16 October', t: 'The birthday girl, owning the whole room.' },
      { img: P('19-birthday-night-us'), k: 'That night', t: 'Us, at the end of your day.', s: 'Your first birthday with me.' },
      hisDay,
      { kind: 'end', k: 'There is still cake', t: 'Go and blow out your candles.', s: 'The wish still counts, any day of the year.', cta: ['Take me to my cake 🎂', go('#cake-zone')], more: ['Watch my birthday edit', go('#bday-phone')] } ] },
    grad: { name: 'Graduation', av: 'grad-cap', slides: [
      { img: G('grad-calling'), k: 'Incoming call', t: '“Graduation” is calling. You picked up.' },
      { img: G('grad-selfie'), k: '19 November', t: 'The selfie before the big walk.' },
      { img: G('grad-stairs'), k: 'One step at a time', t: 'You climbed every single one.' },
      { img: G('grad-bouquet'), k: 'Flowers and a scroll', t: 'And the proudest smile on that lawn.' },
      { img: G('grad-cheer'), k: 'Scroll up', t: 'That’s my girl.' },
      { img: G('grad-saree'), k: 'Gown off, saree on', t: 'Still glowing.' },
      { kind: 'end', k: 'Class of 2026', t: 'One boy, unbearably proud.', s: 'There is a certificate with your name on it.', cta: ['Unroll my certificate 📜', () => { go('#diploma')(); setTimeout(() => { if (!$('#diploma').classList.contains('open')) $('#open-diploma').click(); }, 900); }] } ] },
    us: { name: 'Us', av: '16-matching-red', slides: [
      { img: P('03-sunlit-us'), k: 'Us', t: 'Two people, one patch of sunlight.' },
      { img: P('10-cinema-us'), k: 'Movie night', t: 'You were still my favourite thing to look at.' },
      { img: P('01-car-red'), k: 'Car rides', t: 'The softest place is right beside you.' },
      { img: P('13-close-smiles'), k: 'Up close', t: 'Two smiles, one tiny universe.' },
      { img: P('16-matching-red'), k: '12 October', t: 'Matching, on purpose, by accident.' },
      { img: P('21-car-rain-us'), k: '15 November', t: 'Rain on the windows, and you.' },
      { img: P('09-close-car'), k: 'Always', t: 'Close enough to call it home.' } ] },
    you: { name: 'Just you', av: '22-pink-dress', slides: [
      { img: P('08-her-city-lights'), k: 'Just you', t: 'City lights had competition that night.' },
      { img: F('frame-laugh'), k: 'That laugh', t: 'It changes the whole room.' },
      { img: P('04-her-flowers'), k: 'Those flowers', t: 'They never stood a chance next to you.' },
      { img: P('18-birthday-her'), k: 'That look', t: 'Like you knew exactly how loved you were.' },
      { img: G('grad-cap'), k: 'That gown', t: 'Royal blue was made for you.' },
      { img: P('22-pink-dress'), k: 'That smile', t: 'My favourite photo, until the next one.' },
      { kind: 'end', k: 'Krethi ma', t: 'You are so, so loved.', s: 'Every version. Every day.', cta: ['Send me a hundred hearts 💗', () => { K.confetti(160, { hearts: true }); K.petals(26); buzz([30, 30, 60]); }] } ] }
  };
  const seen = new Set(store.get('kStories', []));
  const paintRings = () => $$('#rings [data-story]').forEach(b => b.classList.toggle('seen', seen.has(b.dataset.story)));
  paintRings();
  const box = el('div', 'stories'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Our year in stories'); box.hidden = true;
  box.innerHTML = '<div class="st-stage"></div><div class="st-shade"></div><div class="st-head"><div class="st-bars"></div><div class="st-who"><img alt=""><div><strong></strong><small></small></div><button type="button" class="st-close" aria-label="Close the story">×</button></div></div><button type="button" class="st-tap st-prev" aria-label="Previous"></button><button type="button" class="st-tap st-next" aria-label="Next"></button>';
  document.body.appendChild(box);
  const stageEl = $('.st-stage', box), bars = $('.st-bars', box); let cur = null, idx = 0, t = 0, lastT = 0, raf = 0, held = false, backTo = null, numRaf = 0;
  const LEN = 5600;
  function preload(s) { if (!s) return; [].concat(s.img || [], s.imgs || []).forEach(u => { const i = new Image(); i.src = u; }); }
  function words2(node, text, base) { // words rise one after another
    text.split(' ').forEach((w, i) => { const o = el('span', 'w'), n = el('span', null, w); n.style.animationDelay = (base + i * 70) + 'ms'; o.appendChild(n); node.append(o, ' '); });
  }
  function render() {
    const s = cur.slides[idx], old = $('.st-slide.on', stageEl), d = el('div', 'st-slide is-' + (s.kind || 'photo')); cancelAnimationFrame(numRaf);
    if (s.img) { const back = el('div', 'st-blur'); back.style.backgroundImage = 'url("' + s.img + '")'; const im = el('img', 'st-img kb' + (idx % 3)); im.src = s.img; im.alt = s.t; im.draggable = false; d.append(back, im); }
    if (s.kind === 'duo') { const w = el('div', 'st-duo'); s.imgs.forEach((u, i) => { const f = el('span'); f.style.animationDelay = (i * 260) + 'ms'; const im = el('img'); im.src = u; im.alt = ''; f.appendChild(im); w.appendChild(f); }); d.appendChild(w); }
    if (s.kind === 'moon') { const c = el('canvas', 'st-moon'); c.width = c.height = 480; drawMoon(c, s.moon || moonThen); d.appendChild(c); }
    const copy = el('div', 'st-copy'); copy.appendChild(el('small', null, s.k));
    if (s.kind === 'num') { const n = el('b', 'st-num', reduced ? count(s.n) : '0'); copy.appendChild(n); if (!reduced) { const a = performance.now(); (function up(now) { const p = Math.min(1, Math.max(0, now - a) / 1500); n.textContent = count(Math.round((1 - Math.pow(1 - p, 4)) * s.n)); if (p < 1) numRaf = requestAnimationFrame(up); })(a); } }
    const h = el('h3'); words2(h, s.t, 180); copy.appendChild(h);
    if (s.s) copy.appendChild(el('p', null, s.s));
    if (s.cta) { const r = el('div', 'st-cta'), b = el('button', 'primary', s.cta[0]); b.type = 'button'; b.addEventListener('click', s.cta[1]); r.appendChild(b); if (s.more) { const m = el('button', 'ghost', s.more[0]); m.type = 'button'; m.addEventListener('click', s.more[1]); r.appendChild(m); } copy.appendChild(r); }
    d.appendChild(copy); stageEl.appendChild(d); void d.offsetWidth; d.classList.add('on');
    if (old) { old.classList.remove('on'); setTimeout(() => old.remove(), 420); }
    $$('i', bars).forEach((b, i) => { b.classList.toggle('done', i < idx); b.firstChild.style.transform = 'scaleX(' + (i < idx ? 1 : 0) + ')'; });
    t = 0; preload(cur.slides[idx + 1]); if (s.kind === 'end' && s.cta && !reduced) K.confetti(26, { hearts: true });
  }
  function step(now) {
    const dt = Math.min(100, Math.max(0, now - lastT)); lastT = now;
    const last = cur.slides[idx].kind === 'end';
    if (!held && !document.hidden && !reduced) { t += dt; const b = bars.children[idx]; if (b) b.firstChild.style.transform = 'scaleX(' + Math.min(1, t / LEN) + ')'; if (t >= LEN && !last) { move(1); if (!cur) return; } }
    raf = requestAnimationFrame(step);
  }
  function move(d) { const n = idx + d; if (n < 0) { t = 0; render(); return; } if (n >= cur.slides.length) { closeStories(); return; } idx = n; render(); }
  function openStories(key) {
    const set = sets[key]; if (!set || cur) return; backTo = document.activeElement; cur = set; idx = 0; held = false;
    seen.add(key); store.set('kStories', Array.from(seen)); paintRings();
    $('.st-who img', box).src = 'assets/thumbs/' + set.av + '.webp'; $('.st-who strong', box).textContent = set.name; $('.st-who small', box).textContent = 'Day ' + days + ' of us';
    bars.innerHTML = ''; set.slides.forEach(() => { const i = el('i'); i.appendChild(el('b')); bars.appendChild(i); });
    stageEl.innerHTML = ''; box.style.transform = ''; box.hidden = false; void box.offsetWidth; box.classList.add('open'); document.documentElement.classList.add('no-scroll');
    render(); lastT = performance.now(); raf = requestAnimationFrame(step); $('.st-close', box).focus({ preventScroll: true });
  }
  function closeStories() {
    if (!cur) return; cur = null; cancelAnimationFrame(raf); cancelAnimationFrame(numRaf); box.classList.remove('open'); document.documentElement.classList.remove('no-scroll');
    setTimeout(() => { if (!cur) { box.hidden = true; stageEl.innerHTML = ''; } }, 320); if (backTo && backTo.focus) backTo.focus({ preventScroll: true });
  }
  $('.st-close', box).addEventListener('click', closeStories);
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-story]'); if (b) openStories(b.dataset.story); });
  document.addEventListener('keydown', e => { if (!cur) return; if (e.key === 'Escape') closeStories(); else if (e.key === 'ArrowRight') move(1); else if (e.key === 'ArrowLeft') move(-1); });
  (function gestures() { // tap to move, hold to pause, pull down to leave
    let sx = 0, sy = 0, at = 0, down = false, pull = 0;
    $$('.st-tap', box).forEach(b => {
      b.addEventListener('pointerdown', e => { down = true; sx = e.clientX; sy = e.clientY; at = performance.now(); pull = 0; held = true; box.classList.add('held'); try { b.setPointerCapture(e.pointerId); } catch (x) {} });
      b.addEventListener('pointermove', e => { if (!down) return; pull = Math.max(0, e.clientY - sy); if (pull > 12) box.style.transform = 'translateY(' + pull * .6 + 'px) scale(' + (1 - Math.min(.12, pull / 2600)) + ')'; });
      const up = e => { if (!down) return; down = false; held = false; box.classList.remove('held'); box.style.transform = ''; const dx = e.clientX - sx; if (e.type === 'pointercancel') return; if (pull > 110) { closeStories(); return; } if (Math.abs(dx) > 50) { move(dx < 0 ? 1 : -1); return; } if (performance.now() - at < 320 && pull < 14) move(b.classList.contains('st-prev') ? -1 : 1); };
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
      b.addEventListener('contextmenu', e => e.preventDefault());
      b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); move(b.classList.contains('st-prev') ? -1 : 1); } });
    });
  })();

  /* ------------------------------------------------------------------ photo decks (phones) */
  $$('[data-deck]').forEach(wrap => {
    const cards = $$('.memory-photo', wrap), foot = el('div', 'deck-foot'), cap = el('p'), dots = el('div', 'deck-dots'); let order = cards.slice(), drag = null, swallow = false, on = false;
    cards.forEach(() => dots.appendChild(el('i'))); foot.append(cap, dots); wrap.after(foot);
    function lay() {
      order.forEach((c, i) => { c.style.setProperty('--i', i); c.style.zIndex = 10 - i; c.classList.toggle('top', i === 0); c.tabIndex = !on || i === 0 ? 0 : -1; });
      cap.textContent = order[0].dataset.caption; const n = cards.indexOf(order[0]); $$('i', dots).forEach((d, i) => d.classList.toggle('on', i === n));
    }
    function clear(c) { c.style.removeProperty('--dx'); c.style.removeProperty('--dy'); c.style.removeProperty('--rot'); }
    function next(dir) {
      const c = order[0]; c.classList.add('fly'); c.style.setProperty('--dx', dir * innerWidth * 1.15 + 'px'); c.style.setProperty('--rot', dir * 22 + 'deg'); buzz(8);
      setTimeout(() => { order.push(order.shift()); c.classList.remove('fly'); c.classList.add('tuck'); clear(c); lay(); void c.offsetWidth; c.classList.remove('tuck'); }, reduced ? 0 : 230);
    }
    wrap.addEventListener('pointerdown', e => { const c = e.target.closest('.memory-photo'); if (!on || !c || c !== order[0] || c.classList.contains('fly')) return; drag = { id: e.pointerId, c, x: e.clientX, y: e.clientY, at: performance.now(), dx: 0 }; swallow = false; });
    addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; drag.dx = e.clientX - drag.x; if (Math.abs(drag.dx) < 6) return; swallow = true; drag.c.classList.add('drag'); drag.c.style.setProperty('--dx', drag.dx + 'px'); drag.c.style.setProperty('--dy', (e.clientY - drag.y) * .25 + 'px'); drag.c.style.setProperty('--rot', drag.dx / 16 + 'deg'); });
    const end = e => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; d.c.classList.remove('drag'); const v = Math.abs(d.dx) / Math.max(1, performance.now() - d.at); if (e.type === 'pointerup' && (Math.abs(d.dx) > 80 || (Math.abs(d.dx) > 28 && v > .45))) next(d.dx < 0 ? -1 : 1); else clear(d.c); };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
    wrap.addEventListener('dragstart', e => e.preventDefault());
    wrap.addEventListener('click', e => { if (on && swallow) { e.preventDefault(); e.stopPropagation(); swallow = false; } }, true);
    wrap.addEventListener('keydown', e => { if (on && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { next(e.key === 'ArrowRight' ? -1 : 1); setTimeout(() => order[0].focus({ preventScroll: true }), 300); } });
    function mode() { on = phone.matches; wrap.classList.toggle('deck', on); foot.hidden = !on; if (!on) { order = cards.slice(); cards.forEach(c => { clear(c); c.style.zIndex = ''; }); lay(); cards.forEach(c => { c.style.zIndex = ''; }); } else lay(); }
    phone.addEventListener('change', mode); mode();
    // a small shiver the first time a deck appears, so her thumb knows it can be swiped
    if (!reduced) new IntersectionObserver((es, io) => { if (!es[0].isIntersecting) return; io.disconnect(); if (on) { order[0].classList.add('peek'); setTimeout(() => cards.forEach(c => c.classList.remove('peek')), 1700); } }, { threshold: .75 }).observe(wrap);
  });

  /* ------------------------------------------------------------------ letters: a sheet that rises from the bottom */
  let extraTimers = [];
  function extras(host, key) { // two of the letters ask her to do something, so let her really do it
    extraTimers.forEach(clearTimeout); extraTimers = []; if (!host) return; host.innerHTML = '';
    if (key === 'anxious') {
      const o = el('div', 'breathe'), w = el('span', null, 'Ready?'); o.append(el('i'), w); host.appendChild(o);
      const turn = () => { [['Breathe in', 'in', 0], ['Hold', 'hold', 4000], ['Breathe out', 'out', 8000]].forEach(p => extraTimers.push(setTimeout(() => { if (!o.isConnected) return; w.textContent = p[0]; o.dataset.p = p[1]; }, p[2]))); extraTimers.push(setTimeout(() => { if (o.isConnected) turn(); }, 14000)); };
      extraTimers.push(setTimeout(turn, 1400));
    }
    if (key === 'miss') {
      const p = el('button', 'palm'), w = el('span', null, 'Hold your hand here'); p.type = 'button'; p.append(el('i', null, '🤍'), w); host.appendChild(p); let iv = 0;
      const on = e => { e.preventDefault(); if (iv) return; p.classList.add('on'); w.textContent = 'I’m right here.'; buzz([30, 120, 30]); iv = setInterval(() => { const r = p.getBoundingClientRect(); K.confetti(3, { x: r.left + r.width / 2, y: r.top + r.height / 3, burst: true, hearts: true }); buzz([30, 120, 30]); }, 900); };
      const off = () => { if (!iv) return; clearInterval(iv); iv = 0; p.classList.remove('on'); w.textContent = 'Come back any time.'; };
      p.addEventListener('pointerdown', on); ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => p.addEventListener(n, off)); p.addEventListener('contextmenu', e => e.preventDefault());
    }
  }
  const sh = el('div', 'sheet-wrap'); sh.innerHTML = '<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title"><div class="sheet-grab"><i></i></div><div class="sheet-body"><div class="sheet-icon"></div><h3 id="sheet-title"></h3><p></p><div class="sheet-extra"></div><div class="sheet-sign">Always, Naveesen</div><button type="button" class="primary sheet-close">Keep this close ♡</button></div></div>';
  document.body.appendChild(sh); const sheetEl = $('.sheet', sh); let sheetBack = null;
  function sheet(key, d, from) {
    sheetBack = from || null; $('.sheet-icon', sh).textContent = d[0]; $('h3', sh).textContent = d[1]; $('p', sh).textContent = d[2]; $('.sheet-sign', sh).hidden = key === 'sealed'; $('.sheet-close', sh).textContent = key === 'sealed' ? 'Okay, I’ll wait ♡' : 'Keep this close ♡';
    extras($('.sheet-extra', sh), key); sheetEl.style.transform = ''; $('.sheet-body', sh).scrollTop = 0; sh.classList.add('open'); document.documentElement.classList.add('no-scroll'); buzz(10); setTimeout(() => $('.sheet-close', sh).focus({ preventScroll: true }), 60);
  }
  function closeSheet() { if (!sh.classList.contains('open')) return; sh.classList.remove('open'); sheetEl.style.transform = ''; document.documentElement.classList.remove('no-scroll'); extras($('.sheet-extra', sh), ''); if (sheetBack) sheetBack.focus({ preventScroll: true }); }
  $('.sheet-close', sh).addEventListener('click', closeSheet); sh.addEventListener('click', e => { if (e.target === sh) closeSheet(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
  (function pullDown() { const g = $('.sheet-grab', sh); let y = null, dy = 0; g.addEventListener('pointerdown', e => { y = e.clientY; dy = 0; sheetEl.classList.add('drag'); try { g.setPointerCapture(e.pointerId); } catch (x) {} }); g.addEventListener('pointermove', e => { if (y === null) return; dy = Math.max(0, e.clientY - y); sheetEl.style.transform = 'translateY(' + dy + 'px)'; }); const up = () => { if (y === null) return; y = null; sheetEl.classList.remove('drag'); if (dy > 90) closeSheet(); else sheetEl.style.transform = ''; }; g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up); })();
  window.KMoments = { sheet, extras, openStories, moonAt, drawMoon };

  /* ------------------------------------------------------------------ chapters she is not looking at go to sleep, which saves her battery */
  (function sleep() { const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('asleep', !e.isIntersecting)), { rootMargin: '260px 0px' }); $$('main>section').forEach(s => io.observe(s)); })();

  /* ------------------------------------------------------------------ foil over today's photo */
  (function foil() {
    const cv = $('#foil'); if (!cv) return; const key = fmt(NOW(), { year: 'numeric', month: '2-digit', day: '2-digit' });
    if (store.get('kFoil', '') === key) return;
    cv.hidden = false; const c = cv.getContext('2d'), CELL = 14; let W = 0, H = 0, cells = new Set(), total = 1, lx = null, ly = null, done = false, started = false;
    function paint() {
      const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h || started || done) return; const dpr = Math.min(2, devicePixelRatio || 1);
      W = w; H = h; cv.width = w * dpr; cv.height = h * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); total = Math.ceil(w / CELL) * Math.ceil(h / CELL);
      const g = c.createLinearGradient(0, 0, w, h); [['#f6c9b8', 0], ['#e79aa9', .28], ['#ffe6cf', .5], ['#e08aa3', .72], ['#f3c6ad', 1]].forEach(s => g.addColorStop(s[1], s[0])); c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (let i = 0; i < w * h / 300; i++) { c.fillStyle = 'rgba(255,255,255,' + Math.random() * .5 + ')'; c.fillRect(Math.random() * w, Math.random() * h, 1.6, 1.6); }
      c.textAlign = 'center'; c.fillStyle = '#7a2f52'; c.font = '600 34px "Dancing Script",cursive'; c.fillText('Today’s photo', w / 2, h / 2 - 8); c.font = '700 12px "DM Sans",sans-serif'; c.fillStyle = 'rgba(122,47,82,.85)'; c.fillText('Rub side to side to find it  ✨', w / 2, h / 2 + 22);
    }
    function rub(x, y, r) {
      c.globalCompositeOperation = 'destination-out'; c.lineCap = 'round'; c.lineWidth = r * 2; c.beginPath(); c.moveTo(lx === null ? x : lx, ly === null ? y : ly); c.lineTo(x + .1, y); c.stroke();
      const steps = lx === null ? 1 : Math.max(1, Math.ceil(Math.hypot(x - lx, y - ly) / CELL)), fx = lx === null ? x : lx, fy = ly === null ? y : ly;
      for (let s = 0; s <= steps; s++) { const px = fx + (x - fx) * s / steps, py = fy + (y - fy) * s / steps; for (let a = -r; a <= r; a += CELL) for (let b = -r; b <= r; b += CELL) if (a * a + b * b <= r * r) { const u = Math.floor((px + a) / CELL), v = Math.floor((py + b) / CELL); if (u >= 0 && v >= 0 && u * CELL < W && v * CELL < H) cells.add(u + ',' + v); } }
      lx = x; ly = y; started = true; if (cells.size / total > .42) finish();
    }
    function finish() { if (done) return; done = true; cv.classList.add('gone'); store.set('kFoil', key); buzz([15, 40, 25]); const r = cv.getBoundingClientRect(); K.confetti(46, { x: r.left + r.width / 2, y: r.top + r.height / 2, burst: true, hearts: true }); setTimeout(() => { cv.hidden = true; }, 800); }
    const at = e => { const r = cv.getBoundingClientRect(), k = W / (r.width || 1); return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; }; let down = false;
    cv.addEventListener('pointerdown', e => { down = true; lx = ly = null; const p = at(e); rub(p[0], p[1], 44); });
    cv.addEventListener('pointermove', e => { if (!down || done) return; const p = at(e); rub(p[0], p[1], 32); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => cv.addEventListener(n, () => { down = false; lx = ly = null; }));
    const more = $('#another-note'); if (more) more.addEventListener('click', () => { if (!done) finish(); });
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(paint); addEventListener('resize', paint);
  })();
})();
