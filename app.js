import { photos } from './photos.js';
import { preface, chapters, captions, defaultCaption } from './content.js';

const src = (id, w) => `https://lh3.googleusercontent.com/d/${id}=w${w}-rw`;
const el = (tag, text, cls) => {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (cls) e.className = cls;
  return e;
};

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
