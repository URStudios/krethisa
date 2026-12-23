/* For Krethisa, Always · v5 */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [].slice.call((r || document).querySelectorAll(s));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer:fine)').matches;
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  // The original relationship clock is protected and unchanged.
  const START = new Date('2026-01-14T00:00:00');
  function updateCounter() {
    const now = new Date();
    const diff = now - START;
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    document.getElementById('cnt-days').textContent = days;
    document.getElementById('cnt-hours').textContent = hours;
    document.getElementById('cnt-mins').textContent = mins;
    document.getElementById('cnt-secs').textContent = secs;
  }
  updateCounter();
  setInterval(updateCounter, 1000);

  /* ---------------- time helpers (with ?date=YYYY-MM-DD preview) ---------------- */
  const params = new URLSearchParams(location.search);
  const loadedAt = Date.now();
  let previewBase = null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(params.get('date') || '')) {
    const p = params.get('date').split('-').map(Number);
    const n = new Date();
    previewBase = new Date(p[0], p[1] - 1, p[2], n.getHours(), n.getMinutes(), n.getSeconds());
  }
  const NOW = () => previewBase ? new Date(previewBase.getTime() + (Date.now() - loadedAt)) : new Date();
  const DAY = 86400000;
  const midnight = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const offsetOf = d => Math.round((midnight(d) - START) / DAY); // 0 = 14 Jan 2026
  const dateAt = off => { const d = new Date(START); d.setDate(d.getDate() + off); return d; };
  const anniversary = n => new Date(2026 + n, 0, 14); // n = 1 → 14 Jan 2027
  const fmt = (d, o) => new Intl.DateTimeFormat('en-MY', o || { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  const daysTogether = () => Math.max(0, Math.floor((NOW() - START) / DAY));
  const pad = n => String(n).padStart(2, '0');
  const words = n => ({ 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten' }[n] || String(n));
  function yearsDone() { let y = 0; while (NOW() >= anniversary(y + 1)) y++; return y; }
  const isMD = (d, m, day) => d.getMonth() === m && d.getDate() === day;
  const today = NOW();
  const IS_BIRTHDAY = isMD(today, 9, 16);
  const IS_ANNIV = isMD(today, 0, 14) && today.getFullYear() > 2026;
  const IS_GRAD_ANNIV = isMD(today, 10, 19) && today.getFullYear() > 2026;
  const IS_HIS_DAY = isMD(today, 11, 31); // Naveesen's birthday, and the last day of the year
  const IS_NEW_YEAR = isMD(today, 0, 1);
  const ANNIV_WEEK = (() => { const y = yearsDone(); if (!y) return false; return NOW() - anniversary(y) < 7 * DAY; })();
  if (IS_BIRTHDAY) document.body.classList.add('is-birthday');
  if (IS_ANNIV) document.body.classList.add('is-anniversary');

  /* ---------------- toast ---------------- */
  let toastTimer;
  // a tiny vibration on phones that support it (Android); silently ignored elsewhere
  function buzz(p) { try { if (navigator.vibrate && !reduced) navigator.vibrate(p); } catch (e) {} }
  function toast(msg, ms) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), ms || 3200); }

  /* ---------------- FX engine: confetti, hearts, fireworks ---------------- */
  const fx = $('#fx'), fctx = fx.getContext('2d');
  let parts = [], fxRunning = false, fxW = 0, fxH = 0;
  function sizeFx() { const dpr = Math.min(2, devicePixelRatio || 1); fxW = innerWidth; fxH = innerHeight; fx.width = fxW * dpr; fx.height = fxH * dpr; fctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  sizeFx(); addEventListener('resize', sizeFx);
  const PALETTE = ['#ff91b7', '#e95184', '#f6ca82', '#ffffff', '#b98cff', '#ffd9a0'];
  const GOLD = ['#f2c14e', '#ffe39a', '#d99a22', '#ffffff', '#6f8cff'];
  function confetti(n, opts) {
    opts = opts || {};
    const cols = opts.colors || PALETTE;
    for (let i = 0; i < n; i++) {
      const x = opts.x != null ? opts.x : Math.random() * fxW;
      const y = opts.y != null ? opts.y : -20;
      const a = opts.burst ? Math.random() * Math.PI * 2 : Math.PI / 2 + (Math.random() - .5) * .9;
      const sp = opts.burst ? 4 + Math.random() * 9 : 1 + Math.random() * 3;
      parts.push({ k: Math.random() < (opts.hearts ? .45 : .12) ? 'h' : 'c', x, y, vx: Math.cos(a) * sp, vy: opts.burst ? Math.sin(a) * sp - 4 : Math.sin(a) * sp, g: .12, r: Math.random() * 6, vr: (Math.random() - .5) * .3, s: 5 + Math.random() * 7, c: cols[(Math.random() * cols.length) | 0], life: 1, decay: .0035 + Math.random() * .004, drag: .992 });
    }
    runFx();
  }
  function firework(x, y) {
    const c = PALETTE[(Math.random() * PALETTE.length) | 0];
    parts.push({ k: 'rocket', x: x, y: fxH + 10, tx: y, vx: (Math.random() - .5) * 1.2, vy: -(9 + Math.random() * 4), c, life: 1, decay: 0, g: .12 });
    runFx();
  }
  function fireworks(seconds) {
    if (reduced) { confetti(80); return; }
    const end = Date.now() + (seconds || 4) * 1000;
    (function launch() { firework(fxW * (.15 + Math.random() * .7), fxH * (.12 + Math.random() * .3)); if (Date.now() < end) setTimeout(launch, 260 + Math.random() * 380); })();
  }
  function explode(p) {
    const n = 70, heart = Math.random() < .4;
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2; let vx, vy;
      if (heart) { vx = 16 * Math.pow(Math.sin(t), 3) * .32; vy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * .32; }
      else { const sp = 2 + Math.random() * 5; vx = Math.cos(t) * sp; vy = Math.sin(t) * sp; }
      parts.push({ k: 'spark', x: p.x, y: p.y, vx, vy, g: .05, c: Math.random() < .3 ? '#fff' : p.c, life: 1, decay: .012 + Math.random() * .01, drag: .975, s: 2 });
    }
  }
  function drawHeart(ctx, x, y, s) { ctx.beginPath(); ctx.moveTo(x, y + s * .3); ctx.bezierCurveTo(x, y, x - s * .5, y, x - s * .5, y + s * .3); ctx.bezierCurveTo(x - s * .5, y + s * .6, x, y + s * .8, x, y + s); ctx.bezierCurveTo(x, y + s * .8, x + s * .5, y + s * .6, x + s * .5, y + s * .3); ctx.bezierCurveTo(x + s * .5, y, x, y, x, y + s * .3); ctx.fill(); }
  function runFx() { if (fxRunning) return; fxRunning = true; requestAnimationFrame(stepFx); }
  function stepFx() {
    fctx.clearRect(0, 0, fxW, fxH);
    const next = [];
    for (const p of parts) {
      p.vy += p.g; if (p.drag) { p.vx *= p.drag; p.vy *= p.drag; }
      p.x += p.vx; p.y += p.vy; p.life -= p.decay;
      if (p.k === 'rocket') {
        fctx.fillStyle = p.c; fctx.globalAlpha = 1; fctx.fillRect(p.x - 1, p.y, 2, 8);
        if (p.vy >= -1 || p.y <= p.tx) { explode(p); continue; }
        next.push(p); continue;
      }
      if (p.life <= 0 || p.y > fxH + 40) continue;
      fctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.4));
      fctx.fillStyle = p.c;
      if (p.k === 'spark') { fctx.beginPath(); fctx.arc(p.x, p.y, p.s, 0, 6.283); fctx.fill(); }
      else if (p.k === 'h') { drawHeart(fctx, p.x, p.y, p.s * 1.6); }
      else { p.r += p.vr; fctx.save(); fctx.translate(p.x, p.y); fctx.rotate(p.r); fctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); fctx.restore(); }
      next.push(p);
    }
    parts = next; // sparks spawned by explode() mid-loop were iterated and kept above
    fctx.globalAlpha = 1;
    if (parts.length) requestAnimationFrame(stepFx); else { fxRunning = false; fctx.clearRect(0, 0, fxW, fxH); }
  }
  function petals(amount) {
    if (reduced) amount = Math.min(amount, 8);
    const icons = ['🌸', '💗', '✨', '💛', '🌷'];
    for (let i = 0; i < amount; i++) { const p = document.createElement('span'); p.className = 'petal'; p.textContent = icons[(Math.random() * icons.length) | 0]; p.style.left = Math.random() * 100 + 'vw'; p.style.fontSize = (.7 + Math.random() * 1.4) + 'rem'; p.style.setProperty('--time', (3.2 + Math.random() * 3.2) + 's'); p.style.setProperty('--drift', (-80 + Math.random() * 160) + 'px'); p.style.animationDelay = Math.random() * .8 + 's'; document.body.appendChild(p); setTimeout(() => p.remove(), 7600); }
  }
  function bigHeart(x, y) { buzz(20); const h = document.createElement('span'); h.className = 'big-heart'; h.textContent = '💗'; h.style.left = x + 'px'; h.style.top = y + 'px'; document.body.appendChild(h); setTimeout(() => h.remove(), 950); confetti(18, { x, y, burst: true, hearts: true }); }

  /* ---------------- our song: plays once per visit, never loops ---------------- */
  const music = (function () {
    const audio = new Audio('assets/audio/our-song.mp3');
    audio.loop = false; audio.preload = 'none'; audio.volume = .85;
    let on = false, finished = false;
    audio.addEventListener('ended', () => { on = false; finished = true; ui(); });
    audio.addEventListener('pause', () => { if (!audio.ended) { on = false; ui(); } });
    audio.addEventListener('playing', () => { on = true; ui(); });
    function start() { // resume (or begin); after it has finished it only plays again if she asks
      if (finished) return;
      const p = audio.play(); on = true; ui();
      if (p && p.catch) p.catch(() => { on = false; ui(); });
    }
    function stop() { audio.pause(); on = false; ui(); }
    function replay() { finished = false; audio.currentTime = 0; start(); }
    function ui() {
      const b = $('#music'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
      $('#music-label').textContent = on ? 'Playing' : finished ? 'Play again' : audio.currentTime > 0 ? 'Resume' : 'Our song';
      b.setAttribute('aria-label', on ? 'Pause our song' : 'Play our song');
    }
    return { start, stop, toggle() { if (on) { stop(); store.set('kMusic', false); } else { finished ? replay() : start(); store.set('kMusic', true); } }, get on() { return on; } };
  })();
  $('#music').addEventListener('click', () => music.toggle());

  /* ---------------- greetings, ribbon, hero text ---------------- */
  const hour = today.getHours();
  const greeting = hour < 5 ? 'Still awake, my princess?' : hour < 12 ? 'Good morning, my princess' : hour < 17 ? 'Good afternoon, my princess' : hour < 21 ? 'Good evening, my princess' : 'Good night, my princess';
  const dNow = daysTogether();
  const yDone = yearsDone();
  $('#gate-hello').textContent = IS_BIRTHDAY ? 'Happy birthday, Krethisa 🎂' : IS_ANNIV ? 'Happy anniversary, my love 💍' : IS_GRAD_ANNIV ? 'Happy graduation anniversary 🎓' : IS_HIS_DAY ? 'It’s my birthday, and you’re here ♡' : IS_NEW_YEAR ? 'Happy new year, my love ✨' : greeting;
  $('#gate-sub').textContent = 'Day ' + dNow + ' of us · a letter is waiting';
  $('#env-letter').textContent = IS_BIRTHDAY ? 'Happy birthday ♡' : IS_ANNIV ? 'One year ♡' : IS_HIS_DAY ? 'Save me cake ♡' : 'For Krethisa ♡';
  $('#logo-day').textContent = 'DAY ' + dNow;
  $('#fs-days').textContent = dNow;
  $('#hero-eyebrow').textContent = 'Our story · Since 14 January 2026';
  if (yDone >= 1) {
    $('#hero-title').innerHTML = (yDone === 1 ? 'One whole year' : words(yDone).replace(/^./, c => c.toUpperCase()) + ' whole years') + ' <em class="shine">of you, and counting.</em>';
  }
  $('#hero-whisper').textContent = hour < 5 || hour >= 21 ? 'Made by Naveesen, for the nights you can’t sleep.' : 'Made by Naveesen, with forever in mind.';

  const ribbon = $('#ribbon');
  (function ribbonText() {
    const nextA = anniversary(yDone + 1), toA = Math.ceil((midnight(nextA) - midnight(NOW())) / DAY);
    const nb = nextBirthday(), toB = Math.ceil((nb - midnight(NOW())) / DAY);
    const nh = nextHisDay(), toH = Math.round((nh - midnight(NOW())) / DAY), days = n => n + (n === 1 ? ' day' : ' days');
    let icon = '✨', text = '';
    if (IS_BIRTHDAY) { icon = '🎂'; text = 'Happy birthday, Krethisa! Scroll to your cake and make a wish.'; }
    else if (IS_ANNIV) { icon = '💍'; text = 'Happy ' + (yDone === 1 ? 'first' : words(yDone)) + ' anniversary, my love.'; }
    else if (IS_GRAD_ANNIV) { icon = '🎓'; text = 'One year ago today, you graduated. Still so proud.'; }
    else if (IS_HIS_DAY) { icon = '🕯️'; text = 'It’s my birthday. Come and light my candle.'; }
    else if (IS_NEW_YEAR) { icon = '🎆'; text = 'Happy new year, my love. ' + days(toA) + ' until we turn ' + words(yDone + 1) + '.'; }
    else if (toH <= 14) { icon = '🕯️'; text = days(toH) + ' until my birthday, ' + days(toA) + ' until ' + (yDone === 0 ? 'one year of us' : words(yDone + 1) + ' years of us'); }
    else if (toA <= 60) { text = toA + (toA === 1 ? ' day' : ' days') + ' until our ' + (yDone === 0 ? 'first anniversary' : words(yDone + 1) + '-year anniversary'); }
    else if (toB <= 30) { icon = '🎂'; text = toB + ' days until your birthday'; }
    else { icon = '💗'; text = 'Day ' + dNow + ' of choosing you'; }
    $('#ribbon-icon').textContent = icon; $('#ribbon-text').textContent = text;
  })();
  function nextHisDay() { return new Date(NOW().getFullYear(), 11, 31); }
  function nextBirthday() { const n = midnight(NOW()); let b = new Date(n.getFullYear(), 9, 16); if (b < n) b = new Date(n.getFullYear() + 1, 9, 16); return b; }

  /* ---------------- gate (envelope intro) ---------------- */
  const gate = $('#gate');
  let gateSeen = false; try { gateSeen = sessionStorage.getItem('kGate') === '1'; } catch (e) {}
  if (params.has('nogate') || gateSeen) { gate.classList.add('gone'); afterGate(false); }
  else { document.body.classList.add('locked'); setTimeout(() => $('#gate-btn').focus({ preventScroll: true }), 600); }
  function openGate() {
    if (gate.classList.contains('gone') || gate.dataset.opening) return;
    gate.dataset.opening = '1';
    $('#envelope').classList.add('open');
    try { sessionStorage.setItem('kGate', '1'); } catch (e) {}
    if (store.get('kMusic', true)) { try { music.start(); } catch (e) {} }
    setTimeout(() => { gate.classList.add('gone'); document.body.classList.remove('locked'); afterGate(true); }, reduced ? 100 : 1250);
  }
  $('#envelope').addEventListener('click', openGate); $('#gate-btn').addEventListener('click', openGate);
  function afterGate(animated) {
    ribbon.classList.remove('hide');
    if (!animated) return;
    petals(26);
    if (IS_BIRTHDAY) { confetti(160, { hearts: true }); toast('Happy birthday, my love 🎂'); }
    else if (IS_ANNIV || ANNIV_WEEK) { fireworks(6); }
    else if (IS_GRAD_ANNIV) confetti(140, { colors: GOLD });
    else if (IS_HIS_DAY) { fireworks(5); toast('Best birthday already. You opened this 🕯️', 4200); }
    else if (IS_NEW_YEAR) fireworks(6);
  }

  /* ---------------- scroll thread + ribbon autohide ---------------- */
  const thread = $('#thread'), th = $('#thread-heart');
  let scrollRaf = 0;
  function onScroll() {
    cancelAnimationFrame(scrollRaf);
    scrollRaf = requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? scrollY / max : 0;
      thread.style.setProperty('--p', p); th.style.setProperty('--p', p);
      if (gate.classList.contains('gone')) ribbon.classList.toggle('hide', scrollY > innerHeight * .6);
      timelineScroll();
    });
  }
  addEventListener('scroll', onScroll, { passive: true });

  /* ---------------- cursor, trail, magnetic, tilt ---------------- */
  const cursor = $('#cursor');
  if (finePointer && !reduced) {
    let lastTrail = 0;
    document.addEventListener('mousemove', e => {
      cursor.style.left = e.clientX + 'px'; cursor.style.top = e.clientY + 'px';
      const t = performance.now();
      if (t - lastTrail > 55) {
        lastTrail = t; const s = document.createElement('span'); s.className = 'trail'; s.textContent = Math.random() < .5 ? '✦' : '♥';
        s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; s.style.color = PALETTE[(Math.random() * 4) | 0];
        s.style.setProperty('--x', (Math.random() * 30 - 15) + 'px'); s.style.setProperty('--r', (Math.random() * 90 - 45) + 'deg');
        document.body.appendChild(s); setTimeout(() => s.remove(), 900);
      }
    });
    document.addEventListener('mouseover', e => { const on = e.target.closest && e.target.closest('a,button,[data-img],canvas#stars'); cursor.style.width = cursor.style.height = on ? '34px' : '18px'; });
    $$('.magnetic').forEach(el => {
      el.addEventListener('mousemove', e => { const r = el.getBoundingClientRect(); el.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .25) + 'px,' + ((e.clientY - r.top - r.height / 2) * .35) + 'px)'; });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
    $$('.tilt').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.transform = 'perspective(900px) rotateY(' + ((x - .5) * 14) + 'deg) rotateX(' + ((.5 - y) * 12) + 'deg) scale(1.02)';
        el.style.setProperty('--gx', x * 100 + '%'); el.style.setProperty('--gy', y * 100 + '%');
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  }

  /* touch hearts + double-tap big heart */
  let lastTap = { t: 0, el: null };
  document.addEventListener('pointerup', e => {
    const dbl = e.target.closest && e.target.closest('.dbl-heart,#lightbox-img');
    if (dbl) { const t = Date.now(); if (lastTap.el === dbl && t - lastTap.t < 320) { bigHeart(e.clientX, e.clientY); lastTap = { t: 0, el: null }; } else lastTap = { t, el: dbl }; }
    if (e.pointerType === 'mouse' || !e.target.closest('button,a')) return;
    const icons = ['💗', '✨', '🌸'];
    for (let i = 0; i < 4; i++) { const heart = document.createElement('span'); heart.className = 'touch-heart'; heart.textContent = icons[i % icons.length]; heart.style.left = e.clientX + 'px'; heart.style.top = e.clientY + 'px'; heart.style.setProperty('--x', (-42 + Math.random() * 84) + 'px'); heart.style.setProperty('--y', (-10 + Math.random() * 38) + 'px'); heart.style.setProperty('--r', (-28 + Math.random() * 56) + 'deg'); heart.style.fontSize = (.65 + Math.random() * .55) + 'rem'; document.body.appendChild(heart); setTimeout(() => heart.remove(), 900); }
  });

  /* ---------------- reveal + nav ---------------- */
  document.body.classList.add('ready');
  const revealObserver = new IntersectionObserver(entries => { entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); revealObserver.unobserve(entry.target); } }); }, { threshold: .08 });
  $$('.reveal').forEach(el => revealObserver.observe(el));
  const navLinks = $$('.links a,.mobile-nav a');
  const navObserver = new IntersectionObserver(entries => { entries.forEach(entry => { if (entry.isIntersecting) navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + (entry.target.id === 'ours' ? 'birthday' : entry.target.id))); }); }, { rootMargin: '-40% 0px -50%' });
  $$('main section[id]').forEach(s => navObserver.observe(s));

  /* ---------------- one-year countdown + bar ---------------- */
  const cdEls = { d: $('#cd-d'), h: $('#cd-h'), m: $('#cd-m'), s: $('#cd-s') };
  function setFlip(el, v) { if (el.textContent !== v) { el.textContent = v; if (!reduced) { el.classList.remove('flip'); void el.offsetWidth; el.classList.add('flip'); } } }
  let prevLeft = null;
  function updateCountdown() {
    const y = yearsDone(), sec = $('#oneyear');
    const celebrating = y >= 1 && NOW() - anniversary(y) < 7 * DAY;
    sec.classList.toggle('anniv-done', celebrating);
    const target = anniversary(y + 1), from = anniversary(y) > START ? anniversary(y) : START;
    const ms = Math.max(0, target - NOW());
    // if the page is open at the exact moment we turn a year older, celebrate it live
    if (prevLeft !== null && prevLeft > 0 && y > yearsDone.last) { fireworks(10); confetti(220, { hearts: true }); petals(60); buzz([80, 60, 80, 60, 200]); toast('It’s officially ' + (y === 1 ? 'one whole year' : words(y) + ' years') + ', my love 💍', 8000); starsApi && starsApi.refresh(); updateStory(true); }
    yearsDone.last = y; prevLeft = ms;
    setFlip(cdEls.d, pad(Math.floor(ms / DAY))); setFlip(cdEls.h, pad(Math.floor(ms % DAY / 3600000)));
    setFlip(cdEls.m, pad(Math.floor(ms % 3600000 / 60000))); setFlip(cdEls.s, pad(Math.floor(ms % 60000 / 1000)));
    const pct = Math.min(100, (NOW() - from) / (target - from) * 100);
    $('#year-bar').style.setProperty('--w', pct.toFixed(2) + '%');
    $('#year-pct').textContent = pct.toFixed(1) + '% of ' + (y === 0 ? 'our first year' : 'year ' + words(y + 1));
    if (y >= 1) {
      $('#oneyear-title').innerHTML = celebrating ? 'One whole year. <em>Every star is lit.</em>' : 'The road to <em>year ' + words(y + 1) + '.</em>';
      $('#oneyear-copy').textContent = celebrating ? 'We did it, my love. Three hundred and sixty-five days, and I would live every one of them again.' : 'A brand-new sky of stars, filling up one day at a time.';
    }
  }
  updateCountdown(); setInterval(updateCountdown, 1000);
  $('#anniv-fireworks').addEventListener('click', () => fireworks(5));

  /* ---------------- 365 stars in a heart ---------------- */
  const starsApi = (function stars() {
    const cv = $('#stars'), ctx = cv.getContext('2d'), tip = $('#star-tip'), wrap = $('#stars-wrap');
    let W = 0, H = 0, pts = [], lit = 0, shown = 0, visible = false, raf = 0, hover = -1, t0 = 0, revealed = false, tipTimer = 0;
    let N = 365, startOff = 0, yStart = START, yEnd = anniversary(1);
    const fixed = {
      '2026-01-14': 'The very first day. The clock started.', '2026-03-17': 'The first version of this page went live.', '2026-05-17': 'City lights, car talks, our little film.',
      '2026-08-25': 'This page became a whole little universe.', '2026-10-03': 'Hill road, then the café, same afternoon.', '2026-10-12': 'Matching red. Totally unplanned.',
      '2026-10-15': 'Birthday eve.', '2026-11-07': 'Your sleepy goodnight face.', '2026-11-15': 'Rain on the car windows.', '2026-12-12': 'Pink dress, garden wall, that smile.'
    };
    const key = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    function special(d, off) {
      if (fixed[key(d)]) return fixed[key(d)];
      if (isMD(d, 9, 16)) return 'Her birthday 🎂';
      if (isMD(d, 11, 31)) return 'My birthday 🕯️';
      if (isMD(d, 10, 19)) return d.getFullYear() === 2026 ? 'She graduated 🎓' : 'Graduation anniversary 🎓';
      if (off > 0 && off % 100 === 0) return off + ' days of us 💗';
      return null;
    }
    const hx = t => 16 * Math.pow(Math.sin(t), 3), hy = t => -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    // evenly spaced (by arc length) points around the heart outline
    function ringPoints(count) {
      const poly = [], M = 600; let len = 0;
      for (let i = 0; i <= M; i++) { const t = i / M * Math.PI * 2; const p = [hx(t), hy(t)]; if (i) len += Math.hypot(p[0] - poly[i - 1][0], p[1] - poly[i - 1][1]); poly.push(p); }
      const out = []; let acc = 0, j = 1; const stepL = len / count;
      for (let k = 0; k < count; k++) {
        const target = k * stepL;
        while (j < poly.length) { const seg = Math.hypot(poly[j][0] - poly[j - 1][0], poly[j][1] - poly[j - 1][1]); if (acc + seg >= target) { const f = (target - acc) / (seg || 1); out.push([poly[j - 1][0] + (poly[j][0] - poly[j - 1][0]) * f, poly[j - 1][1] + (poly[j][1] - poly[j - 1][1]) * f]); break; } acc += seg; j++; }
        if (out.length <= k) out.push(poly[poly.length - 1]); // never drop a day to rounding
      }
      return out;
    }
    // glow sprites drawn once (much cheaper on phones than a gradient per star per frame)
    function sprite(rgb) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(' + rgb + ',1)'); gr.addColorStop(1, 'rgba(' + rgb + ',0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c; }
    const S_PINK = sprite('255,145,183'), S_GOLD = sprite('246,202,130'), S_WHITE = sprite('255,255,255');
    function glow(spr, x, y, r, a) { ctx.globalAlpha = Math.max(0, a); ctx.drawImage(spr, x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1; }
    function layout() {
      const y = yearsDone(), celebrating = y >= 1 && NOW() - anniversary(y) < 7 * DAY, yIdx = celebrating ? y - 1 : y; // which year's sky to show
      yStart = yIdx === 0 ? START : anniversary(yIdx); yEnd = anniversary(yIdx + 1);
      N = Math.round((yEnd - yStart) / DAY); startOff = offsetOf(yStart);
      const cyH = 2.2, scales = [1, .89, .78, .67, .57, .47, .38];
      const tot = scales.reduce((a, b) => a + b, 0), counts = scales.map(s => Math.round(N * s / tot));
      counts[0] += N - counts.reduce((a, b) => a + b, 0);
      // nested hearts: outer ring = earliest days, each scaled around the heart's centre
      const raw = [];
      scales.forEach((s, i) => { ringPoints(counts[i]).forEach(p => raw.push([p[0] * s, cyH + (p[1] - cyH) * s])); });
      const m = 26, minX = -17, maxX = 17, minY = -13, maxY = 18;
      const sc = Math.min((W - m * 2) / (maxX - minX), (H - m * 2) / (maxY - minY));
      const ox = W / 2, oy = m + (-minY) * sc + ((H - m * 2) - (maxY - minY) * sc) / 2;
      pts = raw.map((p, i) => {
        const d = new Date(yStart); d.setDate(d.getDate() + i);
        const off = startOff + i, sp = special(d, off);
        return { x: ox + p[0] * sc, y: oy + p[1] * sc, d, off, sp, ph: Math.random() * 6.28, sz: (sp ? 2.6 : 1.5 + Math.random() * .6) * (W < 500 ? .85 : 1) };
      });
      pts.center = { x: ox, y: oy + cyH * sc };
      lit = celebrating ? N : Math.min(N, Math.max(0, offsetOf(NOW()) - startOff + 1));
    }
    function size() {
      const dpr = Math.min(2, devicePixelRatio || 1), w = wrap.clientWidth; if (!w) return;
      if (w === W && pts.length) return; // phones fire resize when the URL bar moves; nothing to redo
      W = w; H = Math.round(W / 1.18);
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); layout(); if (!visible) draw(performance.now());
    }
    function draw(now) {
      ctx.clearRect(0, 0, W, H);
      const tt = now / 1000;
      if (!revealed) shown = lit; // static before the reveal animation
      // the thread through our days
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,145,183,.16)'; ctx.beginPath();
      for (let i = 0; i < Math.min(shown, pts.length); i++) { const p = pts[i]; i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }
      ctx.stroke();
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], on = i < shown, tw = .65 + .35 * Math.sin(tt * 1.6 + p.ph);
        if (!on) { ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.beginPath(); ctx.arc(p.x, p.y, 1.2, 0, 6.283); ctx.fill(); if (p.sp) { ctx.strokeStyle = 'rgba(246,202,130,.35)'; ctx.beginPath(); ctx.arc(p.x, p.y, 3.2, 0, 6.283); ctx.stroke(); } continue; }
        if (p.sp) { glow(S_GOLD, p.x, p.y, 14, .55 * tw); ctx.fillStyle = '#ffe3a8'; }
        else { glow(S_PINK, p.x, p.y, 7, .4 * tw); ctx.fillStyle = 'rgba(255,240,246,' + (.55 + .45 * tw) + ')'; }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.sz * (i === hover ? 1.8 : 1), 0, 6.283); ctx.fill();
      }
      // today's star pulses
      if (lit > 0 && lit <= pts.length && shown >= lit) { const p = pts[lit - 1], k = (tt % 1.8) / 1.8; ctx.strokeStyle = 'rgba(255,217,160,' + (1 - k) + ')'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, 4 + k * 16, 0, 6.283); ctx.stroke(); }
      // centre: the anniversary heart
      const c = pts.center, full = lit >= N, pulse = 1 + .08 * Math.sin(tt * 2.4), left = N - lit + 1;
      glow(full ? S_PINK : S_WHITE, c.x, c.y, full ? 70 : 40, full ? .6 : .12);
      const u = Math.min(1, W / 520) * .4 + .6, top = c.y - 16 * u; ctx.textAlign = 'center';
      ctx.save(); ctx.translate(c.x, top); ctx.scale(pulse * u, pulse * u); ctx.fillStyle = full ? '#ff91b7' : 'rgba(255,145,183,.2)'; drawHeart(ctx, 0, -29, 62); ctx.restore();
      ctx.fillStyle = full ? '#fff6ea' : '#ffe9cc'; ctx.font = '400 ' + Math.round(30 * u) + 'px "Playfair Display",Georgia,serif'; ctx.fillText(full ? '365' : left, c.x, top + 9 * u);
      ctx.fillStyle = 'rgba(255,225,180,.85)'; ctx.font = '700 ' + Math.round(9.5 * u) + 'px "DM Sans",sans-serif'; ctx.fillText(full ? 'ONE YEAR' : left === 1 ? 'DAY TO GO' : 'DAYS TO GO', c.x, top + 48 * u);
    }
    function loop(now) {
      if (revealed && shown < lit) { const k = Math.min(1, (now - t0) / 2600); shown = Math.floor((1 - Math.pow(1 - k, 3)) * lit); }
      draw(now); if (visible) raf = requestAnimationFrame(loop);
    }
    new IntersectionObserver(es => {
      visible = es[0].isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) { if (!revealed && !reduced) { revealed = true; shown = 0; t0 = performance.now(); } raf = requestAnimationFrame(loop); }
    }, { threshold: .15 }).observe(cv);
    function pick(e) {
      const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, reach = e.pointerType === 'touch' ? 22 : 16;
      let best = -1, bd = reach * reach;
      pts.forEach((p, i) => { const d = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y); if (d < bd) { bd = d; best = i; } });
      const c = pts.center, dc = (c.x - x) * (c.x - x) + (c.y - y) * (c.y - y);
      if (dc < 24 * 24) best = 'c';
      return { best, x, y };
    }
    function hideTip() { tip.classList.remove('show'); hover = -1; }
    function showTip(e) {
      const h = pick(e); hover = typeof h.best === 'number' ? h.best : -1;
      if (h.best === -1) { if (e.pointerType !== 'touch') hideTip(); return; }
      let title, body;
      if (h.best === 'c') { title = fmt(yEnd); body = lit >= N ? 'One whole year. Every star is ours. 💍' : 'The heart in the middle lights up on our anniversary.'; }
      else {
        const p = pts[h.best]; title = fmt(p.d, { day: 'numeric', month: 'short', year: 'numeric' });
        body = (p.off === 0 ? 'Day one' : 'Day ' + p.off + ' of us') + (p.sp ? ' · ' + p.sp : h.best < lit ? '' : ' · still to come');
        if (h.best === lit - 1) body += ' · that’s today ✨';
      }
      tip.innerHTML = ''; const b = document.createElement('b'); b.textContent = title; tip.appendChild(b); tip.appendChild(document.createTextNode(body));
      // keep the bubble on screen near the edges of a phone
      const half = Math.min(110, W / 2 - 4); tip.style.maxWidth = (half * 2) + 'px';
      tip.style.left = Math.max(half, Math.min(W - half, h.x)) + 'px'; tip.style.top = h.y + 'px'; tip.classList.add('show');
      clearTimeout(tipTimer); if (e.pointerType === 'touch') tipTimer = setTimeout(hideTip, 3200);
      if (!visible) draw(performance.now());
    }
    cv.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') showTip(e); });
    cv.addEventListener('pointerdown', showTip);
    cv.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') hideTip(); });
    cv.addEventListener('click', e => { const h = pick(e); if (h.best === 'c' && lit >= N) fireworks(3); else if (typeof h.best === 'number' && h.best >= 0 && pts[h.best].sp && h.best < lit) { confetti(30, { x: e.clientX, y: e.clientY, burst: true, hearts: true }); buzz(15); } });
    addEventListener('resize', size); size();
    return { refresh() { const w = W; W = 0; pts = []; wrap.clientWidth ? size() : (W = w); } };
  })();

  /* ---------------- milestones / capsules ---------------- */
  const milestones = {
    100: { icon: '🌱', title: 'Our first little forever.', card: 'The first hundred days taught me how quickly a person can become part of every ordinary thought.', message: 'One hundred days ago, this story was still learning its shape. Since then, your name has found its way into my mornings, my random smiles, and the quiet parts of every day. Thank you for our first hundred, Krethi ma.', photo: 'assets/photos/02-car-grey.webp', alt: 'Krethisa and Naveesen together' },
    200: { icon: '💗', title: 'Two hundred days of choosing you.', card: 'Two hundred days, so many tiny memories, and somehow I still feel lucky every time your name appears.', message: 'Two hundred mornings, two hundred little chances to choose you, and a whole future still waiting. I love the story we are building: not only the beautiful pictures, but the patience, the honesty, the ordinary days, and every version of you inside them.', photo: 'assets/photos/04-her-flowers.webp', alt: 'Krethisa smiling with flowers' },
    300: { icon: '✨', title: 'Three hundred days, still my favourite.', card: 'A birthday, a graduation on the way, and a reel I made of your little moments. Press play inside.', message: 'Three hundred days and somehow you still surprise my heart. On our three-hundredth day I put your little moments into one reel: the sleepy ones, the giggly ones, the ones you didn’t know I kept. This is what my phone gallery looks like: mostly you.', video: 'assets/video/day-300-reel.mp4', poster: 'assets/video/day-300-poster.webp' },
    365: { icon: '💍', title: 'One whole year of us.', card: 'The most special capsule on this page. It opens on 14 January 2027, the day our first year is complete.', message: 'Three hundred and sixty-five days. Two birthdays, one graduation, hundreds of car rides, and a whole sky of stars, every one of them lit. Krethisa, thank you for the most beautiful year of my life. I would choose you again on day one, and I will keep choosing you on every day after. Happy anniversary, my love. Here’s to year two.', photo: 'assets/photos/19-birthday-night-us.webp', alt: 'Krethisa and Naveesen smiling together at night', special: true },
    400: { icon: '🌙', title: 'Four hundred sunsets closer.', card: 'Another hundred days of learning, laughing, and building a softer place together.', message: 'Four hundred days of your voice, your courage, your softness, and the wonderful way you make ordinary life feel worth recording.', photo: 'assets/photos/10-cinema-us.webp', alt: 'Krethisa and Naveesen at the cinema' },
    500: { icon: '🌸', title: 'Five hundred days of us.', card: 'Half a thousand days, and I would still walk into the beginning just to meet you again.', message: 'Five hundred days is a big number made from very small things: messages, glances, patience, laughter, and choosing each other again.', photo: 'assets/photos/13-close-smiles.webp', alt: 'Krethisa and Naveesen smiling' }
  };
  function fallback(day) { return { icon: '💞', title: day + ' days, and still growing.', card: 'Another hundred days joined our story. This chapter belongs to everything we learned and everything still ahead.', message: day + ' days of choosing, learning, and keeping each other close. Whatever this chapter held, I am grateful it held you.', photo: 'assets/photos/03-sunlit-us.webp', alt: 'Krethisa and Naveesen smiling' }; }
  function milestoneDays(upTo) { const out = []; for (let d = 100; d <= upTo; d += 100) out.push(d); out.push(365, 730, 1096); return out.filter((v, i, a) => a.indexOf(v) === i && v <= upTo).sort((a, b) => a - b); }
  function roman(n) { const map = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; let out = ''; map.forEach(p => { while (n >= p[0]) { out += p[1]; n -= p[0]; } }); return out; }
  function renderCapsules(days) {
    const all = milestoneDays(days + 500), unlocked = all.filter(d => d <= days), locked = all.filter(d => d > days);
    let list = unlocked.slice(-2).concat(locked.slice(0, 1));
    if (list.length < 3) list = all.slice(0, 3);
    const grid = $('#capsule-grid'); grid.innerHTML = '';
    list.forEach(day => {
      const c = milestones[day] || fallback(day), isOpen = days >= day, card = document.createElement('article');
      card.className = 'capsule ' + (isOpen ? 'unlocked' : 'locked') + (c.special ? ' special' : '');
      const num = document.createElement('div'); num.className = 'big-day'; num.textContent = day; card.appendChild(num);
      const status = document.createElement('div'); status.className = 'status'; status.textContent = isOpen ? '♡ Unlocked · ' + fmt(dateAt(day)) : '🔒 ' + (day - days) + (day - days === 1 ? ' day' : ' days') + ' to go · ' + fmt(dateAt(day), { day: 'numeric', month: 'short' }); card.appendChild(status);
      const content = document.createElement('div'), h = document.createElement('h3'), p = document.createElement('p'); h.textContent = c.title; p.textContent = c.card; content.appendChild(h); content.appendChild(p);
      if (isOpen) { const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'capsule-open'; btn.textContent = c.video ? 'Open & press play ▶' : 'Open this love capsule'; btn.addEventListener('click', () => openCapsule(day)); content.appendChild(btn); }
      card.appendChild(content); grid.appendChild(card);
    });
  }
  let storyDay = -1;
  function updateStory(force) {
    const daysNow = daysTogether();
    if (daysNow === storyDay && !force) return;
    if (storyDay !== -1 && daysNow !== storyDay && typeof starsApi !== 'undefined') starsApi.refresh();
    storyDay = daysNow;
    const days = daysNow, current = Math.floor(days / 100) * 100, next = current + 100, cycle = days - current, chapter = Math.floor(days / 100) + 1;
    const lastM = milestoneDays(days).pop() || 0, c = milestones[lastM] || fallback(lastM || 100);
    document.body.dataset.theme = String(((chapter - 1) % 4) + 1);
    $('#milestone-kicker').textContent = 'Chapter ' + roman(chapter) + ' · ' + (current >= 100 ? 'Unlocked' : 'The beginning');
    $('#milestone-title').textContent = lastM >= 100 ? c.title : 'Our first hundred days are blooming.';
    $('#milestone-copy').textContent = lastM >= 100 ? 'Our ' + lastM + '-day love capsule is open. The next little piece of forever is already on its way.' : 'Every day is carrying us toward our first hundred-day love capsule.';
    const upcoming = milestoneDays(days + 400).find(d => d > days) || next;
    $('#next').textContent = (upcoming - days) + ' days until our ' + (upcoming === 365 ? 'one-year' : upcoming + '-day') + ' chapter';
    $('#cycle-days').textContent = cycle; $('#progress').style.setProperty('--p', (cycle * 3.6) + 'deg');
    renderCapsules(days); scheduleCelebration(lastM);
  }

  /* ---------------- modals ---------------- */
  let lastFocus = null;
  function openModal(modal) { lastFocus = document.activeElement; modal.classList.add('open'); document.body.style.overflow = 'hidden'; modal.querySelector('.close').focus({ preventScroll: true }); }
  function closeModal(modal) { modal.classList.remove('open'); document.body.style.overflow = ''; $$('video', modal).forEach(v => v.pause()); if (lastFocus) lastFocus.focus({ preventScroll: true }); }
  $$('[data-close]').forEach(b => b.addEventListener('click', () => closeModal(b.closest('.modal'))));
  $$('.modal').forEach(m => m.addEventListener('click', e => { if (e.target === m) closeModal(m); }));
  document.addEventListener('keydown', e => {
    const m = $('.modal.open');
    if (e.key === 'Escape' && m) closeModal(m);
    if (m && m.id === 'lightbox') { if (e.key === 'ArrowRight') lbMove(1); if (e.key === 'ArrowLeft') lbMove(-1); }
  });
  function openCapsule(day) {
    const c = milestones[day] || fallback(day);
    $('#capsule-icon').textContent = c.icon; $('#capsule-title').textContent = c.title; $('#capsule-message').textContent = c.message;
    const vw = $('#capsule-video-wrap'), pw = $('#capsule-photo-wrap'), v = $('#capsule-video');
    if (c.video) { vw.hidden = false; pw.hidden = true; if (v.getAttribute('src') !== c.video) { v.src = c.video; v.poster = c.poster; } }
    else { vw.hidden = true; pw.hidden = false; $('#capsule-photo').src = c.photo; $('#capsule-photo').alt = c.alt; }
    openModal($('#capsule-modal')); petals(22); if (c.special) fireworks(3);
  }
  let celebrationQueued = false;
  function scheduleCelebration(current) {
    if (current < 100 || celebrationQueued) return; const seen = Number(store.get('krethisaMilestoneSeen', 0)); if (seen >= current) return;
    celebrationQueued = true;
    const c = milestones[current] || fallback(current);
    $('#celebration-icon').textContent = c.icon || '🎉';
    $('#celebration-title').textContent = current === 365 ? 'One whole year of us.' : current + ' days of us.'; $('#celebration-message').textContent = c.message;
    const show = () => { if ($('.modal.open')) { setTimeout(show, 4000); return; } openModal($('#celebration')); petals(42); buzz([40, 50, 40]); if (current === 365) fireworks(5); store.set('krethisaMilestoneSeen', current); celebrationQueued = false; };
    if (gate.classList.contains('gone')) setTimeout(show, 1500); else { const iv = setInterval(() => { if (gate.classList.contains('gone')) { clearInterval(iv); setTimeout(show, 1800); } }, 400); }
  }
  $('#again').addEventListener('click', () => { petals(55); confetti(90, { hearts: true }); });

  /* lightbox with groups, arrows and swipe */
  let lbGroup = [], lbIndex = 0;
  function lbShow() {
    const el = lbGroup[lbIndex], im = $('#lightbox-img');
    im.src = el.dataset.img; const i = el.querySelector('img'); im.alt = i ? i.alt : '';
    $('#lightbox-caption').textContent = el.dataset.caption || '';
    $('#lb-count').textContent = (lbIndex + 1) + ' / ' + lbGroup.length;
    const many = lbGroup.length > 1; $('#lb-prev').hidden = $('#lb-next').hidden = !many;
  }
  function lbMove(d) { if (!lbGroup.length) return; lbIndex = (lbIndex + d + lbGroup.length) % lbGroup.length; lbShow(); }
  document.addEventListener('click', e => {
    const el = e.target.closest && e.target.closest('[data-img]'); if (!el) return;
    const sec = el.closest('section') || document.body; lbGroup = $$('[data-img]', sec); lbIndex = Math.max(0, lbGroup.indexOf(el));
    lbShow(); openModal($('#lightbox'));
  });
  $('#lb-prev').addEventListener('click', () => lbMove(-1)); $('#lb-next').addEventListener('click', () => lbMove(1));
  (function swipe() { let sx = null; const lb = $('#lightbox'); lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true }); lb.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) lbMove(dx < 0 ? 1 : -1); sx = null; }); })();

  /* ---------------- journey timeline ---------------- */
  const journey = [
    { d: '14 Jan 2026', t: 'Day one', p: 'The clock on this page started counting. It hasn’t stopped since.', big: '1' },
    { d: '17 Mar 2026', t: 'This page was born', p: 'The very first version of this little website went live. It was small, and it has grown, just like us.', big: '💻' },
    { d: '24 Apr 2026', t: 'One hundred days', p: 'Our first little forever. The first capsule unlocked.', big: '100' },
    { d: '17 May 2026', t: 'Our city-lights film', p: 'Car talks and your face doing a hundred adorable things.', img: 'assets/frames/frame-smile.webp?v=3' },
    { d: '2 Aug 2026', t: 'Two hundred days', p: 'Two hundred mornings of choosing you.', big: '200' },
    { d: '25 Aug 2026', t: 'A whole little universe', p: 'This page became a living love story with counters, capsules and letters.', big: '🌌' },
    { d: '3 Oct 2026', t: 'Hill road day', p: 'Cool air, a green road, and a café the very same afternoon.', img: 'assets/photos/14-hill-road-us.webp' },
    { d: '12 Oct 2026', t: 'Matching red', p: 'We definitely did not plan it. (We planned it.)', img: 'assets/photos/16-matching-red.webp' },
    { d: '16 Oct 2026', t: 'Her birthday', p: 'Flowers, a night lit up around you, and an edit I made just for you.', img: 'assets/photos/18-birthday-her.webp', href: '#birthday' },
    { d: '7 Nov 2026', t: 'Sleepy face', p: 'Half asleep on the pillow and still the cutest thing on my screen.', img: 'assets/photos/20-sleepy-goodnight.webp' },
    { d: '10 Nov 2026', t: 'Day 300', p: 'Three hundred days, so I made you a reel.', img: 'assets/video/day-300-poster.webp', href: '#reel300' },
    { d: '15 Nov 2026', t: 'Rain on the windows', p: 'A rainy car ride and that look.', img: 'assets/photos/21-car-rain-us.webp' },
    { d: '19 Nov 2026', t: 'She graduated', p: 'Royal blue, gold, and the proudest I have ever been.', img: 'assets/graduation/grad-cheer.webp', href: '#graduation' },
    { d: '12 Dec 2026', t: 'Pretty in pink', p: 'A garden wall, a pink dress, and a smile I can’t stop looking at.', img: 'assets/photos/22-pink-dress.webp' },
    { d: '31 Dec 2026', t: 'My birthday', p: 'My first one with you, on the last night of the year.', big: '24', href: '#ours', future: new Date(2026, 11, 31) },
    { d: '14 Jan 2027', t: 'One whole year', p: 'We made it, my love. Happy anniversary.', big: '365', future: anniversary(1) }
  ];
  (function buildTimeline() {
    const track = $('#tl-track');
    journey.forEach(j => {
      const el = document.createElement(j.href ? 'a' : 'article');
      if (j.href) { el.href = j.href; el.style.textDecoration = 'none'; }
      el.className = 'tl-card' + (j.img ? '' : ' num-card') + (j.future ? ' future' : '');
      if (j.img) { const im = document.createElement('img'); im.src = j.img; im.alt = j.t; im.loading = 'lazy'; el.appendChild(im); }
      else { const b = document.createElement('div'); b.className = 'big'; b.textContent = j.big; el.appendChild(b); }
      const body = document.createElement('div'); body.className = 'tl-body';
      const dt = document.createElement('span'); dt.className = 'tl-date'; dt.textContent = j.d; body.appendChild(dt);
      const h = document.createElement('h4'); h.textContent = j.t; body.appendChild(h);
      const p = document.createElement('p');
      if (j.future) { const left = Math.round((j.future - midnight(NOW())) / DAY); p.textContent = left > 0 ? left + (left === 1 ? ' day' : ' days') + ' to go. I’m counting every one.' : j.p; }
      else p.textContent = j.p;
      body.appendChild(p); el.appendChild(body); track.appendChild(el);
    });
  })();
  const tlSec = $('#journey'), tlTrack = $('#tl-track'), tlCards = () => $$('.tl-card', tlTrack);
  let tlActive = false, tlDist = 0;
  function sizeTimeline() {
    tlActive = innerWidth > 860 && !reduced;
    tlSec.classList.toggle('tl-static', !tlActive);
    $('.tl-hint').textContent = tlActive ? 'Keep scrolling. The year walks by on its own.' : 'Swipe through our year →';
    if (!tlActive) { tlSec.style.height = ''; tlTrack.style.transform = ''; tlCards().forEach(c => c.style.transform = ''); swipeProgress(); return; }
    tlDist = Math.max(0, tlTrack.scrollWidth - innerWidth);
    tlSec.style.height = (innerHeight + tlDist) + 'px'; timelineScroll();
  }
  function timelineScroll() {
    if (!tlActive) return;
    const r = tlSec.getBoundingClientRect(), total = tlSec.offsetHeight - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / (total || 1)));
    tlTrack.style.transform = 'translate3d(' + (-p * tlDist) + 'px,0,0)';
    $('#tl-progress').style.setProperty('--tp', (p * 100) + '%'); $('#tl-progress').style.width = (p * 100) + '%';
    if (r.top < innerHeight && r.bottom > 0) tlCards().forEach(c => { const b = c.getBoundingClientRect(), dx = (b.left + b.width / 2 - innerWidth / 2) / innerWidth; c.style.transform = 'rotateY(' + (-dx * 28).toFixed(2) + 'deg) translateZ(' + (-Math.abs(dx) * 120).toFixed(1) + 'px)'; });
  }
  function swipeProgress() { if (tlActive) return; const max = tlTrack.scrollWidth - tlTrack.clientWidth; $('#tl-progress').style.width = (max > 0 ? tlTrack.scrollLeft / max * 100 : 0) + '%'; }
  tlTrack.addEventListener('scroll', () => requestAnimationFrame(swipeProgress), { passive: true });
  let tlW = 0; addEventListener('resize', () => { if (innerWidth !== tlW) { tlW = innerWidth; sizeTimeline(); } }); addEventListener('load', sizeTimeline); tlW = innerWidth; sizeTimeline();

  /* ---------------- videos in phone frames ---------------- */
  let musicWasOn = false;
  $$('.phone-play').forEach(btn => {
    const v = document.getElementById(btn.dataset.video), phone = btn.closest('.phone');
    btn.addEventListener('click', () => { $$('video').forEach(o => { if (o !== v) o.pause(); }); v.controls = true; v.play().catch(() => {}); });
    v.addEventListener('play', () => { phone.classList.add('playing'); if (music.on) { musicWasOn = true; music.stop(); } });
    v.addEventListener('pause', () => { if (musicWasOn && !$$('video').some(o => !o.paused)) { musicWasOn = false; music.start(); } });
    v.addEventListener('ended', () => { phone.classList.remove('playing'); v.controls = false; if (v.id === 'bday-video') confetti(120, { hearts: true }); });
  });
  $('#capsule-video').addEventListener('play', () => { if (music.on) { musicWasOn = true; music.stop(); } });
  $('#capsule-video').addEventListener('pause', () => { if (musicWasOn) { musicWasOn = false; music.start(); } });

  /* ---------------- birthday: bokeh, cake, mic ---------------- */
  (function bokeh() { const b = $('#bokeh'); for (let i = 0; i < 16; i++) { const s = document.createElement('i'), z = 30 + Math.random() * 110; s.style.cssText = 'width:' + z + 'px;height:' + z + 'px;left:' + Math.random() * 100 + '%;top:' + Math.random() * 100 + '%;opacity:' + (.15 + Math.random() * .4) + ';--d:' + (8 + Math.random() * 10) + 's;--x:' + (Math.random() * 80 - 40) + 'px;--y:' + (Math.random() * 80 - 40) + 'px'; b.appendChild(s); } })();
  (function cake() {
    const zone = $('#cake-zone'), candles = $$('.candle'), wish = $('#wish'), micBtn = $('#mic-btn'), puff = $('#puff'), relight = $('#relight'), meter = $('#mic-level');
    const wishes = ['Wish made. I hope every bit of it comes true, and if it needs help, I’m right here.', 'Shh, don’t tell me the wish. Just know I’m already working on it.', 'Every candle out. Every wish counted. Happy birthday, my love.'];
    const lit = () => candles.filter(c => !c.classList.contains('out'));
    const say = t => { if (wish.textContent !== t) wish.textContent = t; };
    const setWind = w => zone.style.setProperty('--wind', w.toFixed(3)); // the flames lean with her breath
    function putOut(c) {
      c.classList.add('out'); relight.hidden = false; buzz(12);
      if (lit().length) return;
      stopMic(); stopPuff(); setWind(0); zone.classList.add('wished');
      say(wishes[(Math.random() * wishes.length) | 0]); confetti(140, { hearts: true }); petals(20);
    }
    candles.forEach(c => c.addEventListener('click', () => { if (!c.classList.contains('out')) putOut(c); }));
    relight.addEventListener('click', () => { candles.forEach(c => c.classList.remove('out')); zone.classList.remove('wished'); relight.hidden = true; say(''); });

    // One breath, wherever it comes from (mic or button): it has to last a moment, then the candles go one by one.
    let breath = 0, lastOut = 0;
    function blow(strength, dt, now) {
      breath = strength > 0 ? Math.min(1, breath + dt / 300 * (.5 + strength)) : Math.max(0, breath - dt / 260);
      setWind(Math.max(strength * .9, breath * .55));
      if (breath > .55 && now - lastOut > 190) { const l = lit(); if (l.length) { lastOut = now; putOut(l[(Math.random() * l.length) | 0]); } }
    }

    /* ---- the microphone ----
       iPhones send the mic through Apple's phone-call processing unless a page asks for the raw sound.
       That processing treats a breath as background noise and removes it, which is why the candles
       ignored her. So: ask for the raw mic, wake the audio inside the tap itself (an iOS rule), and
       compare her breath with how quiet the room is instead of using one fixed loudness. */
    let mic = null, micId = 0;
    function stopMic() {
      if (!mic) return; const m = mic; mic = null;
      cancelAnimationFrame(m.raf); if (m.stream) m.stream.getTracks().forEach(t => t.stop());
      try { const c = m.ctx.close(); if (c && c.catch) c.catch(() => {}); } catch (e) {}
      breath = 0; setWind(0); zone.classList.remove('mic-on'); micBtn.textContent = '🎤 Blow for real';
      if (m.song) setTimeout(() => { if (!mic) music.start(); }, 500);
    }
    function useButton(msg) { stopMic(); say(msg); puff.classList.remove('nudge'); void puff.offsetWidth; puff.classList.add('nudge'); }
    async function openMic() {
      const ask = c => navigator.mediaDevices.getUserMedia({ audio: c });
      try { return await ask({ echoCancellation: false, noiseSuppression: false, autoGainControl: false }); }
      catch (e) { if (e && /NotAllowed|NotFound|Security/.test(e.name)) throw e; return ask(true); }
    }
    async function startMic() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { useButton('This browser keeps the mic to itself. Hold the 🌬️ button instead, the wish still counts.'); return; }
      const ctx = new AC(), wake = () => { try { const p = ctx.resume(); return p && p.catch ? p.catch(() => {}) : Promise.resolve(); } catch (e) { return Promise.resolve(); } };
      wake(); // before any waiting, while we are still inside her tap
      if (!lit().length) relight.click();
      const id = ++micId; mic = { id, ctx, stream: null, raf: 0, song: music.on }; if (music.on) music.stop();
      micBtn.textContent = '⏹ Stop listening'; say('Say yes to the microphone, then make a wish…');
      try {
        const stream = await openMic();
        if (!mic || mic.id !== id) { stream.getTracks().forEach(t => t.stop()); return; } // she changed her mind
        mic.stream = stream;
        if (ctx.state !== 'running') await Promise.race([wake(), new Promise(r => setTimeout(r, 700))]);
        if (!mic || mic.id !== id) return;
        const an = ctx.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = 0;
        mic.src = ctx.createMediaStreamSource(stream); mic.src.connect(an); // kept on `mic` so Safari does not clean it up early
        zone.classList.add('mic-on'); say('Now blow, like it’s a real cake…');
        const f = new Float32Array(an.fftSize), by = new Uint8Array(an.fftSize), t0 = performance.now(), room = [];
        let last = t0, level = -90, floor = null, heard = 0, ready = 0, silent = 0, woke = false, trying = 0, steady = 0;
        const listen = now => {
          if (!mic || mic.id !== id) return;
          mic.raf = requestAnimationFrame(listen);
          const dt = Math.max(0, Math.min(100, now - last)), age = now - t0; last = now;
          if (an.getFloatTimeDomainData) an.getFloatTimeDomainData(f); else { an.getByteTimeDomainData(by); for (let i = 0; i < f.length; i++) f[i] = (by[i] - 128) / 128; }
          let mean = 0, sum = 0; for (let i = 0; i < f.length; i++) mean += f[i]; mean /= f.length;
          for (let i = 0; i < f.length; i++) { const v = f[i] - mean; sum += v * v; }
          const rms = Math.sqrt(sum / f.length), db = 20 * Math.log10(rms + 1e-6);
          // a perfectly flat line means the phone is not letting us hear anything at all
          silent = rms < 1e-5 ? silent + dt : 0;
          if (silent > 1200 && !woke) { woke = true; wake(); }
          if (silent > 3500) { useButton('I can’t hear the mic on this phone. Hold the 🌬️ button instead, the wish still counts.'); return; }
          level += (db - level) * (db > level ? .6 : .25);
          if (floor === null) { // learn how loud the room is first (skipping the mic's own warm-up)
            if (!heard && rms > 1e-5) heard = now;
            if (!heard || now - heard < 140) return;
            room.push(db); if (now - heard < 480) return;
            room.sort((a, b) => a - b); floor = Math.max(-72, Math.min(-38, room[room.length >> 2])); level = floor; ready = now;
          }
          const over = level - floor, need = 17 - 8 * Math.min(1, (now - ready) / 9000);   // gets easier the longer she tries
          const strength = over > need ? Math.min(1, .35 + (over - need) / 14) : 0;
          steady = strength ? steady + dt : 0; if (steady > 5000) { floor = level; steady = 0; } // nobody blows for 5 seconds: that is a fan, not a breath
          if (!strength) floor = Math.max(-72, Math.min(-28, floor + (level - floor) * (level < floor ? .2 : .004)));
          meter.style.width = Math.max(2, Math.min(100, over / (need + 8) * 100)) + '%';
          trying = !strength && over > need * .5 ? trying + dt : 0;
          if (strength) say('Yes! Keep going…'); else if (trying > 500) say('I can hear you. A little stronger…');
          blow(strength, dt, now);
          if (mic && age > 30000) useButton('No rush. Try again, or hold the 🌬️ button.');
        };
        mic.raf = requestAnimationFrame(listen);
      } catch (e) {
        if (!mic || mic.id !== id) return;
        useButton(e && /NotAllowed|Security/.test(e.name) ? 'The mic is switched off for this page, and that’s okay. Hold the 🌬️ button instead.' : 'No mic? No problem. Hold the 🌬️ button instead.');
      }
    }
    micBtn.addEventListener('click', () => { if (mic) { stopMic(); say(''); } else startMic(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { stopMic(); stopPuff(); } });

    /* ---- press and hold: works on every phone, no permission needed ---- */
    let puffRaf = 0, puffing = false;
    function startPuff() {
      if (puffing) return; if (!lit().length) relight.click(); stopMic(); puffing = true; puff.classList.add('on'); say('Keep holding…');
      let last = performance.now(); const go = now => { if (!puffing) return; blow(.8, Math.max(0, Math.min(100, now - last)), now); last = now; if (puffing) puffRaf = requestAnimationFrame(go); };
      puffRaf = requestAnimationFrame(go);
    }
    function stopPuff() { if (!puffing) return; puffing = false; cancelAnimationFrame(puffRaf); puff.classList.remove('on'); breath = 0; setWind(0); if (lit().length) say('Almost. Hold it a little longer.'); }
    puff.addEventListener('pointerdown', e => { e.preventDefault(); startPuff(); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => puff.addEventListener(n, stopPuff));
    puff.addEventListener('contextmenu', e => e.preventDefault());
    puff.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); startPuff(); } });
    puff.addEventListener('keyup', stopPuff);
  })();
  (function nextBday() { const nb = nextBirthday(), left = Math.round((nb - midnight(NOW())) / DAY); $('#next-bday').textContent = left === 0 ? '🎂 ' + (nb.getFullYear() - 2002) + ' today! Happy birthday, Krethisa!' : 'You turn ' + (nb.getFullYear() - 2002) + ' in ' + left + (left === 1 ? ' day · ' : ' days · ') + fmt(nb, { day: 'numeric', month: 'long', year: 'numeric' }); })();

  /* ---------------- graduation: cap toss + diploma ---------------- */
  $('#toss-caps').addEventListener('click', e => {
    const r = e.currentTarget.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top;
    for (let i = 0; i < 12; i++) {
      const c = document.createElement('span'); c.className = 'cap-fly'; c.textContent = '🎓';
      c.style.left = x + 'px'; c.style.top = y + 'px';
      c.style.setProperty('--x', (Math.random() * 500 - 250) + 'px'); c.style.setProperty('--x2', (Math.random() * 700 - 350) + 'px');
      c.style.setProperty('--h', -(40 + Math.random() * 45) + 'vh'); c.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg'); c.style.setProperty('--t', (2 + Math.random() * 1.2) + 's');
      c.style.animationDelay = (i * 40) + 'ms'; document.body.appendChild(c); setTimeout(() => c.remove(), 3800);
    }
    confetti(150, { colors: GOLD }); buzz([30, 40, 30]); toast('Congratulations, graduate! 🎓 So proud of you.');
  });
  $('#diploma').addEventListener('click', e => { if (!e.currentTarget.classList.contains('open')) $('#open-diploma').click(); });
  $('#open-diploma').addEventListener('click', () => { const d = $('#diploma'), open = d.classList.toggle('open'); $('#open-diploma').textContent = open ? '📜 Roll it back up' : '📜 Unroll your certificate'; if (open) { confetti(60, { colors: GOLD }); setTimeout(() => d.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300); } });

  /* ---------------- today ---------------- */
  const notes = [
    ['🌸', 'You make ordinary days feel like something I should save forever.'], ['💛', 'You never have to be perfect to be deeply, safely, completely loved.'],
    ['✨', 'The softness in you is not weakness. It is one of the bravest things about you.'], ['🌙', 'If today feels heavy, let me hold the reminder: you do not have to carry everything alone.'],
    ['🦋', 'You are allowed to grow slowly, change your mind, rest, and become someone new. I will learn that version too.'], ['💗', 'Somewhere in this exact moment, Naveesen is very grateful that the universe made a Krethisa.'],
    ['🌷', 'You are not difficult to love. You simply deserve a love gentle enough to understand you.'], ['🌟', 'Your smile still changes the entire mood of my day. That is a ridiculous amount of power, bbygurl.'],
    ['🫂', 'Come as you are today, whether that is happy, tired, quiet or messy. None of those versions get less love.'], ['☀️', 'You are the warm part of so many memories I never knew I would treasure this much.'],
    ['💌', 'Being loved by me is not a test you can fail. There is no performance required here.'], ['🌺', 'I hope you see yourself one day the way I see you: rare, resilient, brilliant, and so easy to adore.'],
    ['🎓', 'You walked up those steps in royal blue. Never forget you are someone who finishes hard things.'], ['🎂', 'The world got a little brighter on 16 October. I just happen to get the best seat.'],
    ['⭐', 'Every star on this page is a day you made better just by being in it.'], ['🌧️', 'Even rainy car rides become my favourite memories when you’re in the passenger seat.'],
    ['🍵', 'Drink some water, eat something nice, and let me be proud of you from wherever I am.'], ['💍', 'Almost a year, and I’m still a little nervous every time you smile at me.']
  ];
  const reasons = ['the warmth in your smile', 'how deeply you feel things', 'your quiet strength', 'the silly faces you make', 'how hard you work', 'your kind heart', 'the way you make a car ride memorable', 'your courage to stay soft', 'your beautiful curly hair', 'how real you are with me', 'the light in your eyes', 'every version of you I keep discovering', 'the way you looked in that blue gown', 'your birthday smile', 'your sleepy voice', 'the way you laugh with your whole face'];
  const photoList = [['assets/photos/08-her-city-lights.webp', 'Krethisa smiling under city lights'], ['assets/photos/04-her-flowers.webp', 'Krethisa smiling with flowers'], ['assets/photos/03-sunlit-us.webp', 'Krethisa and Naveesen in warm sunlight'], ['assets/photos/11-orange-us.webp', 'Krethisa and Naveesen smiling'], ['assets/photos/13-close-smiles.webp', 'Krethisa and Naveesen smiling close together'], ['assets/photos/10-cinema-us.webp', 'Krethisa and Naveesen at the cinema'], ['assets/photos/01-car-red.webp', 'A tender selfie of Krethisa and Naveesen'], ['assets/photos/14-hill-road-us.webp', 'Krethisa and Naveesen on a hill road'], ['assets/photos/18-birthday-her.webp', 'Krethisa on her birthday'], ['assets/photos/16-matching-red.webp', 'Krethisa and Naveesen in matching red'], ['assets/graduation/grad-cap.webp', 'Krethisa in her graduation gown'], ['assets/photos/22-pink-dress.webp', 'Krethisa in a pink dress'], ['assets/photos/21-car-rain-us.webp', 'Krethisa and Naveesen on a rainy car ride'], ['assets/graduation/grad-stairs.webp', 'Krethisa walking up steps in her gown']];
  const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / DAY); let noteOffset = 0;
  function daily(index) { const n = notes[index % notes.length]; $('#daily-icon').textContent = n[0]; $('#daily-message').textContent = n[1]; $('#daily-reason').textContent = 'Today’s reason: ' + reasons[index % reasons.length] + '.'; }
  const dp = photoList[dayOfYear % photoList.length]; $('#daily-photo').src = dp[0]; $('#daily-photo').alt = dp[1];
  $('#today-day').textContent = today.getDate(); $('#today-month').textContent = fmt(today, { weekday: 'long' }) + ' · ' + fmt(today, { month: 'long' }); $('#today-dayof').textContent = 'day ' + dNow + ' of us';
  $('#daily-tag').textContent = fmt(today, { weekday: 'long' }) + '’s love note'; daily(dayOfYear);
  $('#today-greet').textContent = greeting + '. A different memory, a different reason, and another reminder that you never have to wonder whether you are loved.';
  $('#another-note').addEventListener('click', function () { noteOffset++; daily(dayOfYear + noteOffset * 5); const p = photoList[(dayOfYear + noteOffset) % photoList.length]; $('#daily-photo').src = p[0]; $('#daily-photo').alt = p[1]; this.textContent = 'Okay, one more'; });

  /* ---------------- film reel ---------------- */
  const filmStrip = $('#film-strip'), filmFrames = $$('.frame'), filmCount = $('#film-count'); let filmIndex = 0, filmScrollFrame = 0;
  function updateFilmCount() { const target = filmStrip.scrollLeft, base = filmStrip.offsetLeft; let nearest = 0, distance = Infinity; filmFrames.forEach((f, i) => { const d = Math.abs((f.offsetLeft - base) - target); if (d < distance) { distance = d; nearest = i; } }); filmIndex = nearest; filmCount.textContent = (filmIndex + 1) + ' / ' + filmFrames.length; }
  function moveFilm(dir) { filmIndex = Math.max(0, Math.min(filmFrames.length - 1, filmIndex + dir)); filmStrip.scrollTo({ left: filmFrames[filmIndex].offsetLeft - filmStrip.offsetLeft, behavior: 'smooth' }); filmCount.textContent = (filmIndex + 1) + ' / ' + filmFrames.length; }
  filmStrip.addEventListener('scroll', () => { cancelAnimationFrame(filmScrollFrame); filmScrollFrame = requestAnimationFrame(updateFilmCount); }, { passive: true });
  $('#film-prev').addEventListener('click', () => moveFilm(-1)); $('#film-next').addEventListener('click', () => moveFilm(1)); updateFilmCount();

  /* ---------------- 3D orbit gallery ---------------- */
  (function orbit() {
    const items = [
      ['photos/14-hill-road-us', 'A hill road and two happy faces.'], ['graduation/grad-cap', 'Cap in hand, future ahead.'], ['photos/03-sunlit-us', 'Sunlit us.'], ['photos/18-birthday-her', 'The birthday girl.'],
      ['photos/16-matching-red', 'Matching red.'], ['graduation/grad-stairs', 'Walking into what’s next.'], ['photos/04-her-flowers', 'Flowers for my flower.'], ['photos/15-cafe-us', 'Café afternoon.'],
      ['photos/22-pink-dress', 'Pretty in pink.'], ['photos/10-cinema-us', 'Movie night.'], ['graduation/grad-calling', 'Graduation is calling.'], ['photos/19-birthday-night-us', 'Her birthday night.'],
      ['photos/21-car-rain-us', 'Rain on the windows.'], ['photos/08-her-city-lights', 'City lights had competition.'], ['graduation/grad-bouquet', 'Flowers and a scroll.'], ['photos/13-close-smiles', 'Two smiles, one tiny universe.'],
      ['photos/17-birthday-eve', 'Birthday eve.'], ['photos/11-orange-us', 'Orange and sunshine.'], ['graduation/grad-cheer', 'Scroll up!'], ['photos/20-sleepy-goodnight', 'Sleepy face.'],
      ['photos/12-festive-car', 'Festive colours.'], ['graduation/grad-saree', 'Saree and sunshine.'], ['photos/09-close-car', 'Close enough to call it home.'], ['photos/02-car-grey', 'A simple moment I could live inside.'],
      ['photos/05-casual-us', 'Us, being us.'], ['graduation/grad-selfie', 'Before the big walk.'], ['photos/06-playful-car', 'That look.'], ['photos/01-car-red', 'The softest place.'], ['photos/07-playful-car', 'Another tiny face I love.']
    ];
    const ring = $('#ring'), stage = $('#ring-stage'), n = items.length;
    let cw, ch, radius, angle = 0, vel = 0, dragging = false, lastX = 0, moved = 0, visible = false, raf = 0, hoverPause = false;
    items.forEach(it => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ring-card';
      b.dataset.img = 'assets/' + it[0] + '.webp'; b.dataset.caption = it[1];
      const thumb = 'assets/thumbs/' + it[0].split('/')[1] + '.webp';
      const im = document.createElement('img'); im.src = thumb; im.alt = it[1]; im.loading = 'lazy'; im.draggable = false;
      b.style.backgroundImage = 'url("' + thumb + '")'; // feeds the reflection
      b.appendChild(im); ring.appendChild(b);
    });
    const cards = $$('.ring-card', ring);
    function size() {
      const small = innerWidth < 600; cw = small ? 104 : 160; ch = Math.round(cw * 4 / 3);
      radius = Math.round((cw + (small ? 10 : 18)) * n / (2 * Math.PI));
      ring.style.setProperty('--cw', cw + 'px'); ring.style.setProperty('--ch', ch + 'px');
      cards.forEach((c, i) => { c.style.transform = 'rotateY(' + (i * 360 / n) + 'deg) translateZ(' + radius + 'px)'; });
      apply();
    }
    function apply() { ring.style.transform = 'translateZ(' + (-radius * .9) + 'px) rotateX(-8deg) rotateY(' + angle + 'deg)'; }
    function loop() { if (!dragging) { vel *= .95; angle += vel + (hoverPause || reduced ? 0 : -.06); } apply(); if (visible) raf = requestAnimationFrame(loop); }
    stage.addEventListener('pointerdown', e => { dragging = true; moved = 0; lastX = e.clientX; vel = 0; });
    addEventListener('pointermove', e => { if (!dragging) return; const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx); angle += dx * .22; vel = dx * .22; });
    addEventListener('pointerup', () => { dragging = false; });
    addEventListener('pointercancel', () => { dragging = false; });
    stage.addEventListener('click', e => { if (moved > 8) { e.stopPropagation(); e.preventDefault(); } }, true);
    stage.addEventListener('mouseenter', () => { hoverPause = true; }); stage.addEventListener('mouseleave', () => { hoverPause = false; });
    new IntersectionObserver(es => { visible = es[0].isIntersecting; cancelAnimationFrame(raf); if (visible) raf = requestAnimationFrame(loop); }).observe(stage);
    addEventListener('resize', size); size();
  })();

  /* ---------------- open when ---------------- */
  const openMessages = {
    sad: ['🌧️', 'Come here, chellakutty', 'You do not have to turn sadness into a lesson right now. You are allowed to feel it. Let today be soft and small. Nothing about a hard day makes you harder to love.'],
    tired: ['🌙', 'Rest is allowed, princess', 'You work so hard and carry more than people see. Put it down for a while. Rest is not laziness. Tonight, being gentle with yourself is enough.'],
    miss: ['🫶', 'I am missing you too', 'Put your hand on this screen for one second. Mine would be right on the other side if it could. Distance cannot undo the place you have in my day.'],
    anxious: ['🦋', 'One breath at a time', 'In for four. Hold for four. Out for six. You only need to handle this single breath, then the next. You are safe, you are not alone, and this feeling will move.'],
    doubt: ['✨', 'Borrow my eyes', 'I see a woman who is intelligent, resilient, caring, beautiful, and still trying even when she is exhausted. Your doubts are loud, but they are not more truthful than the person I see.'],
    sleep: ['☁️', 'Let the day end', 'You have done enough for today. Nothing needs to be solved under this pillow. Close your eyes, bbygurl. You are loved even while you rest.'],
    happy: ['🌸', 'Look at my happy girl', 'Stay in this feeling without waiting for something to take it away. You deserve joy that does not need an apology. Knowing you are happy makes my whole heart lighter.'],
    loved: ['💗', 'Good. Because you are.', 'Deeply, deliberately, and exactly as you are. Not only when you are easy, not only when you are smiling, and not because you earned it.'],
    proud: ['🎓', 'Look at what you did', 'You did the hard thing. Not the easy version, the real one, with the deadlines, the tired eyes, and the moments you wanted to quit and didn’t. Whatever you just accomplished, take a second to actually feel it. Remember the blue gown and the steps. I am so, so proud of you.'],
    future: ['🧭', 'One step, then the next', 'You don’t have to have the next ten years figured out tonight. You only need the next small step, and you never have to take it alone. Whatever direction you choose, I’m walking it with you.'],
    birthday: ['🎂', 'Happy birthday, my love', 'Today the world celebrates the day it got you, and I celebrate the fact that I get to love you. Eat the cake, take the photos, let people spoil you, and don’t answer a single work message. Every wish you make today, I’m quietly on it.'],
    hisday: ['🕯️', 'My birthday wish', 'Everyone keeps asking what I want this year, and I keep smiling, because I already have it. This is my first birthday with you. I want more of exactly this: your sleepy face, your voice, rainy car rides, and you getting the first slice of my cake, obviously. Thank you for being my favourite part of growing older.'],
    anniversary: ['💍', 'Happy anniversary, Krethi ma', 'One whole year. Three hundred and sixty-five days of you being the best part of mine. If I could go back to the very first day, I would do every single one again, just to end up right here with you. Here’s to year two, my love, and to every year after it.']
  };
  const unlocks = {
    birthday: () => { const n = midnight(NOW()), b = new Date(2027, 9, 16); return { open: n >= b || IS_BIRTHDAY, left: Math.round((nextBirthday() - n) / DAY), label: 'Sealed until 16 October 2027.' }; },
    hisday: () => { const n = midnight(NOW()), b = new Date(2026, 11, 31); return { open: n >= b, left: Math.round((b - n) / DAY), label: 'Sealed until 31 December 2026.' }; },
    anniversary: () => { const n = midnight(NOW()), a = anniversary(1); return { open: n >= a, left: Math.round((a - n) / DAY), label: 'Sealed until 14 January 2027.' }; }
  };
  $$('.open-card[data-unlock]').forEach(card => { const u = unlocks[card.dataset.unlock](); card.classList.toggle('sealed', !u.open); $('#seal-' + card.dataset.unlock).textContent = u.open ? 'Open it, it’s time ♡' : u.label + ' (' + u.left + (u.left === 1 ? ' day)' : ' days)'); });
  $$('.open-card').forEach(btn => btn.addEventListener('click', () => {
    let d = openMessages[btn.dataset.open];
    if (btn.dataset.unlock) { const u = unlocks[btn.dataset.unlock](); if (!u.open) d = ['🔒', 'Not yet, my love', 'This letter is sealed for ' + u.left + ' more day' + (u.left === 1 ? '' : 's') + '. I promise it will be worth the wait. (No peeking in the code either, I know you.)']; else confetti(60, { hearts: true }); }
    $$('.open-card').forEach(x => x.classList.remove('active')); btn.classList.add('active');
    const out = $('#open-output'); out.classList.remove('swap'); void out.offsetWidth; if (!reduced) out.classList.add('swap');
    $('#open-icon').textContent = d[0]; $('#open-title').textContent = d[1]; $('#open-message').textContent = d[2];
    const M = window.KMoments, key = d[0] === '🔒' ? 'sealed' : btn.dataset.open;
    if (M && innerWidth <= 860) M.sheet(key, d, btn);
    else { if (M) M.extras($('#open-extra'), key); if (innerWidth < 1080) out.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  }));

  /* ---------------- letters + flip reasons ---------------- */
  $$('.letter-tabs button').forEach(b => b.addEventListener('click', () => {
    $$('.letter-tabs button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); });
    $$('.paper').forEach(p => { const show = p.id === b.dataset.letter; p.hidden = !show; if (show && !reduced) { p.classList.remove('turn'); void p.offsetWidth; p.classList.add('turn'); } });
  }));
  const reasonCards = [
    ['🌸', 'The way your smile makes an ordinary place feel warm.'], ['🌷', 'Your softness survived things that could have made you hard.'], ['🧠', 'You are brilliant, hardworking, and still wonderfully silly.'], ['📸', 'You make me want to remember the smallest moments.'],
    ['🎓', 'You finished what you started, gown, gold hood and all.'], ['💐', 'You can light up a whole night just by holding a bouquet.'], ['🌧️', 'Even a rainy car ride feels like a date with you.'], ['💫', 'Your curls have their own fan club. I’m the president.'],
    ['🫶', 'You love people out loud and in the small details.'], ['😴', 'Your sleepy face is my favourite goodnight.'], ['🥤', 'You will not share your drink, and honestly, I respect it.'], ['💗', 'You make choosing you the easiest thing I do every day.']
  ];
  reasonCards.forEach((r, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'reason-card'; b.setAttribute('aria-label', 'Reason ' + (i + 1) + ': ' + r[1]);
    b.innerHTML = '<span class="rc-in"><span class="rc-f"><span>' + pad(i + 1) + '</span><i></i><small>Tap to flip</small></span><span class="rc-b"><p></p></span></span>';
    b.querySelector('i').textContent = r[0]; b.querySelector('p').textContent = r[1];
    b.addEventListener('click', () => b.classList.toggle('flipped'));
    $('#reasons').appendChild(b);
  });

  /* ---------------- year two wishlist ---------------- */
  (function wishlist() {
    const defaults = ['Watch a sunrise together, sleepy faces and all', 'Go back to the hill road and take the same selfie', 'Cook a whole dinner together, chaos allowed', 'A trip somewhere neither of us has been', 'Celebrate your next birthday even bigger', 'A slow day with no plans and no phones', 'Another matching-outfit day (planned this time)', 'Make the year-two reel together'];
    let list = store.get('kWishes', null); if (!Array.isArray(list)) list = defaults.map(t => ({ t, d: false }));
    const ul = $('#wishlist');
    function save() { store.set('kWishes', list); }
    function render() {
      ul.innerHTML = '';
      list.forEach((w, i) => {
        const li = document.createElement('li'), id = 'w' + i, cb = document.createElement('input'), lb = document.createElement('label'), rm = document.createElement('button');
        cb.type = 'checkbox'; cb.id = id; cb.checked = w.d; lb.htmlFor = id; lb.textContent = w.t; rm.type = 'button'; rm.className = 'rm'; rm.textContent = '×'; rm.setAttribute('aria-label', 'Remove ' + w.t);
        cb.addEventListener('change', () => { w.d = cb.checked; save(); count(); if (cb.checked) { const r = cb.getBoundingClientRect(); confetti(24, { x: r.left + 12, y: r.top + 12, burst: true, hearts: true }); } });
        rm.addEventListener('click', () => { list.splice(i, 1); save(); render(); });
        li.append(cb, lb, rm); ul.appendChild(li);
      });
      count();
    }
    function count() { const done = list.filter(w => w.d).length; $('#wish-count').textContent = done ? done + ' of ' + list.length + ' done. Look at us go 💗' : list.length + ' little adventures waiting for us.'; }
    $('#wish-add').addEventListener('submit', e => { e.preventDefault(); const v = $('#wish-input').value.trim(); if (!v) return; list.push({ t: v, d: false }); $('#wish-input').value = ''; save(); render(); toast('Added to our year-two list ♡'); });
    render();
  })();

  /* ---------------- game ---------------- */
  const gameArea = $('#game-area'), gameBtn = $('#game-btn'); let active = false, score = 0, left = 20, heartTimer = null, clockTimer = null;
  let best = Number(store.get('kBest', 0)); $('#game-best').textContent = best;
  function clearTimers() { if (heartTimer) clearInterval(heartTimer); if (clockTimer) clearInterval(clockTimer); heartTimer = clockTimer = null; }
  function spawnHeart() {
    if (!active) return; const gold = Math.random() < .12, h = document.createElement('button'); h.type = 'button'; h.className = 'game-heart' + (gold ? ' gold' : ''); h.setAttribute('aria-label', 'Catch this heart');
    h.textContent = gold ? '💛' : ['💗', '💖', '🌸', '🎓', '🎂'][(Math.random() * 5) | 0]; h.style.left = (4 + Math.random() * 84) + '%'; h.style.top = (5 + Math.random() * 78) + '%';
    h.addEventListener('click', e => { if (!active) return; score += gold ? 3 : 1; $('#game-score').textContent = score; buzz(gold ? 25 : 8); const r = h.getBoundingClientRect(); confetti(gold ? 16 : 6, { x: r.left + r.width / 2, y: r.top + r.height / 2, burst: true, hearts: true, colors: gold ? GOLD : PALETTE }); h.remove(); });
    gameArea.appendChild(h); setTimeout(() => h.remove(), 2100);
  }
  function endGame() { active = false; clearTimers(); gameArea.innerHTML = '<button class="game-start" type="button">💗<span>Play again</span></button>'; gameBtn.textContent = 'Play again'; let msg = score + ' hearts caught, and somehow still fewer than the reasons you are loved. 💗'; if (score > best) { best = score; store.set('kBest', best); $('#game-best').textContent = best; msg = 'New best: ' + score + '! You are officially the champion of my heart. 🏆'; confetti(100, { hearts: true }); } $('#game-msg').textContent = msg; }
  function startGame() { clearTimers(); gameArea.innerHTML = ''; score = 0; left = 20; active = true; $('#game-score').textContent = '0'; $('#game-time').textContent = '20'; $('#game-msg').textContent = ''; gameBtn.textContent = 'Restart'; spawnHeart(); heartTimer = setInterval(spawnHeart, 680); clockTimer = setInterval(() => { left--; $('#game-time').textContent = left; if (left <= 0) endGame(); }, 1000); }
  gameBtn.addEventListener('click', startGame);
  gameArea.addEventListener('click', e => { if (!active && e.target.closest('.game-start')) startGame(); });

  /* ---------------- surprise ---------------- */
  const surprises = ['For 76 days every year, you are officially older than me. Please use this power kindly.', 'Breaking news: Naveesen just thought about his bby and smiled again.', 'You are doing better than the worried voice in your head is telling you.', 'Your smile has been promoted to favourite sight in the universe.', 'Plot twist: you were never too much. You were simply waiting for safer love.', 'Today’s award goes to Krethisa, for being brilliant, beautiful, and wonderfully herself.', 'You are someone’s favourite notification, favourite face, and favourite part of January.', 'Go drink some water, rest your shoulders, and remember that you do not have to earn softness.', 'The universe called. It said the girl reading this deserves a forehead kiss and a very good snack.', 'If I had to choose all over again, I would still look for the girl with your exact heart.', 'Reminder: you are a graduate. Act accordingly (dramatically, with a cap toss).', 'Fun fact: there are 365 stars on this page and you outshine every one of them.', 'Year two forecast: more hugs, more food, more of your laugh. 100% chance.', 'Your birthday was in October, but I will be celebrating you all year anyway.'];
  let last = -1;
  $('#surprise-btn').addEventListener('click', () => { let i; do { i = (Math.random() * surprises.length) | 0; } while (i === last); last = i; $('#surprise-out').textContent = surprises[i]; petals(18); });

  /* ---------------- secret word, logo taps, tab title ---------------- */
  let typed = '';
  function secret() { fireworks(4); confetti(120, { hearts: true }); petals(40); toast('You found the secret. I love you, Krethi ma 💗', 4200); }
  document.addEventListener('keydown', e => { if (e.key.length !== 1 || /input|textarea/i.test(e.target.tagName)) return; typed = (typed + e.key.toLowerCase()).slice(-12); if (typed.endsWith('krethi') || typed.endsWith('iloveyou')) { typed = ''; secret(); } });
  let taps = 0, tapT = 0; $('.logo').addEventListener('click', () => { const t = Date.now(); taps = t - tapT < 600 ? taps + 1 : 1; tapT = t; if (taps >= 5) { taps = 0; secret(); } });
  (function installTip() {
    const el = $('#footer-install'), ua = navigator.userAgent;
    if (/android/i.test(ua)) el.textContent = '📱 Tip: tap ⋮ → “Add to Home screen” and this becomes your own little app.';
    else if (!/iphone|ipad|ipod/i.test(ua)) el.hidden = true;
  })();
  $('.footer-secret').textContent = finePointer ? 'psst… type “krethi” anywhere, or tap the logo five times.' : 'psst… tap the logo five times.';
  const baseTitle = document.title;
  document.addEventListener('visibilitychange', () => { document.title = document.hidden ? 'Come back, Krethi ma 🥺' : 'There you are 💗'; if (!document.hidden) setTimeout(() => { document.title = baseTitle; }, 1800); });

  updateStory(); setInterval(updateStory, 30000);
  window.KLove = { confetti, fireworks, petals, toast, buzz, bigHeart, music, store, NOW, START, DAY, fmt, midnight, daysTogether, yearsDone, anniversary, words, reduced, openModal, closeModal };
  window.__kReady = true;
  console.log('%cHi Krethi 💗', 'font:700 22px Georgia;color:#e95184', '\nIf you are reading the console, you are exactly as curious as I love you for being.\nEvery line of this page was written for you.\nLove, N');
})();
