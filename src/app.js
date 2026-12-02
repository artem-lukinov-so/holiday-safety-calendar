import { CARDS } from './data.js';
import { getToday, doorState, unlockedCount } from './logic.js';

const $ = (s, r = document) => r.querySelector(s);
const params = location.search;
const isPreview = /[?&]date=/.test(params);
const HUES = ['red', 'green', 'blue'];
const MONTH = 'December';
const rand = (a, b) => a + Math.random() * (b - a);

let today = getToday(new Date(), params);
let busy = false;
let closing = false;
let lastFocus = null;
let openedToday = loadOpened();

const calendar = $('#calendar');
const stage = $('#stage');
const modal = $('#modal');
const card = $('.modal-card');

function storageKey() {
  return `hsc-opened-${new Date().getFullYear()}-${today.month}-${today.day}${isPreview ? '-preview' : ''}`;
}
function loadOpened() {
  try { return localStorage.getItem(storageKey()) === '1'; } catch { return false; }
}
function saveOpened() {
  try { localStorage.setItem(storageKey(), '1'); } catch { /* non-authoritative */ }
}

function resetToday() {
  try { localStorage.removeItem(storageKey()); } catch { /* storage blocked */ }
  openedToday = false;
  update();
}
function resetAll() {
  try {
    for (const k of Object.keys(localStorage)) if (k.startsWith('hsc-opened-')) localStorage.removeItem(k);
  } catch { /* storage blocked */ }
  openedToday = false;
  update();
}

function buildDoor(c) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'door';
  b.dataset.day = c.day;
  b.dataset.hue = HUES[(c.day - 1) % 3];
  b.innerHTML =
    '<span class="recess"><span class="gift"><span class="box"><span class="rib"></span></span>' +
    '<span class="tag"></span><span class="lid"><span class="rib"></span><span class="bow"></span></span></span>' +
    '<span class="gift-title"></span></span>' +
    `<span class="panel"><span class="num">${c.day}</span><span class="knob"></span><span class="hint">Open me</span></span>`;
  return b;
}

function update() {
  const unlocked = unlockedCount(today);
  for (const c of CARDS) {
    const b = calendar.children[c.day - 1];
    const st = doorState(c.day, today, openedToday);
    b.dataset.state = st;
    const open = st === 'opened';
    $('.tag', b).textContent = open ? c.icon : '';
    $('.gift-title', b).textContent = open ? c.title : '';
    b.setAttribute('aria-label',
      st === 'locked' ? `December ${c.day}, door closed` :
      st === 'available' ? `December ${c.day}, door closed, open it` :
      `December ${c.day}, gift inside: ${c.title}`);
  }
  $('#progress-text').textContent = `${unlocked} of 31 days unlocked`;
  $('#progress-pct').textContent = `${Math.round((unlocked / 31) * 100)}%`;
  $('#progress-fill').style.width = `${(unlocked / 31) * 100}%`;
  $('#progress-bar').setAttribute('aria-valuenow', String(unlocked));
}


