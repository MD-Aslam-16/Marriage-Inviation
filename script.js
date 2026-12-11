/* ---- Settings: edit these ---- */
const CONFIG = {
  eventStart: new Date(2026, 11, 27, 11, 0, 0),   // 27 Dec 2026, 11:00 local time
  eventHours: 4,
  venue: 'City Square Convention Centre'
};

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* scroll reveal with stagger */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); }
}), { threshold: .15 });
document.querySelectorAll('section, footer').forEach(sec =>
  sec.querySelectorAll('.reveal').forEach((el, i) => el.style.setProperty('--rd', (i * 0.12) + 's')));
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* progress bar + parallax flowers */
const bar = document.getElementById('bar'), cover = document.querySelector('.cover');
function onScroll() {
  const h = document.documentElement.scrollHeight - innerHeight;
  bar.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%';
  if (!reduce) cover.style.setProperty('--p', Math.min(scrollY * .25, 120) + 'px');
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* falling petals */
if (!reduce) {
  const box = document.querySelector('.petals');
  for (let i = 0; i < 12; i++) {
    const s = document.createElement('span');
    s.style.left = Math.random() * 100 + '%';
    s.style.setProperty('--x', (Math.random() * 120 - 60) + 'px');
    s.style.animationDuration = (9 + Math.random() * 8) + 's';
    s.style.animationDelay = (Math.random() * -14) + 's';
    s.style.opacity = .35 + Math.random() * .35;
    box.appendChild(s);
  }
}

/* live countdown */
const $ = id => document.getElementById(id), pad = n => String(n).padStart(2, '0');
function tick() {
  const diff = CONFIG.eventStart - new Date();
  if (diff <= 0) {
    document.querySelector('.count').hidden = true; $('cd-done').hidden = false; return;
  }
  const s = Math.floor(diff / 1000);
  $('cd-d').textContent = Math.floor(s / 86400);
  $('cd-h').textContent = pad(Math.floor(s % 86400 / 3600));
  $('cd-m').textContent = pad(Math.floor(s % 3600 / 60));
  $('cd-s').textContent = pad(s % 60);
}
tick(); setInterval(tick, 1000);

/* ================= Interactive extras ================= */
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);
const COLORS = ['#B795CB', '#D4A5C4', '#9D80AE', '#CBB5DC', '#E3A23B'];

/* petals that fly out and fade (used for the cursor trail and click bursts) */
function petal(x, y, { spread = 60, up = 0, life = 1100, size = 1 } = {}) {
  if (reduce) return;
  const p = document.createElement('span');
  p.className = 'fly';
  const c = COLORS[Math.floor(Math.random() * COLORS.length)];
  p.style.cssText = `left:${x}px;top:${y}px;background:${c};width:${rnd(8, 13) * size}px;height:${rnd(11, 17) * size}px`;
  document.body.appendChild(p);
  const dx = rnd(-spread, spread), dy = rnd(-spread, spread) + up;
  p.animate([
    { transform: 'translate(-50%,-50%) scale(.6) rotate(0deg)', opacity: .95 },
    { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1) rotate(${rnd(-300, 300)}deg)`, opacity: 0 }
  ], { duration: rnd(life * .7, life * 1.2), easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => p.remove();
}

/* click / tap: a burst of petals */
addEventListener('pointerdown', e => {
  for (let i = 0; i < 12; i++) petal(e.clientX, e.clientY, { spread: 90, up: -20, life: 1300 });
});

/* cursor trail (mouse only) */
let lx = 0, ly = 0;
if (fine && !reduce) {
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    if (Math.hypot(e.clientX - lx, e.clientY - ly) > 34) {
      lx = e.clientX; ly = e.clientY;
      petal(lx, ly, { spread: 26, up: 34, life: 1400, size: .8 });
    }
  }, { passive: true });
}

/* cover: smooth parallax + soft spotlight that follow the pointer */
if (!reduce) {
  let tx = 0, ty = 0, cx = 0, cy = 0, running = false;
  const step = () => {
    cx += (tx - cx) * .08; cy += (ty - cy) * .08;
    cover.style.setProperty('--mx', cx.toFixed(3));
    cover.style.setProperty('--my', cy.toFixed(3));
    if (Math.abs(tx - cx) > .002 || Math.abs(ty - cy) > .002) requestAnimationFrame(step); else running = false;
  };
  const move = (x, y) => {
    const r = cover.getBoundingClientRect();
    tx = (x - r.left) / r.width * 2 - 1; ty = (y - r.top) / r.height * 2 - 1;
    cover.style.setProperty('--sx', (x - r.left) + 'px');
    cover.style.setProperty('--sy', (y - r.top) + 'px');
    cover.classList.add('lit');
    if (!running) { running = true; requestAnimationFrame(step); }
  };
  cover.addEventListener('pointermove', e => move(e.clientX, e.clientY), { passive: true });
  cover.addEventListener('pointerleave', () => { tx = ty = 0; cover.classList.remove('lit'); if (!running) { running = true; requestAnimationFrame(step); } });
}

/* names appear letter by letter */
document.querySelectorAll('.wreath h1 span').forEach((el, n) => {
  const text = el.textContent;
  el.setAttribute('aria-hidden', 'true');
  el.textContent = '';
  [...text].forEach((ch, i) => {
    const s = document.createElement('span');
    s.className = 'ch'; s.textContent = ch; s.style.setProperty('--i', i + n * 7);
    el.appendChild(s);
  });
});
document.querySelector('.wreath h1').setAttribute('aria-label', 'Shahith and Asmetaa');

/* 3D tilt on event cards, magnetic buttons (mouse only) */
if (fine && !reduce) {
  document.querySelectorAll('.card').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      card.classList.add('tilting');
      card.style.transform = `perspective(700px) rotateX(${(-py * 10).toFixed(2)}deg) rotateY(${(px * 12).toFixed(2)}deg) translateY(-4px)`;
      card.style.setProperty('--gx', (px + .5) * 100 + '%'); card.style.setProperty('--gy', (py + .5) * 100 + '%');
    });
    card.addEventListener('pointerleave', () => { card.classList.remove('tilting'); card.style.transform = ''; });
  });
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('pointermove', e => {
      const r = btn.getBoundingClientRect();
      btn.classList.add('mag');
      btn.style.transform = `translate(${((e.clientX - r.left - r.width / 2) * .18).toFixed(1)}px, ${((e.clientY - r.top - r.height / 2) * .3).toFixed(1)}px)`;
    });
    btn.addEventListener('pointerleave', () => { btn.classList.remove('mag'); btn.style.transform = ''; });
  });
}

/* countdown digits flip when they change */
const last = {};
const flipObserver = new MutationObserver(ms => ms.forEach(m => {
  const el = m.target.parentElement || m.target;
  if (reduce || !el.id || last[el.id] === el.textContent) { last[el.id] = el.textContent; return; }
  last[el.id] = el.textContent;
  el.classList.remove('flip'); void el.offsetWidth; el.classList.add('flip');
}));
['cd-d', 'cd-h', 'cd-m', 'cd-s'].forEach(id => flipObserver.observe($(id), { childList: true, characterData: true, subtree: true }));
