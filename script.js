(() => {
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let still = reduced.matches;

/* motion toggle */
const motionBtn = $('.motion-btn');
function setStill(v) {
  still = v;
  root.classList.toggle('still', v);
  motionBtn.setAttribute('aria-pressed', v);
  motionBtn.textContent = v ? 'Play motion' : 'Pause motion';
}
setStill(still);
motionBtn.addEventListener('click', () => setStill(!still));

/* name letters */
let n = 0;
$$('[data-split]').forEach(w => {
  w.setAttribute('aria-hidden', 'true');
  w.innerHTML = [...w.textContent].map(c => `<span class="ch" style="--i:${n++}">${c}</span>`).join('');
});

/* typing line */
const phrases = ['secure REST APIs', 'full-stack apps with React', 'Spring Boot backends', 'PostgreSQL schemas'];
const typed = $('#typed');
let p = 0, c = phrases[0].length, del = true;
(function type() {
  let wait = 200;
  if (!still) {
    c += del ? -1 : 1;
    typed.textContent = phrases[p].slice(0, c);
    wait = del ? 35 : 70;
    if (!del && c === phrases[p].length) { del = true; wait = 1700; }
    else if (del && c === 0) { del = false; p = (p + 1) % phrases.length; }
  }
  setTimeout(type, wait);
})();

/* nav, progress, timeline */
const nav = $('.nav'), bar = $('.progress'), timeline = $('#timeline'), links = $('#links'), menu = $('.menu-btn');
function onScroll() {
  const max = root.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max ? scrollY / max : 0})`;
  nav.classList.toggle('solid', scrollY > 30);
  const r = timeline.getBoundingClientRect();
  timeline.style.setProperty('--p', Math.min(1, Math.max(0, (innerHeight * .75 - r.top) / r.height)));
  let current = '';
  $$('main section[id]').forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .4) current = s.id; });
  $$('a', links).forEach(a => a.classList.toggle('active', a.hash === '#' + current));
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
onScroll();
menu.addEventListener('click', () => menu.setAttribute('aria-expanded', links.classList.toggle('open')));
$$('a', links).forEach(a => a.addEventListener('click', () => { links.classList.remove('open'); menu.setAttribute('aria-expanded', false); }));

/* reveal + counters */
function count(el) {
  const end = +el.dataset.count, dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '';
  if (still) return;
  const t0 = performance.now();
  (function step(t) {
    const k = still ? 1 : Math.min(1, Math.max(0, (t - t0) / 1400));
    el.textContent = (end * (1 - Math.pow(1 - k, 3))).toFixed(dec) + suf;
    if (k < 1) requestAnimationFrame(step);
  })(t0);
}
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    $$('[data-count]', e.target).forEach(count);
    io.unobserve(e.target);
  }), { threshold: .08 });
  $$('.reveal').forEach(el => io.observe(el));
} else $$('.reveal').forEach(el => el.classList.add('in'));

/* seamless marquee */
const track = $('.track');
track.innerHTML += track.innerHTML;

/* background particle network */
const net = $('#net'), nx = net.getContext('2d');
let W, H, dots = [], mouse = { x: -999, y: -999 };
function sizeNet() {
  const d = Math.min(devicePixelRatio || 1, 2);
  W = net.offsetWidth; H = net.offsetHeight;
  net.width = W * d; net.height = H * d; nx.setTransform(d, 0, 0, d, 0, 0);
  dots = Array.from({ length: Math.min(90, W * H / 16000 | 0) }, () => ({
    x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 }));
  drawNet();
}
function drawNet() {
  nx.clearRect(0, 0, W, H);
  dots.forEach((a, i) => {
    nx.fillStyle = 'rgba(160,178,255,.6)';
    nx.beginPath(); nx.arc(a.x, a.y, 1.8, 0, 7); nx.fill();
    for (let j = i + 1; j <= dots.length; j++) {
      const b = dots[j] || mouse, range = dots[j] ? 120 : 170;
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < range) {
        nx.strokeStyle = dots[j] ? `rgba(120,142,255,${.3 * (1 - d / range)})` : `rgba(255,182,39,${.8 * (1 - d / range)})`;
        nx.beginPath(); nx.moveTo(a.x, a.y); nx.lineTo(b.x, b.y); nx.stroke();
      }
    }
  });
}
let heroVisible = true;
if ('IntersectionObserver' in window) new IntersectionObserver(e => heroVisible = e[0].isIntersecting).observe($('.hero'));
(function loop() {
  if (!still && heroVisible) {
    dots.forEach(a => {
      a.x += a.vx; a.y += a.vy;
      if (a.x < 0 || a.x > W) a.vx *= -1;
      if (a.y < 0 || a.y > H) a.vy *= -1;
    });
    drawNet();
  }
  requestAnimationFrame(loop);
})();
addEventListener('resize', sizeNet); sizeNet();

/* pointer effects */
const hero = $('.hero'), portrait = $('#portrait');
hero.addEventListener('pointermove', e => {
  const r = hero.getBoundingClientRect();
  mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
  if (still || e.pointerType !== 'mouse') return;
  portrait.style.transform = `perspective(900px) rotateY(${(e.clientX / innerWidth - .5) * 14}deg) rotateX(${(.5 - e.clientY / innerHeight) * 10}deg)`;
});
hero.addEventListener('pointerleave', () => { mouse = { x: -999, y: -999 }; portrait.style.transform = ''; });
$$('.magnetic').forEach(b => {
  b.addEventListener('pointermove', e => {
    if (still || e.pointerType !== 'mouse') return;
    const r = b.getBoundingClientRect();
    b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .2}px,${(e.clientY - r.top - r.height / 2) * .35}px)`;
  });
  b.addEventListener('pointerleave', () => b.style.transform = '');
});

