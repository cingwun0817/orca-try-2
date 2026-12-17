import { photos } from './photos.js';
import { checkPassword, getMarriedDays, getAnniversary, resolveDate } from './logic.js';
import { preface, chapters, captions, defaultCaption, dayCounterText, anniversaryText } from './content.js';

const src = (id, w) => `https://lh3.googleusercontent.com/d/${id}=w${w}-rw`;
const el = (tag, text, cls) => {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (cls) e.className = cls;
  return e;
};

const KEY = 'album-gate-ok';
// localStorage 不能用（隱私模式等）就當作沒記住，每次都要輸入
const store = {
  get: () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } },
  set: () => { try { localStorage.setItem(KEY, '1'); } catch {} },
};

function spawnPetals() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const wrap = el('div', '', 'petals');
  wrap.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 20; i += 1) {
    const petal = el('span', '', 'petal');
    const left = (i * 5 + (i % 3) * 2) % 100;
    const delay = -((i * 1.3) % 8).toFixed(2);
    const duration = (7 + (i % 5) * 1.4).toFixed(2);
    const size = 10 + (i % 4) * 3;
    const drift = ((i % 2 === 0 ? 1 : -1) * (18 + (i % 4) * 10));
    petal.style.setProperty('--left', `${left}%`);
    petal.style.setProperty('--delay', `${delay}s`);
    petal.style.setProperty('--duration', `${duration}s`);
    petal.style.setProperty('--size', `${size}px`);
    petal.style.setProperty('--drift', `${drift}px`);
    wrap.append(petal);
  }
  document.body.append(wrap);
}

function render() {
  const now = resolveDate(window.location.search);
  const daysEl = document.getElementById('days');
  const { isAnniversary, years } = getAnniversary(now);
  if (isAnniversary) {
    daysEl.textContent = anniversaryText.replace('{n}', String(years));
    daysEl.classList.add('is-anniversary');
    spawnPetals();
  } else {
    daysEl.textContent = dayCounterText.replace('{n}', String(getMarriedDays(now)));
  }

  document.getElementById('preface').append(...preface.map((t) => el('p', t)));

  let first = true;
  document.getElementById('album').append(...chapters.map((ch) => {
    const sec = el('section');
    sec.append(el('h2', ch.title));
    for (const name of ch.photos) {
      const p = photos[name];
      const portrait = p.h > p.w;
      const fig = el('figure', '', portrait ? 'portrait' : '');
      const img = el('img');
      img.srcset = [480, 960, 1600].map((w) => `${src(p.id, w)} ${w}w`).join(', ');
      img.sizes = `(min-width: 700px) ${portrait ? 440 : 640}px, 100vw`;
      img.src = src(p.id, 960);
      img.referrerPolicy = 'no-referrer'; // 不帶 Referer，避免 Google 縮圖服務依來源擋圖
      img.width = p.w;
      img.height = p.h;
      img.alt = captions[name] || defaultCaption;
      if (!first) img.loading = 'lazy'; // 首屏（第一張）以外都延遲載入
      first = false;
      fig.append(img, el('figcaption', captions[name] || defaultCaption));
      sec.append(fig);
    }
    return sec;
  }));
}

const gate = document.getElementById('gate');
function open() {
  gate.remove();
  document.body.classList.remove('locked');
  render();
}
if (store.get()) open();
else {
  const form = gate.querySelector('form');
  const input = form.querySelector('input');
  const hint = form.querySelector('.hint');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (checkPassword(input.value)) { store.set(); open(); return; }
    hint.textContent = '好像不太對喔，再想一想我們的日子吧 ♡';
    input.select();
  });
  input.focus();
}