const FINGER_SVG =
  '<svg viewBox="0 0 124 196" aria-hidden="true">' +
  '<defs>' +
  '<linearGradient id="gw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#F4F4F4"/><stop offset="1" stop-color="#D9D9D9"/></linearGradient>' +
  '<linearGradient id="sl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E53935"/><stop offset=".55" stop-color="#C62828"/><stop offset="1" stop-color="#A81E1E"/></linearGradient>' +
  '<clipPath id="gc"><path id="gp" d="M44 20C44 11 49 6 55 6C61 6 66 11 66 20L66 50C66 44 70 40 75 40C80 40 84 44 84 50L84 56C84 51 88 48 93 48C98 48 102 52 102 58L102 64C102 60 106 58 109 58C114 58 117 62 117 68L117 108C117 124 108 134 96 138L50 138C40 134 34 126 30 120C20 116 12 104 14 94C16 84 26 80 34 86L44 96Z"/></clipPath>' +
  '<clipPath id="cc"><rect x="20" y="132" width="98" height="28" rx="14"/></clipPath>' +
  '<filter id="bl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.2"/></filter>' +
  '<filter id="dsw" x="-30%" y="-10%" width="150%" height="130%"><feDropShadow dx="-5" dy="5" stdDeviation="2.4" flood-color="#000" flood-opacity=".38"/></filter>' +
  '</defs>' +
  '<g filter="url(#dsw)" stroke="#3B1B14" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round">' +
  '<path d="M44 20C44 11 49 6 55 6C61 6 66 11 66 20L66 50C66 44 70 40 75 40C80 40 84 44 84 50L84 56C84 51 88 48 93 48C98 48 102 52 102 58L102 64C102 60 106 58 109 58C114 58 117 62 117 68L117 108C117 124 108 134 96 138L50 138C40 134 34 126 30 120C20 116 12 104 14 94C16 84 26 80 34 86L44 96Z" fill="url(#gw)"/>' +
  '<rect x="38" y="150" width="68" height="46" fill="url(#sl)"/>' +
  '<rect x="20" y="132" width="98" height="28" rx="14" fill="url(#gw)"/>' +
  '</g>' +
  '<g clip-path="url(#gc)"><path d="M44 20C44 11 49 6 55 6C61 6 66 11 66 20L66 50C66 44 70 40 75 40C80 40 84 44 84 50L84 56C84 51 88 48 93 48C98 48 102 52 102 58L102 64C102 60 106 58 109 58C114 58 117 62 117 68L117 108C117 124 108 134 96 138L50 138C40 134 34 126 30 120C20 116 12 104 14 94C16 84 26 80 34 86L44 96Z" fill="none" stroke="#8b9099" stroke-width="12" opacity=".55" filter="url(#bl)"/></g>' +
  '<g clip-path="url(#cc)"><rect x="20" y="132" width="98" height="28" rx="14" fill="none" stroke="#8b9099" stroke-width="10" opacity=".5" filter="url(#bl)"/></g>' +
  '<path d="M44 150L44 192" stroke="#fff" stroke-opacity=".28" stroke-width="5" stroke-linecap="round" transform="translate(6 0)"/>' +
  '<g fill="none" stroke="#3B1B14" stroke-width="3.6" stroke-linecap="round"><path d="M66 52L66 80"/><path d="M84 58L84 86"/><path d="M102 66L102 90"/><path d="M45 98C51 104 55 112 56 124" stroke-width="2.6" opacity=".75"/></g>' +
  '<rect x="38" y="150" width="68" height="46" fill="none" stroke="#3B1B14" stroke-width="4.5" stroke-linejoin="round"/>' +
  '<rect x="20" y="132" width="98" height="28" rx="14" fill="none" stroke="#3B1B14" stroke-width="4.5"/>' +
  '</svg>';

/* ---------- gift ceremony ---------- */
function emitStar(x, y, spread = 14, dist = null) {
  const s = document.createElement('span');
  s.className = 'star-trail';
  s.textContent = Math.random() > 0.5 ? '★' : '✦';
  s.style.left = `${x + rand(-spread, spread)}px`;
  s.style.top = `${y + rand(-spread, spread)}px`;
  s.style.fontSize = `${rand(10, 24)}px`;
  s.style.color = ['#FDE68A', '#F59E0B', '#FFFFFF', '#6EE7B7'][Math.floor(rand(0, 4))];
  stage.appendChild(s);
  const end = dist
    ? `translate(${dist.x}px, ${dist.y}px) scale(.2) rotate(${rand(-200, 200)}deg)`
    : `translate(${rand(-30, 30)}px, ${rand(24, 80)}px) scale(.2) rotate(${rand(-200, 200)}deg)`;
  s.animate([{ opacity: 1, transform: 'translate(0,0) scale(1) rotate(0)' }, { opacity: 0, transform: end }],
    { duration: rand(650, 1000), easing: 'ease-out' }).finished.then(() => s.remove(), () => s.remove());
}

async function ceremony(b, day) {
  busy = true;
  lastFocus = b;
  const gift = $('.gift', b);
  const r = gift.getBoundingClientRect();
  const clone = gift.cloneNode(true);
  clone.classList.add('gift-flight');
  const cs = getComputedStyle(b);
  clone.style.setProperty('--c1', cs.getPropertyValue('--c1'));
  clone.style.setProperty('--c2', cs.getPropertyValue('--c2'));
  Object.assign(clone.style, { position: 'fixed', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, margin: '0', transition: 'none' });
  stage.appendChild(clone);
  gift.style.visibility = 'hidden';

  const dx = innerWidth / 2 - (r.left + r.width / 2);
  const dy = innerHeight / 2 - (r.top + r.height / 2);
  const sc = Math.max(1.4, Math.min(2.6, (Math.min(innerWidth, innerHeight) * 0.36) / r.width));
  const side = dx >= 0 ? -1 : 1;
  const flight = clone.animate([
    { transform: 'translate(0,0) scale(1) rotate(0deg)', offset: 0 },
    { transform: `translate(${dx * 0.18 + side * 70}px, ${dy * 0.1 - 110}px) scale(${1 + (sc - 1) * 0.3}) rotate(${side * -18}deg)`, offset: 0.28 },
    { transform: `translate(${dx * 0.62 - side * 60}px, ${dy * 0.55 - 60}px) scale(${1 + (sc - 1) * 0.7}) rotate(${side * 16}deg)`, offset: 0.62 },
    { transform: `translate(${dx * 1.04}px, ${dy * 1.04}px) scale(${sc * 1.05}) rotate(-5deg)`, offset: 0.88 },
    { transform: `translate(${dx}px, ${dy}px) scale(${sc}) rotate(0deg)`, offset: 1 },
  ], { duration: 1400, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'forwards' });
  const trail = setInterval(() => {
    const cr = clone.getBoundingClientRect();
    emitStar(cr.left + cr.width / 2, cr.top + cr.height / 2, cr.width * 0.25);
  }, 36);
  await flight.finished;
  clearInterval(trail);

  const cr = clone.getBoundingClientRect();
  const cx = cr.left + cr.width / 2, cy = cr.top + cr.height * 0.35;
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2, d = rand(70, 170);
    emitStar(cx, cy, 4, { x: Math.cos(a) * d, y: Math.sin(a) * d });
  }
  await $('.lid', clone).animate([
    { transform: 'translateY(0) rotate(0)', opacity: 1 },
    { transform: 'translateY(-90%) rotate(-24deg)', opacity: 1, offset: 0.6 },
    { transform: 'translateY(-170%) rotate(-40deg)', opacity: 0 },
  ], { duration: 550, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }).finished;

  showModal(day);
  clone.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 200, fill: 'forwards' }).finished
    .then(() => { clone.remove(); gift.style.visibility = ''; });
}