/* request pipeline */
const notes = [
  'The client sends an HTTP request carrying a JWT.',
  'A custom JwtFilter in the Spring Security chain checks the token before the request goes further.',
  'The controller receives the request and works with DTOs.',
  'The service layer applies the business rules.',
  'The repository reads and writes data through Spring Data JPA.',
  'PostgreSQL stores the data. A trigger here locks accounts after repeated failed logins.'
];
const stages = $$('.stages button'), packet = $('.packet'), note = $('.stage-note');
let step = 0, timer;
function show(i) {
  step = i;
  stages.forEach((b, k) => b.classList.toggle('on', k === i));
  packet.style.left = `calc(${(i + .5) / 6 * 100}% - 7px)`;
  note.textContent = notes[i];
}
function auto(delay = 2200) {
  clearTimeout(timer);
  timer = setTimeout(() => { if (!still) show((step + 1) % 6); auto(); }, delay);
}
stages.forEach(b => b.addEventListener('click', () => { show(+b.dataset.i); auto(7000); }));
show(0); auto();

/* radius demo: real Haversine on sample coordinates around Bhopal */
const radar = $('#radar'), rx = radar.getContext('2d'), out = $('#radar-out');
const SPAN = 70, LAT = 23.2599, LON = 77.4126, KLAT = 111.2, KLON = 111.2 * Math.cos(LAT * Math.PI / 180);
const shops = [[-24,18],[-14,-6],[-8,22],[-3,5],[4,-17],[9,11],[15,-3],[22,24],[27,-20],[-27,-23],[1,29],[18,-28],[-19,6],[30,5],[-6,-27],[12,28]];
const geo = (x, y) => [LAT + y / KLAT, LON + x / KLON];
function haversine([a1, o1], [a2, o2]) {
  const R = 6371, rad = d => d * Math.PI / 180;
  const h = Math.sin(rad(a2 - a1) / 2) ** 2 + Math.cos(rad(a1)) * Math.cos(rad(a2)) * Math.sin(rad(o2 - o1) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
let me = { x: 0, y: 0 }, S = 0, sweep = 0, lastText = '';
function sizeRadar() {
  const d = Math.min(devicePixelRatio || 1, 2);
  S = radar.clientWidth; radar.width = radar.height = S * d; rx.setTransform(d, 0, 0, d, 0, 0); drawRadar();
}
function drawRadar() {
  const k = S / SPAN, px = x => S / 2 + x * k, py = y => S / 2 - y * k;
  rx.clearRect(0, 0, S, S);
  rx.strokeStyle = 'rgba(160,178,255,.12)'; rx.lineWidth = 1;
  for (let g = -30; g <= 30; g += 10) {
    rx.beginPath(); rx.moveTo(px(g), 0); rx.lineTo(px(g), S); rx.moveTo(0, py(g)); rx.lineTo(S, py(g)); rx.stroke();
  }
  const cx = px(me.x), cy = py(me.y), R = 20 * k;
  rx.fillStyle = 'rgba(56,217,169,.09)'; rx.strokeStyle = '#38d9a9'; rx.lineWidth = 2;
  rx.beginPath(); rx.arc(cx, cy, R, 0, 7); rx.fill(); rx.stroke();
  rx.fillStyle = 'rgba(56,217,169,.2)';
  rx.beginPath(); rx.moveTo(cx, cy); rx.arc(cx, cy, R, sweep, sweep + .7); rx.fill();
  const me2 = geo(me.x, me.y);
  let found = 0, near = Infinity;
  rx.font = '11px "JetBrains Mono", monospace'; rx.textAlign = 'center';
  shops.forEach(([x, y]) => {
    const km = haversine(me2, geo(x, y)), inside = km <= 20;
    if (inside) { found++; near = Math.min(near, km); }
    rx.fillStyle = inside ? '#ffb627' : '#4a568f';
    rx.beginPath(); rx.arc(px(x), py(y), inside ? 6 : 4, 0, 7); rx.fill();
    if (inside && S > 340) { rx.fillStyle = '#eef1fb'; rx.fillText(km.toFixed(1), px(x), py(y) - 10); }
  });
  rx.fillStyle = '#fff'; rx.strokeStyle = '#3d5afe'; rx.lineWidth = 4;
  rx.beginPath(); rx.arc(cx, cy, 8, 0, 7); rx.fill(); rx.stroke();
  const text = `${found} of ${shops.length} shops within 20 km` + (found ? `. Nearest is ${near.toFixed(1)} km away.` : '.');
  if (text !== lastText) out.textContent = lastText = text;
}
const clamp = v => Math.max(-30, Math.min(30, v));
function move(e) {
  const r = radar.getBoundingClientRect();
  me = { x: clamp(((e.clientX - r.left) / r.width - .5) * SPAN), y: clamp((.5 - (e.clientY - r.top) / r.height) * SPAN) };
  drawRadar();
}
radar.addEventListener('pointerdown', e => { radar.setPointerCapture(e.pointerId); move(e); });
radar.addEventListener('pointermove', e => { if (radar.hasPointerCapture(e.pointerId)) move(e); });
radar.addEventListener('keydown', e => {
  const d = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, 2], ArrowDown: [0, -2] }[e.key];
  if (!d) return;
  e.preventDefault(); me = { x: clamp(me.x + d[0]), y: clamp(me.y + d[1]) }; drawRadar();
});
(function spin() { if (!still) { sweep += .02; drawRadar(); } requestAnimationFrame(spin); })();
addEventListener('resize', sizeRadar); sizeRadar();

