/* Hero: a beating heart of light that morphs into our initials, our day count and more. */
const stage = document.getElementById('stage');
const canvas = document.getElementById('heart3d');
const label = document.getElementById('morph-text');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

async function boot() {
  const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, .1, 100);
  camera.position.set(0, 0, 8.2);

  const small = innerWidth < 700;
  const N = small ? 3400 : 5200;

  /* ---- target shapes ---- */
  const hx = t => 16 * Math.pow(Math.sin(t), 3);
  const hy = t => 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  function heart() {
    const a = new Float32Array(N * 3), s = .12;
    for (let i = 0; i < N; i++) {
      const t = Math.random() * Math.PI * 2;
      const r = i % 5 < 3 ? .86 + Math.random() * .14 : Math.sqrt(Math.random());
      const depth = Math.sqrt(Math.max(0, 1 - r * r)) * 1.1 + .08;
      a[i * 3] = hx(t) * r * s; a[i * 3 + 1] = hy(t) * r * s + .25; a[i * 3 + 2] = (Math.random() - .5) * 2 * depth;
    }
    return a;
  }
  function galaxy() {
    const a = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const arm = i % 3, r = Math.pow(Math.random(), .7) * 3.4, ang = r * 1.6 + arm * (Math.PI * 2 / 3) + (Math.random() - .5) * .5;
      a[i * 3] = Math.cos(ang) * r; a[i * 3 + 1] = (Math.random() - .5) * .25 * (3.6 - r) * .4; a[i * 3 + 2] = Math.sin(ang) * r;
    }
    return a;
  }
  async function text(str, width, font) {
    try { await document.fonts.load('400 160px "Playfair Display"'); } catch (e) {}
    const c = document.createElement('canvas'); c.width = 900; c.height = 300;
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = font || '400 170px "Playfair Display", Georgia, serif'; x.fillText(str, 450, 160);
    const d = x.getImageData(0, 0, 900, 300).data, px = [];
    for (let yy = 0; yy < 300; yy += 2) for (let xx = 0; xx < 900; xx += 2) if (d[(yy * 900 + xx) * 4 + 3] > 140) px.push([xx, yy]);
    let minX = 900, maxX = 0; px.forEach(p => { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); });
    const sc = width / Math.max(1, maxX - minX), cx = (minX + maxX) / 2, a = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const p = px[(Math.random() * px.length) | 0] || [450, 150];
      a[i * 3] = (p[0] - cx) * sc + (Math.random() - .5) * .03; a[i * 3 + 1] = -(p[1] - 150) * sc + (Math.random() - .5) * .03; a[i * 3 + 2] = (Math.random() - .5) * .35;
    }
    return a;
  }

  const START = new Date('2026-01-14T00:00:00');
  const days = Math.floor((Date.now() - START) / 86400000);
  let y = 0; while (Date.now() >= new Date(2027 + y, 0, 14)) y++;
  const toAnniv = Math.ceil((new Date(2026 + y + 1, 0, 14) - Date.now()) / 86400000);
  const w = small ? 4.2 : 5.2;
  const shapes = [
    { pos: heart(), label: 'hold my heart, really', beat: true },
    { pos: await text('N ♥ K', w), label: 'Naveesen loves Krethisa' },
    { pos: await text(String(days), w * .8), label: 'day ' + days + ' of us' },
    { pos: y === 0 ? await text(toAnniv + ' → 365', w) : await text(y + (y === 1 ? ' year' : ' years'), w), label: y === 0 ? toAnniv + ' days until one year' : 'and counting, forever' },
    { pos: galaxy(), label: 'our little galaxy', spin: true }
  ];

  /* ---- particles ---- */
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), seed = new Float32Array(N);
  for (let i = 0; i < N * 3; i++) pos[i] = (Math.random() - .5) * 14;
  const cA = new THREE.Color('#ff7aa8'), cB = new THREE.Color('#ffd79d'), cC = new THREE.Color('#b98cff'), tmp = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const k = Math.random(); tmp.copy(k < .6 ? cA : k < .85 ? cB : cC).lerp(new THREE.Color('#ffffff'), Math.random() * .35);
    col[i * 3] = tmp.r; col[i * 3 + 1] = tmp.g; col[i * 3 + 2] = tmp.b; seed[i] = Math.random() * 100;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const dot = document.createElement('canvas'); dot.width = dot.height = 64;
  const dg = dot.getContext('2d'), grd = dg.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(.25, 'rgba(255,255,255,.75)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
  dg.fillStyle = grd; dg.fillRect(0, 0, 64, 64);
  const mat = new THREE.PointsMaterial({ size: small ? .1 : .07, map: new THREE.CanvasTexture(dot), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const group = new THREE.Group(); scene.add(group);
  group.add(new THREE.Points(geo, mat));

  // distant dust
  const dustN = small ? 250 : 500, dpos = new Float32Array(dustN * 3);
  for (let i = 0; i < dustN; i++) { dpos[i * 3] = (Math.random() - .5) * 24; dpos[i * 3 + 1] = (Math.random() - .5) * 16; dpos[i * 3 + 2] = -4 - Math.random() * 10; }
  const dgeo = new THREE.BufferGeometry(); dgeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  const dust = new THREE.Points(dgeo, new THREE.PointsMaterial({ size: .05, map: mat.map, color: '#ffd9e6', transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dust);

  /* ---- interaction ---- */
  const mouse = new THREE.Vector2(9, 9), world = new THREE.Vector3(99, 99, 0), ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  let px = 0, py = 0;
  stage.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    px = mouse.x; py = mouse.y;
    ray.setFromCamera(mouse, camera); ray.ray.intersectPlane(plane, world);
    if (world) group.worldToLocal(world);
  });
  stage.addEventListener('pointerleave', () => { world.set(99, 99, 0); px = py = 0; });

  let shape = 0, last = performance.now();
  function setShape(i) { shape = (i + shapes.length) % shapes.length; label.textContent = shapes[shape].label; stage.classList.toggle('spell', !shapes[shape].beat && !shapes[shape].spin); last = performance.now(); }
  document.getElementById('morph-next').addEventListener('click', e => { e.stopPropagation(); setShape(shape + 1); });
  // tap: next shape. press and hold: it beats faster and faster, then bursts
  let holdAt = 0, heldLong = false, burst = 0;
  const HOLD = 1700;
  canvas.addEventListener('pointerdown', () => { holdAt = performance.now(); heldLong = false; });
  const release = () => { if (holdAt && performance.now() - holdAt > 380) heldLong = true; holdAt = 0; };
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => canvas.addEventListener(n, release));
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('click', () => { if (heldLong) { heldLong = false; return; } setShape(shape + 1); try { navigator.vibrate && navigator.vibrate(10); } catch (e) {} });
  function burstNow() {
    holdAt = 0; heldLong = true; burst = 1;
    for (let i = 0; i < N; i++) { const a = Math.random() * 6.283, b = Math.acos(2 * Math.random() - 1), r = 2.2 + Math.random() * 3; pos[i * 3] += Math.sin(b) * Math.cos(a) * r; pos[i * 3 + 1] += Math.sin(b) * Math.sin(a) * r; pos[i * 3 + 2] += Math.cos(b) * r * .6; }
    label.textContent = 'I felt that'; last = performance.now();
    const K = window.KLove; if (K) { const r = stage.getBoundingClientRect(); K.confetti(90, { x: r.left + r.width / 2, y: r.top + r.height / 2, burst: true, hearts: true }); K.toast('I felt that. I love you, Krethi ma 💗', 4200); K.buzz([30, 60, 30, 60, 120]); }
  }
  setShape(0);

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.position.z = w / h < .9 ? 10.5 : 8.2; camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize); resize();

  // exactly one render loop, paused while the hero is off screen or the tab is hidden (saves her battery)
  let visible = true, running = false;
  const wake = () => { if (!running && visible && !document.hidden) { running = true; requestAnimationFrame(tick); } };
  new IntersectionObserver(es => { visible = es[0].isIntersecting; wake(); }).observe(stage);
  document.addEventListener('visibilitychange', wake);

  const clock = new THREE.Clock(); let phase = 0, prevT = 0;
  function tick(now) {
    if (!visible || document.hidden) { running = false; return; }
    const t = clock.getElapsedTime();
    const dt = Math.min(.1, t - prevT); prevT = t;
    const hold = holdAt ? Math.min(1, Math.max(0, now - holdAt - 250) / (HOLD - 250)) : 0;
    if (hold > 0 && shape !== 0) setShape(0);
    if (hold > 0) last = now;
    if (hold >= 1) burstNow();
    burst = Math.max(0, burst - dt * .8);
    if (!reduced && now - last > 5200) setShape(shape + 1);
    const S = shapes[shape], tgt = S.pos, ease = reduced ? 1 : burst > .25 ? .012 : .055;
    const rr = .7, rr2 = rr * rr;
    for (let i = 0; i < N; i++) {
      const j = i * 3, s = seed[i];
      let tx = tgt[j] + Math.sin(t * .9 + s) * .018, ty = tgt[j + 1] + Math.cos(t * .8 + s) * .018, tz = tgt[j + 2];
      pos[j] += (tx - pos[j]) * ease; pos[j + 1] += (ty - pos[j + 1]) * ease; pos[j + 2] += (tz - pos[j + 2]) * ease;
      const dx = pos[j] - world.x, dy = pos[j + 1] - world.y, d2 = dx * dx + dy * dy;
      if (d2 < rr2 && !hold) { const f = (1 - d2 / rr2) * .16; pos[j] += dx * f * 3; pos[j + 1] += dy * f * 3; pos[j + 2] += f; }
    }
    geo.attributes.position.needsUpdate = true;
    // heartbeat: a soft double thump
    phase += dt * (1.15 + hold * 2.6); const ph = phase % 1, beat = S.beat ? Math.exp(-Math.pow((ph - .1) / .05, 2)) * .07 + Math.exp(-Math.pow((ph - .3) / .06, 2)) * .045 : 0;
    group.scale.setScalar(1 + beat * (1 + hold) + hold * .22);
    if (S.spin) group.rotation.y += .005;
    else { const targetRY = Math.sin(t * .35) * .28 + px * .45, d = targetRY - group.rotation.y; group.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * .05; }
    group.rotation.x += ((S.spin ? .55 : 0) - py * .25 - group.rotation.x) * .05;
    dust.rotation.y = t * .01;
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  document.body.classList.add('webgl-on');
  wake();
}

boot().catch(err => { console.info('3D heart fell back to the simple heart:', err && err.message); });