function openToday(b, day) {
  busy = true;
  openedToday = true;
  saveOpened();
  update();                                  // door swings open via CSS transition
  setTimeout(() => ceremony(b, day), 700);
}

function showNotYet(b, day) {
  if ($('.wagger')) return;
  b.classList.add('rattle');
  setTimeout(() => b.classList.remove('rattle'), 520);
  const r = b.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'wagger';
  el.style.left = `${Math.min(Math.max(8, r.left + r.width / 2 - 56), innerWidth - 120)}px`;
  el.style.top = `${Math.max(60, Math.min(r.top + r.height * 0.1, innerHeight - 190))}px`;
  el.innerHTML = '<span class="bubble">Not yet</span>' + FINGER_SVG;
  stage.appendChild(el);
  setTimeout(() => el.remove(), 2100);
}

/* ---------- modal ---------- */
function showModal(day) {
  const c = CARDS[day - 1];
  $('#m-icon').textContent = c.icon;
  $('#m-date').textContent = `${MONTH.toUpperCase()} ${c.day}`;
  $('#m-title').textContent = c.title;
  $('#m-msg').textContent = c.message;
  $('#m-q').textContent = c.question;
  modal.hidden = false;
  card.classList.remove('enter'); void card.offsetWidth; card.classList.add('enter');
  $('.close', modal).focus();
  busy = false;
}

function closeModal() {
  if (modal.hidden || closing) return;
  closing = true;
  modal.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180 }).finished.then(() => {
    modal.hidden = true;
    closing = false;
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  });
}

modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
$('.close', modal).addEventListener('click', closeModal);
$('.done', modal).addEventListener('click', closeModal);
document.addEventListener('keydown', (e) => {
  if (modal.hidden) return;
  if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
  if (e.key === 'Tab') {
    const f = [...card.querySelectorAll('button')];
    const first = f[0], last = f[f.length - 1];
    if (!card.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

/* ---------- wiring ---------- */
calendar.addEventListener('click', (e) => {
  const b = e.target.closest('.door');
  if (!b || busy || !modal.hidden) return;
  const day = Number(b.dataset.day);
  const st = b.dataset.state;
  if (st === 'locked') showNotYet(b, day);
  else if (st === 'available') openToday(b, day);
  else ceremony(b, day);
});

let taps = 0;
let tapTimer;
$('#secret-tap').addEventListener('click', () => {
  clearTimeout(tapTimer);
  tapTimer = setTimeout(() => { taps = 0; }, 2000);
  if (++taps >= 5) $('#admin').hidden = false;
});
$('#reset-today').addEventListener('click', resetToday);
$('#reset-all').addEventListener('click', () => {
  if (confirm('Reset all opened doors on this device?')) resetAll();
});

function tick() {
  const t = getToday(new Date(), params);
  if (t.month !== today.month || t.day !== today.day) {
    today = t;
    openedToday = loadOpened();
    update();
  }
}

function buildSnow() {
  const snow = $('#snow');
  for (let i = 0; i < 42; i++) {
    const f = document.createElement('span');
    f.className = 'snowflake';
    const s = rand(2.5, 6.5);
    f.style.cssText = `left:${rand(0, 100)}%;width:${s}px;height:${s}px;opacity:${rand(0.4, 0.9)};` +
      `animation-duration:${rand(9, 20)}s;animation-delay:${-rand(0, 20)}s;--drift:${rand(-60, 60)}px`;
    snow.appendChild(f);
  }
}

for (const c of CARDS) calendar.appendChild(buildDoor(c));
update();
buildSnow();
$('#loading').remove();
$('#board').hidden = false;
setInterval(tick, 60000);
addEventListener('focus', tick);
document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
