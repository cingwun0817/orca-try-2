import { photos } from './photos.js';
import {
  checkPassword,
  getMarriedDays,
  getAnniversary,
  resolveDate,
  stepIndex,
  formatCounter,
  getAlbumPhotos,
  pickCover,
  pickAnotherPhoto,
  recordHeartTap,
} from './logic.js';
import {
  preface,
  chapters,
  captions,
  defaultCaption,
  dayCounterText,
  anniversaryText,
  lightboxText,
  coverCandidates,
  hiddenPhoto,
  hiddenMessage,
  coverText,
  heartText,
} from './content.js';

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

function createLightbox() {
  const lightboxEl = document.getElementById('lightbox');
  lightboxEl.setAttribute('aria-label', lightboxText.dialogLabel);

  const counterEl = el('p', '', 'lightbox-counter');
  counterEl.setAttribute('aria-live', 'polite');

  const closeBtn = el('button', '×', 'lightbox-close');
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', lightboxText.closeLabel);

  const barEl = el('div', '', 'lightbox-bar');
  barEl.append(counterEl, closeBtn);

  const prevBtn = el('button', '‹', 'lightbox-nav lightbox-prev');
  prevBtn.type = 'button';
  prevBtn.setAttribute('aria-label', lightboxText.prevLabel);

  const nextBtn = el('button', '›', 'lightbox-nav lightbox-next');
  nextBtn.type = 'button';
  nextBtn.setAttribute('aria-label', lightboxText.nextLabel);

  const lightboxImg = el('img', '', 'lightbox-img');
  lightboxImg.referrerPolicy = 'no-referrer';
  lightboxImg.decoding = 'async';

  const stageEl = el('div', '', 'lightbox-stage');
  stageEl.append(prevBtn, lightboxImg, nextBtn);

  const captionEl = el('p', '', 'lightbox-caption');
  lightboxEl.append(barEl, stageEl, captionEl);

  const albumPhotos = getAlbumPhotos(chapters);
  const focusables = [closeBtn, prevBtn, nextBtn];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let currentIndex = 0;
  let lastTrigger = null;

  function showPhoto(index) {
    if (index < 0 || index >= albumPhotos.length) return;
    currentIndex = index;
    const name = albumPhotos[index];
    const p = photos[name];
    const caption = captions[name] || defaultCaption;
    lightboxImg.srcset = [1200, 1600, 2400].map((w) => `${src(p.id, w)} ${w}w`).join(', ');
    lightboxImg.sizes = '100vw';
    lightboxImg.src = src(p.id, 1600);
    lightboxImg.width = p.w;
    lightboxImg.height = p.h;
    lightboxImg.alt = caption;
    counterEl.textContent = formatCounter(index, albumPhotos.length, lightboxText.counterTemplate);
    captionEl.textContent = caption;
  }

  function resetDrag() {
    lightboxImg.style.transform = '';
  }

  function openLightbox(index, trigger) {
    lastTrigger = trigger || document.activeElement;
    showPhoto(index);
    lightboxEl.hidden = false;
    document.body.classList.add('lightbox-open');
    closeBtn.focus();
  }

  function closeLightbox() {
    if (lightboxEl.hidden) return;
    lightboxEl.hidden = true;
    document.body.classList.remove('lightbox-open');
    resetDrag();
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
    lastTrigger = null;
  }

  function step(delta) {
    showPhoto(stepIndex(currentIndex, delta, albumPhotos.length));
  }

  closeBtn.addEventListener('click', closeLightbox);
  prevBtn.addEventListener('click', () => step(-1));
  nextBtn.addEventListener('click', () => step(1));

  lightboxEl.addEventListener('click', (e) => {
    if (e.target === lightboxEl || e.target === stageEl) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (lightboxEl.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeLightbox();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    } else if (e.key === 'Tab') {
      const idx = focusables.indexOf(document.activeElement);
      if (idx === -1) {
        e.preventDefault();
        closeBtn.focus();
        return;
      }
      e.preventDefault();
      const nextIdx = stepIndex(idx, e.shiftKey ? -1 : 1, focusables.length);
      focusables[nextIdx].focus();
    }
  });

  let touchStartX = 0;
  let touchStartY = 0;
  let tracking = false;

  stageEl.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) {
      tracking = false;
      resetDrag();
      return;
    }
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    tracking = true;
  }, { passive: true });

  stageEl.addEventListener('touchmove', (e) => {
    if (!tracking || e.touches.length !== 1 || reducedMotion.matches) return;
    const dx = e.touches[0].clientX - touchStartX;
    const dy = e.touches[0].clientY - touchStartY;
    if (Math.abs(dx) > Math.abs(dy)) {
      lightboxImg.style.transform = `translate3d(${dx * 0.35}px, 0, 0)`;
    } else if (dy > 0) {
      lightboxImg.style.transform = `translate3d(0, ${dy * 0.45}px, 0)`;
    }
  }, { passive: true });

  stageEl.addEventListener('touchend', (e) => {
    if (!tracking) return;
    tracking = false;
    resetDrag();
    const touch = e.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - touchStartX;
    const dy = touch.clientY - touchStartY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      step(dx < 0 ? 1 : -1);
    } else if (dy > 72 && Math.abs(dy) > Math.abs(dx) * 1.2) {
      closeLightbox();
    }
  }, { passive: true });

  stageEl.addEventListener('touchcancel', () => {
    tracking = false;
    resetDrag();
  }, { passive: true });

  return openLightbox;
}