/* lockout demo: 3 failures inside 5 minutes */
const demo = $('#lock-demo'), shield = $('.shield', demo), log = $('#log'), pips = $$('.strikes b');
let fails = [], locked = false;
function say(text, cls) {
  const li = document.createElement('li');
  li.textContent = `${new Date().toLocaleTimeString('en-GB')}  ${text}`;
  li.className = cls; log.append(li); log.scrollTop = log.scrollHeight;
}
function paint() {
  pips.forEach((b, i) => b.classList.toggle('hit', i < fails.length));
  shield.classList.toggle('locked', locked);
}
function shake() { shield.classList.remove('shake'); void shield.offsetWidth; shield.classList.add('shake'); }
$('#bad').addEventListener('click', () => {
  shake();
  if (locked) return say('Rejected: account is locked', 'bad');
  const now = Date.now();
  fails = fails.filter(t => now - t < 300000); fails.push(now);
  say(`Login failed (${fails.length} of 3)`, 'warn');
  if (fails.length >= 3) { locked = true; say('Account locked', 'bad'); say('Threat alert created', 'bad'); }
  paint();
});
$('#good').addEventListener('click', () => {
  if (locked) { shake(); return say('Rejected: correct password, but account is locked', 'bad'); }
  fails = []; paint(); say('Login OK, JWT issued', 'ok');
});
$('#reset').addEventListener('click', () => { fails = []; locked = false; log.textContent = ''; paint(); say('Demo reset', 'ok'); });
say('Waiting for a login attempt', 'ok');

/* skill filter */
const filters = $$('.filters button');
filters.forEach(btn => btn.addEventListener('click', () => {
  const f = btn.dataset.f;
  filters.forEach(b => b.setAttribute('aria-pressed', b === btn));
  $$('#skill-list li').forEach(li => {
    const hit = li.dataset.t.split(' ').includes(f);
    li.classList.toggle('match', f !== 'all' && hit);
    li.classList.toggle('dim', f !== 'all' && !hit);
  });
}));

/* contact */
$$('.copy').forEach(b => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; }
  catch { b.textContent = 'Select the address to copy'; }
  setTimeout(() => b.textContent = 'Copy', 2500);
}));
$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, name = f.elements.name.value.trim(), msg = f.elements.message.value.trim(), o = $('#form-out');
  if (!name || !msg) { o.textContent = 'Add your name and a message first.'; return; }
  location.href = `mailto:harshitkmr03@gmail.com?subject=${encodeURIComponent('Portfolio message from ' + name)}&body=${encodeURIComponent(msg + '\n\n' + name)}`;
  o.textContent = 'If your email app did not open, write to harshitkmr03@gmail.com.';
});

/* resume button appears only where the PDF is actually hosted */
const resume = $('#resume');
if (resume && location.protocol.startsWith('http'))
  fetch(resume.getAttribute('href'), { method: 'HEAD' }).then(r => { if (r.ok) resume.hidden = false; }).catch(() => {});
else if (resume) resume.hidden = false;
})();
