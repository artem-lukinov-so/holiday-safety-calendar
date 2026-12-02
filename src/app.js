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
  $('#progress-text').textContent = `${unlocked} of 25 days unlocked`;
  $('#progress-pct').textContent = `${Math.round((unlocked / 25) * 100)}%`;
  $('#progress-fill').style.width = `${(unlocked / 25) * 100}%`;
  $('#progress-bar').setAttribute('aria-valuenow', String(unlocked));
}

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
  el.style.left = `${Math.min(Math.max(8, r.left + r.width / 2 - 48), innerWidth - 104)}px`;
  el.style.top = `${Math.max(56, r.top + r.height * 0.22)}px`;
  el.innerHTML =
    '<span class="bubble">Not yet</span>' +
    '<svg viewBox="0 0 100 150" aria-hidden="true">' +
    '<rect x="27" y="108" width="46" height="42" rx="7" fill="#B91C1C"/>' +
    '<rect x="20" y="94" width="60" height="20" rx="10" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2"/>' +
    '<rect x="28" y="56" width="46" height="44" rx="15" fill="#fff" stroke="#CBD5E1" stroke-width="2"/>' +
    '<rect x="66" y="58" width="11" height="22" rx="5.5" fill="#fff" stroke="#CBD5E1" stroke-width="2"/>' +
    '<rect x="55" y="52" width="13" height="26" rx="6.5" fill="#fff" stroke="#CBD5E1" stroke-width="2"/>' +
    '<rect x="44" y="50" width="13" height="26" rx="6.5" fill="#fff" stroke="#CBD5E1" stroke-width="2"/>' +
    '<rect x="26" y="6" width="16" height="70" rx="8" fill="#fff" stroke="#CBD5E1" stroke-width="2"/>' +
    '<path d="M29.5 20 q4.5 -3 9 0" fill="none" stroke="#CBD5E1" stroke-width="1.6" stroke-linecap="round"/>' +
    '<ellipse cx="55" cy="86" rx="16" ry="8" transform="rotate(-24 55 86)" fill="#fff" stroke="#CBD5E1" stroke-width="2"/>' +
    '</svg>';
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