function createEasterEgg() {
  const easterEl = document.getElementById('easter-egg');
  easterEl.setAttribute('aria-label', heartText.dialogLabel);

  const cardEl = el('div', '', 'easter-card');
  const closeBtn = el('button', '×', 'easter-close');
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', heartText.closeLabel);

  const headingEl = el('p', heartText.heading, 'easter-heading');
  cardEl.append(closeBtn, headingEl);

  if (hiddenPhoto && photos[hiddenPhoto]) {
    const p = photos[hiddenPhoto];
    const portrait = p.h > p.w;
    const fig = el('figure', '', portrait ? 'easter-photo portrait' : 'easter-photo');
    const img = el('img');
    img.srcset = [480, 960, 1600].map((w) => `${src(p.id, w)} ${w}w`).join(', ');
    img.sizes = `(min-width: 700px) ${portrait ? 400 : 520}px, 90vw`;
    img.src = src(p.id, 960);
    img.referrerPolicy = 'no-referrer';
    img.decoding = 'async';
    img.width = p.w;
    img.height = p.h;
    img.alt = hiddenMessage;
    fig.append(img);
    cardEl.append(fig);
  }

  cardEl.append(el('p', hiddenMessage, 'easter-message'));
  easterEl.append(cardEl);

  let lastTrigger = null;

  function openEgg() {
    lastTrigger = document.activeElement;
    easterEl.hidden = false;
    document.body.classList.add('easter-open');
    closeBtn.focus();
  }

  function closeEgg() {
    if (easterEl.hidden) return;
    easterEl.hidden = true;
    document.body.classList.remove('easter-open');
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
    lastTrigger = null;
  }

  closeBtn.addEventListener('click', closeEgg);
  easterEl.addEventListener('click', (e) => {
    if (e.target === easterEl) closeEgg();
  });
  document.addEventListener('keydown', (e) => {
    if (easterEl.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeEgg();
    } else if (e.key === 'Tab') {
      e.preventDefault();
      closeBtn.focus();
    }
  });

  const footer = document.querySelector('footer');
  const heartBtn = el('button', heartText.buttonSymbol, 'heart-btn');
  heartBtn.type = 'button';
  heartBtn.setAttribute('aria-label', heartText.buttonLabel);

  const feedbackEl = el('p', '', 'heart-feedback');
  feedbackEl.setAttribute('role', 'status');
  feedbackEl.setAttribute('aria-live', 'polite');

  footer.append(heartBtn, feedbackEl);

  const heartsLayer = el('div', '', 'hearts-layer');
  heartsLayer.setAttribute('aria-hidden', 'true');
  document.body.append(heartsLayer);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let tapTimestamps = [];

  function spawnHeart() {
    const rect = heartBtn.getBoundingClientRect();
    const heart = el('span', heartText.buttonSymbol, 'floating-heart');
    const dx = ((Math.random() - 0.5) * 64).toFixed(1);
    const rot = ((Math.random() - 0.5) * 32).toFixed(1);
    heart.style.left = `${rect.left + rect.width / 2}px`;
    heart.style.top = `${rect.top + rect.height / 2}px`;
    heart.style.setProperty('--dx', `${dx}px`);
    heart.style.setProperty('--rot', `${rot}deg`);
    heartsLayer.append(heart);
    const cleanup = () => heart.remove();
    heart.addEventListener('animationend', cleanup, { once: true });
    setTimeout(cleanup, 1500);
  }

  heartBtn.addEventListener('click', () => {
    if (reducedMotion.matches) {
      feedbackEl.textContent = heartText.reducedMotionFeedback;
    } else {
      spawnHeart();
    }

    const result = recordHeartTap(tapTimestamps, Date.now());
    tapTimestamps = result.timestamps;
    if (result.unlocked) {
      tapTimestamps = [];
      if (reducedMotion.matches) {
        feedbackEl.textContent = heartText.unlockedFeedback;
      }
      openEgg();
    }
  });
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

  const albumPhotos = getAlbumPhotos(chapters);
  const openLightbox = createLightbox();
  createEasterEgg();

  const coverEl = document.getElementById('cover');
  let currentCover = pickCover(coverCandidates, hiddenPhoto) || pickAnotherPhoto(albumPhotos, '', hiddenPhoto);
  if (currentCover) {
    const coverFig = el('figure');
    const coverTrigger = el('button', '', 'photo-trigger');
    coverTrigger.type = 'button';
    const coverImg = el('img');
    coverImg.referrerPolicy = 'no-referrer'; // 不帶 Referer，避免 Google 縮圖服務依來源擋圖
    const anotherBtn = el('button', coverText.anotherLabel, 'cover-another');
    anotherBtn.type = 'button';

    const updateCover = (name) => {
      currentCover = name;
      const p = photos[name];
      const portrait = p.h > p.w;
      coverFig.classList.toggle('portrait', portrait);
      coverImg.srcset = [480, 960, 1600].map((w) => `${src(p.id, w)} ${w}w`).join(', ');
      coverImg.sizes = `(min-width: 700px) ${portrait ? 440 : 640}px, 100vw`;
      coverImg.src = src(p.id, 960);
      coverImg.width = p.w;
      coverImg.height = p.h;
      coverImg.alt = captions[name] || defaultCaption;
    };

    updateCover(currentCover);
    coverTrigger.append(coverImg);
    coverTrigger.addEventListener('click', () => {
      const idx = albumPhotos.indexOf(currentCover);
      if (idx !== -1) openLightbox(idx, coverTrigger);
    });
    anotherBtn.addEventListener('click', () => {
      const next = pickAnotherPhoto(albumPhotos, currentCover, hiddenPhoto);
      if (next) updateCover(next);
    });
    coverFig.append(coverTrigger);
    coverEl.append(coverFig, anotherBtn);
  }

  let photoIndex = 0;
  document.getElementById('album').append(...chapters.map((ch) => {
    const sec = el('section');
    sec.append(el('h2', ch.title));
    for (const name of ch.photos) {
      const p = photos[name];
      const portrait = p.h > p.w;
      const fig = el('figure', '', portrait ? 'portrait' : '');
      const trigger = el('button', '', 'photo-trigger');
      trigger.type = 'button';
      const idx = photoIndex;
      photoIndex += 1;
      const img = el('img');
      img.srcset = [480, 960, 1600].map((w) => `${src(p.id, w)} ${w}w`).join(', ');
      img.sizes = `(min-width: 700px) ${portrait ? 440 : 640}px, 100vw`;
      img.src = src(p.id, 960);
      img.referrerPolicy = 'no-referrer'; // 不帶 Referer，避免 Google 縮圖服務依來源擋圖
      img.width = p.w;
      img.height = p.h;
      img.alt = captions[name] || defaultCaption;
      img.loading = 'lazy'; // 首屏封面以外都延遲載入
      trigger.append(img);
      trigger.addEventListener('click', () => openLightbox(idx, trigger));
      fig.append(trigger, el('figcaption', captions[name] || defaultCaption));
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

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { type: 'module' }).catch(() => {});
  });
}
